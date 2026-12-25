// Seven Hills Ops — posts the weekly lookout to Discord every Monday morning.
// Secrets: SUPABASE_URL, SUPABASE_SERVICE_KEY, DISCORD_WEBHOOK. Optional: SITE_URL.
const { SUPABASE_URL, SUPABASE_SERVICE_KEY, DISCORD_WEBHOOK, SITE_URL } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY || !DISCORD_WEBHOOK) { console.log('::warning::Weekly Discord post is not set up yet: add SUPABASE_URL, SUPABASE_SERVICE_KEY and DISCORD_WEBHOOK secrets (see README). Skipping.'); process.exit(0); }

const STAFF = ['Nosh', 'Matt', 'Cooper', 'Caden', 'Cam', 'Adam', 'Nate'];
const LAUNCH = '2027-02-17';
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAY = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

// Dates in Cincinnati time
const nowNY = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }));
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const pd = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ymd(d); };
const today = ymd(nowNY);
const mon = addD(today, -((nowNY.getDay() + 6) % 7));
const sun = addD(mon, 6);
const fd = s => `${MON[pd(s).getMonth()]} ${pd(s).getDate()}`;
const wd = s => DAY[pd(s).getDay()];

const r = await fetch(`${SUPABASE_URL}/rest/v1/tasks?select=title,owners,start_date,due_date,status,block&status=neq.done`, {
  headers: { apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}` },
});
if (!r.ok) throw new Error(`Supabase: ${r.status} ${await r.text()}`);
const tasks = await r.json();

const due = t => t.due_date || t.start_date || '';
const owns = (t, p) => (t.owners || []).some(o => o === p || o === 'Whole team');
const late = t => t.due_date && t.due_date < today;
const thisWeek = t => { const s = t.start_date || t.due_date, e = t.due_date || t.start_date; return s && e && s <= sun && e >= mon; };

const H = { apikey: SUPABASE_SERVICE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_KEY}` };
const feats = (await (await fetch(`${SUPABASE_URL}/rest/v1/settings?key=in.(features,launch)&select=key,value`, { headers: H })).json().catch(() => [])) || [];
const F = Object.assign({ discordPayments: true, launchBand: true }, (feats.find(x => x.key === 'features') || {}).value || {});
const launch = ((feats.find(x => x.key === 'launch') || {}).value || {}).date || LAUNCH;
let pay = [];
if (F.discordPayments) {
  const lr = await fetch(`${SUPABASE_URL}/rest/v1/ledger?select=item,amount,due_date,owner,repeat&status=eq.due&due_date=lte.${addD(today, 14)}&order=due_date`, { headers: H });
  if (lr.ok) pay = await lr.json();
}
const days = Math.max(0, Math.round((pd(launch) - pd(today)) / 864e5));
const blocks = tasks.filter(t => t.status === 'roadblock');

const parts = [];
let head = `## Seven Hills — week of ${fd(mon)} to ${fd(sun)}\n`;
if (days > 0 && F.launchBand) head += `**${days} days to launch** (${fd(launch)})\n`;
if (blocks.length) head += `\n:rotating_light: **Roadblocks**\n` + blocks.map(t => `- ${t.title} — ${(t.owners || []).join(', ')}${t.block ? ` · ${t.block}` : ''}`).join('\n') + '\n';
if (pay.length) head += `\n:moneybag: **Payments due in the next 2 weeks**\n` + pay.map(p => `- ${p.due_date < today ? '**OVERDUE** ' : `\`${fd(p.due_date)}\` `}${p.item} — $${Number(p.amount).toFixed(2)}${p.owner ? ` (${p.owner})` : ''}`).join('\n') + '\n';
parts.push(head);

for (const p of STAFF) {
  const L = tasks.filter(t => owns(t, p) && (late(t) || thisWeek(t))).sort((a, b) => due(a).localeCompare(due(b)));
  if (!L.length) continue;
  parts.push(`**${p}**\n` + L.map(t => `- ${late(t) ? '**LATE** ' : `\`${wd(due(t))} ${fd(due(t))}\` `}${t.title}${t.status === 'started' ? ' _(started)_' : ''}${t.status === 'roadblock' ? ' :rotating_light:' : ''}`).join('\n'));
}
if (SITE_URL) parts.push(`Open the board: ${SITE_URL}`);

// Discord messages max out at 2000 characters, so send in chunks
const msgs = []; let cur = '';
for (const p of parts) {
  if ((cur + '\n\n' + p).length > 1900) { if (cur) msgs.push(cur); cur = p.slice(0, 1900); } else cur = cur ? cur + '\n\n' + p : p;
}
if (cur) msgs.push(cur);
for (const content of msgs) {
  const res = await fetch(DISCORD_WEBHOOK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content, allowed_mentions: { parse: [] } }) });
  if (!res.ok) throw new Error(`Discord: ${res.status} ${await res.text()}`);
  await new Promise(r => setTimeout(r, 800));
}
console.log(`Posted ${msgs.length} message(s)`);
