// Seven Hills Ops — pulls creator numbers into Supabase.
// Runs from GitHub Actions (.github/workflows/stats.yml). Node 20+, no packages needed.
//
// Secrets it reads:
//   SUPABASE_URL, SUPABASE_SERVICE_KEY   (required)
//   TWITCH_CLIENT_ID, TWITCH_CLIENT_SECRET (for Twitch followers + live viewers)
//   YOUTUBE_API_KEY                        (optional, for YouTube subscribers)
//
// Every run: records live viewer samples for anyone streaming.
// Once a day (or with DAILY=1): saves followers + average viewers for every creator.

const { SUPABASE_URL, SUPABASE_SERVICE_KEY, TWITCH_CLIENT_ID, TWITCH_CLIENT_SECRET, YOUTUBE_API_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) { console.log('::warning::Stats are not set up yet: add the SUPABASE_URL and SUPABASE_SERVICE_KEY secrets (see README). Skipping.'); process.exit(0); }

const today = new Date().toISOString().slice(0, 10);
const daily = process.env.DAILY === '1' || new Date().getUTCHours() === 11; // 6am Cincinnati

const sb = async (path, opts = {}) => {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...opts,
    headers: { apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal', ...(opts.headers || {}) },
  });
  if (!r.ok) throw new Error(`Supabase ${path}: ${r.status} ${await r.text()}`);
  return r.status === 204 || r.status === 201 ? null : r.json();
};

const saveStat = (creator_id, platform, followers, avg_viewers, source) =>
  sb('stats?on_conflict=creator_id,platform,day', { method: 'POST', body: JSON.stringify([{ creator_id, platform, day: today, followers, avg_viewers, source }]) });

const creators = await sb('creators?select=id,name,twitch,youtube');
console.log(`${creators.length} creators`);

/* ---------- Twitch ---------- */
async function twitch() {
  const list = creators.filter(c => c.twitch);
  if (!list.length) return;
  if (!TWITCH_CLIENT_ID || !TWITCH_CLIENT_SECRET) { console.log('Twitch keys not set, skipping Twitch'); return; }
  const tok = await (await fetch(`https://id.twitch.tv/oauth2/token?client_id=${TWITCH_CLIENT_ID}&client_secret=${TWITCH_CLIENT_SECRET}&grant_type=client_credentials`, { method: 'POST' })).json();
  const H = { 'Client-Id': TWITCH_CLIENT_ID, Authorization: `Bearer ${tok.access_token}` };
  const login = c => c.twitch.trim().toLowerCase().replace(/^.*twitch\.tv\//, '').replace(/[^a-z0-9_]/g, '');

  // Who is live right now → viewer samples
  for (let i = 0; i < list.length; i += 100) {
    const chunk = list.slice(i, i + 100);
    const qs = chunk.map(c => 'user_login=' + login(c)).join('&');
    const live = (await (await fetch(`https://api.twitch.tv/helix/streams?${qs}`, { headers: H })).json()).data || [];
    const rows = live.map(s => ({ creator_id: chunk.find(c => login(c) === s.user_login.toLowerCase())?.id, viewers: s.viewer_count })).filter(r => r.creator_id);
    if (rows.length) await sb('live_samples', { method: 'POST', body: JSON.stringify(rows), headers: { Prefer: 'return=minimal' } });
    console.log(`live now: ${rows.length}`);
  }
  if (!daily) return;

  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  for (const c of list) {
    try {
      const u = (await (await fetch(`https://api.twitch.tv/helix/users?login=${login(c)}`, { headers: H })).json()).data?.[0];
      if (!u) { console.log(`Twitch user not found: ${c.twitch}`); continue; }
      const f = await (await fetch(`https://api.twitch.tv/helix/channels/followers?broadcaster_id=${u.id}&first=1`, { headers: H })).json();
      let avg = null, src = 'twitch';
      // 1) TwitchTracker's public summary (30-day average viewers), if it answers
      try {
        const tt = await fetch(`https://twitchtracker.com/api/channels/summary/${login(c)}`, { headers: { 'User-Agent': 'SevenHillsOps/1.0' } });
        if (tt.ok) { const j = await tt.json(); if (j && j.avg_viewers != null) { avg = Math.round(j.avg_viewers); src = 'twitch+twitchtracker'; } }
      } catch {}
      // 2) Otherwise our own hourly live samples from the last 30 days
      if (avg == null) {
        const s = await sb(`live_samples?select=viewers&creator_id=eq.${c.id}&at=gte.${since}`);
        if (s.length) avg = Math.round(s.reduce((a, b) => a + b.viewers, 0) / s.length);
      }
      await saveStat(c.id, 'twitch', f.total ?? null, avg, src);
      console.log(`twitch ${c.name}: ${f.total} followers, avg ${avg ?? '—'}`);
    } catch (e) { console.log(`twitch ${c.name} failed: ${e.message}`); }
  }
}

/* ---------- YouTube ---------- */
async function youtube() {
  if (!daily) return;
  const list = creators.filter(c => c.youtube);
  if (!list.length) return;
  if (!YOUTUBE_API_KEY) { console.log('YouTube key not set, skipping YouTube'); return; }
  for (const c of list) {
    try {
      const h = c.youtube.trim().replace(/^.*youtube\.com\//, '');
      const q = h.startsWith('UC') ? `id=${h}` : `forHandle=${encodeURIComponent(h.startsWith('@') ? h : '@' + h)}`;
      const j = await (await fetch(`https://www.googleapis.com/youtube/v3/channels?part=statistics&${q}&key=${YOUTUBE_API_KEY}`)).json();
      const subs = j.items?.[0]?.statistics?.subscriberCount;
      if (subs == null) { console.log(`YouTube channel not found: ${c.youtube}`); continue; }
      await saveStat(c.id, 'youtube', +subs, null, 'youtube');
      console.log(`youtube ${c.name}: ${subs}`);
    } catch (e) { console.log(`youtube ${c.name} failed: ${e.message}`); }
  }
}

/* ---------- Instagram, TikTok, X (free only) ----------
   Tries the free public profile page (often works for TikTok, sometimes for Instagram).
   Anything it can't read shows up on the site's Numbers check page for a quick manual entry. */
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const handle = v => String(v || '').trim().replace(/^.*\.com\//, '').replace(/^@/, '').replace(/[/?#].*$/, '');

async function freeTikTok(u) {
  const r = await fetch(`https://www.tiktok.com/@${u}`, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US' } });
  if (!r.ok) return null;
  const m = (await r.text()).match(/"followerCount":(\d+)/);
  return m ? +m[1] : null;
}
async function freeInstagram(u) {
  const r = await fetch(`https://i.instagram.com/api/v1/users/web_profile_info/?username=${u}`, { headers: { 'User-Agent': UA, 'x-ig-app-id': '936619743392459' } });
  if (!r.ok) return null;
  const j = await r.json().catch(() => null);
  return j?.data?.user?.edge_followed_by?.count ?? null;
}

async function socials() {
  if (!daily) return;
  const missing = [];
  for (const c of creators) {
    for (const p of ['instagram', 'tiktok', 'x']) {
      const u = handle(c[p]); if (!u) continue;
      let n = null;
      try { n = p === 'tiktok' ? await freeTikTok(u) : p === 'instagram' ? await freeInstagram(u) : null; } catch {}
      if (n != null) { await saveStat(c.id, p, n, null, p + '-public'); console.log(`${p} ${c.name}: ${n} (free)`); }
      else missing.push({ c, p, u });
    }
  }
  if (missing.length) console.log(`${missing.length} social accounts need a manual check on the site's Numbers check page: ` + missing.map(m => `${m.p}/${m.u}`).join(', '));
}

await twitch();
await youtube();
await socials();
console.log('done');
