/* Seven Hills Ops — GitHub Pages + Supabase */
(() => {
'use strict';

/* ---------- constants ---------- */
const STAFF = ['Nosh','Matt','Cooper','Caden','Cam','Adam','Nate'];
const SCOL = {Nosh:'#c6bdf6',Matt:'#9ad1ff',Cooper:'#ffcf8a',Caden:'#a8e6b5',Cam:'#ffb3c7',Adam:'#e6d3a3',Nate:'#b9f0ef'};
const TAGS = {Finance:'#22a06b',Legal:'#8a8794',Socials:'#e1306c',Media:'#e8743b',Graphics:'#9085e9',Merch:'#d49a00',Creators:'#25a4e8',Esports:'#3a6ff0',Events:'#00b3a4',Tech:'#805ff6',Ops:'#6f6a80'};
const STATUS = [['todo','Not started'],['started','Started'],['roadblock','Roadblock'],['done','Complete']];
const SLBL = Object.fromEntries(STATUS);
const PLAT = [['twitch','Twitch','#9146ff'],['youtube','YouTube','#ff3b30'],['tiktok','TikTok','#25c7e0'],['x','X','#8d8b97'],['instagram','Instagram','#e1306c']];
const PIPE = ['Not Contacted','Reached Out','Talking','Trial','Signed','Passed'];
const GAMES = {cod:['Call of Duty','Role (AR, SMG, Flex)','Ranked SR / rank'],cs:['Counter-Strike','Role (AWP, Entry, IGL…)','FACEIT ELO'],rl:['Rocket League','Platform','Peak rank'],lol:['League of Legends','Main role','Rank']};
const CATS = ['Business & Legal','Brand & Web','Merch','Marketing','Esports','Content','Events','Ops'];
const PALETTE = ['#805ff6','#e1306c','#25a4e8','#d49a00','#22a06b','#ff6b6f','#9a6bff','#00b3a4'];
const LAUNCH = '2027-02-17';
const ROUTES = [['week','Week'],['tasks','Tasks'],['chat','Chat'],['timeline','Timeline'],['money','Money'],['creators','Creators'],['recruit','Recruiting'],['notes','Notes'],['brand','Brand kit'],['activity','Activity']];
const BE_DEF = {tee:35,hoodie:65,teeCost:16.5,hoodieCost:34,fee:2.9,feeOrder:.3,tees:50,hoodies:30,setup:60,tax:30,goal:1000,startup:4505};

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pd = s => { if (!s) return null; const [a,b,c] = String(s).slice(0,10).split('-').map(Number); return new Date(a, b-1, c); };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today = () => ymd(new Date());
const addD = (s,n) => { const d = pd(s); d.setDate(d.getDate()+n); return ymd(d); };
const monday = s => { const d = pd(s); d.setDate(d.getDate() - (d.getDay()+6)%7); return ymd(d); };
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fd = s => { const d = pd(s); return d ? `${MON[d.getMonth()]} ${d.getDate()}` : ''; };
const wdn = s => ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][pd(s).getDay()];
const ts = v => typeof v === 'number' ? v : Date.parse(v || 0) || 0;
const ago = v => { const t = ts(v); const m = Math.round((Date.now()-t)/6e4); if (m<1) return 'just now'; if (m<60) return m+'m ago'; const h = Math.round(m/60); if (h<24) return h+'h ago'; const d = Math.round(h/24); return d<7 ? d+'d ago' : fd(ymd(new Date(t))); };
const money = n => (n<0?'-':'') + '$' + Math.abs(+n||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const cnum = n => { n = +n||0; return n>=1e6 ? (n/1e6).toFixed(1).replace(/\.0$/,'')+'M' : n>=1e4 ? (n/1e3).toFixed(1).replace(/\.0$/,'')+'K' : n.toLocaleString('en-US'); };
const pnum = v => { const n = parseFloat(String(v ?? '').replace(/[$,%\s]/g,'')); return isNaN(n) ? 0 : n; };
const uid = p => p + Math.random().toString(36).slice(2,10) + Date.now().toString(36).slice(-3);
const ini = n => String(n||'?').trim().slice(0,1).toUpperCase();
const av = (n,sz) => `<span class="av" style="background:${SCOL[n]||'#c6bdf6'}${sz?`;width:${sz}px;height:${sz}px;font-size:${Math.round(sz*.42)}px`:''}" title="${esc(n)}">${esc(ini(n))}</span>`;
const tagColor = t => TAGS[t] || PALETTE[[...String(t)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,0) % PALETTE.length];
const tagChip = t => `<span class="chip tag" style="--tc:${tagColor(t)}"><span class="dot"></span>${esc(t)}</span>`;
const twLogin = v => String(v||'').trim().toLowerCase().replace(/^.*twitch\.tv\//,'').replace(/^@/,'').replace(/[^a-z0-9_]/g,'');
const ytHandle = v => { const s = String(v||'').trim().replace(/^.*youtube\.com\//,''); return s ? (s.startsWith('@')||s.startsWith('UC')||s.startsWith('channel/') ? s : '@'+s) : ''; };
const ICON = {plus:'M12 5v14M5 12h14',copy:'M9 9h11v11H9zM5 15H4V4h11v1',ext:'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6'};
const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;

/* ---------- state ---------- */
const S = {tasks:{},comments:{},activity:[],money:{},settings:{},creators:{},stats:{},recruits:{},profiles:{},notes:{},ledger:{},messages:{}};
const ui = {mode:'me',pulse:null,enter:false,rtab:'creators',route:'week',wk:monday(today()),who:'all',focus:'',q:'',owner:'',st:'',game:'cod',drawer:null,showAll:{},menu:false};
try { const u = JSON.parse(localStorage.getItem('7h-ui')||'{}'); ui.who = u.who||'all'; ui.focus = u.focus||''; ui.rtab = u.rtab||'creators'; ui.mode = u.mode||'me'; ui.ch = u.ch||'general'; ui.detail = !!u.detail; } catch {}
const keep = () => { try { localStorage.setItem('7h-ui', JSON.stringify({who:ui.who,focus:ui.focus,rtab:ui.rtab,mode:ui.mode,ch:ui.ch,detail:ui.detail})); } catch {} };
let sb = null, session = null, me = null, demo = false;
const myName = () => me?.name || 'Someone';

/* ---------- data layer ---------- */
const TABLES = ['tasks','comments','money','settings','creators','stats','recruits','profiles','notes','ledger'];
const keyOf = (t,r) => t==='settings' ? r.key : r.id;
function apply(t, row, del) {
  if (t === 'activity') { if (!del) { S.activity = [row, ...S.activity.filter(a=>a.id!==row.id)].sort((a,b)=>ts(b.created_at)-ts(a.created_at)).slice(0,150); } return; }
  if (!S[t]) return;
  const k = keyOf(t,row); if (k == null) return;
  if (del) delete S[t][k]; else S[t][k] = row;
}
async function save(t, row, act) {
  apply(t, row); soon();
  if (act) log(act);
  if (demo) return;
  const { error } = await sb.from(t).upsert(row);
  if (error) toast(t==='settings' && /row-level|policy/i.test(error.message) ? 'Only admins can change that setting.' : 'Could not save: ' + error.message);
}
async function remove(t, k, act) {
  const row = S[t][k]; if (row) apply(t, row, true); soon();
  if (act) log(act);
  if (demo) return;
  const { error } = await sb.from(t).delete().eq(t==='settings'?'key':'id', k);
  if (error) toast('Could not delete: ' + error.message);
}
function log(a) {
  const row = { id: demo ? uid('a') : crypto.randomUUID(), by_name: myName(), body: a.text, task_id: a.task || null, created_at: new Date().toISOString() };
  apply('activity', row);
  if (!demo) sb.from('activity').insert(row).then(({error}) => error && console.warn(error));
}
async function loadAll() {
  const res = await Promise.all(TABLES.map(t => sb.from(t).select('*').limit(5000)));
  res.forEach((r,i) => { if (r.error) throw r.error; const t = TABLES[i]; S[t] = {}; r.data.forEach(row => apply(t,row)); });
  const a = await sb.from('activity').select('*').order('created_at',{ascending:false}).limit(150);
  if (a.error) throw a.error; S.activity = a.data;
  const ms = await sb.from('messages').select('*').order('created_at',{ascending:false}).limit(600);
  S.messages = {}; if (ms.error) console.warn('Chat not set up yet:', ms.error.message); else ms.data.forEach(m => S.messages[m.id] = m);
  sb.channel('ops').on('postgres_changes', {event:'*', schema:'public'}, p => {
    if (p.eventType === 'DELETE') apply(p.table, p.old, true); else apply(p.table, p.new);
    if (p.table === 'profiles' && p.new?.id === session.user.id) me = p.new;
    soon();
  }).subscribe();
}

/* ---------- toast ---------- */
let tt; function toast(m) { let el = $('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role','status'); document.body.append(el); } el.textContent = m; el.hidden = false; clearTimeout(tt); tt = setTimeout(()=>el.hidden=true, 3400); }

/* ---------- task helpers ---------- */
const owners = t => (t.owners||[]).length ? t.owners : ['Unassigned'];
const owns = (t,p) => owners(t).some(o => o==='Whole team' || o===p);
const due = t => t.due_date || t.start_date || '';
const isLate = t => t.status!=='done' && t.due_date && t.due_date < today();
const inWeek = (t,w) => { const s = t.start_date||t.due_date, e = t.due_date||t.start_date; return s && e && s <= addD(w,6) && e >= w; };
const ownerMatch = t => ui.who==='all' || owns(t, ui.who);
const lit = t => ui.focus ? ((t.tags||[]).includes(ui.focus) ? ' lit' : ' dim') : '';
const stChip = s => `<span class="chip stp st-${s||'todo'}"><span class="dot" style="background:var(--sc)"></span>${SLBL[s||'todo']}</span>`;
const ccount = id => Object.values(S.comments).filter(c => c.task_id===id).length;
const allTags = () => [...new Set([...Object.keys(TAGS), ...Object.values(S.tasks).flatMap(t=>t.tags||[])])];
const REPEAT = [['','Does not repeat'],['weekly','Every week'],['biweekly','Every 2 weeks'],['monthly','Every month']];
const RLBL = Object.fromEntries(REPEAT);
function nextDate(d, r) {
  if (!d) return d;
  if (r==='weekly') return addD(d,7);
  if (r==='biweekly') return addD(d,14);
  if (r==='monthly') { const x = pd(d), day = x.getDate(); const n = new Date(x.getFullYear(), x.getMonth()+1, 1); n.setDate(Math.min(day, new Date(n.getFullYear(), n.getMonth()+1, 0).getDate())); return ymd(n); }
  return d;
}
function rollRepeat(t) {
  if (!t.repeat) return;
  const series = t.series || t.id;
  if (!t.series) t.series = series;
  const nd = nextDate(t.due_date || t.start_date, t.repeat);
  if (!nd) return;
  if (Object.values(S.tasks).some(x => x.id!==t.id && (x.series===series) && x.status!=='done' && (x.due_date||'') >= nd)) return;
  const span = t.start_date && t.due_date ? Math.round((pd(t.due_date)-pd(t.start_date))/864e5) : 0;
  const n = {...t, id: uid('t'), status:'todo', block:'', start_date: addD(nd,-span), due_date: nd, series, created_by: myName(), created_at: new Date().toISOString()};
  save('tasks', n, {text:`queued the next "${t.title}" for ${fd(nd)}`, task:n.id});
  toast(`Done. Next one is ready for ${wdn(nd)} ${fd(nd)}.`);
}
const rpt = t => t.repeat ? `<span title="${RLBL[t.repeat]||'Repeats'}" class="rp">↻</span>` : '';
function setTask(t, act) { t.updated_at = new Date().toISOString(); t.updated_by = myName(); save('tasks', t, act); }

/* ---------- shell ---------- */
const NAVI = {week:'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',tasks:'M4 6h2M4 12h2M4 18h2M9 6h11M9 12h11M9 18h11',timeline:'M4 6h9M7 12h11M4 18h7',money:'M12 3v18M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3 2 2.7 4.5 3 4.5 1.3 4.5 3-2 3-4.5 3-4.5-1.3-4.5-3',creators:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0',recruit:'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16M21 21l-4.3-4.3',activity:'M3 12h4l3-8 4 16 3-8h4',settings:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',notes:'M9 4h6l-1 5 3 3v2H7v-2l3-3zM12 14v7',chat:'M4 5h16v11H9l-5 4z',brand:'M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z',more:'M5 12h.01M12 12h.01M19 12h.01'};
const MOBILE_MAIN = ['week','tasks','chat','creators','notes'];
const myOpen = () => Object.values(S.tasks).filter(t => t.status!=='done' && owns(t, myName()) && (isLate(t) || inWeek(t, monday(today())))).length;
function shell() {
  const rb = Object.values(S.tasks).filter(t=>t.status==='roadblock').length, mine = me ? myOpen() : 0;
  const th = document.documentElement.dataset.theme;
  return `<header class="top"><div class="topin">
   <a class="brand" href="#week" aria-label="Seven Hills Ops home"><img class="w" src="assets/mark-white.png" alt=""><img class="v" src="assets/mark-violet.png" alt=""><b>SEVEN HILLS</b><span>OPS</span></a>
   <nav class="tabs" aria-label="Sections">${ROUTES.filter(([k])=>k!=='timeline'||feat('timeline')).concat(isAdmin()?[['settings','Settings']]:[]).map(([k,l])=>`<a href="#${k}" class="${MOBILE_MAIN.includes(k)?'':'msec'}${k==='settings'?' gear':''}" ${ui.route===k||(k==='creators'&&(ui.route==='numbers'||ui.route==='kit'))?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${NAVI[k]||''}"/></svg><span>${l}</span>${k==='chat'&&ui.route!=='chat'&&unreadAll()?`<span class="ct" title="Unread messages">${unreadAll()}</span>`:''}${k==='tasks'&&(mine||rb)?`<span class="ct${rb?' rb':''}" title="${mine} open for you this week${rb?`, ${rb} roadblock${rb>1?'s':''} on the team`:''}">${mine||'!'}</span>`:''}</a>`).join('')}<button class="morebtn${['timeline','money','activity','settings','recruit','brand'].includes(ui.route)?' on':''}" id="moreB" aria-expanded="${!!ui.more}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${NAVI.more}"/></svg><span>More</span></button></nav>
   ${ui.more?`<div class="moresheet" role="menu">${ROUTES.filter(([k])=>!MOBILE_MAIN.includes(k)&&(k!=='timeline'||feat('timeline'))).concat(isAdmin()?[['settings','Settings']]:[]).map(([k,l])=>`<a role="menuitem" href="#${k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${NAVI[k]}"/></svg>${l}</a>`).join('')}</div>`:''}
   <div class="who"><div class="menu"><button id="meB" aria-expanded="${ui.menu}" aria-label="Account and theme">${av(myName(),26)}<span class="nm">${esc(myName())}</span></button>
    <div class="pop ${ui.menu?'on':''}" id="pop"><h4>Theme</h4>
     <button class="it" data-theme-set="studio"><span class="sw studio"></span>Clean studio${th==='studio'?' ✓':''}</button>
     <button class="it" data-theme-set="glass"><span class="sw glass"></span>Midnight glass${th==='glass'?' ✓':''}</button>
     <h4 style="margin-top:12px">Account</h4>
     ${isAdmin()?'<a class="it" href="#settings" style="text-decoration:none;color:inherit;display:flex;gap:10px;padding:9px 10px;border-radius:9px;font-weight:700">Settings</a>':''}
     <button class="it" id="renameB">Change my name</button>
     ${demo?'<div class="small mute" style="padding:6px 10px">Preview with sample data. Changes are not saved.</div>':'<button class="it" id="outB">Sign out</button>'}
     <div class="small mute" style="padding:8px 10px 2px">Shortcuts: <kbd>N</kbd> new task · <kbd>/</kbd> search</div></div></div></div>
  </div></header><main id="main" tabindex="-1" class="${ui.enter?'enter':''}${ui.detail?'':' compact'}">${view()}</main>`;
}
function view() {
  if (!me) return vWho();
  return ({settings:vSettings,chat:vChat,brand:vBrand,notes:vNotes,kit:vKit,numbers:vNumbers,week:vWeek,tasks:vTasks,timeline:vTimeline,money:vMoney,creators:vCreators,recruit:vRecruit,activity:vActivity}[ui.route] || vWeek)();
}

/* ---------- WEEK ---------- */
const SEVEN = `<svg class="seven" viewBox="0 0 420 300" aria-hidden="true" preserveAspectRatio="xMaxYMid slice">${[0,14,28,42,56,70].map(o=>`<path d="M${40+o} ${30+o*.35} H${360-o*.2} L${200-o*.55} ${300}" fill="none" stroke="currentColor" stroke-width="1"/>`).join('')}</svg>`;
function band() {
  if (!feat('launchBand')) return '';
  const LD = launchDate(), T = today(), days = Math.max(0, Math.round((pd(LD)-pd(T))/864e5));
  const pre = Object.values(S.tasks).filter(t=>t.due_date && t.due_date<=LD), done = pre.filter(t=>t.status==='done').length;
  const pct = pre.length ? Math.round(done/pre.length*100) : 0;
  const all = Object.values(S.tasks), n = k => all.filter(t=>(t.status||'todo')===k).length, late = all.filter(isLate).length;
  return `<section class="band" aria-label="Launch countdown">${SEVEN}
   <div class="band-l"><span class="mono coord">39.1016° N · 84.5125° W</span><div class="big"><b>${days}</b><span>DAYS TO<br>LAUNCH</span></div><span class="mono dim2">${["SUN","MON","TUE","WED","THU","FRI","SAT"][pd(LD).getDay()]} · ${LD.slice(5,7)}.${LD.slice(8,10)}.${LD.slice(2,4)}</span></div>
   <div class="band-r"><div class="prog"><div class="mono"><b>${pct}%</b> of pre-launch tasks done · ${done}/${pre.length}</div><div class="bar0"><i style="width:${pct}%"></i></div></div>
   <div class="kpis"><span><b class="mono">${n('started')}</b>started</span><span class="${n('roadblock')?'hot':''}"><b class="mono">${n('roadblock')}</b>roadblock${n('roadblock')===1?'':'s'}</span><span class="${late?'warm':''}"><b class="mono">${late}</b>late</span><span><b class="mono">${n('done')}</b>complete</span></div></div></section>`;
}
const QS = t => t.status==='done' ? [['todo','Reopen']] : [['started','Start'],['roadblock','Block'],['done','Done']].filter(([k])=>k!==t.status);
const qa = t => `<span class="qa" role="group" aria-label="Quick status for ${esc(t.title)}">${QS(t).map(([k,l])=>`<button class="qb st-${k}" data-qs="${k}" data-id="${esc(t.id)}" title="Mark ${SLBL[k].toLowerCase()}">${l}</button>`).join('')}</span>`;
const pulse = t => ui.pulse===t.id ? ' pulse' : '';
function myRow(t, when, cls='') {
  return `<li class="mrow st-${t.status||'todo'}${lit(t)}${pulse(t)}" style="--tc:${tagColor(ui.focus||'')}"><span class="sdot" title="${SLBL[t.status||'todo']}"></span><button class="mt" data-task="${esc(t.id)}"><b>${esc(t.title)} ${rpt(t)}</b><span class="small mute">${t.status==='roadblock'&&t.block?`<span class="dn">Blocked: ${esc(t.block)}</span> · `:''}${(t.tags||[]).slice(0,3).map(esc).join(' · ')}${ccount(t.id)?` · ${ccount(t.id)} comment${ccount(t.id)>1?'s':''}`:''}</span></button><span class="mono when ${cls}">${when}</span>${qa(t)}</li>`;
}
function vWeek() {
  const w = ui.wk, days = [...Array(7)].map((_,i)=>addD(w,i)), T = today(), cur = w===monday(T);
  const R = Object.values(S.tasks).filter(t=>t.status==='roadblock');
  const head = `${band()}<div class="hd"><div><h1>${ui.mode==='team'?'Team week':'My week'}</h1><p class="mono small">${fd(w).toUpperCase()} – ${fd(addD(w,6)).toUpperCase()}${cur?' · THIS WEEK':''}</p></div><span class="sp"></span><label class="dsw" title="Show tags and quick buttons on every task"><input type="checkbox" role="switch" id="detSw" ${ui.detail?'checked':''}><i aria-hidden="true"></i><span>Details</span></label>
  <div class="seg" role="group" aria-label="View"><button data-mode="me" aria-pressed="${ui.mode!=='team'}">Me</button><button data-mode="team" aria-pressed="${ui.mode==='team'}">Team</button></div>
  <div class="seg" role="group" aria-label="Week"><button data-wk="-7" aria-label="Previous week">‹</button><button data-wk="0" aria-pressed="${cur}">This week</button><button data-wk="7" aria-label="Next week">›</button></div>
  ${ui.mode==='team'?`<select class="f" id="whoSel" style="width:auto" aria-label="Show tasks for"><option value="all">Everyone</option>${STAFF.map(p=>`<option ${ui.who===p?'selected':''}>${p}</option>`).join('')}</select>`:''}
  <button class="btn" id="copyWk">${ic('copy')}Copy for Discord</button></div>
  ${R.length?`<section class="card rblock"><div class="ch"><span class="dot" style="background:var(--block)"></span><h2>Roadblocks · needs help</h2></div><ul class="pl">${R.map(t=>`<li data-task="${esc(t.id)}"><span style="flex:1"><b>${esc(t.title)}</b><br><span class="small mute">${esc(owners(t).join(', '))}${t.block?' · '+esc(t.block):''}</span></span><span class="mono small mute">${t.updated_at?ago(t.updated_at):''}</span></li>`).join('')}</ul></section>`:''}`;
  const pins = Object.values(S.notes).filter(n=>n.pinned).sort((a,b)=>(a.sort||0)-(b.sort||0)).slice(0,6);
  const side = `<aside>${pins.length?`<section class="card" style="margin-bottom:16px"><div class="ch"><h2>Pinned</h2><span class="sp"></span><a href="#notes" class="small" style="color:var(--acc-ink);font-weight:800">All notes</a></div><ul class="pins">${pins.map(n=>`<li>${n.url?`<a href="${esc(n.url)}" target="_blank" rel="noopener"><span class="nbadge mono">${esc(SITE(n.url)||host(n.url).split('.')[0])}</span>${esc(n.title||host(n.url))}</a>`:`<button class="lnk" data-nedit="${esc(n.id)}"><span class="nbadge mono">Note</span>${esc(n.title)}</button>`}</li>`).join('')}</ul></section>`:''}<section class="card"><div class="ch"><h2>Latest</h2><span class="sp"></span><a href="#activity" class="small" style="color:var(--acc-ink);font-weight:800">All activity</a></div>${feed(S.activity.slice(0,9))}</section></aside>`;
  if (ui.mode!=='team') {
    const me_ = myName(), mine = Object.values(S.tasks).filter(t=>owns(t,me_));
    const open = mine.filter(t=>t.status!=='done');
    const late = open.filter(t=>isLate(t)).sort((a,b)=>due(a).localeCompare(due(b)));
    const lateIds = new Set(late.map(t=>t.id));
    const todayL = cur ? open.filter(t=>!lateIds.has(t.id)&&due(t)===T) : [];
    const rest = days.filter(d=>!cur||d>T).map(d=>[d, open.filter(t=>!lateIds.has(t.id)&&due(t)===d)]).filter(x=>x[1].length);
    const ongoing = open.filter(t=>!lateIds.has(t.id)&&inWeek(t,w)&&due(t)>addD(w,6)).sort((a,b)=>due(a).localeCompare(due(b)));
    const doneWk = mine.filter(t=>t.status==='done'&&inWeek(t,w));
    const grp = (title,list,cls) => list.length ? `<div class="grp ${cls||''}"><h3>${title}<span class="mono">${list.length}</span></h3><ul class="mlist">${list.join('')}</ul></div>` : '';
    const body = grp('Late', late.map(t=>myRow(t, fd(due(t)).toUpperCase(),'late')), 'g-late')
      + (cur ? grp('Today', todayL.map(t=>myRow(t,'TODAY')), 'g-today') : '')
      + rest.map(([d,L])=>grp(`${wdn(d)} ${fd(d)}`, L.map(t=>myRow(t, wdn(d).toUpperCase())))).join('')
      + grp('Ongoing · due later', ongoing.map(t=>myRow(t, fd(due(t)).toUpperCase())))
      + grp('Done this week', doneWk.map(t=>myRow(t,'✓')), 'g-done');
    return head + `<div class="wk"><section class="card mine">${body || `<div class="empty"><b>Nothing on your plate this week</b>Pick something up from the <a href="#tasks" style="color:var(--acc-ink);font-weight:800">task board</a>.</div>`}</section>${side}</div>`;
  }
  const all = Object.values(S.tasks).filter(ownerMatch), wkT = all.filter(t=>inWeek(t,w));
  const dueOn = d => wkT.filter(t => due(t)===d || (d===w && due(t)<w && t.status!=='done'));
  const ppl = ui.who==='all' ? STAFF : [ui.who];
  const byP = p => all.filter(t=>owns(t,p) && t.status!=='done' && (inWeek(t,w)||isLate(t))).sort((a,b)=>due(a).localeCompare(due(b)));
  return head + `<div class="wk"><div>
   <section class="card"><div class="strip"><span class="small mute">Due each day</span><span class="sp"></span>${tagSelect()}</div>
   <div class="days">${days.map(d=>`<div class="day${d===T?' today':''}${dueOn(d).length?'':' quiet'}"><h3><span>${wdn(d)}<b class="mono">${pd(d).getDate()}</b></span><span class="mono">${dueOn(d).length||''}</span></h3>${dueOn(d).sort((a,b)=>(a.status==='done')-(b.status==='done')).map(t=>`<button class="tk st-${t.status||'todo'}${lit(t)}${pulse(t)}" style="--tc:${tagColor(ui.focus||'')}" data-task="${esc(t.id)}"><span class="t">${esc(t.title)} ${rpt(t)}</span><span class="o">${av(owners(t)[0],16)}${esc(owners(t).join(', '))}${due(t)<d?' · overdue':''}</span></button>`).join('')}</div>`).join('')}</div></section>
   <div class="ppl">${ppl.map(p=>{const L=byP(p);return`<section class="card"><div class="ch">${av(p)}<h2>${p}</h2><span class="sp"></span><span class="small mute mono">${L.length} OPEN</span></div>${L.length?`<ul class="pl">${L.slice(0,ui.showAll[p]?999:7).map(t=>`<li data-task="${esc(t.id)}" class="${lit(t)}" style="--tc:${tagColor(ui.focus||'')}"><span class="when mono${isLate(t)?' late':''}">${isLate(t)?'LATE':wdn(due(t)).toUpperCase()+' '+pd(due(t)).getDate()}</span><span style="flex:1">${esc(t.title)}</span>${t.status&&t.status!=='todo'?stChip(t.status):''}</li>`).join('')}</ul>${L.length>7&&!ui.showAll[p]?`<div style="padding:0 18px 14px"><button class="more" data-all="${p}">Show all ${L.length}</button></div>`:''}`:'<div class="empty small">Nothing due this week.</div>'}</section>`}).join('')}</div>
  </div>${side}</div>`;
}
function tagSelect() { return `<label class="small mute" for="focusSel" style="font-weight:800">Focus</label><select class="f" id="focusSel" style="width:auto;min-height:32px;padding:3px 9px;font-size:13px"><option value="">All areas</option>${allTags().map(t=>`<option ${ui.focus===t?'selected':''}>${esc(t)}</option>`).join('')}</select>`; }
function weekText() {
  const w = ui.wk; const all = Object.values(S.tasks);
  let out = `**Seven Hills — week of ${fd(w)}–${fd(addD(w,6))}**\n`;
  for (const p of (ui.mode!=='team' ? [myName()] : ui.who==='all'?STAFF:[ui.who])) {
    const L = all.filter(t=>owns(t,p)&&t.status!=='done'&&(inWeek(t,w)||isLate(t))).sort((a,b)=>due(a).localeCompare(due(b)));
    if (!L.length) continue;
    out += `\n__${p}__\n` + L.map(t=>`- ${isLate(t)?'LATE: ':wdn(due(t))+' '+fd(due(t))+': '}${t.title}${t.status==='roadblock'?' (ROADBLOCK)':''}`).join('\n') + '\n';
  }
  return out;
}

/* ---------- ACTIVITY ---------- */
function feed(L) {
  if (!L.length) return '<div class="empty small">Nothing yet. New tasks, status changes, comments and numbers show up here.</div>';
  return `<ul class="feed">${L.map(a=>`<li ${a.task_id?`data-task="${esc(a.task_id)}" style="cursor:pointer"`:''}>${av(a.by_name,24)}<div><b>${esc(a.by_name)}</b> ${esc(a.body)}<time class="mono">${ago(a.created_at)}</time></div></li>`).join('')}</ul>`;
}
const vActivity = () => `<div class="hd"><div><h1>Activity</h1><p>Everything anyone has added or changed, newest first.</p></div></div><section class="card">${feed(S.activity)}</section>`;

/* ---------- TASKS ---------- */
function vTasks() {
  const q = ui.q.toLowerCase(), T = today();
  const L = Object.values(S.tasks).filter(t => (!q || (t.title+' '+(t.notes||'')+' '+(t.tags||[]).join(' ')).toLowerCase().includes(q)) && (!ui.owner || owns(t,ui.owner)));
  const sortT = (a,b) => (ui.focus?((b.tags||[]).includes(ui.focus))-((a.tags||[]).includes(ui.focus)):0) || due(a).localeCompare(due(b));
  const col = (k,l,inner,count) => `<section class="col st-${k}"><h3><span class="dot" style="background:var(--sc)"></span>${l}<span class="c mono">${count}</span></h3>${inner}</section>`;
  const list = (C,key,lim) => C.slice(0,ui.showAll[key]?999:lim).map(card).join('') + (C.length>lim&&!ui.showAll[key]?`<button class="more" data-all="${key}">Show ${C.length-lim} more</button>`:'');
  const todo = L.filter(t=>(t.status||'todo')==='todo').sort(sortT);
  const wkEnd = addD(monday(T),6), d30 = addD(T,30);
  const g1 = todo.filter(t=>!due(t)||due(t)<=wkEnd), g2 = todo.filter(t=>due(t)>wkEnd&&due(t)<=d30), g3 = todo.filter(t=>due(t)>d30);
  const sub = (title,C,key,lim,collapsed) => `<div class="sub"><button class="subh" data-all="${key}h" aria-expanded="${!collapsed}"><span>${title}</span><span class="mono">${C.length}</span></button>${collapsed?'':(list(C,key,lim)||'<div class="small mute" style="padding:2px 6px 8px">Nothing here.</div>')}</div>`;
  const laterOpen = !!ui.showAll['g3h'];
  const todoInner = sub('This week',g1,'g1',15,false) + sub('Next 30 days',g2,'g2',10,!!ui.showAll['g2h']) + sub('Later',g3,'g3',10,!laterOpen);
  const others = STATUS.slice(1).map(([k,l])=>{const C=L.filter(t=>(t.status||'todo')===k).sort(k==='done'?(a,b)=>ts(b.updated_at)-ts(a.updated_at):sortT);return col(k,l,list(C,k,k==='done'?8:25)||`<div class="small mute" style="padding:6px">${k==='roadblock'?'Nothing blocked.':'Empty.'}</div>`,C.length)}).join('');
  return `<div class="hd"><div><h1>Tasks</h1><p>${L.length} tasks. ${ui.detail?'Hover a card for quick status, or open it for notes and comments.':'Tap a task to change its status or add notes. Turn on Details to see tags and quick buttons.'}</p></div><span class="sp"></span><button class="btn p" id="newTask">${ic('plus')}New task <kbd>N</kbd></button></div>
  <div class="fbar"><input class="f" id="q" placeholder="Search tasks  ( / )" value="${esc(ui.q)}" aria-label="Search tasks"><select class="f" id="ownSel" aria-label="Owner"><option value="">Anyone</option>${STAFF.map(p=>`<option ${ui.owner===p?'selected':''}>${p}</option>`).join('')}</select><label class="dsw" title="Show tags and quick buttons on every task"><input type="checkbox" role="switch" id="detSw" ${ui.detail?'checked':''}><i aria-hidden="true"></i><span>Details</span></label></div>
  <div class="tagbar" role="group" aria-label="Light up an area">${allTags().map(t=>`<button class="chip tag" style="--tc:${tagColor(t)}" data-focus="${esc(t)}" aria-pressed="${ui.focus===t}"><span class="dot"></span>${esc(t)} <span class="mono" style="opacity:.6">${Object.values(S.tasks).filter(x=>(x.tags||[]).includes(t)&&x.status!=='done').length}</span></button>`).join('')}</div>
  <div class="board">${col('todo','Not started',todoInner,todo.length)}${others}</div>`;
}
function card(t) {
  const cc = ccount(t.id);
  return `<div class="tc st-${t.status||'todo'}${lit(t)}${pulse(t)}" style="--tc:${tagColor(ui.focus||'')}"><button class="tco" data-task="${esc(t.id)}"><span class="t">${esc(t.title)} ${rpt(t)}</span><span class="m">${av(owners(t)[0],18)}<span>${esc(owners(t).join(', '))}</span>${due(t)?`<span class="mono ${isLate(t)?'dn':''}">· ${isLate(t)?'LATE ':''}${fd(due(t)).toUpperCase()}</span>`:''}${cc?`<span>· ${cc} comment${cc>1?'s':''}</span>`:''}</span>${(t.tags||[]).length?`<span class="m">${t.tags.map(tagChip).join('')}</span>`:''}</button>${qa(t)}</div>`;
}

/* ---------- drawer ---------- */
function openDrawer(kind,id,nk) { ui.drawer = {kind,id,nk}; ui.nd = null; $('#dr').classList.add('on'); $('#scrim').classList.add('on'); $('#dr').setAttribute('aria-hidden','false'); renderDrawer(); setTimeout(()=>$('#drX').focus(),60); }
function closeDrawer() { ui.drawer = null; ui.nd = null; clearTimeout(docT); $('#dr').classList.remove('wide'); $('#dr').classList.remove('on'); $('#scrim').classList.remove('on'); $('#dr').setAttribute('aria-hidden','true'); }
function renderDrawer() {
  const d = ui.drawer; if (!d) return; const b = $('#drb'); $('#drDel').hidden = true; if (d.kind!=='note') $('#dr').classList.remove('wide');
  if (d.kind==='task') {
    const t = S.tasks[d.id]; if (!t) { b.innerHTML = '<div class="empty">This task was deleted.</div>'; return; }
    $('#drKind').textContent = [t.phase, 'Task'].filter(Boolean).join(' · '); $('#drDel').hidden = false;
    const C = Object.values(S.comments).filter(c=>c.task_id===t.id).sort((a,b)=>ts(a.created_at)-ts(b.created_at));
    b.innerHTML = `<h2>${esc(t.title)}</h2><div class="mute small">${esc(owners(t).join(', '))}${t.start_date?` · ${fd(t.start_date)}${t.due_date&&t.due_date!==t.start_date?' – '+fd(t.due_date):''}`:''}${isLate(t)?' · <span class="dn">overdue</span>':''}</div>
    <div class="sts" role="group" aria-label="Status">${STATUS.map(([k,l])=>`<button class="st-${k}" data-st="${k}" aria-pressed="${(t.status||'todo')===k}">${l}</button>`).join('')}</div>
    ${t.status==='roadblock'?`<label class="l" for="blk">What's blocking it? Everyone sees this.</label><input class="f" id="blk" value="${esc(t.block||'')}" placeholder="e.g. Waiting on printer quote" style="margin-bottom:14px">`:''}
    <label class="l" for="tNotes">Notes</label><textarea class="f" id="tNotes" placeholder="Details, links, progress">${esc(t.notes||'')}</textarea>
    <div class="sec">Areas</div><div class="tagpick">${allTags().map(g=>`<button class="chip tag" style="--tc:${tagColor(g)}" data-tag="${esc(g)}" aria-pressed="${(t.tags||[]).includes(g)}"><span class="dot"></span>${esc(g)}</button>`).join('')}</div>
    <form id="tagF" style="display:flex;gap:8px;margin-top:8px"><input class="f" id="newTag" placeholder="New area, e.g. Partnerships" style="min-height:34px;font-size:14px"><button class="btn s">Add</button></form>
    <div class="sec">Details</div>
    <div class="g2"><div style="grid-column:1/-1"><label class="l" for="tTitle">Title</label><input class="f" id="tTitle" value="${esc(t.title)}"></div>
    <div><label class="l" for="tOwn">Owners (comma separated)</label><input class="f" id="tOwn" value="${esc((t.owners||[]).join(', '))}" list="staffL"></div><div><label class="l" for="tPhase">Phase</label><input class="f" id="tPhase" value="${esc(t.phase||'')}"></div>
    <div><label class="l" for="tStart">Start</label><input class="f" type="date" id="tStart" value="${esc(t.start_date||'')}"></div><div><label class="l" for="tEnd">Due</label><input class="f" type="date" id="tEnd" value="${esc(t.due_date||'')}"></div>
    <div style="grid-column:1/-1"><label class="l" for="tRep">Repeats</label><select class="f" id="tRep">${REPEAT.map(([k,l])=>`<option value="${k}" ${(t.repeat||'')===k?'selected':''}>${l}</option>`).join('')}</select>${t.repeat?`<div class="small mute" style="margin-top:5px">When this is marked complete, the next one appears due ${esc(fd(nextDate(t.due_date||t.start_date,t.repeat)))}.</div>`:''}</div></div>
    <datalist id="staffL">${[...STAFF,'Whole team'].map(p=>`<option>${p}</option>`).join('')}</datalist>
    <div class="sec">Comments (${C.length})</div>
    ${C.map(c=>`<div class="cm">${av(c.by_name,28)}<div class="b"><small><b style="color:var(--ink)">${esc(c.by_name)}</b> · ${ago(c.created_at)}</small>${esc(c.body)}</div></div>`).join('')}
    <form id="cmF" style="margin-top:10px"><label class="l" for="cmT">Comment as ${esc(myName())}</label><textarea class="f" id="cmT" style="min-height:66px" placeholder="Ask, update, or offer help"></textarea><button class="btn p s" style="margin-top:8px">Post comment</button></form>
    <p class="small" style="color:var(--ink3);margin-top:22px">Added by ${esc(t.created_by||'someone')}${t.updated_by?` · last change by ${esc(t.updated_by)} ${ago(t.updated_at)}`:''}</p>`;
  }
  if (d.kind==='newtask') {
    $('#drKind').textContent = 'New task';
    b.innerHTML = `<h2>New task</h2><form id="ntF"><div class="g2"><div style="grid-column:1/-1"><label class="l" for="nT">What needs doing?</label><input class="f" id="nT" required></div>
    <div><label class="l" for="nO">Owners</label><input class="f" id="nO" value="${esc(myName())}" list="staffL2"></div><div><label class="l" for="nP">Phase</label><input class="f" id="nP" value="Phase 1"></div>
    <div><label class="l" for="nS">Start</label><input class="f" type="date" id="nS" value="${today()}"></div><div><label class="l" for="nE">Due</label><input class="f" type="date" id="nE" value="${addD(today(),7)}"></div><div style="grid-column:1/-1"><label class="l" for="nR">Repeats</label><select class="f" id="nR">${REPEAT.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></div></div>
    <label class="l">Areas</label><div class="tagpick" id="nTags">${allTags().map(g=>`<button type="button" class="chip tag" style="--tc:${tagColor(g)}" data-ntag="${esc(g)}" aria-pressed="${ui.focus===g}"><span class="dot"></span>${esc(g)}</button>`).join('')}</div>
    <label class="l" for="nN" style="margin-top:14px">Notes</label><textarea class="f" id="nN"></textarea><datalist id="staffL2">${[...STAFF,'Whole team'].map(p=>`<option>${p}</option>`).join('')}</datalist><button class="btn p" style="margin-top:16px">Add task</button></form>`;
    setTimeout(()=>$('#nT')?.focus(),80);
  }
  if (d.kind==='pick') {
    $('#drKind').textContent = 'Add';
    b.innerHTML = `<h2>Who are you adding?</h2><p class="mute">Scouted creators and players both land on Recruiting. Creators move to the Creators tab once they're Signed.</p>
    <div style="display:grid;gap:10px;margin-top:16px">
    <button class="card" data-pick="creator" style="text-align:left;padding:18px;cursor:pointer;${d.id==='creator'?'border-color:var(--acc)':''}"><b style="font:700 16px Unbounded,system-ui,sans-serif;text-transform:uppercase">Content creator</b><br><span class="small mute">One username fills Twitch, X, Instagram, YouTube and TikTok. Numbers are tracked from day one.</span></button>
    <button class="card" data-pick="player" style="text-align:left;padding:18px;cursor:pointer;${d.id==='player'?'border-color:var(--acc)':''}"><b style="font:700 16px Unbounded,system-ui,sans-serif;text-transform:uppercase">Esports player or team</b><br><span class="small mute">Where we found them (FACEIT, start.gg…) and their X. Goes on the Recruiting tab for ${esc(GAMES[ui.game][0])}.</span></button></div>`;
  }
  if (d.kind==='note') noteDrawer(b,d);
  if (d.kind==='ledger') ledgerDrawer(b,d);
  if (d.kind==='creator') creatorDrawer(b,d);
  if (d.kind==='recruit') recruitDrawer(b,d);
}

/* ---------- TIMELINE ---------- */
function vTimeline() {
  const L = Object.values(S.tasks).filter(t=>t.start_date&&t.due_date&&ownerMatch(t)&&(!ui.focus||(t.tags||[]).includes(ui.focus)));
  const head = `<div class="hd"><div><h1>Timeline</h1><p>The roadmap as bars. Violet line is today, red dashes are launch day.</p></div><span class="sp"></span>${tagSelect()}<select class="f" id="whoSel" style="width:auto" aria-label="Owner"><option value="all">Everyone</option>${STAFF.map(p=>`<option ${ui.who===p?'selected':''}>${p}</option>`).join('')}</select></div>`;
  if (!L.length) return head + `<div class="card empty"><b>No dated tasks here</b>Give tasks a start and due date and they show up as bars.</div>`;
  const s0 = monday(L.reduce((a,t)=>t.start_date<a?t.start_date:a,'9999')), e0 = L.reduce((a,t)=>t.due_date>a?t.due_date:a,'0000');
  const nW = Math.max(4, Math.ceil(((pd(e0)-pd(s0))/864e5+1)/7)), span = nW*7;
  const x = s => ((pd(s)-pd(s0))/864e5)/span*100;
  const ph = [...new Set(L.map(t=>t.phase||'No phase'))].sort();
  const nowIn = today()>=s0 && today()<=addD(s0,span);
  const row = t => `<div class="gr"><div class="nm" data-task="${esc(t.id)}">${av(owners(t)[0],18)}<span>${esc(t.title)}</span></div><div class="tr"><button class="bar st-${t.status||'todo'}" data-task="${esc(t.id)}" style="left:${x(t.start_date)}%;width:max(10px,${x(addD(t.due_date,1))-x(t.start_date)}%)" aria-label="${esc(t.title)}, ${fd(t.start_date)} to ${fd(t.due_date)}, ${SLBL[t.status||'todo']}" title="${esc(t.title)} · ${fd(t.start_date)}–${fd(t.due_date)}"></button>${nowIn?`<span class="nowln" style="left:${x(today())}%"></span>`:''}<span class="launch" style="left:${x(LAUNCH)}%"></span></div></div>`;
  return head + `<div class="card gt"><div class="gtin" style="--wk:calc(100% / ${nW})"><div class="gh"><div class="small mute" style="padding:10px 14px;font-weight:700">Task</div><div class="wks" style="grid-template-columns:repeat(${nW},minmax(0,1fr))">${[...Array(nW)].map((_,i)=>{const d=addD(s0,i*7),p=addD(d,-7);return`<span>${i===0||pd(d).getMonth()!==pd(p).getMonth()?MON[pd(d).getMonth()]+(pd(d).getMonth()===0?' ’'+String(pd(d).getFullYear()).slice(2):''):''}</span>`}).join('')}</div></div>
  ${ph.map(p=>`<div class="gp">${esc(p)}</div>`+L.filter(t=>(t.phase||'No phase')===p).sort((a,b)=>a.start_date.localeCompare(b.start_date)).map(row).join('')).join('')}</div></div>`;
}

/* ---------- MONEY ---------- */
const FEAT_DEF = {breakeven:false, budget:true, launchBand:true, discordPayments:true, timeline:true, mediaKits:true, numbersCheck:true};
const feat = k => ({...FEAT_DEF, ...(S.settings.features?.value||{})})[k];
const isAdmin = () => !!me && (me.role==='Founder' || me.role==='Admin');
const LREP = [['','One-time'],['monthly','Every month'],['yearly','Every year'],['weekly','Every week']];
const LCAT = ['Subscriptions','Business & Legal','Brand & Web','Merch','Marketing','Esports','Creators','Events','Ops'];
const lStatus = l => l.status==='paid' ? 'paid' : (l.due_date && l.due_date < today() ? 'overdue' : 'due');
function lNext(d, r) { return r==='yearly' ? (()=>{const x=pd(d);x.setFullYear(x.getFullYear()+1);return ymd(x);})() : nextDate(d, r); }
function payLedger(id) {
  const l = {...S.ledger[id]}; if (!l.id) return;
  l.status = 'paid'; l.paid_date = today(); l.updated_by = myName(); l.updated_at = new Date().toISOString();
  save('ledger', l, {text:`marked ${l.item} paid (${money(l.amount)})`});
  if (l.repeat) {
    const nd = lNext(l.due_date || today(), l.repeat), series = l.series || l.id;
    if (!Object.values(S.ledger).some(x=>x.id!==l.id && x.series===series && x.status!=='paid' && x.due_date>=nd)) {
      save('ledger', {...l, id: uid('l'), status:'due', paid_date:null, proof_url:'', due_date: nd, series, created_by: myName(), created_at: new Date().toISOString()});
      toast(`Paid. Next ${l.item} is due ${fd(nd)}.`);
    }
  } else toast(`Marked paid: ${l.item}`);
}
function vMoney() {
  const L = Object.values(S.ledger), T = today(), d30 = addD(T,30), mStart = T.slice(0,8)+'01';
  const open = L.filter(l=>l.status!=='paid').sort((a,b)=>(a.due_date||'9').localeCompare(b.due_date||'9'));
  const over = open.filter(l=>lStatus(l)==='overdue'), soon = open.filter(l=>l.due_date && l.due_date>=T && l.due_date<=d30);
  const sum = A => A.reduce((a,l)=>a+pnum(l.amount),0);
  // recurring commitments: one per series (latest open or latest)
  const series = {}; L.filter(l=>l.repeat).forEach(l=>{ const k = l.series||l.id; if (!series[k] || (series[k].status==='paid' && l.status!=='paid')) series[k] = l; });
  const recur = Object.values(series), perMonth = recur.reduce((a,l)=>a+pnum(l.amount)*(l.repeat==='yearly'?1/12:l.repeat==='weekly'?52/12:1),0);
  const paidMonth = sum(L.filter(l=>l.status==='paid'&&(l.paid_date||'')>=mStart));
  const paid = L.filter(l=>l.status==='paid').sort((a,b)=>(b.paid_date||'').localeCompare(a.paid_date||'')).slice(0, ui.showAll.paid?200:8);
  const row = l => { const st = lStatus(l); return `<tr class="click lrow" data-ledger="${esc(l.id)}" tabindex="0"><td data-l="Item"><b>${esc(l.item)}</b>${l.repeat?` <span class="rp" title="${esc(RLBL[l.repeat]||l.repeat)}">↻</span>`:''}<br><span class="small mute">${esc([l.payee,l.category].filter(Boolean).join(' · '))}</span></td>
    <td class="n" data-l="Amount"><b class="num">${money(l.amount)}</b>${l.repeat?`<br><span class="small mute">${l.repeat==='monthly'?'/ month':l.repeat==='yearly'?'/ year':'/ week'}</span>`:''}</td>
    <td data-l="${st==='paid'?'Paid':'Due'}" class="mono small ${st==='overdue'?'dn':''}">${st==='paid'?fd(l.paid_date).toUpperCase():l.due_date?(st==='overdue'?'LATE · ':'')+fd(l.due_date).toUpperCase():'—'}</td>
    <td data-l="Status"><span class="chip lst-${st}">${st==='paid'?'Paid':st==='overdue'?'Overdue':'Due'}</span></td>
    <td data-l="Owner" class="small">${esc(l.owner||'')}</td>
    <td>${st!=='paid'?`<button class="btn s p" data-pay="${esc(l.id)}">Mark paid</button>`:(l.proof_url&&/^https:\/\//.test(l.proof_url)?`<a class="btn s" href="${esc(l.proof_url)}" target="_blank" rel="noopener">Receipt ${ic('ext')}</a>`:'')}</td></tr>`; };
  const M = Object.values(S.money).sort((a,b)=>(a.sort||0)-(b.sort||0));
  const sel = (m,f,opts) => `<select class="cellin" data-f="${f}" aria-label="${f}">${[...new Set([...opts,m[f]||''])].map(c=>`<option ${m[f]===c?'selected':''}>${esc(c)}</option>`).join('')}</select>`;
  const be = {...BE_DEF, ...(S.settings.breakeven?.value||{})};
  return `<div class="hd"><div><h1>Money</h1><p>What we owe, when it's due, and what's been paid. Subscriptions repeat by themselves when you mark them paid.</p></div><span class="sp"></span><button class="btn p" id="addLedger">${ic('plus')}Add payment</button></div>
  <div class="figs"><div class="card fig ${over.length?'hotfig':''}"><b class="num">${money(sum(over))}</b><span>${over.length?`Overdue · ${over.length} item${over.length>1?'s':''}`:'Nothing overdue'}</span></div><div class="card fig"><b class="num">${money(sum(soon))}</b><span>Due in the next 30 days</span></div><div class="card fig"><b class="num">${money(perMonth)}</b><span>Subscriptions per month · ${recur.length}</span></div><div class="card fig"><b class="num">${money(paidMonth)}</b><span>Paid this month</span></div></div>
  <div class="two"><section class="card"><div class="ch"><h2>Ledger · to pay</h2><span class="sp"></span><span class="small mute">${open.length} open</span></div>${open.length?`<div class="scroll"><table class="stack"><thead><tr><th>Item</th><th class="n">Amount</th><th>Due</th><th>Status</th><th>Owner</th><th></th></tr></thead><tbody>${open.map(row).join('')}</tbody></table></div>`:'<div class="empty"><b>All paid up</b>Add a bill, stipend, prize payout or subscription with Add payment.</div>'}
   ${paid.length?`<div class="ch" style="border-top:1px solid var(--line)"><h2>Paid</h2><span class="sp"></span>${L.filter(l=>l.status==='paid').length>8&&!ui.showAll.paid?`<button class="lnk" data-all="paid">Show all</button>`:''}</div><div class="scroll"><table class="stack"><tbody>${paid.map(row).join('')}</tbody></table></div>`:''}</section>
  <aside><section class="card"><div class="ch"><h2>Subscriptions</h2><span class="sp"></span><span class="small mute num">${money(perMonth)}/mo</span></div>${recur.length?`<ul class="pl">${recur.sort((a,b)=>pnum(b.amount)-pnum(a.amount)).map(l=>`<li data-ledger="${esc(l.id)}"><span style="flex:1"><b>${esc(l.item)}</b><br><span class="small mute">${esc(LREP.find(x=>x[0]===l.repeat)?.[1]||'')}${l.status!=='paid'&&l.due_date?' · next '+fd(l.due_date):''}</span></span><span class="num">${money(l.amount)}</span></li>`).join('')}</ul>`:'<div class="empty small">No subscriptions yet. Add one and set it to repeat.</div>'}</section>
  ${feat('budget')?`<section class="card" style="margin-top:16px"><div class="ch"><h2>Launch plan</h2></div><div style="padding:6px 0">${(()=>{const s=f=>M.filter(f).reduce((a,m)=>a+pnum(m.est),0);return[['Must-haves to launch',s(m=>m.cost_type==='One-time'&&m.pri==='Must-have')],['Planned monthly',s(m=>m.cost_type==='Monthly')],['Planned yearly',s(m=>m.cost_type==='Yearly')]].map(([k,v])=>`<div class="hbar" style="grid-template-columns:1fr auto"><span>${k}</span><span class="num">${money(v)}</span></div>`).join('')})()}</div></section>`:''}</aside></div>
  ${feat('budget')?`<section class="card" style="margin-top:20px"><div class="ch"><h2>Launch budget plan</h2><span class="sp"></span><button class="btn s" id="addMoney">${ic('plus')}Add line</button></div><div class="scroll"><table class="stack"><thead><tr><th>Item</th><th>Category</th><th class="n">Estimate</th><th>Type</th><th>Priority</th><th>Status</th><th class="n">Actual</th><th>Owner</th><th></th></tr></thead><tbody>
  ${M.map(m=>`<tr data-money="${esc(m.id)}"><td data-l="Item"><input class="cellin" data-f="item" value="${esc(m.item)}" aria-label="Item" style="min-width:170px">${m.notes?`<div class="small mute" style="padding:0 7px">${esc(m.notes)}</div>`:''}</td><td data-l="Category">${sel(m,'cat',CATS)}</td><td class="n" data-l="Estimate"><input class="cellin num" data-f="est" value="${esc(m.est??'')}" inputmode="decimal" aria-label="Estimate" style="width:90px"></td><td data-l="Type">${sel(m,'cost_type',['One-time','Monthly','Yearly'])}</td><td data-l="Priority">${sel(m,'pri',['Must-have','Nice-to-have','Can wait'])}</td><td data-l="Status">${sel(m,'status',['','Quoted','Ordered','Paid'])}</td><td class="n" data-l="Actual"><input class="cellin num" data-f="actual" value="${esc(m.actual??'')}" inputmode="decimal" aria-label="Actual" style="width:90px"></td><td data-l="Owner">${sel(m,'owner',['',...STAFF])}</td><td><button class="ib" data-mdel="${esc(m.id)}" aria-label="Delete ${esc(m.item)}" style="border-color:transparent;color:var(--ink3)"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></td></tr>`).join('')}
  </tbody></table></div></section>`:''}
  ${feat('breakeven')?`<section class="card" id="beCard" style="margin-top:20px;max-width:520px">${beHTML(be)}</section>`:''}`;
}
function ledgerDrawer(b,d) {
  const isNew = !S.ledger[d.id], l = S.ledger[d.id] || {id:d.id,item:'',payee:'',category:'Subscriptions',amount:'',due_date:addD(today(),7),repeat:'',status:'due',owner:myName(),method:'',notes:'',proof_url:''};
  $('#drKind').textContent = isNew ? 'New payment' : 'Payment'; $('#drDel').hidden = isNew;
  const st = lStatus(l);
  b.innerHTML = `<h2>${esc(l.item||'New payment')}</h2>${!isNew?`<div class="small mute">${st==='paid'?`Paid ${fd(l.paid_date)}`:st==='overdue'?`<span class="dn">Overdue since ${fd(l.due_date)}</span>`:`Due ${fd(l.due_date)}`}${l.repeat?` · repeats ${esc((LREP.find(x=>x[0]===l.repeat)||[])[1]||'').toLowerCase()}`:''}</div>${st!=='paid'?`<button class="btn p" data-pay="${esc(l.id)}" style="margin:14px 0 4px">Mark paid ${money(l.amount)}</button>`:`<button class="btn" data-unpay="${esc(l.id)}" style="margin:14px 0 4px">Mark as not paid</button>`}`:''}
  <form id="ledF" style="margin-top:14px"><div class="g2"><div style="grid-column:1/-1"><label class="l" for="lgI">What is it?</label><input class="f" id="lgI" value="${esc(l.item)}" placeholder="e.g. Canva Pro, Cam's prize split, LLC filing" required></div>
  <div><label class="l" for="lgA">Amount ($)</label><input class="f num" id="lgA" value="${esc(l.amount??'')}" inputmode="decimal" required></div><div><label class="l" for="lgD">Due date</label><input class="f" type="date" id="lgD" value="${esc(l.due_date||'')}"></div>
  <div><label class="l" for="lgR">Repeats</label><select class="f" id="lgR">${LREP.map(([k,v])=>`<option value="${k}" ${(l.repeat||'')===k?'selected':''}>${v}</option>`).join('')}</select></div><div><label class="l" for="lgC">Category</label><select class="f" id="lgC">${[...new Set([...LCAT,l.category].filter(Boolean))].map(c=>`<option ${l.category===c?'selected':''}>${esc(c)}</option>`).join('')}</select></div>
  <div><label class="l" for="lgP">Paid to</label><input class="f" id="lgP" value="${esc(l.payee||'')}" placeholder="Company or person"></div><div><label class="l" for="lgO">Who pays it</label><select class="f" id="lgO">${['',...STAFF].map(p=>`<option ${l.owner===p?'selected':''}>${p}</option>`).join('')}</select></div>
  <div><label class="l" for="lgM">Paid with</label><input class="f" id="lgM" value="${esc(l.method||'')}" placeholder="Business card, Venmo…"></div><div><label class="l" for="lgU">Receipt link</label><input class="f" id="lgU" value="${esc(l.proof_url||'')}" placeholder="https://"></div></div>
  <label class="l" for="lgN">Notes</label><textarea class="f" id="lgN" style="min-height:70px">${esc(l.notes||'')}</textarea>
  <button class="btn p" style="margin-top:14px">${isNew?'Add payment':'Save'}</button></form>
  <p class="small mute" style="margin-top:14px">Repeating payments: when this is marked paid, the next one is added automatically with the next due date.</p>`;
}

/* ---------- SETTINGS (admin) ---------- */
const FEAT_LIST = [
  ['budget','Launch budget plan','Show the launch budget table on Money.'],
  ['breakeven','Merch break-even calculator','Only useful if we pay for inventory up front. Off while merch runs through Fourthwall.'],
  ['launchBand','Launch countdown','The countdown band at the top of the Week page.'],
  ['discordPayments','Payments in the Monday Discord post','List overdue and upcoming payments in the weekly lookout.'],
  ['timeline','Timeline tab','Show the roadmap timeline in the menu.'],
  ['mediaKits','Creator media kits','Show Media kit buttons on creators.'],
  ['numbersCheck','Numbers check','Show the weekly social numbers check on Creators.'],
];
function vSettings() {
  if (!isAdmin()) return `<div class="card empty"><b>Settings are for admins</b>Ask Nosh if something needs changing.</div>`;
  const F = {...FEAT_DEF, ...(S.settings.features?.value||{})};
  const P = Object.values(S.profiles);
  return `<div class="hd"><div><h1>Settings</h1><p>Turn parts of the site on or off for everyone, and set who can change settings.</p></div></div>
  <div class="two c"><section class="card"><div class="ch"><h2>Features</h2></div><ul class="setl">${FEAT_LIST.map(([k,l,d])=>`<li><label class="sw2" for="ft_${k}"><span><b>${l}</b><span class="small mute">${d}</span></span><input type="checkbox" role="switch" id="ft_${k}" data-feat="${k}" ${F[k]?'checked':''}><i aria-hidden="true"></i></label></li>`).join('')}</ul></section>
  <aside><section class="card"><div class="ch"><h2>Team</h2><span class="sp"></span><span class="small mute">${P.length} signed in</span></div>${P.length?`<ul class="pl">${P.map(p=>`<li style="cursor:default;align-items:center">${av(p.name,26)}<span style="flex:1"><b>${esc(p.name)}</b></span><select class="f" data-role="${esc(p.id)}" aria-label="${esc(p.name)} role" style="width:auto;min-height:32px;padding:2px 8px;font-size:13px">${['Staff','Admin','Founder'].map(r=>`<option ${(p.role||'Staff')===r?'selected':''}>${r}</option>`).join('')}</select></li>`).join('')}</ul>`:'<div class="empty small">Nobody has signed in yet.</div>'}<p class="small mute" style="padding:0 18px 14px;margin:0">Admins and the founder can open Settings. New people are invited from Supabase.</p></section>
  <section class="card" style="margin-top:16px"><div class="ch"><h2>Launch date</h2></div><form id="launchF" style="padding:14px 18px;display:flex;gap:8px"><input class="f" type="date" id="launchD" value="${esc(launchDate())}"><button class="btn">Save</button></form></section></aside></div>`;
}
const launchDate = () => S.settings.launch?.value?.date || LAUNCH;
function beCalc(b) {
  const n = k => +b[k]||0;
  const pt = n('tee')-n('teeCost')-n('tee')*n('fee')/100-n('feeOrder'), ph = n('hoodie')-n('hoodieCost')-n('hoodie')*n('fee')/100-n('feeOrder');
  const pcs = n('tees')+n('hoodies')||1, avgP = (pt*n('tees')+ph*n('hoodies'))/pcs, avgS = (n('tee')*n('tees')+n('hoodie')*n('hoodies'))/pcs;
  const run = n('teeCost')*n('tees')+n('hoodieCost')*n('hoodies')+n('setup'), other = n('startup')-run;
  const beP = avgP>0 ? Math.ceil(other/avgP) : 0, pre = n('goal')/(1-n('tax')/100);
  return {pt,ph,avgP,run,other,beP,beS:beP*avgS,taxAmt:pre-n('goal'),extra:avgP>0?Math.ceil(pre/avgP):0};
}
function beHTML(b) {
  const r = beCalc(b);
  const I = [['tee','Tee price','$'],['hoodie','Hoodie price','$'],['teeCost','Tee cost (blank + print)','$'],['hoodieCost','Hoodie cost (blank + print)','$'],['fee','Card fee','%'],['feeOrder','Card fee per order','$'],['tees','Tees in first run',''],['hoodies','Hoodies in first run',''],['setup','Screen setup fee','$'],['startup','Total startup costs','$'],['tax','Tax set-aside on profit','%'],['goal','After-tax profit goal','$']];
  const O = [['Profit per tee',money(r.pt)],['Profit per hoodie',money(r.ph)],['Average profit per piece',money(r.avgP)],['First production run',money(r.run)],['Other costs to earn back',money(r.other)],['Pieces to break even',r.beP],['Sales to break even',money(r.beS)],['Tax to set aside for goal',money(r.taxAmt)],['Extra pieces for the goal',r.extra],['Total pieces to hit goal',r.beP+r.extra]];
  return `<div class="ch"><h2>Merch break-even</h2></div><div class="be">${I.map(([k,l,u])=>`<label for="be_${k}">${l}${u?` <span class="mute">(${u})</span>`:''}</label><input class="f num" id="be_${k}" data-be="${k}" value="${esc(b[k])}" inputmode="decimal">`).join('')}<hr>${O.map(([l,v],i)=>`<span${i===9?' style="font-weight:800"':''}>${l}</span><span class="res"${i===9?' style="font:700 22px Space Mono,monospace"':''}>${v}</span>`).join('')}</div>`;
}

/* ---------- CREATORS ---------- */
function statsFor(cid) {
  const out = {};
  for (const [k] of PLAT) {
    const L = Object.values(S.stats).filter(s=>s.creator_id===cid&&s.platform===k&&s.followers!=null).sort((a,b)=>a.day.localeCompare(b.day));
    if (!L.length) continue;
    const last = L[L.length-1], ref = L.filter(s=>s.day<=addD(last.day,-30)).pop() || (L.length>1?L[0]:null);
    const lastAvg = [...L].reverse().find(s=>s.avg_viewers!=null);
    out[k] = {last:+last.followers, day:last.day, src:last.source, prev:ref?+ref.followers:null, delta:ref?last.followers-ref.followers:0, pct:ref&&+ref.followers?(last.followers-ref.followers)/ref.followers*100:0, avg:lastAvg?+lastAvg.avg_viewers:null};
  }
  return out;
}
function spark(cid, w=84, h=24) {
  const by = {}; Object.values(S.stats).filter(s=>s.creator_id===cid&&s.followers!=null).forEach(s=>(by[s.platform]=by[s.platform]||[]).push(s));
  const L = Object.values(by).sort((a,b)=>b.length-a.length)[0]; if (!L || L.length<2) return '';
  L.sort((a,b)=>a.day.localeCompare(b.day)); const v = L.map(s=>+s.followers), mn = Math.min(...v), mx = Math.max(...v), r = mx-mn||1;
  const pts = v.map((y,i)=>`${(i/(v.length-1)*(w-2)+1).toFixed(1)},${(h-2-(y-mn)/r*(h-4)).toFixed(1)}`).join(' ');
  const up = v[v.length-1]>=v[0];
  return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-label="${up?'Growing':'Shrinking'}"><polyline points="${pts}" fill="none" stroke="${up?'var(--done)':'var(--block)'}" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
const links = c => [c.twitch&&[`https://www.twitch.tv/${twLogin(c.twitch)}`,'Twitch'], c.twitch&&[`https://twitchtracker.com/${twLogin(c.twitch)}`,'TwitchTracker'], c.youtube&&[`https://www.youtube.com/${ytHandle(c.youtube)}`,'YouTube'], c.tiktok&&[`https://www.tiktok.com/@${String(c.tiktok).replace(/^@/,'')}`,'TikTok'], c.x&&[`https://x.com/${String(c.x).replace(/^@/,'')}`,'X'], c.instagram&&[`https://www.instagram.com/${String(c.instagram).replace(/^@/,'')}`,'Instagram']].filter(Boolean);
function vCreators() {
  const C = Object.values(S.creators).filter(c=>!c.is_brand&&c.status==='Signed').sort((a,b)=>a.name.localeCompare(b.name));
  const scouted = Object.values(S.creators).filter(c=>!c.is_brand&&c.status!=='Signed'&&c.status!=='Passed').length;
  const brand = Object.values(S.creators).find(c=>c.is_brand);
  const SX = Object.fromEntries(C.map(c=>[c.id,statsFor(c.id)])), B = brand ? statsFor(brand.id) : {};
  const T = PLAT.map(([k])=>C.reduce((a,c)=>a+(SX[c.id][k]?.last||0),0)), all = T.reduce((a,b)=>a+b,0);
  const signedIds = new Set(C.map(c=>c.id));
  const dates = [...new Set(Object.values(S.stats).filter(s=>signedIds.has(s.creator_id)).map(s=>s.day))].sort();
  const lastAuto = Object.values(S.stats).filter(s=>s.source&&s.source!=='manual'&&s.source!=='import').sort((a,b)=>b.day.localeCompare(a.day))[0];
  return `<div class="hd"><div><h1>Creators</h1><p>Our signed roster. ${scouted?`<a href="#recruit" data-rtab="creators" style="color:var(--acc-ink);font-weight:700">${scouted} scouted creator${scouted>1?'s':''} on Recruiting</a>. `:''}${lastAuto?`Twitch, YouTube and most TikTok numbers update every morning (last ${fd(lastAuto.day)}). Instagram and X go through Numbers check.`:'Twitch, YouTube and most TikTok numbers fill in each morning. Instagram and X go through Numbers check.'}</p></div><span class="sp"></span>${feat('numbersCheck')?`<a class="btn" href="#numbers">Numbers check${(n=>n?` <span class="chip stp st-roadblock">${n}</span>`:'')(numberRows().filter(r=>r.stale).length)}</a>`:''}${brand?`<button class="btn" data-creator="${esc(brand.id)}">@sevenhillsgg</button>`:''}<button class="btn p" data-add="creator">${ic('plus')}Add</button></div>
  ${!C.length ? `<section class="card firstsign">${SEVEN}<div><h2 class="disp">Sign your first creator</h2><p class="mute">Creators you're scouting live on Recruiting with their numbers tracked from day one. Set one to <b>Signed</b> and their growth starts showing here.</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><a class="btn p" href="#recruit" data-rtab="creators">See scouted creators${scouted?` <span class="mono">${scouted}</span>`:''}</a><button class="btn" data-add="creator">${ic('plus')}Add a creator</button></div></div></section>
  ${brand?`<section class="card" style="margin-top:20px"><div class="ch"><h2>@sevenhillsgg</h2><span class="sp"></span><a class="small" href="#numbers" style="color:var(--acc-ink);font-weight:800">Update numbers</a></div><div style="padding:6px 0 12px">${PLAT.filter(([k])=>B[k]).map(([k,l,col])=>`<div class="hbar" style="--pc:${col}"><span>${l}</span><span class="num">${cnum(B[k].last)}</span><span class="small ${B[k].delta>=0?'up':'dn'}" style="text-align:right">${B[k].prev!=null?(B[k].delta>=0?'+':'')+cnum(B[k].delta):''}</span></div>`).join('')||'<div class="empty small">Brand numbers appear after the first update.</div>'}</div></section>`:''}` : `
  <div class="plat"><div class="card hero"><span>Total roster reach</span><b class="num">${cnum(all)}</b><span>${C.length} creators</span></div>${PLAT.map((p,i)=>[p,i]).filter(([p,i])=>T[i]>0).map(([[k,l,col],i])=>{const d=C.reduce((a,c)=>a+(SX[c.id][k]?.delta||0),0);return`<div class="card"><span><span class="dot" style="background:${col}"></span>${l}</span><b class="num">${cnum(T[i])}</b>${d?`<em class="${d>0?'up':'dn'}">${d>0?'+':''}${cnum(d)} in 30 days</em>`:'<em class="mute" style="font-weight:600">no change yet</em>'}</div>`}).join('')}</div>
  <div class="two c"><section class="card"><div class="ch"><h2>Roster growth</h2><span class="sp"></span><span class="small mute">signed creators, total followers</span></div><div style="padding:10px 14px 14px">${dates.length>1?'<svg class="chart" id="growth" role="img" aria-label="Total follower growth"></svg>':`<div class="empty small"><b>${C.length?'The trend starts with the second day of numbers':'Growth shows here once creators are signed'}</b>${C.length?`Numbers from ${dates[0]?fd(dates[0]):'the first update'} are saved. Each daily update adds a point here.`:'Scouted creators are tracked on Recruiting until they sign.'}</div>`}</div></section>
  <section class="card"><div class="ch"><h2>Platform split</h2></div><div style="padding:8px 0">${PLAT.map(([k,l,col],i)=>`<div class="hbar" style="--pc:${col}"><span>${l}</span><i style="width:${all?T[i]/all*100:0}%"></i><span class="num" style="text-align:right">${all?Math.round(T[i]/all*100):0}%</span></div>`).join('')}</div>
  <div class="ch" style="border-top:1px solid var(--line)"><h2>@sevenhillsgg</h2></div><div style="padding:6px 0 12px">${PLAT.filter(([k])=>B[k]).map(([k,l,col])=>`<div class="hbar" style="--pc:${col}"><span>${l}</span><span class="num" style="font-weight:800">${cnum(B[k].last)}</span><span class="small ${B[k].delta>=0?'up':'dn'}" style="text-align:right">${B[k].prev!=null?(B[k].delta>=0?'+':'')+cnum(B[k].delta):''}</span></div>`).join('')||'<div class="empty small">Brand numbers appear after the first daily update.</div>'}</div></section></div>
  <section class="card" style="margin-top:20px"><div class="ch"><h2>Roster</h2><span class="sp"></span><span class="small mute">Click a creator for numbers, links and notes</span></div><div class="scroll"><table class="stack"><thead><tr><th>Creator</th><th>Status</th><th class="n">Twitch</th><th class="n">Avg viewers</th><th class="n">YouTube</th><th class="n">Ratio</th><th>Trend</th><th>Updated</th><th></th></tr></thead><tbody>
  ${C.map(c=>{const X=SX[c.id];const tw=X.twitch;const ratio=tw&&tw.avg&&tw.last?(tw.avg/tw.last*100):null;return`<tr class="click" data-creator="${esc(c.id)}" tabindex="0"><td data-l="Creator"><span class="cr"><span class="av" style="background:${esc(c.color||'#c6bdf6')}">${esc(ini(c.name))}</span><span><b>${esc(c.name)}</b><br><span class="small mute">${esc([c.twitch&&'twitch.tv/'+twLogin(c.twitch),c.games].filter(Boolean).join(' · '))}</span></span></span></td><td data-l="Status"><span class="chip">${esc(c.status)}</span></td>
  <td class="n" data-l="Twitch">${tw?`<b class="num">${cnum(tw.last)}</b>${tw.prev!=null?`<br><span class="small ${tw.delta>=0?'up':'dn'}">${tw.delta>=0?'↑':'↓'} ${cnum(Math.abs(tw.delta))} (${tw.pct.toFixed(1)}%)</span>`:''}`:'<span class="mute">—</span>'}</td><td class="n num" data-l="Avg viewers">${tw?.avg??'—'}</td><td class="n" data-l="YouTube">${X.youtube?`<b class="num">${cnum(X.youtube.last)}</b>`:'<span class="mute">—</span>'}</td><td class="n num" data-l="Ratio">${ratio!=null?ratio.toFixed(1)+'%':'—'}</td><td data-l="Trend">${spark(c.id)||'<span class="mute small">—</span>'}</td><td data-l="Updated" class="small mute mono">${tw?fd(tw.day):''}${tw?.src?` <span class="src">${tw.src==='manual'?'typed':tw.src==='import'?'sheet':'auto'}</span>`:''}</td><td>${feat('mediaKits')?`<a class="btn s" href="#kit/${encodeURIComponent(c.id)}">Media kit</a>`:''}</td></tr>`}).join('')}
  </tbody></table></div></section>`}`;
}
function drawGrowth() {
  const svg = $('#growth'); if (!svg) return;
  const brand = Object.values(S.creators).find(c=>c.is_brand);
  const signed = new Set(Object.values(S.creators).filter(c=>!c.is_brand&&c.status==='Signed').map(c=>c.id));
  const P = Object.values(S.stats).filter(s=>signed.has(s.creator_id)&&s.followers!=null);
  const dates = [...new Set(P.map(s=>s.day))].sort(), latest = {};
  const pts = dates.map(d=>{P.filter(s=>s.day===d).forEach(s=>latest[s.creator_id+'|'+s.platform]=+s.followers);return[d,Object.values(latest).reduce((a,b)=>a+b,0)]});
  const W = svg.clientWidth||600, H = 230, pl = 50, pb = 26, pt = 12;
  const mn = Math.min(...pts.map(p=>p[1])), mx = Math.max(...pts.map(p=>p[1])), pad = (mx-mn)||mx*.1||1, lo = mn-pad*.15, hi = mx+pad*.1;
  const X = i => pl+(W-pl-12)*(pts.length>1?i/(pts.length-1):.5), Y = v => pt+(H-pt-pb)*(1-(v-lo)/(hi-lo||1));
  const line = pts.map((p,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(' ');
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  svg.innerHTML = [0,.5,1].map(f=>lo+(hi-lo)*f).map(v=>`<line x1="${pl}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${pl-8}" y="${Y(v)+4}" text-anchor="end" font-size="11" fill="var(--ink3)">${cnum(v)}</text>`).join('')
    + `<path d="${line} L${X(pts.length-1)} ${H-pb} L${X(0)} ${H-pb}Z" fill="var(--acc)" opacity=".14"/><path d="${line}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round"/>`
    + pts.map((p,i)=>(i===0||i===pts.length-1)?`<text x="${X(i)}" y="${H-6}" text-anchor="${i===0?'start':'end'}" font-size="11" fill="var(--ink3)">${fd(p[0])}</text>`:'').join('');
}
function creatorDrawer(b,d) {
  const isNew = !S.creators[d.id];
  const c = S.creators[d.id] || {id:d.id,name:'',status:ui.route==='creators'?'Signed':'Not Contacted',color:PALETTE[Object.keys(S.creators).length%PALETTE.length]};
  $('#drKind').textContent = c.is_brand ? 'Brand account' : isNew ? 'New creator' : 'Creator'; $('#drDel').hidden = isNew || c.is_brand;
  const H = statsFor(c.id), L = links(c);
  b.innerHTML = `<h2>${esc(c.name||'New creator')}</h2>${!isNew?`<div class="small mute">${esc(c.status)}${c.local==='Yes'?' · Cincinnati local':''}${c.games?' · '+esc(c.games):''}</div>`:''}
  ${L.length||(!isNew&&!c.is_brand&&feat('mediaKits'))?`<div class="linkbox">${!isNew&&!c.is_brand&&feat('mediaKits')?`<a class="btn s p" href="#kit/${encodeURIComponent(c.id)}" data-close>Media kit</a>`:''}${L.map(([u,l])=>`<a class="btn s" href="${esc(u)}" target="_blank" rel="noopener">${esc(l)} ${ic('ext')}</a>`).join('')}</div>`:''}
  ${!isNew?`<div class="sec">Numbers</div>${PLAT.filter(([k])=>H[k]).map(([k,l,col])=>`<div class="hbar" style="--pc:${col};padding:5px 0;grid-template-columns:90px 1fr auto"><span>${l}</span><span class="num" style="font-weight:800">${cnum(H[k].last)} followers${H[k].avg!=null?` · ${H[k].avg} avg viewers`:''}</span><span class="small ${H[k].delta>=0?'up':'dn'}">${H[k].prev!=null?(H[k].delta>=0?'+':'')+cnum(H[k].delta):fd(H[k].day)}</span></div>`).join('')||'<p class="small mute">No numbers yet. They arrive with the next daily update.</p>'}
  <details style="margin-top:10px"><summary class="small" style="cursor:pointer;font-weight:700">Type numbers in by hand</summary><form id="logF" style="margin-top:10px"><div class="g2">${PLAT.map(([k,l])=>`<div><label class="l" for="lg_${k}">${l} followers</label><input class="f num" id="lg_${k}" inputmode="numeric" placeholder="${H[k]?H[k].last:''}"></div>`).join('')}</div><button class="btn p s">Save numbers</button></form></details>`:''}
  <div class="sec">Profile</div>
  <form id="crF"><div class="g2">
  ${isNew?`<div style="grid-column:1/-1"><label class="l" for="cU">Username</label><input class="f" id="cU" placeholder="e.g. jerznetwork" autocomplete="off" autocapitalize="off"><div class="small mute" style="margin-top:5px">Fills in every platform below. Change any that differ.</div></div>`:''}
  <div style="grid-column:1/-1"><label class="l" for="cN">Display name</label><input class="f" id="cN" value="${esc(c.name)}" placeholder="Shown on the site" required></div>
  ${SOC.map(([k,l,id])=>handleRow(k,l,id,k==='twitch'?twLogin(c.twitch):k==='youtube'?(c.youtube||''):cleanH(c[k]))).join('')}
  ${c.is_brand?'':`<div><label class="l" for="cS">Status</label><select class="f" id="cS">${PIPE.map(p=>`<option ${c.status===p?'selected':''}>${p}</option>`).join('')}</select></div>
  <div><label class="l" for="cG">Main games</label><input class="f" id="cG" value="${esc(c.games||'')}"></div><div><label class="l" for="cT">Content type</label><input class="f" id="cT" value="${esc(c.content_type||'')}"></div>
  <div><label class="l" for="cSc">Stream schedule</label><input class="f" id="cSc" value="${esc(c.schedule||'')}"></div><div><label class="l" for="cL">Cincinnati local</label><select class="f" id="cL">${['','Yes','No'].map(x=>`<option ${c.local===x?'selected':''}>${x}</option>`).join('')}</select></div>
  <div><label class="l" for="cO">Owner</label><select class="f" id="cO">${['',...STAFF].map(p=>`<option ${c.owner===p?'selected':''}>${p}</option>`).join('')}</select></div><div><label class="l" for="cCol">Colour</label><input class="f" type="color" id="cCol" value="${esc(c.color||'#805ff6')}" style="padding:3px"></div>`}</div>
  ${c.is_brand?'':`<label class="l" for="cBio">Media kit bio (partners see this)</label><textarea class="f" id="cBio" style="min-height:70px" placeholder="One or two lines on who they are and why their audience matters.">${esc(c.bio||'')}</textarea><label class="l" for="cNo" style="margin-top:12px">Internal notes</label><textarea class="f" id="cNo">${esc(c.notes||'')}</textarea>`}<button class="btn p" style="margin-top:14px">${isNew?'Add creator':'Save profile'}</button></form>`;
}

const SOC = [['twitch','Twitch','cTw'],['x','X','cX'],['instagram','Instagram','cIg'],['youtube','YouTube','cYt'],['tiktok','TikTok','cTk']];
const socUrl = (k,u) => { u = String(u||'').trim(); if (!u) return ''; if (/^https:\/\//.test(u)) return u; const h = u.replace(/^@/,''); return {twitch:`https://www.twitch.tv/${twLogin(h)}`, x:`https://x.com/${h}`, instagram:`https://www.instagram.com/${h}/`, youtube:`https://www.youtube.com/${ytHandle(h)}`, tiktok:`https://www.tiktok.com/@${h}`}[k]; };
function handleRow(k,l,id,v) {
  const u = socUrl(k,v);
  return `<div><label class="l" for="${id}">${l}</label><div style="display:flex;gap:6px"><input class="f" id="${id}" data-soc="${k}" value="${esc(v||'')}" placeholder="username" autocomplete="off" autocapitalize="off"><a class="btn s" id="o_${id}" href="${esc(u||'#')}" target="_blank" rel="noopener" aria-label="Open ${l}" style="flex:none;min-height:40px;${u?'':'visibility:hidden'}">${ic('ext')}</a></div>${k==='twitch'?`<div class="small mute" id="twPrev" style="margin-top:5px">${v?`<a href="https://twitchtracker.com/${esc(twLogin(v))}" target="_blank" rel="noopener" style="color:var(--acc-ink);font-weight:700">twitchtracker.com/${esc(twLogin(v))}</a>`:'TwitchTracker link fills in from this'}</div>`:''}</div>`;
}
function syncSoc(inp) {
  const k = inp.dataset.soc, a = document.getElementById('o_'+inp.id), u = socUrl(k, inp.value);
  if (a) { a.href = u || '#'; a.style.visibility = u ? 'visible' : 'hidden'; }
  if (k==='twitch' && $('#twPrev')) { const l = twLogin(inp.value); $('#twPrev').innerHTML = l ? `<a href="https://twitchtracker.com/${esc(l)}" target="_blank" rel="noopener" style="color:var(--acc-ink);font-weight:700">twitchtracker.com/${esc(l)}</a>` : 'TwitchTracker link fills in from this'; }
}

/* ---------- shared text helpers ---------- */
const URL_RE = /\bhttps?:\/\/[^\s<>"']+[^\s<>"'.,;:!?)\]]/gi;
const urlsIn = s => [...new Set(String(s||'').match(URL_RE) || [])];
// escape, then make links clickable and highlight @names
const richText = s => esc(s).replace(/\bhttps?:\/\/[^\s<]+[^\s<.,;:!?)\]]/gi, u => `<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https?:\/\/(www\.)?/,'').slice(0,60)}${u.length>68?'…':''}</a>`)
  .replace(/(^|\s)@([A-Za-z]+)/g, (m,a,n) => STAFF.includes(n[0].toUpperCase()+n.slice(1).toLowerCase()) || n.toLowerCase()==='everyone' ? `${a}<b class="men">@${n}</b>` : m);
// keep only safe formatting from pasted or saved doc HTML
const DOC_TAGS = new Set(['P','BR','B','STRONG','I','EM','U','S','H2','H3','UL','OL','LI','A','BLOCKQUOTE','CODE','PRE','HR']);
function cleanHTML(html) {
  const doc = new DOMParser().parseFromString(`<div>${html||''}</div>`, 'text/html'), root = doc.body.firstChild;
  (function walk(node) {
    for (const el of [...node.childNodes]) {
      if (el.nodeType === 3) continue;
      if (el.nodeType !== 1 || /^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|META|LINK|TITLE|SVG|IMG|VIDEO|AUDIO|FORM|INPUT|BUTTON|SELECT|TEXTAREA)$/.test(el.tagName)) { el.remove(); continue; }
      walk(el);
      let tag = el.tagName;
      if (tag==='H1') tag = 'H2'; if (/^H[4-6]$/.test(tag)) tag = 'H3'; if (tag==='DIV'||tag==='SECTION'||tag==='ARTICLE') tag = 'P';
      if (!DOC_TAGS.has(tag)) { el.replaceWith(...el.childNodes); continue; }
      const href = tag==='A' ? (el.getAttribute('href')||'') : '';
      const n = doc.createElement(tag); n.append(...el.childNodes);
      if (tag==='A') { if (/^(https?:|mailto:)/i.test(href)) n.setAttribute('href', href); else { el.replaceWith(...n.childNodes); continue; } }
      el.replaceWith(n);
    }
  })(root);
  // turn bare URLs in text into links
  const tw = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT), texts = [];
  while (tw.nextNode()) if (!tw.currentNode.parentElement.closest("a") && /https?:\/\//i.test(tw.currentNode.data)) texts.push(tw.currentNode);
  URL_RE.lastIndex = 0;
  for (const t of texts) {
    const frag = doc.createDocumentFragment(); let last = 0; const s = t.data;
    s.replace(URL_RE, (u, i) => { frag.append(s.slice(last, i)); const a = doc.createElement('a'); a.href = u; a.textContent = u; frag.append(a); last = i + u.length; return u; });
    frag.append(s.slice(last)); t.replaceWith(frag);
  }
  return root.innerHTML;
}
const docText = html => { const d = document.createElement('div'); d.innerHTML = cleanHTML(html).replace(/<\/(p|h2|h3|li|blockquote|pre)>|<br>/g,'$& '); return d.textContent.replace(/\s+/g,' ').trim(); };
const docLinks = html => { const d = document.createElement('div'); d.innerHTML = cleanHTML(html); return [...d.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')); };
const textToDoc = s => String(s||'').split(/\n{2,}/).map(p=>`<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join('');
// "Title - https://…", "Title https://…" or just a URL, one per line
function parseLinks(text) {
  const out = [];
  for (const line of String(text||'').split(/\n/)) {
    const us = line.match(URL_RE); if (!us) continue;
    if (us.length > 1) { us.forEach(u => out.push({t:'', u})); continue; }
    const u = us[0], t = line.replace(u,'').replace(/[\s\-–—:|•*·]+$/,'').replace(/^[\s\-–—:|•*·\d.)]+/,'').trim();
    out.push({t, u});
  }
  return out;
}
const linkName = l => l.t || (SITE(l.u) ? `${SITE(l.u)} · ${host(l.u)}` : host(l.u) || l.u);

/* ---------- NOTES ---------- */
const isUrl = v => /^https?:\/\/\S+$/i.test(String(v||'').trim());
const host = u => { try { return new URL(u).hostname.replace(/^www\./,''); } catch { return ''; } };
const SITE = h => /docs\.google\.com\/spreadsheets/.test(h)?'Sheet':/docs\.google\.com\/document/.test(h)?'Doc':/docs\.google\.com\/presentation/.test(h)?'Slides':/drive\.google/.test(h)?'Drive':/claude\.ai/.test(h)?'Claude':/canva\.com/.test(h)?'Canva':/discord/.test(h)?'Discord':/twitch\.tv/.test(h)?'Twitch':/youtube|youtu\.be/.test(h)?'YouTube':/x\.com|twitter/.test(h)?'X':/instagram/.test(h)?'Instagram':/tiktok/.test(h)?'TikTok':/github/.test(h)?'GitHub':/figma/.test(h)?'Figma':/faceit/.test(h)?'FACEIT':/start\.gg/.test(h)?'start.gg':/notion/.test(h)?'Notion':'';
const NKIND = [['note','Quick note'],['doc','Doc'],['links','Link list']];
const kindOf = n => n.kind==='doc'||n.kind==='links' ? n.kind : 'note';
const EDIT_I = '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/></svg>';
function noteCard(n) {
  const k = kindOf(n), h = n.url ? host(n.url) : '';
  const badge = k==='doc' ? 'Doc' : k==='links' ? `${(n.links||[]).length} links` : n.url ? (SITE(n.url) || h.split('.')[0]) : 'Note';
  const head = `<div class="nh"><span class="nbadge mono">${esc(badge)}</span>${n.area?tagChip(n.area):''}<span class="sp"></span>
    <button class="ib sm" data-npin="${esc(n.id)}" aria-pressed="${!!n.pinned}" aria-label="${n.pinned?'Unpin':'Pin'} ${esc(n.title||'note')}" title="${n.pinned?'Unpin':'Pin to top'}"><svg viewBox="0 0 24 24"><path d="${NAVI.notes}"/></svg></button>
    <button class="ib sm" data-nedit="${esc(n.id)}" aria-label="${k==='note'?'Edit':'Open'} ${esc(n.title||'note')}" title="${k==='note'?'Edit':'Open'}">${EDIT_I}</button></div>`;
  const foot = copy => `<div class="nf small mute"><span>${esc(n.updated_by||n.created_by||'')}${n.updated_at||n.created_at?' · '+ago(n.updated_at||n.created_at):''}</span><span class="sp"></span>${copy}</div>`;
  let mid = '', copy = '';
  if (k==='links') {
    const L = n.links||[];
    mid = `<button class="nt lnk" data-nedit="${esc(n.id)}" style="text-align:left">${esc(n.title||'Link list')}</button><ul class="nlinks">${L.slice(0,6).map(l=>`<li><a href="${esc(l.u)}" target="_blank" rel="noopener"><span class="nbadge mono">${esc(SITE(l.u)||'Link')}</span>${esc(linkName(l))}</a></li>`).join('')}</ul>${L.length>6?`<button class="lnk small" data-nedit="${esc(n.id)}">+${L.length-6} more</button>`:''}`;
    copy = `<button class="lnk" data-ncopy="${esc(L.map(l=>`${linkName(l)} — ${l.u}`).join('\n'))}">Copy all</button>`;
  } else if (k==='doc') {
    const txt = docText(n.doc), lc = docLinks(n.doc).length;
    mid = `<button class="nt lnk" data-nedit="${esc(n.id)}" style="text-align:left">${esc(n.title||'Untitled doc')}</button>${txt?`<p class="nb">${esc(txt.slice(0,220))}${txt.length>220?'…':''}</p>`:''}${lc?`<span class="small mute">${lc} link${lc>1?'s':''} inside</span>`:''}`;
    copy = `<button class="lnk" data-nedit="${esc(n.id)}">Open</button>`;
  } else {
    mid = `${n.url?`<a class="nt" href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.title||h)} ${ic('ext')}</a><span class="small mute nurl">${esc(h)}</span>`:`<b class="nt">${esc(n.title||'Untitled note')}</b>`}${n.body?`<p class="nb">${richText(n.body)}</p>`:''}`;
    copy = n.url ? `<button class="lnk" data-ncopy="${esc(n.url)}">Copy link</button>` : `<button class="lnk" data-ncopy="${esc(n.body||n.title)}">Copy</button>`;
  }
  return `<article class="note k-${k}${n.pinned?' pinned':''}" style="--tc:${tagColor(n.area||'Ops')}">${head}${mid}${foot(copy)}</article>`;
}
function vNotes() {
  const q = (ui.nq||'').toLowerCase();
  const hay = n => [n.title,n.body,n.url,n.area,docText(n.doc),...(n.links||[]).flatMap(l=>[l.t,l.u])].join(' ').toLowerCase();
  const all = Object.values(S.notes).filter(n => (!ui.narea || n.area===ui.narea) && (!q || hay(n).includes(q)))
    .sort((a,b)=>(a.sort||0)-(b.sort||0) || ts(b.updated_at||b.created_at)-ts(a.updated_at||a.created_at));
  const pinned = all.filter(n=>n.pinned), rest = all.filter(n=>!n.pinned);
  const areas = [...new Set(Object.values(S.notes).map(n=>n.area).filter(Boolean))];
  return `<div class="hd"><div><h1>Notes</h1><p>Links, docs and quick notes the whole team needs. Paste several links at once and they're saved as one list.</p></div><span class="sp"></span><button class="btn" data-nnew="links">${ic('plus')}Link list</button><button class="btn p" data-nnew="doc">${ic('plus')}New doc</button></div>
  <form id="nqF" class="card qadd"><textarea class="f" id="nIn" rows="1" placeholder="Paste links or type a note" aria-label="New link or note" autocomplete="off"></textarea><select class="f" id="nArea" aria-label="Area"><option value="">Area</option>${Object.keys(TAGS).map(t=>`<option>${t}</option>`).join('')}</select><label class="pinchk"><input type="checkbox" id="nPin"> Pin</label><button class="btn p">Add</button></form>
  <div class="fbar" style="margin-top:14px"><input class="f" id="nq" placeholder="Search notes, docs and links" value="${esc(ui.nq||'')}" aria-label="Search notes"><div class="tagbar" style="margin:0" role="group" aria-label="Filter by area"><button class="chip" data-narea="" aria-pressed="${!ui.narea}">All</button>${areas.map(a=>`<button class="chip tag" style="--tc:${tagColor(a)}" data-narea="${esc(a)}" aria-pressed="${ui.narea===a}"><span class="dot"></span>${esc(a)}</button>`).join('')}</div></div>
  ${pinned.length?`<h2 class="nsec mono">Pinned · ${pinned.length}</h2><div class="notes">${pinned.map(noteCard).join('')}</div>`:''}
  ${rest.length?`<h2 class="nsec mono">${pinned.length?'Everything else':'All notes'} · ${rest.length}</h2><div class="notes">${rest.map(noteCard).join('')}</div>`:''}
  ${all.length?'':`<div class="card empty"><b>${q||ui.narea?'Nothing matches':'No notes yet'}</b>${q||ui.narea?'Try another search or area.':'Paste a link above to add the first one.'}</div>`}`;
}
// the drawer edits a draft (ui.nd) so switching type or a live update never loses typing
function noteDraft(id, kind) {
  const n = S.notes[id];
  ui.nd = n ? {...n, links:(n.links||[]).map(l=>({...l})), kind:kindOf(n)} : {id, title:'', body:'', url:'', doc:'', links:[], area:'', pinned:false, kind:kind||'note'};
  ui.ndLogged = false;
}
function convertDraft(to) {
  const d = ui.nd, from = d.kind; if (from===to) return;
  if (from==='doc') { const ed = $('#ntDoc'); if (ed) d.doc = cleanHTML(ed.innerHTML); }
  const text = from==='doc' ? docText(d.doc) : d.body||'';
  const links = from==='links' ? d.links : from==='doc' ? (()=>{ const x = document.createElement('div'); x.innerHTML = cleanHTML(d.doc); return [...x.querySelectorAll('a[href]')].map(a=>({t: a.textContent.trim()===a.getAttribute('href') ? '' : a.textContent.trim(), u:a.getAttribute('href')})); })() : [...(d.url?[{t:d.title,u:d.url}]:[]), ...parseLinks(d.body)];
  if (to==='doc') d.doc = d.doc && from!=='doc' ? d.doc : (from==='links' ? `<ul>${links.map(l=>`<li><a href="${esc(l.u)}">${esc(linkName(l))}</a></li>`).join('')}</ul>` : (d.url?`<p><a href="${esc(d.url)}">${esc(d.url)}</a></p>`:'') + textToDoc(d.body));
  if (to==='links') d.links = links.length ? links : [{t:'',u:''}];
  if (to==='note') { d.body = from==='links' ? links.map(l=>`${linkName(l)} ${l.u}`).join('\n') : text; d.url = d.url || ''; }
  d.kind = to;
}
function noteDrawer(b,d) {
  if (!ui.nd || ui.nd.id!==d.id) noteDraft(d.id, d.nk); else if ($('#noteF')) readDraft();
  const n = ui.nd, isNew = !S.notes[d.id], k = n.kind;
  $('#dr').classList.toggle('wide', k!=='note');
  $('#drKind').textContent = (isNew?'New ':'') + (NKIND.find(x=>x[0]===k)||[])[1].toLowerCase(); $('#drDel').hidden = isNew;
  const meta = `<div class="g2" style="margin-top:12px"><div><label class="l" for="ntA">Area</label><select class="f" id="ntA">${['',...new Set([...Object.keys(TAGS),n.area].filter(Boolean))].map(t=>`<option value="${esc(t)}" ${n.area===t?'selected':''}>${t?esc(t):'None'}</option>`).join('')}</select></div><div><label class="l">&nbsp;</label><label class="pinchk" style="min-height:40px"><input type="checkbox" id="ntP" ${n.pinned?'checked':''}> Pinned to top</label></div></div>`;
  const kinds = `<div class="seg" role="group" aria-label="Type" style="margin-bottom:14px">${NKIND.map(([v,l])=>`<button type="button" data-nkind="${v}" aria-pressed="${k===v}">${l}</button>`).join('')}</div>`;
  const title = `<input class="f ntitle" id="ntT" value="${esc(n.title)}" placeholder="${k==='doc'?'Untitled doc':k==='links'?'Name this list':'Title'}" aria-label="Title">`;
  let body = '';
  if (k==='doc') {
    const T = [['bold','B','Bold'],['italic','<i>I</i>','Italic'],['underline','<u>U</u>','Underline'],['h2','H2','Heading'],['h3','H3','Subheading'],['p','¶','Normal text'],['insertUnorderedList','•','Bulleted list'],['insertOrderedList','1.','Numbered list'],['blockquote','❝','Quote'],['link','🔗','Add link'],['removeFormat','⌫','Clear formatting']];
    body = `<div class="dtool" role="toolbar" aria-label="Formatting">${T.map(([c,l,t])=>`<button type="button" data-fmt="${c}" title="${t}" aria-label="${t}">${l}</button>`).join('')}<span class="sp"></span><span class="small mute" id="docSaved">${isNew?'':'Saves as you type'}</span></div>
    <div class="doced" id="ntDoc" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Doc" data-ph="Write, or paste text and links. Links become clickable on their own.">${cleanHTML(n.doc)}</div>
    <p class="small mute" style="margin:6px 2px 0">Tip: Ctrl/⌘-click a link to open it. Ctrl/⌘+S saves.</p>`;
  } else if (k==='links') {
    const L = n.links.length ? n.links : [{t:'',u:''}];
    body = `<div class="ltab" role="table" aria-label="Links"><div class="lr lh" role="row"><span>#</span><span>Name</span><span>Link</span><span></span></div>${L.map((l,i)=>`<div class="lr" role="row"><span class="mono small mute">${i+1}</span><input class="f" data-li="${i}" data-lf="t" value="${esc(l.t)}" placeholder="${esc(l.u?linkName({u:l.u}):'Name')}" aria-label="Name ${i+1}"><input class="f" data-li="${i}" data-lf="u" value="${esc(l.u)}" placeholder="https://" aria-label="Link ${i+1}" inputmode="url"><span class="lra">${l.u?`<a class="ib sm" href="${esc(l.u)}" target="_blank" rel="noopener" aria-label="Open link ${i+1}">${ic('ext')}</a>`:''}<button type="button" class="ib sm" data-lrm="${i}" aria-label="Remove row ${i+1}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></span></div>`).join('')}</div>
    <button type="button" class="btn s" id="lAdd" style="margin-top:8px">${ic('plus')}Add row</button>
    <details class="lpaste" ${n.links.length<2?'open':''}><summary class="small" style="font-weight:800;cursor:pointer;margin-top:14px">Paste many links at once</summary><textarea class="f" id="lBulk" rows="5" placeholder="One per line, like:&#10;Roadmap - https://docs.google.com/…&#10;https://twitch.tv/sevenhillsgg"></textarea><button type="button" class="btn s" id="lBulkB" style="margin-top:6px">Add these</button></details>`;
  } else {
    body = `<label class="l" for="ntU">Link (optional)</label><input class="f" id="ntU" value="${esc(n.url)}" placeholder="https://" style="margin-bottom:12px"><label class="l" for="ntB">Note</label><textarea class="f" id="ntB" style="min-height:140px">${esc(n.body)}</textarea>`;
  }
  b.innerHTML = `${kinds}<form id="noteF">${title}${body}${meta}<button class="btn p">${isNew?'Add':'Save'}</button></form>`;
}
function readDraft() {
  const d = ui.nd; if (!d) return d;
  if ($('#ntT')) d.title = $('#ntT').value.trim();
  if ($('#ntA')) d.area = $('#ntA').value; if ($('#ntP')) d.pinned = $('#ntP').checked;
  if ($('#ntU')) d.url = $('#ntU').value.trim(); if ($('#ntB')) d.body = $('#ntB').value;
  if ($('#ntDoc')) d.doc = cleanHTML($('#ntDoc').innerHTML);
  return d;
}
function saveDraft(quiet) {
  const d = readDraft(); if (!d) return false; const prev = S.notes[d.id];
  if (d.kind==='links') d.links = d.links.map(l=>({t:(l.t||'').trim(), u:(l.u||'').trim()})).filter(l=>l.u);
  if (d.kind==='links' && d.links.some(l=>!isUrl(l.u))) { toast('Every link needs to start with https://'); return false; }
  if (d.kind==='note' && d.url && !isUrl(d.url)) { toast('Links need to start with https://'); return false; }
  if (d.kind==='links' && !d.title) d.title = 'Links · ' + fd(today());
  if (!d.title && !d.url && !d.body && !docText(d.doc) && !d.links.length) { if (!quiet) toast('Add a title or some content.'); return false; }
  const n = {...(prev||{created_by:myName(), created_at:new Date().toISOString(), sort:0}), id:d.id, kind:d.kind, title:d.title, url:d.kind==='note'?d.url:'', body:d.kind==='note'?d.body:'', doc:d.kind==='doc'?d.doc:'', links:d.kind==='links'?d.links:[], area:d.area, pinned:d.pinned, updated_by:myName(), updated_at:new Date().toISOString()};
  const what = d.kind==='doc'?'doc':d.kind==='links'?'link list':'note';
  const act = !prev ? {text:`added a ${what}: "${n.title||n.url}"`} : ui.ndLogged ? null : {text:`updated the ${what} "${n.title||n.url}"`};
  ui.ndLogged = true;
  save('notes', n, act);
  return true;
}
let docT; function docAutosave() { if (!S.notes[ui.nd?.id]) return; clearTimeout(docT); const s = $('#docSaved'); if (s) s.textContent = 'Saving…'; docT = setTimeout(()=>{ if (saveDraft(true)) { const s = $('#docSaved'); if (s) s.textContent = 'Saved'; } }, 1200); }
function fmt(c) {
  const ed = $('#ntDoc'); if (!ed) return; ed.focus();
  if (c==='link') { const sel = String(getSelection()); let u = prompt('Paste the link', isUrl(sel)?sel:'https://'); if (!u) return; u = u.trim(); if (!/^(https?:|mailto:)/i.test(u)) u = 'https://' + u; if (sel) document.execCommand('createLink', false, u); else document.execCommand('insertHTML', false, `<a href="${esc(u)}">${esc(u)}</a>&nbsp;`); }
  else if (/^(h2|h3|p|blockquote)$/.test(c)) document.execCommand('formatBlock', false, c);
  else document.execCommand(c, false, null);
  docAutosave();
}
function addBulkLinks() {
  const L = parseLinks($('#lBulk')?.value); if (!L.length) return toast('No links found. Each line needs an https:// link.');
  ui.nd.links = [...ui.nd.links.filter(l=>l.u||l.t), ...L]; renderDrawer(); toast(`Added ${L.length} link${L.length>1?'s':''}.`);
}

/* ---------- CHAT ---------- */
const CHANNELS = [['general','General','Day-to-day talk for the exec team'],['ideas','Ideas','Pitch anything: content, merch, events, partners'],['updates','Weekly updates','Each exec posts what got done, what’s next and what’s blocked']];
const UPDATE_TPL = 'Done this week:\n- \n\nNext week:\n- \n\nBlocked / need help:\n- ';
let READ = {}; try { READ = JSON.parse(localStorage.getItem('7h-read')||'{}'); } catch {}
const markRead = ch => { READ[ch] = new Date().toISOString(); try { localStorage.setItem('7h-read', JSON.stringify(READ)); } catch {} };
const unread = ch => Object.values(S.messages).filter(m => m.channel===ch && m.by_name!==myName() && ts(m.created_at) > ts(READ[ch]||0)).length;
const unreadAll = () => CHANNELS.reduce((a,[c])=>a+unread(c),0);
const dayLbl = s => { const d = ymd(new Date(ts(s))); return d===today() ? 'Today' : d===addD(today(),-1) ? 'Yesterday' : `${wdn(d)} ${fd(d)}`; };
const clock = s => new Date(ts(s)).toLocaleTimeString([], {hour:'numeric', minute:'2-digit'});
function vChat() {
  const ch = CHANNELS.some(c=>c[0]===ui.ch) ? ui.ch : 'general', C = CHANNELS.find(c=>c[0]===ch);
  const M = Object.values(S.messages).filter(m=>m.channel===ch).sort((a,b)=>ts(a.created_at)-ts(b.created_at)).slice(-300);
  let out = '', lastDay = '', prev = null;
  for (const m of M) {
    const dl = dayLbl(m.created_at); if (dl!==lastDay) { out += `<div class="mday mono"><span>${dl}</span></div>`; lastDay = dl; prev = null; }
    const grouped = prev && prev.by_name===m.by_name && ts(m.created_at)-ts(prev.created_at) < 5*6e4;
    const mine = m.author ? m.author===session?.user?.id : m.by_name===myName();
    const tools = mine || isAdmin() ? `<button class="ib sm mdel" data-mdel="${esc(m.id)}" aria-label="Delete message" title="Delete">${'<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg>'}</button>` : '';
    out += `<div class="msg${grouped?' g':''}${mine?' mine':''}" id="m-${esc(m.id)}">${grouped?'<span class="avsp"></span>':av(m.by_name,32)}<div class="mb">${grouped?'':`<div class="mh"><b>${esc(m.by_name)}</b><time class="mono small mute" datetime="${esc(m.created_at)}">${clock(m.created_at)}</time></div>`}<div class="mtx">${richText(m.body)}</div></div>${tools}</div>`;
    prev = m;
  }
  const wk = monday(today()), posted = new Set(Object.values(S.messages).filter(m=>m.channel==='updates' && ymd(new Date(ts(m.created_at)))>=wk).map(m=>m.by_name));
  const team = [...new Set([...Object.values(S.profiles).map(p=>p.name)].filter(Boolean))];
  const strip = ch==='updates' ? `<div class="wstrip"><span class="small mute" style="font-weight:800">This week</span>${team.map(n=>`<span class="wp${posted.has(n)?' ok':''}" title="${esc(n)} ${posted.has(n)?'posted':'hasn’t posted yet'}">${av(n,24)}<span>${esc(n)}</span>${posted.has(n)?'✓':''}</span>`).join('')}${posted.has(myName())?'':`<button class="btn s p" id="tplB">Post my update</button>`}</div>` : '';
  return `<div class="chat">
   <nav class="chs" aria-label="Channels">${CHANNELS.map(([k,l,d])=>{const u = k===ch?0:unread(k); return `<button data-ch="${k}" aria-current="${k===ch}"><b># ${l}</b><span class="small mute">${d}</span>${u?`<span class="ct">${u}</span>`:''}</button>`}).join('')}</nav>
   <section class="chm card"><div class="chh"><h1># ${C[1]}</h1><span class="small mute">${C[2]}</span></div>${strip}
    <div class="chl" id="chList" tabindex="0" aria-label="Messages" aria-live="polite">${out || `<div class="empty" style="margin:auto"><b>No messages yet</b>${ch==='updates'?'Post the first weekly update.':'Say hi to the team.'}</div>`}</div>
    <form id="chF" class="chf"><textarea class="f" id="chIn" rows="1" placeholder="Message #${C[1].toLowerCase()}" title="Enter to send, Shift+Enter for a new line" aria-label="Message">${esc(ui.chDraft?.[ch]||'')}</textarea><button class="btn p" aria-label="Send">Send</button></form>
   </section></div>`;
}
async function sendMsg() {
  const ch = ui.ch||'general', el = $('#chIn'), body = (el?.value||'').trim(); if (!body) return;
  if (ch==='updates' && body===UPDATE_TPL.trim()) return toast('Fill in the template first.');
  const row = {id: demo ? uid('m') : crypto.randomUUID(), channel:ch, body, by_name:myName(), author: demo ? null : session.user.id, created_at:new Date().toISOString()};
  ui.chDraft = {...(ui.chDraft||{}), [ch]:''}; ui.chBottom = true;
  apply('messages', row); markRead(ch); render(); setTimeout(()=>$('#chIn')?.focus(), 30);
  if (ch==='updates') log({text:'posted a weekly update in Chat'});
  if (demo) return;
  const { error } = await sb.from('messages').insert(row);
  if (error) { apply('messages', row, true); ui.chDraft[ch] = body; render(); toast('Could not send: ' + error.message); }
}

/* ---------- BRAND KIT ---------- */
const BK = 'brand/';
const BCOL = [['Crown Violet','#805FF6','Main accent. Buttons, highlights, the crown.'],['Subway Black','#141412','Text and dark bases.'],['Clifton Chalk','#FFFFFF','Light bases and type on dark.'],['Skyline Haze','#C6BDF6','Soft accent. Tints, secondary highlights.'],['Carew Midnight','#1A1330','Dark gradient top. Pair with #0D0A17 below.'],['Midnight Deep','#0D0A17','Dark gradient bottom.'],['Union Terminal Sand','#D6CBAF','Announcements only. Never with violet.'],['River Fog','#CBCBCB','Lines and quiet fills.'],['Overpass Sterling','#7A7883','Muted text and captions.'],['Roebling Smoke','#2B2B2B','Dark panels and cards.']];
const BFONT = [['Unbounded','Headlines. Bold, all caps for posts.','https://fonts.google.com/specimen/Unbounded','SEVEN HILLS'],['Space Mono','Numbers, dates, scores, small labels.','https://fonts.google.com/specimen/Space+Mono','FEB 17 · 39.1016° N'],['Manrope','Body text, captions, long copy.','https://fonts.google.com/specimen/Manrope','Cincinnati’s creator and esports crew.']];
const BLOGO = [
  ['Outlined', 'For photos, busy backgrounds, stickers and merch.', [['7H outlined full colour','Full colour','mid'],['7H outlined violet','Violet','mid'],['7H outlined white','White','violet'],['7H outlined black','Black','chalk']]],
  ['Flat', 'For clean, solid backgrounds. The everyday logo.', [['7H mark white','White','mid'],['7H mark black','Black','chalk'],['7H mark violet','Crown Violet','chalk'],['7H mark haze','Skyline Haze','mid']]],
  ['Crown only', 'One colour. Use as a small accent, avatar or watermark.', [['Crown violet','Violet','chalk'],['Crown black','Black','chalk'],['Crown white','White','mid']]]
];
const BBG = ['Carew Midnight','Crown Violet','Subway Black','Clifton Chalk'];
const fileUrl = p => encodeURI(BK + p);
const thumb = n => encodeURI(`${BK}thumbs/${n.replace(/ /g,'-')}.webp`);
const rgb = h => [1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(', ');
function vBrand() {
  return `<div class="hd"><div><h1>Brand kit</h1><p>Logos, colours, type and post backgrounds. Download what you need; keep everything inside these rules.</p></div><span class="sp"></span><a class="btn" href="${fileUrl('Seven-Hills-logos.zip')}" download>Logos (.zip)</a><a class="btn p" href="${fileUrl('Seven-Hills-brand-kit.zip')}" download>Download full kit</a></div>
  ${BLOGO.map(([h,d,L])=>`<section class="bsec"><div class="bsh"><h2>${h}</h2><span class="small mute">${d}</span></div><div class="bgrid">${L.map(([f,l,bg])=>`<figure class="bcard"><div class="bprev bg-${bg}"><img src="${thumb(f)}" alt="${esc(f)}" loading="lazy"></div><figcaption><b>${l}</b><span class="small mute mono">PNG · transparent</span><a class="btn s" href="${fileUrl('logos/'+f+'.png')}" download>Download</a></figcaption></figure>`).join('')}</div></section>`).join('')}
  <section class="bsec"><div class="bsh"><h2>Colours</h2><span class="small mute">Tap a colour to copy its hex code.</span><span class="sp"></span><button class="btn s" data-ncopy="${esc(BCOL.map(([n,h])=>`${n} ${h}`).join('\n'))}">Copy all</button></div><div class="bcols">${BCOL.map(([n,h,u])=>`<button class="bcol" data-ncopy="${h}" aria-label="Copy ${n} ${h}"><span class="sw" style="background:${h}"></span><span class="bci"><b>${n}</b><span class="mono small">${h} · rgb ${rgb(h)}</span><span class="small mute">${u}</span></span></button>`).join('')}</div></section>
  <section class="bsec"><div class="bsh"><h2>Type</h2><span class="small mute">All free on Google Fonts. Anton is only for the wordmark, never body or headlines.</span></div><div class="bfonts">${BFONT.map(([n,u,l,s])=>`<div class="bfont card"><div class="bfs" style="font-family:'${n}',sans-serif;${n==='Unbounded'?'font-weight:800':n==='Space Mono'?'font-weight:700':'font-weight:600'}">${s}</div><div class="bfm"><b>${n}</b><span class="small mute">${u}</span><a class="btn s" href="${l}" target="_blank" rel="noopener">Get font ${ic('ext')}</a></div></div>`).join('')}</div></section>
  <section class="bsec"><div class="bsh"><h2>Rules</h2></div><div class="brules card"><ul class="do"><li>Leave space around the logo at least as tall as the crown.</li><li>Use the outlined logo on photos and busy backgrounds; the flat logo on solid colour.</li><li>Keep the logo at least 32px tall on screen and 0.5in in print.</li><li>Headlines in Unbounded, numbers and dates in Space Mono.</li><li>Dark posts use the Carew Midnight gradient with a soft violet glow.</li></ul><ul class="dont"><li>Don’t stretch, tilt, crop or add shadows to the logo.</li><li>Don’t recolour it outside the palette above.</li><li>Never put Union Terminal Sand next to Crown Violet.</li><li>Don’t put the flat logo on photos where it gets lost.</li><li>Don’t use Anton outside the wordmark.</li></ul></div></section>
  <section class="bsec"><div class="bsh"><h2>Post backgrounds</h2><span class="small mute">The 7 outline in four colours. Portrait for Instagram (1080×1350), wide for X and YouTube (1600×900).</span></div><div class="bgrid bgs">${BBG.map(c=>{const f=z=>`Seven Hills ${c} ${z}`;return `<figure class="bcard"><div class="bbgs"><img class="tall" src="${thumb(f('1080x1350'))}" alt="${esc(c)} portrait" loading="lazy"><img class="wide" src="${thumb(f('1600x900'))}" alt="${esc(c)} wide" loading="lazy"></div><figcaption class="bbgc"><b>${c}</b><span class="sp"></span><a class="btn s" href="${fileUrl('backgrounds/'+f('1080x1350')+'.png')}" download>IG 1080×1350</a><a class="btn s" href="${fileUrl('backgrounds/'+f('1600x900')+'.png')}" download>X 1600×900</a></figcaption></figure>`}).join('')}</div></section>
  <p class="small mute" style="margin-top:22px">Files live in the <span class="mono">brand</span> folder of the website’s GitHub repo. To add or replace one, upload it there with the same file name.</p>`;
}

/* ---------- MEDIA KIT ---------- */
function vKit() {
  const c = S.creators[ui.kit];
  if (!c) return `<div class="card empty"><b>Creator not found</b><a href="#creators">Back to Creators</a></div>`;
  const H = statsFor(c.id), plats = PLAT.filter(([k])=>H[k]);
  const total = plats.reduce((a,[k])=>a+H[k].last,0), d30 = plats.reduce((a,[k])=>a+(H[k].delta||0),0);
  const prevTotal = total - d30, pct = prevTotal>0 ? d30/prevTotal*100 : null;
  const tw = H.twitch, ratio = tw&&tw.avg&&tw.last ? tw.avg/tw.last*100 : null;
  // total-followers series for this creator
  const P = Object.values(S.stats).filter(s=>s.creator_id===c.id&&s.followers!=null).sort((a,b)=>a.day.localeCompare(b.day)), latest={};
  const pts = [...new Set(P.map(s=>s.day))].map(d=>{P.filter(s=>s.day===d).forEach(s=>latest[s.platform]=+s.followers);return[d,Object.values(latest).reduce((a,b)=>a+b,0)]});
  const L = links(c).filter(([,l])=>l!=='TwitchTracker');
  const handle = c.twitch ? '@'+twLogin(c.twitch) : c.x ? '@'+cleanH(c.x) : '';
  return `<div class="kitbar noprint"><a href="#creators" class="small" style="color:var(--acc-ink);font-weight:800;text-decoration:none">‹ Creators</a><span class="sp"></span><button class="btn" data-creator="${esc(c.id)}">Edit details</button><button class="btn p" id="printKit">Download PDF</button></div>
  <article class="kit">
   <header class="kit-h">${SEVEN}<div class="kit-brand"><img src="assets/mark-white.png" alt=""><span><b>SEVEN HILLS</b><br><span class="mono">CREATOR MEDIA KIT</span></span></div>
    <div class="kit-name"><span class="av" style="background:${esc(c.color||'#c6bdf6')}">${esc(ini(c.name))}</span><div><h1>${esc(c.name)}</h1><p class="mono">${esc(handle)}${c.local==='Yes'?' · CINCINNATI, OH':''}</p></div></div>
    <div class="kit-hero"><div><b class="mono">${cnum(total)}</b><span>total followers</span></div>${pct!=null?`<div><b class="mono">${pct>=0?'+':''}${pct.toFixed(1)}%</b><span>last 30 days</span></div>`:''}${tw?.avg!=null?`<div><b class="mono">${tw.avg}</b><span>avg live viewers</span></div>`:''}${ratio!=null?`<div><b class="mono">${ratio.toFixed(1)}%</b><span>viewer-to-follower</span></div>`:''}</div>
    <span class="mono kit-coord">39.1016° N · 84.5125° W</span></header>
   ${c.bio?`<p class="kit-bio">${esc(c.bio)}</p>`:''}
   <section class="kit-grid">${plats.map(([k,l,col])=>`<div class="kit-tile" style="--pc:${col}"><span><span class="dot" style="background:${col}"></span>${l}</span><b class="mono">${cnum(H[k].last)}</b><em class="mono ${H[k].delta>=0?'up':'dn'}">${H[k].prev!=null?`${H[k].delta>=0?'+':''}${cnum(H[k].delta)} · 30d`:'tracking'}</em></div>`).join('')||'<p class="mute">No numbers yet.</p>'}</section>
   ${pts.length>1?`<section class="kit-chart"><h2>Audience growth</h2><svg class="chart" id="kitChart" role="img" aria-label="${esc(c.name)} follower growth"></svg></section>`:''}
   <section class="kit-facts">${[['Content',[c.games,c.content_type].filter(Boolean).join(' · ')],['Schedule',c.schedule],['Platforms',plats.map(p=>p[1]).join(', ')],['Represented by','Seven Hills · @sevenhillsgg']].filter(x=>x[1]).map(([k,v])=>`<div><span class="mono">${k}</span><b>${esc(v)}</b></div>`).join('')}</section>
   ${L.length?`<footer class="kit-links">${L.map(([u,l])=>`<a href="${esc(u)}" target="_blank" rel="noopener"><span class="mono">${esc(l)}</span>${esc(u.replace(/^https:\/\/(www\.)?/,'').replace(/\/$/,''))}</a>`).join('')}</footer>`:''}
   <p class="kit-foot mono">Numbers as of ${fd(plats.reduce((a,[k])=>H[k].day>a?H[k].day:a,'0000'))||'—'} · Seven Hills, Cincinnati</p>
  </article>`;
}
function drawKit() {
  const svg = $('#kitChart'); if (!svg) return;
  const c = S.creators[ui.kit]; const P = Object.values(S.stats).filter(s=>s.creator_id===c.id&&s.followers!=null).sort((a,b)=>a.day.localeCompare(b.day)), latest={};
  const pts = [...new Set(P.map(s=>s.day))].map(d=>{P.filter(s=>s.day===d).forEach(s=>latest[s.platform]=+s.followers);return[d,Object.values(latest).reduce((a,b)=>a+b,0)]});
  lineChart(svg, pts);
}
function lineChart(svg, pts) {
  const W = svg.clientWidth||600, H = svg.clientHeight>60 ? svg.clientHeight : 220, pl = 52, pb = 26, pt = 12;
  const mn = Math.min(...pts.map(p=>p[1])), mx = Math.max(...pts.map(p=>p[1])), pad = (mx-mn)||mx*.1||1, lo = mn-pad*.15, hi = mx+pad*.1;
  const X = i => pl+(W-pl-12)*(pts.length>1?i/(pts.length-1):.5), Y = v => pt+(H-pt-pb)*(1-(v-lo)/(hi-lo||1));
  const line = pts.map((p,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(' ');
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  svg.innerHTML = [0,.5,1].map(f=>lo+(hi-lo)*f).map(v=>`<line x1="${pl}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${pl-8}" y="${Y(v)+4}" text-anchor="end" font-size="11" font-family="Space Mono, monospace" fill="var(--ink3)">${cnum(v)}</text>`).join('')
    + `<path d="${line} L${X(pts.length-1)} ${H-pb} L${X(0)} ${H-pb}Z" fill="var(--acc)" opacity=".14"/><path d="${line}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round"/>`
    + pts.map((p,i)=>(i===0||i===pts.length-1)?`<text x="${X(i)}" y="${H-6}" text-anchor="${i===0?'start':'end'}" font-size="11" font-family="Space Mono, monospace" fill="var(--ink3)">${fd(p[0]).toUpperCase()}</text>`:'').join('');
}

/* ---------- NUMBERS CHECK ---------- */
const PROFILE = {
  twitch: u => [`https://www.twitch.tv/${twLogin(u)}`, `https://twitchtracker.com/${twLogin(u)}`, 'TwitchTracker'],
  youtube: u => [`https://www.youtube.com/${ytHandle(u)}`, `https://socialblade.com/youtube/handle/${ytHandle(u).replace(/^@/,'')}`, 'Social Blade'],
  tiktok: u => [`https://www.tiktok.com/@${u}`, `https://socialblade.com/tiktok/user/${u}`, 'Social Blade'],
  x: u => [`https://x.com/${u}`, `https://socialblade.com/twitter/user/${u}`, 'Social Blade'],
  instagram: u => [`https://www.instagram.com/${u}/`, `https://socialblade.com/instagram/user/${u}`, 'Social Blade'],
};
const cleanH = v => String(v||'').trim().replace(/^.*\.com\//,'').replace(/^@/,'').replace(/[/?#].*$/,'');
function numberRows() {
  const rows = [];
  for (const c of Object.values(S.creators).sort((a,b)=>(b.is_brand?1:0)-(a.is_brand?1:0)||a.name.localeCompare(b.name))) {
    const H = statsFor(c.id);
    for (const [k,l,col] of PLAT) {
      const u = k==='twitch' ? twLogin(c.twitch) : k==='youtube' ? ytHandle(c.youtube) : cleanH(c[k]);
      if (!u) continue;
      const h = H[k], age = h ? Math.round((pd(today())-pd(h.day))/864e5) : null;
      rows.push({c,k,l,col,u,h,age,auto:(k==='twitch'||k==='youtube'||k==='tiktok'), stale: age==null || age>=7});
    }
  }
  return rows;
}
function vNumbers() {
  const R = numberRows(), due = R.filter(r=>r.stale).length;
  const show = ui.showAll.numbers ? R : R.filter(r=>r.stale || !r.auto);
  return `<div class="hd"><div><a href="#creators" class="small" style="color:var(--acc-ink);font-weight:700;text-decoration:none">‹ Creators</a><h1>Numbers check</h1><p>${due?`${due} account${due>1?'s':''} without a number this week.`:'Every account has a number from the last 7 days.'} Open the profile or its stats page, type the follower count, press Save all.</p></div><span class="sp"></span>
  <div class="seg" role="group" aria-label="Show"><button data-numall="0" aria-pressed="${!ui.showAll.numbers}">Needs a check</button><button data-numall="1" aria-pressed="${!!ui.showAll.numbers}">All accounts</button></div></div>
  ${show.length?`<form id="numF" class="card"><div class="scroll"><table class="stack"><thead><tr><th>Account</th><th>Open</th><th class="n">Last number</th><th class="n">Followers today</th></tr></thead><tbody>
  ${show.map((r,i)=>{const [pu,su,sl]=PROFILE[r.k](r.u);return`<tr><td data-l="Account"><span class="cr"><span class="dot" style="background:${r.col};width:10px;height:10px"></span><span><b>${esc(r.c.is_brand?'@sevenhillsgg':r.c.name)}</b><br><span class="small mute">${r.l} · ${esc(r.u)}</span></span></span></td>
  <td data-l="Open"><span style="display:flex;gap:6px;flex-wrap:wrap"><a class="btn s" href="${esc(pu)}" target="_blank" rel="noopener">${r.l} ${ic('ext')}</a><a class="btn s" href="${esc(su)}" target="_blank" rel="noopener">${sl} ${ic('ext')}</a></span></td>
  <td class="n" data-l="Last number">${r.h?`<b class="num">${(+r.h.last).toLocaleString('en-US')}</b><br><span class="small ${r.stale?'dn':'mute'}">${r.age===0?'today':r.age+'d ago'}</span>`:'<span class="mute">none yet</span>'}</td>
  <td class="n" data-l="Followers today"><input class="f num" data-num="${esc(r.c.id)}|${r.k}" inputmode="numeric" placeholder="${r.h?r.h.last:''}" aria-label="${esc(r.c.name)} ${r.l} followers" style="max-width:150px;text-align:right"></td></tr>`}).join('')}
  </tbody></table></div><div style="display:flex;gap:10px;align-items:center;padding:14px 18px;border-top:1px solid var(--line)"><span class="small mute">Tip: type “12.4k” or “1.2m” and it converts.</span><span class="sp"></span><button class="btn p">Save all</button></div></form>`:`<div class="card empty"><b>All caught up</b>${R.length?'Switch to All accounts to update any number.':'Add handles to creators to check them here.'}</div>`}`;
}
const parseCount = v => { const m = String(v).trim().toLowerCase().replace(/,/g,'').match(/^([\d.]+)\s*([km]?)$/); if (!m) return null; return Math.round(parseFloat(m[1]) * (m[2]==='k'?1e3:m[2]==='m'?1e6:1)); };

/* ---------- RECRUITING ---------- */
function vRecruit() {
  const head = `<div class="hd"><div><h1>Recruiting</h1><p>${ui.rtab==='creators'?'Creators we\u2019re scouting. Set a creator to Signed and they move to the Creators tab.':'Esports players and teams by contact status.'}</p></div><span class="sp"></span><button class="btn p" data-add="${ui.rtab==='creators'?'creator':'player'}">${ic('plus')}Add</button></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px"><div class="seg" role="group" aria-label="Recruiting type"><button data-rtab="creators" aria-pressed="${ui.rtab==='creators'}">Creators ${Object.values(S.creators).filter(c=>!c.is_brand&&c.status!=='Signed').length||''}</button><button data-rtab="esports" aria-pressed="${ui.rtab==='esports'}">Esports ${Object.values(S.recruits).length||''}</button></div>
  ${ui.rtab==='esports'?`<div class="seg" role="group" aria-label="Game">${Object.entries(GAMES).map(([k,g])=>`<button data-game="${k}" aria-pressed="${ui.game===k}">${g[0]} ${Object.values(S.recruits).filter(r=>r.game===k).length||''}</button>`).join('')}</div>`:''}</div>`;
  if (ui.rtab==='creators') {
    const C = Object.values(S.creators).filter(c=>!c.is_brand&&c.status!=='Signed');
    const cols = PIPE.filter(p=>p!=='Signed');
    return head + `<div class="pipe" style="grid-template-columns:repeat(${cols.length},minmax(190px,1fr))">${cols.map(p=>{const L=C.filter(c=>(c.status||'Not Contacted')===p).sort((a,b)=>(statsFor(b.id).twitch?.last||0)-(statsFor(a.id).twitch?.last||0));return`<section class="col"><h3>${p}<span class="c">${L.length}</span></h3>${L.map(c=>{const H=statsFor(c.id),tw=H.twitch,big=PLAT.map(([k])=>[k,H[k]]).filter(x=>x[1]).sort((a,b)=>b[1].last-a[1].last)[0];return`<button class="rc" data-creator="${esc(c.id)}"><span class="cr" style="gap:8px"><span class="av" style="background:${esc(c.color||'#c6bdf6')};width:24px;height:24px;font-size:10px">${esc(ini(c.name))}</span><b>${esc(c.name)}</b></span><span class="small mute" style="display:block;margin-top:4px">${big?`${cnum(big[1].last)} on ${PLAT.find(x=>x[0]===big[0])[1]}`:'no numbers yet'}${tw?.avg!=null?` · ${tw.avg} avg viewers`:''}</span>${spark(c.id,150,26)?`<span style="display:block;margin-top:6px">${spark(c.id,150,26)}</span>`:''}${c.games?`<span class="small mute">${esc(c.games)}</span>`:''}<span style="display:flex;gap:4px;flex-wrap:wrap;margin-top:6px">${SOC.filter(([k])=>c[k]).map(([k,l])=>`<span class="chip" style="font-size:11px">${l}</span>`).join('')}</span></button>`}).join('')||'<div class="small mute" style="padding:4px 6px">None</div>'}</section>`}).join('')}</div>
    ${C.length?'':`<div class="card empty" style="margin-top:16px"><b>No creators being scouted</b>Add one with their username.</div>`}`;
  }
  const R = Object.values(S.recruits).filter(r=>r.game===ui.game), G = GAMES[ui.game];
  return head + `<div class="pipe">${PIPE.map(p=>{const L=R.filter(r=>r.status===p);return`<section class="col"><h3>${p}<span class="c">${L.length}</span></h3>${L.map(r=>`<button class="rc" data-recruit="${esc(r.id)}"><b>${esc(r.name)}</b><span class="mute">${r.kind==='team'?'Team':'Free agent'}${r.role?' · '+esc(r.role):''}${r.rank?' · '+esc(r.rank):''}</span><br><span class="small mute">${esc(r.owner||'')}${r.last_contact?' · last contact '+fd(r.last_contact):''}</span>${r.found_on||r.x?`<span style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px">${r.found_on?`<span class="chip">${esc(r.found_on)}</span>`:''}${r.x?`<span class="chip">X @${esc(r.x)}</span>`:''}</span>`:''}</button>`).join('')||'<div class="small mute" style="padding:4px 6px">None</div>'}</section>`}).join('')}</div>
  ${R.length?'':`<div class="card empty" style="margin-top:16px"><b>No ${esc(G[0])} players yet</b>Add players and teams so everyone can see who's been contacted.</div>`}`;
}
function recruitDrawer(b,d) {
  const isNew = !S.recruits[d.id];
  const r = S.recruits[d.id] || {id:d.id,game:ui.game,kind:'player',status:'Not Contacted',owner:myName()}; const G = GAMES[r.game]||GAMES.cod;
  $('#drKind').textContent = (isNew?'New ':'') + G[0] + ' prospect'; $('#drDel').hidden = isNew;
  b.innerHTML = `<h2>${esc(r.name||'New prospect')}</h2><form id="rcF"><div class="g2"><div><label class="l" for="rN">Name</label><input class="f" id="rN" value="${esc(r.name||'')}" required></div><div><label class="l" for="rK">Type</label><select class="f" id="rK"><option value="player" ${r.kind==='player'?'selected':''}>Free agent</option><option value="team" ${r.kind==='team'?'selected':''}>Full team</option></select></div>
  <div><label class="l" for="rS">Contact status</label><select class="f" id="rS">${PIPE.map(p=>`<option ${r.status===p?'selected':''}>${p}</option>`).join('')}</select></div><div><label class="l" for="rO">Owner</label><select class="f" id="rO">${STAFF.map(p=>`<option ${r.owner===p?'selected':''}>${p}</option>`).join('')}</select></div>
  <div><label class="l" for="rR">${G[1]}</label><input class="f" id="rR" value="${esc(r.role||'')}"></div><div><label class="l" for="rRk">${G[2]}</label><input class="f" id="rRk" value="${esc(r.rank||'')}"></div>
  <div><label class="l" for="rD">Discord</label><input class="f" id="rD" value="${esc(r.discord||'')}"></div><div><label class="l" for="rRg">Region</label><input class="f" id="rRg" value="${esc(r.region||'')}"></div>
  <div><label class="l" for="rG">Game</label><select class="f" id="rG">${Object.entries(GAMES).map(([k,g])=>`<option value="${k}" ${r.game===k?'selected':''}>${g[0]}</option>`).join('')}</select></div><div><label class="l" for="rLC">Last contact</label><input class="f" type="date" id="rLC" value="${esc(r.last_contact||'')}"></div>
  <div><label class="l" for="rF">Found on</label><select class="f" id="rF">${['','FACEIT','start.gg','ESEA','Battlefy','Challengermode','Tracker.gg','Liquipedia','Discord','X','Twitch','Other'].map(x=>`<option ${r.found_on===x?'selected':''}>${x}</option>`).join('')}</select></div>
  <div><label class="l" for="rL">Profile link there</label><div style="display:flex;gap:6px"><input class="f" id="rL" value="${esc(r.link||'')}" placeholder="https://www.faceit.com/en/players/…"><a class="btn s" id="o_rL" target="_blank" rel="noopener" aria-label="Open profile link" style="flex:none;min-height:40px;visibility:hidden">${ic('ext')}</a></div></div>
  <div><label class="l" for="rX">X account</label><div style="display:flex;gap:6px"><input class="f" id="rX" value="${esc(r.x||'')}" placeholder="username" autocapitalize="off"><a class="btn s" id="o_rX" target="_blank" rel="noopener" aria-label="Open X" style="flex:none;min-height:40px;visibility:hidden">${ic('ext')}</a></div></div></div>
  <label class="l" for="rNo">Notes</label><textarea class="f" id="rNo">${esc(r.notes||'')}</textarea><button class="btn p" style="margin-top:14px">${isNew?'Add player':'Save'}</button></form>`;
  syncRecruitLinks();
}
function syncRecruitLinks() {
  const L = $('#rL'), X = $('#rX'); if (!L || !X) return;
  const lu = /^https:\/\//.test(L.value.trim()) ? L.value.trim() : '', xu = socUrl('x', cleanH(X.value));
  const a = $('#o_rL'), b = $('#o_rX');
  a.href = lu || '#'; a.style.visibility = lu ? 'visible' : 'hidden';
  b.href = xu || '#'; b.style.visibility = xu ? 'visible' : 'hidden';
}

/* ---------- who are you ---------- */
const vWho = () => `<div class="hd"><div><h1>Welcome to Seven Hills Ops</h1><p>Pick your name once. Your tasks, comments and changes show under it.</p></div></div><section class="card" style="padding:20px;max-width:600px"><div style="display:flex;flex-wrap:wrap;gap:8px">${STAFF.map(p=>`<button class="btn" data-iam="${p}">${av(p,22)} ${p}</button>`).join('')}</div></section>`;

/* ---------- sign in ---------- */
function gate(msg) {
  $('#app').innerHTML = `<div class="gate"><form class="card" id="loginF"><img src="assets/mark-violet.png" alt="Seven Hills"><h1>Seven Hills Ops</h1><p class="mute" style="margin:0 0 20px">Staff sign in. Ask Nosh for an invite.</p>
  <label class="l" for="em">Email</label><input class="f" id="em" type="email" autocomplete="email" required style="margin-bottom:12px">
  <label class="l" for="pw">Password</label><input class="f" id="pw" type="password" autocomplete="current-password" required>
  <button class="btn p" style="width:100%;justify-content:center;margin-top:18px">Sign in</button>
  <button type="button" class="btn" id="forgot" style="width:100%;justify-content:center;margin-top:8px;border:0">Forgot or never set a password?</button>
  <p class="small" id="loginMsg" role="status" style="color:var(--block);min-height:20px;margin:10px 0 0">${esc(msg||'')}</p></form></div>`;
}
function setPw() {
  $('#app').innerHTML = `<div class="gate"><form class="card" id="pwF"><img src="assets/mark-violet.png" alt=""><h1>Set your password</h1><p class="mute">You'll use this with your email to sign in.</p><label class="l" for="np">New password (8+ characters)</label><input class="f" id="np" type="password" minlength="8" autocomplete="new-password" required><button class="btn p" style="width:100%;justify-content:center;margin-top:16px">Save password</button><p class="small" id="pwMsg" role="status" style="color:var(--block);min-height:20px"></p></form></div>`;
}
function setupNeeded() {
  $('#app').innerHTML = `<div class="gate"><div class="card"><img src="assets/mark-violet.png" alt=""><h1>Almost there</h1><p class="mute">This site isn't connected to its database yet. Add your Supabase URL and public key to <b>config.js</b>, following the README.</p></div></div>`;
}

/* ---------- render ---------- */
let rt; function soon() { clearTimeout(rt); rt = setTimeout(render, 30); }
function render() {
  if (!session && !demo) return;
  const ae = document.activeElement, fid = ae && ae.id && $('#main')?.contains(ae) ? ae.id : null, sel = fid ? ae.selectionStart : null;
  const cl = $('#chList'), atB = ui.chBottom || !cl || cl.scrollHeight-cl.scrollTop-cl.clientHeight < 90, top = cl?.scrollTop;
  if (ui.route==='chat' && me) markRead(ui.ch||'general');
  $('#app').innerHTML = shell();
  { const c = $('#chList'); if (c) c.scrollTop = atB ? c.scrollHeight : top; ui.chBottom = false; }
  if (fid) { const e = document.getElementById(fid); if (e) { e.focus(); try { if (sel!=null) e.setSelectionRange(sel,sel); } catch {} } }
  if (ui.route==='creators') drawGrowth();
  if (ui.route==='kit') drawKit();
  if (ui.drawer && !$('#dr').contains(document.activeElement)) renderDrawer();
}
function route() { const h = location.hash.slice(1); ui.kit = h.startsWith('kit/') ? decodeURIComponent(h.slice(4)) : null; ui.route = ui.kit ? 'kit' : ROUTES.some(r=>r[0]===h)||h==='numbers'||h==='settings' ? h : 'week'; ui.chBottom = true; ui.menu = false; ui.more = false; ui.enter = true; render(); ui.enter = false; window.scrollTo(0,0); }
addEventListener('hashchange', route);
new ResizeObserver(() => ui.route==='creators' && drawGrowth()).observe(document.documentElement);

/* ---------- events ---------- */
function bump(id) { ui.pulse = id; clearTimeout(bump.t); bump.t = setTimeout(()=>{ ui.pulse = null; }, 1200); }
document.addEventListener('click', e => {
  const g = s => e.target.closest(s); let el;
  if (g('#meB')) { ui.menu = !ui.menu; return render(); }
  if (ui.menu && !g('#pop')) { ui.menu = false; render(); }
  if (el = g('[data-theme-set]')) { document.documentElement.dataset.theme = el.dataset.themeSet; try { localStorage.setItem('7h-theme', el.dataset.themeSet); } catch {} if (me && !demo) { me.theme = el.dataset.themeSet; sb.from('profiles').update({theme:me.theme}).eq('id',me.id); } ui.menu = false; return render(); }
  if (g('#outB')) { sb.auth.signOut(); return; }
  if (g('#renameB')) { ui.menu = false; me = null; return render(); }
  if (el = g('[data-iam]')) { const n = el.dataset.iam; if (!demo && Object.values(S.profiles).some(p=>p.name===n && p.id!==session.user.id)) return toast(`${n} is already taken. Pick your own name.`); me = {...(me||{}), id: demo ? 'demo' : session.user.id, name:n, role: me?.role || 'Staff', theme:document.documentElement.dataset.theme}; if (!demo) sb.from('profiles').upsert(me).then(({error})=>error&&toast(/duplicate|unique/i.test(error.message)?`${n} is already taken.`:'Could not save your name: '+error.message)); return render(); }
  if (g('a[href^="#kit/"]')) { closeDrawer(); return; }
  if (el = g('[data-qs]')) { const t = S.tasks[el.dataset.id]; if (!t) return; const k = el.dataset.qs; t.status = k; bump(t.id); setTask(t, {text:`marked "${t.title}" ${SLBL[k].toLowerCase()}`, task:t.id}); if (k==='roadblock') { openDrawer('task', t.id); setTimeout(()=>$('#blk')?.focus(),120); } else if (k==='done' && t.repeat) rollRepeat(t); else toast(`${SLBL[k]}: ${t.title}`); return; }
  if (g('#moreB')) { ui.more = !ui.more; return render(); }
  if (ui.more && !g('.moresheet')) { ui.more = false; render(); }
  if (el = g('[data-pay]')) { payLedger(el.dataset.pay); if (ui.drawer?.kind==='ledger') setTimeout(renderDrawer,50); return; }
  if (el = g('[data-unpay]')) { const l = {...S.ledger[el.dataset.unpay]}; l.status='due'; l.paid_date=null; save('ledger', l, {text:`marked ${l.item} as not paid`}); setTimeout(renderDrawer,50); return; }
  if (g('#addLedger')) return openDrawer('ledger', uid('l'));
  if (el = g('[data-ledger]')) return openDrawer('ledger', el.dataset.ledger);
  if (el = g('[data-npin]')) { const n = {...S.notes[el.dataset.npin]}; n.pinned = !n.pinned; n.updated_at = new Date().toISOString(); n.updated_by = myName(); save('notes', n, n.pinned ? {text:`pinned "${n.title||n.url}"`} : null); return; }
  if (el = g('[data-nedit]')) return openDrawer('note', el.dataset.nedit);
  if (el = g('[data-nnew]')) return openDrawer('note', uid('n'), el.dataset.nnew);
  if (el = g('[data-nkind]')) { readDraft(); convertDraft(el.dataset.nkind); renderDrawer(); return; }
  if (el = g('[data-fmt]')) { e.preventDefault(); fmt(el.dataset.fmt); return; }
  if (el = g('[data-lrm]')) { readDraft(); ui.nd.links.splice(+el.dataset.lrm,1); renderDrawer(); return; }
  if (g('#lAdd')) { readDraft(); ui.nd.links.push({t:'',u:''}); renderDrawer(); setTimeout(()=>{ const r = document.querySelectorAll('[data-lf=u]'); r[r.length-1]?.focus(); },30); return; }
  if (g('#lBulkB')) { readDraft(); addBulkLinks(); return; }
  if (g('#ntDoc a') && (e.metaKey||e.ctrlKey)) { e.preventDefault(); window.open(g('#ntDoc a').href, '_blank', 'noopener'); return; }
  if (el = g('[data-ch]')) { ui.ch = el.dataset.ch; keep(); ui.chBottom = true; render(); return; }
  if (g('#tplB')) { const t = $('#chIn'); if (t) { t.value = UPDATE_TPL; ui.chDraft = {...(ui.chDraft||{}), updates:UPDATE_TPL}; t.focus(); t.setSelectionRange(17,17); autoGrow(t); } return; }
  if (el = g('[data-mdel]')) { const m = S.messages[el.dataset.mdel]; if (!m) return; if (el.dataset.sure!=='1') { el.dataset.sure='1'; el.classList.add('sure'); el.title='Tap again to delete'; setTimeout(()=>{ el.dataset.sure=''; el.classList.remove('sure'); },3000); return; } apply('messages', m, true); render(); if (!demo) sb.from('messages').delete().eq('id', m.id).then(({error})=>error&&toast('Could not delete: '+error.message)); return; }
  if (el = g('[data-ncopy]')) { navigator.clipboard?.writeText(el.dataset.ncopy).then(()=>toast('Copied'),()=>toast('Your browser blocked copying.')); return; }
  if (el = g('[data-narea]')) { ui.narea = el.dataset.narea; return render(); }
  if (el = g('[data-mode]')) { ui.mode = el.dataset.mode; keep(); return render(); }
  if (el = g('[data-task]')) return openDrawer('task', el.dataset.task);
  if (el = g('[data-creator]')) return openDrawer('creator', el.dataset.creator);
  if (el = g('[data-recruit]')) return openDrawer('recruit', el.dataset.recruit);
  if (el = g('[data-wk]')) { const n = +el.dataset.wk; ui.wk = n ? addD(ui.wk,n) : monday(today()); return render(); }
  if (el = g('[data-all]')) { const k = el.dataset.all; ui.showAll[k] = k.endsWith('h') ? !ui.showAll[k] : 1; return render(); }
  if (el = g('[data-rtab]')) { ui.rtab = el.dataset.rtab; keep(); if (ui.route!=='recruit') { location.hash = '#recruit'; return; } return render(); }
  if (el = g('[data-numall]')) { ui.showAll.numbers = el.dataset.numall==='1'; return render(); }
  if (el = g('[data-game]')) { ui.game = el.dataset.game; return render(); }
  if (el = g('[data-focus]')) { ui.focus = ui.focus===el.dataset.focus ? '' : el.dataset.focus; keep(); return render(); }
  if (el = g('[data-ntag]')) { el.setAttribute('aria-pressed', el.getAttribute('aria-pressed')==='true' ? 'false' : 'true'); return; }
  if (g('#newTask')) return openDrawer('newtask','');
  if (el = g('[data-add]')) return openDrawer('pick', el.dataset.add);
  if (el = g('[data-pick]')) return openDrawer(el.dataset.pick==='creator'?'creator':'recruit', uid(el.dataset.pick==='creator'?'c':'r'));
  if (g('#addMoney')) { const id = uid('m'); save('money', {id,item:'New cost',cat:'Ops',est:0,cost_type:'One-time',pri:'Nice-to-have',status:'',owner:myName(),notes:'',sort:Date.now()%1e6}, {text:'added a budget line'}); return; }
  if (el = g('[data-mdel]')) { const m = S.money[el.dataset.mdel]; if (!m) return; if (el.dataset.sure!=='1') { el.dataset.sure='1'; el.style.color='var(--block)'; toast(`Tap the X again to delete "${m.item}".`); setTimeout(()=>{el.dataset.sure='';el.style.color=''},3000); return; } remove('money', m.id, {text:`removed "${m.item}" from the budget`}); return; }
  if (g('#printKit')) { const c = S.creators[ui.kit]; const old = document.title; document.title = `${c?.name||'Creator'} - Seven Hills media kit`; window.print(); setTimeout(()=>document.title=old, 500); return; }
  if (g('#copyWk')) { navigator.clipboard?.writeText(weekText()).then(()=>toast('Copied. Paste it in Discord.'),()=>toast('Your browser blocked copying.')); return; }
  if (g('[data-close]')) closeDrawer();
  if (g('#drX') || e.target===$('#scrim')) return closeDrawer();
  if (g('#drDel')) {
    const d = ui.drawer, b = $('#drDel'); if (!d) return;
    if (b.dataset.sure!=='1') { b.dataset.sure='1'; b.textContent='Tap again to delete'; setTimeout(()=>{b.dataset.sure='';b.textContent='Delete'},3000); return; }
    b.dataset.sure=''; b.textContent='Delete';
    if (d.kind==='task') { const t = S.tasks[d.id]; remove('tasks', d.id, {text:`deleted the task "${t?.title}"`}); }
    if (d.kind==='creator') { const c = S.creators[d.id]; remove('creators', d.id, {text:`removed creator ${c?.name}`}); }
    if (d.kind==='ledger') { const l = S.ledger[d.id]; remove('ledger', d.id, {text:`removed the payment "${l?.item}"`}); }
    if (d.kind==='note') { const n = S.notes[d.id]; remove('notes', d.id, {text:`removed the note "${n?.title||n?.url||''}"`}); }
    if (d.kind==='recruit') { const r = S.recruits[d.id]; remove('recruits', d.id, {text:`removed prospect ${r?.name}`}); }
    return closeDrawer();
  }
  if (el = g('[data-st]')) { const t = S.tasks[ui.drawer?.id]; if (!t) return; const s = el.dataset.st; if ((t.status||'todo')===s) return; t.status = s; bump(t.id); setTask(t, {text:`marked "${t.title}" ${SLBL[s].toLowerCase()}`, task:t.id}); if (s==='done') rollRepeat(t); renderDrawer(); if (s==='roadblock') setTimeout(()=>$('#blk')?.focus(),50); return; }
  if (el = g('[data-tag]')) { const t = S.tasks[ui.drawer?.id]; if (!t) return; const tg = el.dataset.tag; t.tags = (t.tags||[]).includes(tg) ? t.tags.filter(x=>x!==tg) : [...(t.tags||[]), tg]; setTask(t, {text:`set areas on "${t.title}": ${t.tags.join(', ')||'none'}`, task:t.id}); renderDrawer(); return; }
});
function autoGrow(t) { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 220) + 'px'; }
document.addEventListener('keydown', e => {
  if (e.target.id==='chIn' && e.key==='Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendMsg(); return; }
  if (e.target.id==='nIn' && e.key==='Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#nqF').requestSubmit(); return; }
  if ((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='s' && ui.drawer?.kind==='note') { e.preventDefault(); if (saveDraft()) { const s = $('#docSaved'); if (s) s.textContent = 'Saved'; else toast('Saved'); } return; }
});
// paste: links into a link row split into rows; text/html into docs gets cleaned
document.addEventListener('paste', e => {
  const t = e.target, txt = e.clipboardData?.getData('text/plain') || '';
  if (t.dataset?.lf==='u' && ui.nd && urlsIn(txt).length > 1) { e.preventDefault(); readDraft(); const i = +t.dataset.li; ui.nd.links.splice(i, 1, ...parseLinks(txt)); renderDrawer(); toast('Split into separate rows.'); return; }
  const ed = t.closest?.('#ntDoc'); if (!ed) return;
  e.preventDefault();
  const html = e.clipboardData.getData('text/html');
  document.execCommand('insertHTML', false, html ? cleanHTML(html) : cleanHTML(txt.split(/\n{2,}/).map(p=>'<p>'+esc(p).replace(/\n/g,'<br>')+'</p>').join('')));
  docAutosave();
});
document.addEventListener('keydown', e => {
  const typing = e.target.closest && e.target.closest('input,textarea,select,[contenteditable]');
  if (!typing && me && !e.metaKey && !e.ctrlKey && !e.altKey) {
    if (e.key==='n' || e.key==='N') { e.preventDefault(); openDrawer('newtask',''); return; }
    if (e.key==='/') { e.preventDefault(); if (ui.route!=='tasks') location.hash = '#tasks'; setTimeout(()=>$('#q')?.focus(), 60); return; }
  }
});
document.addEventListener('keydown', e => { if (e.key==='Escape') { if (ui.drawer) closeDrawer(); else if (ui.menu) { ui.menu=false; render(); } } if (e.key==='Enter' && e.target.matches('tr[data-creator]')) openDrawer('creator', e.target.dataset.creator); if (e.key==='Enter' && e.target.matches('tr[data-ledger]')) openDrawer('ledger', e.target.dataset.ledger); });
document.addEventListener('input', e => {
  if (e.target.id==='q') { ui.q = e.target.value; render(); }
  if (e.target.id==='nq') { ui.nq = e.target.value; render(); }
  if (e.target.id==='chIn') { ui.chDraft = {...(ui.chDraft||{}), [ui.ch||'general']: e.target.value}; autoGrow(e.target); }
  if (e.target.id==='nIn') autoGrow(e.target);
  if (e.target.id==='ntDoc') docAutosave();
  if (e.target.dataset.lf && ui.nd) { const i = +e.target.dataset.li; ui.nd.links[i] = {...(ui.nd.links[i]||{t:'',u:''}), [e.target.dataset.lf]: e.target.value}; }
  if (e.target.id==='cU') { const u = e.target.value.trim().replace(/^@/,''); for (const [k,,id] of SOC) { const el = document.getElementById(id); if (el && !el.dataset.touched) { el.value = k==='youtube' && u ? '@'+u : u; syncSoc(el); } } const n = $('#cN'); if (n && !n.dataset.touched) n.value = u; }
  if (e.target.dataset.soc) { e.target.dataset.touched = e.target.value ? '1' : ''; syncSoc(e.target); }
  if (e.target.id==='cN') e.target.dataset.touched = e.target.value ? '1' : '';
  if (e.target.id==='rX' || e.target.id==='rL') syncRecruitLinks();
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id==='detSw') { ui.detail = t.checked; keep(); render(); return; }
  if (t.id==='whoSel') { ui.who = t.value; keep(); render(); }
  if (t.id==='focusSel') { ui.focus = t.value; keep(); render(); }
  if (t.id==='ownSel') { ui.owner = t.value; render(); }
  if (t.dataset.feat && isAdmin()) { const v = {...FEAT_DEF, ...(S.settings.features?.value||{})}; v[t.dataset.feat] = t.checked; save('settings', {key:'features', value:v}, {text:`turned ${t.checked?'on':'off'} ${(FEAT_LIST.find(f=>f[0]===t.dataset.feat)||[])[1]}`}); }
  if (t.dataset.role && isAdmin()) { const p = {...S.profiles[t.dataset.role]}; p.role = t.value; if (demo) { apply('profiles', p); soon(); } else sb.from('profiles').update({role:t.value}).eq('id', p.id).then(({error})=>error?toast('Only the person themself can change their profile. Ask them, or change it in Supabase.'):toast(`${p.name} is now ${t.value}`)); }
  const tr = t.closest('tr[data-money]');
  if (tr && t.dataset.f) { const m = {...S.money[tr.dataset.money]}; if (!m.id) return; m[t.dataset.f] = (t.dataset.f==='est'||t.dataset.f==='actual') ? (t.value.trim()===''?null:pnum(t.value)) : t.value; save('money', m, {text:`updated "${m.item}" in the budget`}); }
  if (t.dataset.be) { const v = {...BE_DEF, ...(S.settings.breakeven?.value||{})}; v[t.dataset.be] = pnum(t.value); save('settings', {key:'breakeven', value:v}); }
  const d = ui.drawer;
  if (d?.kind==='task') {
    const tk = S.tasks[d.id]; if (!tk) return;
    const map = {tTitle:'title',tStart:'start_date',tEnd:'due_date',tPhase:'phase',tNotes:'notes',blk:'block'};
    if (t.id==='tRep') { tk.repeat = t.value; if (tk.repeat && !tk.series) tk.series = tk.id; setTask(tk, {text: tk.repeat ? `set "${tk.title}" to repeat ${RLBL[tk.repeat].toLowerCase()}` : `stopped "${tk.title}" repeating`, task:tk.id}); renderDrawer(); return; }
    if (t.id==='tOwn') { tk.owners = t.value.split(',').map(s=>s.trim()).filter(Boolean); setTask(tk, {text:`assigned "${tk.title}" to ${tk.owners.join(', ')}`, task:tk.id}); return; }
    if (map[t.id]) { tk[map[t.id]] = t.value || (t.type==='date' ? null : ''); setTask(tk, t.id==='tNotes' ? {text:`updated notes on "${tk.title}"`, task:tk.id} : t.id==='blk' ? {text:`flagged a roadblock on "${tk.title}": ${t.value}`, task:tk.id} : null); }
  }
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target;
  if (f.id==='loginF') { $('#loginMsg').textContent = ''; const { error } = await sb.auth.signInWithPassword({email:$('#em').value.trim(), password:$('#pw').value}); if (error) $('#loginMsg').textContent = error.message==='Invalid login credentials' ? 'That email and password don\u2019t match.' : error.message; return; }
  if (f.id==='pwF') { const { error } = await sb.auth.updateUser({password:$('#np').value}); if (error) { $('#pwMsg').textContent = error.message; return; } history.replaceState(null,'',location.pathname+'#week'); start(); return; }
  if (f.id==='cmF') { const txt = $('#cmT').value.trim(); if (!txt) return toast('Write a comment first.'); const row = {id: demo ? uid('k') : crypto.randomUUID(), task_id: ui.drawer.id, by_name: myName(), body: txt, created_at: new Date().toISOString()}; const t = S.tasks[row.task_id]; save('comments', row, {text:`commented on "${t?.title}": ${txt.slice(0,80)}`, task:row.task_id}); $('#cmT').value=''; renderDrawer(); return; }
  if (f.id==='tagF') { const v = $('#newTag').value.trim(); const t = S.tasks[ui.drawer?.id]; if (!v || !t) return; if (!(t.tags||[]).includes(v)) { t.tags = [...(t.tags||[]), v]; setTask(t, {text:`added the area "${v}" to "${t.title}"`, task:t.id}); } renderDrawer(); return; }
  if (f.id==='ntF') { const title = $('#nT').value.trim(); if (!title) return toast('Give the task a name.'); const id = uid('t'); const tags = [...document.querySelectorAll('[data-ntag][aria-pressed=true]')].map(b=>b.dataset.ntag); setTask({id,title,owners:$('#nO').value.split(',').map(s=>s.trim()).filter(Boolean),phase:$('#nP').value,start_date:$('#nS').value||null,due_date:$('#nE').value||null,notes:$('#nN').value,block:'',status:'todo',repeat:$('#nR').value,series:$('#nR').value?id:null,tags,created_by:myName(),created_at:new Date().toISOString()}, {text:`added the task "${title}"`, task:id}); openDrawer('task', id); return; }
  if (f.id==='crF') {
    const id = ui.drawer.id, name = $('#cN').value.trim(); if (!name) return toast('Add a name.');
    const prev = S.creators[id];
    const c = {...(prev||{}), id, name, twitch: twLogin($('#cTw').value), youtube: $('#cYt').value.trim(), tiktok: cleanH($('#cTk').value), x: cleanH($('#cX').value), instagram: cleanH($('#cIg').value)};
    if (!c.is_brand) Object.assign(c, {status:$('#cS').value, games:$('#cG').value, content_type:$('#cT').value, schedule:$('#cSc').value, local:$('#cL').value, owner:$('#cO').value, color:$('#cCol').value, notes:$('#cNo').value, bio:$('#cBio').value});
    save('creators', c, {text: prev ? `updated ${name}'s profile` : `added creator ${name}${c.twitch?` (twitch.tv/${c.twitch})`:''}`});
    toast(prev ? 'Saved' : 'Added. Numbers arrive with the next daily update.'); { const want = c.status==='Signed' || c.is_brand ? 'creators' : 'recruit'; if (want==='recruit') ui.rtab='creators'; if (prev && prev.status!==c.status && c.status==='Signed') toast(`${name} is signed and now on the Creators tab.`); if (!prev && ui.route!==want) location.hash = '#'+want; } setTimeout(renderDrawer, 50); return;
  }
  if (f.id==='logF') {
    const cid = ui.drawer.id, d = today(); let n = 0;
    for (const [k] of PLAT) { const raw = $('#lg_'+k).value.trim(); if (!raw) continue; const ex = Object.values(S.stats).find(s=>s.creator_id===cid&&s.platform===k&&s.day===d); save('stats', {...(ex||{id: demo ? uid('s') : crypto.randomUUID()}), creator_id:cid, platform:k, day:d, followers:pnum(raw), source:'manual'}); n++; }
    if (n) { log({text:`logged numbers for ${S.creators[cid]?.name}`}); toast('Numbers saved'); setTimeout(renderDrawer,50); } else toast('Enter at least one number.');
    return;
  }
  if (f.id==='ledF') {
    const id = ui.drawer.id, prev = S.ledger[id], item = $('#lgI').value.trim(); if (!item) return toast('Name the payment.');
    const amt = pnum($('#lgA').value); if (!$('#lgA').value.trim()) return toast('Add an amount.');
    const url = $('#lgU').value.trim(); if (url && !/^https:\/\//.test(url)) return toast('Receipt links need to start with https://');
    const l = {...(prev||{status:'due', created_by:myName(), created_at:new Date().toISOString()}), id, item, amount:amt, due_date:$('#lgD').value||null, repeat:$('#lgR').value, category:$('#lgC').value, payee:$('#lgP').value.trim(), owner:$('#lgO').value, method:$('#lgM').value.trim(), proof_url:url, notes:$('#lgN').value, updated_by:myName(), updated_at:new Date().toISOString()};
    if (l.repeat && !l.series) l.series = l.id;
    save('ledger', l, {text: prev ? `updated the payment "${item}"` : `added a payment: ${item} (${money(amt)}${l.repeat?' '+(LREP.find(x=>x[0]===l.repeat)||[])[1].toLowerCase():''})`}); closeDrawer(); return;
  }
  if (f.id==='launchF') { const v = $('#launchD').value; if (!v) return; save('settings', {key:'launch', value:{date:v}}, {text:`set the launch date to ${fd(v)}`}); toast('Launch date saved'); return; }
  if (f.id==='chF') { sendMsg(); return; }
  if (f.id==='nqF') {
    const v = $('#nIn').value.trim(); if (!v) return toast('Paste a link or type a note.');
    if (urlsIn(v).length > 1) {
      const L = parseLinks(v), first = v.split('\n')[0].trim(), id = uid('n');
      const n = {id, kind:'links', title: urlsIn(first).length ? 'Links · ' + fd(today()) : first.slice(0,80), body:'', url:'', doc:'', links:L, area:$('#nArea').value, pinned:$('#nPin').checked, sort:0, created_by:myName(), created_at:new Date().toISOString()};
      save('notes', n, {text:`added a list of ${L.length} links: "${n.title}"`}); toast(`Saved ${L.length} links as one list.`); setTimeout(()=>openDrawer('note', id), 50); return;
    }
    const url = isUrl(v) ? v : '', id = uid('n');
    const n = {id, title: url ? (SITE(url) ? `${SITE(url)}: ${host(url)}` : host(url)) : v.split('\n')[0].slice(0,80), body: url ? '' : (v.length>80 ? v : ''), url, area:$('#nArea').value, pinned:$('#nPin').checked, sort:0, created_by:myName(), created_at:new Date().toISOString()};
    save('notes', n, {text:`added ${url?'a link':'a note'}: "${n.title}"`});
    if (url) { toast('Added. Give it a better name?'); setTimeout(()=>openDrawer('note', id), 50); }
    return;
  }
  if (f.id==='noteF') { const isNew = !S.notes[ui.drawer.id]; if (saveDraft()) { if (isNew && ui.nd.kind!=='note') { toast('Added'); renderDrawer(); } else closeDrawer(); } return; }
  if (f.id==='numF') {
    const d = today(); let n = 0, bad = 0;
    for (const inp of document.querySelectorAll('[data-num]')) {
      const raw = inp.value.trim(); if (!raw) continue;
      const v = parseCount(raw); if (v==null) { bad++; inp.style.borderColor='var(--block)'; continue; }
      const [cid,k] = inp.dataset.num.split('|');
      const ex = Object.values(S.stats).find(s=>s.creator_id===cid&&s.platform===k&&s.day===d);
      save('stats', {...(ex||{id: demo ? uid('s') : crypto.randomUUID()}), creator_id:cid, platform:k, day:d, followers:v, avg_viewers:ex?.avg_viewers??null, source:'manual'}); n++;
    }
    if (bad) return toast(`${bad} number${bad>1?'s':''} couldn't be read. Use digits, or 12.4k / 1.2m.`);
    if (!n) return toast('Type at least one number.');
    log({text:`checked ${n} social number${n>1?'s':''}`}); toast(`Saved ${n} number${n>1?'s':''}.`); return;
  }
  if (f.id==='rcF') {
    const id = ui.drawer.id, name = $('#rN').value.trim(); if (!name) return toast('Add a name.');
    const prev = S.recruits[id];
    const r = {...(prev||{}), id, name, game:$('#rG').value, found_on:$('#rF').value, x:cleanH($('#rX').value), kind:$('#rK').value, status:$('#rS').value, owner:$('#rO').value, role:$('#rR').value, rank:$('#rRk').value, discord:$('#rD').value, region:$('#rRg').value, last_contact:$('#rLC').value||null, link:$('#rL').value, notes:$('#rNo').value};
    ui.game = r.game; ui.rtab = 'esports'; save('recruits', r, {text: prev ? (prev.status!==r.status ? `moved ${name} to ${r.status}` : `updated prospect ${name}`) : `added ${GAMES[r.game][0]} ${r.kind==='team'?'team':'player'} ${name}${r.found_on?' from '+r.found_on:''}`}); closeDrawer(); if (!prev && ui.route!=='recruit') location.hash = '#recruit'; return;
  }
});
document.addEventListener('click', async e => {
  if (!e.target.closest('#forgot')) return;
  const em = $('#em').value.trim(); if (!em) { $('#loginMsg').textContent = 'Type your email first.'; return; }
  const { error } = await sb.auth.resetPasswordForEmail(em, {redirectTo: location.origin + location.pathname});
  $('#loginMsg').style.color = error ? 'var(--block)' : 'var(--done)';
  $('#loginMsg').textContent = error ? error.message : 'Check your email for a link to set your password.';
});

/* ---------- boot ---------- */
async function start() {
  try {
    await loadAll();
    const p = S.profiles[session.user.id];
    me = p || null;
    if (p?.theme) { document.documentElement.dataset.theme = p.theme; try { localStorage.setItem('7h-theme', p.theme); } catch {} }
    route();
  } catch (err) {
    $('#app').innerHTML = `<div class="gate"><div class="card"><img src="assets/mark-violet.png" alt=""><h1>Can't load the team data</h1><p class="mute">${esc(err.message||err)}</p><button class="btn p" onclick="location.reload()">Try again</button></div></div>`;
  }
}
function boot() {
  if (window.SEVENHILLS_DEMO) {
    demo = true; const D = window.SEVENHILLS_DEMO;
    for (const t of Object.keys(D)) { if (t==='activity') S.activity = D.activity; else D[t].forEach(r=>apply(t,r)); }
    me = {id:'demo', name:'Nosh', role:'Founder'}; route(); return;
  }
  const C = window.SEVENHILLS_CONFIG || {};
  if (!C.supabaseUrl || !C.supabaseAnonKey || !window.supabase) return setupNeeded();
  sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey);
  let started = false;
  sb.auth.onAuthStateChange((ev, s) => {
    session = s;
    if (ev === 'PASSWORD_RECOVERY' || /type=(invite|recovery)/.test(location.hash)) { setPw(); return; }
    if (!s) { started = false; gate(); return; }
    if (!started) { started = true; start(); }
  });
}
boot();
})();
