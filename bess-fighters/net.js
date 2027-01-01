// BESS Fighters online: a lobby kept in Firebase, then the two browsers talk straight to each other.
// Both sides run the same fight from the same button presses, so only presses ever cross the wire.
const Net = (() => {
  const CFG = window.FOX_ONLINE, $ = q => document.querySelector(q), F_ = 1000 / 60; let H = null, db = null, room = null, S = null, busy = 0;
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt !== undefined) n.textContent = txt; return n; };
  const clean = s => s.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14);
  const rid = () => { const a = crypto.getRandomValues(new Uint8Array(8)); return [...a].map(v => 'abcdefghjkmnpqrstuvwxyz23456789'[v % 31]).join(''); };
  const lockOf = async (id, pw) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('fox:' + id + ':' + pw)))].map(v => v.toString(16).padStart(2, '0')).join('');
  let loaded = false, myName = '', invite = null, list = {}, hub = false, inside = false, spot = 'lobby', people = {}, lives = {}, hubOffs = [], hushed = new Set(), saidAt = -9999, skew = 0, listOff = null, target = null;
  try { myName = clean(localStorage.getItem('foxname') || ''); } catch (e) {}
  try { const q = new URLSearchParams(location.search).get('join'); if (q && /^[a-z0-9]{8}$/.test(q)) invite = q; } catch (e) {}

  // ---------- screens ----------
  const view = (v, txt) => { for (const s of document.querySelectorAll('#online [data-v]')) s.hidden = !s.dataset.v.split(' ').includes(v); $('#online').dataset.now = v; if (txt !== undefined) $('#onote').textContent = txt; say(''); };
  const say = t => { $('#owarn').textContent = t; $('#owarn').hidden = !t; };
  const at = v => $('#online').dataset.now === v;
  function chips() { const id = H.pick(), g = $('#oplay canvas').getContext('2d'); g.clearRect(0, 0, 52, 52); if (H.face(id)) g.drawImage(H.face(id), 0, 0); $('#oplay b').textContent = H.label(id); }
  function named() { const n = clean($('#oname').value); if (!n) { say('Type your name first.'); $('#oname').focus(); return false; } myName = n; try { localStorage.setItem('foxname', n); } catch (e) {} return true; }
  // ---------- the room: who's here, and the chat ----------
  const SPOT = { lobby: 'In the lobby', host: 'Waiting for a fight', fight: 'Fighting', watch: 'Watching a fight' }, tidy = (v, n) => String(v).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  let seat = ''; const faces = {}; // a watcher's row says which game they're at, in the slot that otherwise holds their fighter
  const row = () => ({ name: myName, fighter: spot === 'watch' && seat ? 'eye:' + seat : H.pick(), at: spot, t: db.now });
  const stands = id => !id ? [] : Object.entries(people).filter(([, v]) => v && v.at === 'watch' && v.fighter === 'eye:' + id && typeof v.name === 'string' && Date.now() + skew - v.t < 200000).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([, v]) => clean(v.name) || 'Player');
  const here = at => { if (at) spot = at; if (db && hub && inside) db.set('lobby/' + db.uid, row()).catch(() => {}); };
  const stay = () => { if (db && hub && inside) db.goneAt('lobby/' + db.uid).catch(() => {}); };
  const pic = id => { const c = el('canvas'); c.width = c.height = 52; c.setAttribute('aria-hidden', 'true'); if (H.face(id)) c.getContext('2d').drawImage(H.face(id), 0, 0); return c; };
  function drawPeople() {
    const now = Date.now() + skew, all = Object.entries(people).filter(([id, q]) => q && typeof q.name === 'string' && SPOT[q.at] && (id === db.uid || now - q.t < 200000)).sort((a, b) => (b[0] === db.uid) - (a[0] === db.uid) || b[1].t - a[1].t), box = $('#opeople'); box.textContent = ''; $('#ocount').textContent = all.length;
    for (const [id, q] of all.slice(0, 40)) { const li = el('li', id === db.uid ? 'me' : ''), d = el('div'); d.append(el('b', '', (clean(q.name) || 'Player') + (id === db.uid ? ' (you)' : '')), el('span', 'at-' + q.at, SPOT[q.at])); if (H.face(q.fighter)) faces[id] = q.fighter; li.append(pic(faces[id] || ''), d); box.append(li); }
  }
  function addMsg(m, key) {
    if (!m || typeof m.text !== 'string' || typeof m.name !== 'string' || hushed.has(m.uid) || Date.now() + skew - m.t > 86400000) return; const box = $('#clog'), low = box.scrollHeight - box.scrollTop - box.clientHeight < 60, mine = m.uid === db.uid, li = el('li', mine ? 'me' : ''), who = el(mine ? 'b' : 'button', 'cn', clean(m.name) || 'Player'); li.dataset.k = key; li.dataset.u = m.uid;
    if (!mine) { who.type = 'button'; who.title = 'Hide messages from ' + who.textContent; who.onclick = () => { hushed.add(m.uid); for (const e of [...box.children]) if (e.dataset.u === m.uid) e.remove(); const n = el('li', 'dim', 'Messages from ' + who.textContent + ' are hidden. '), u = el('button', 'cn', 'Undo'); u.type = 'button'; u.onclick = () => { hushed.delete(m.uid); n.remove(); }; n.append(u); box.append(n); box.scrollTop = 1e6; }; }
    const d = new Date(typeof m.t === 'number' ? m.t : Date.now()), tm = el('time', '', (d.toDateString() === new Date().toDateString() ? '' : 'Yesterday ') + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0')); li.append(who, el('span', '', tidy(m.text, 140)), tm); const em = box.querySelector('.none'); if (em) em.remove(); box.append(li); while (box.children.length > 300) box.firstChild.remove(); if (low || mine) box.scrollTop = 1e6; if (!mine && performance.now() - hubAt > 2500 && (at('home') || at('wait'))) Snd.play('move');
  }
  let hubAt = 0;
  async function chat() {
    const box = $('#ctext'), text = tidy(box.value, 140); if (!text) return; const t = performance.now(); if (t - saidAt < 1150) { say('One message a second, please.'); return; } saidAt = t; say(''); box.value = ''; const k = db.key('chat');
    try { await db.update({ ['chat/' + k]: { uid: db.uid, name: myName, text, t: db.now }, ['said/' + db.uid]: db.now }); } catch (e) { const li = $('#clog').querySelector('[data-k="' + k + '"]'); if (li) li.remove(); if (!box.value) box.value = text; say("That message didn't send. Try again."); }
  }
  async function enterRoom() {
    if (!named() || busy) return; busy = 1; view('busy', 'Walking in...'); inside = true; spot = 'lobby';
    try { await db.set('lobby/' + db.uid, row()); hub = true; } catch (e) { hub = false; } busy = 0; document.querySelector('#online').classList.toggle('nohub', !hub);
    if (hub && !hubOffs.length) { stay(); hubAt = performance.now(); $('#clog').textContent = ''; $('#clog').append(el('li', 'dim none', 'No messages yet. Say g\'day.')); const oops = () => {}; const beat = setInterval(() => here(), 60000);
      hubOffs = [db.on('lobby', v => { people = v || {}; if (at('home') || at('wait')) drawPeople(); }, oops), db.tail('chat', 300, addMsg, oops), db.on('live', v => { lives = v || {}; if (at('home')) drawList(); }, oops), () => clearInterval(beat)];
      db.older('chat', Date.now() + skew - 86460000, 60).then(L => { if (L.length) return db.update(Object.fromEntries(L.map(k => ['chat/' + k, null]))); }).catch(() => {}); }
    if (at('busy')) lobby();
  }
  function quit() { inside = false; for (const f of hubOffs) f(); hubOffs = []; if (db && hub) db.remove('lobby/' + db.uid).catch(() => {}); }

  function drawList() {
    if (!loaded) { $('#olist').textContent = ''; $('#olist').append(el('li', 'dim', 'Looking for games...')); return; }
    const box = $('#olist'), now = Date.now() + skew, all = Object.entries(list).filter(([id, q]) => q && q.open && q.uid !== db.uid && now - q.t < 200000).sort((a, b) => (b[0] === invite) - (a[0] === invite) || b[1].t - a[1].t); box.textContent = '';
    if (invite && !list[invite]) box.append(el('li', 'dim', "Your mate's game isn't open right now. It'll show up here when they're back on the game screen."));
    for (const [id, q] of all) {
      const li = el('li'), who = el('div'); who.append(el('b', '', q.name), el('span', '', (H.label(q.fighter) || '?') + ' at ' + (H.stage(q.stage) || '?') + (q.locked ? ' · needs a password' : ''))); const b = el('button', 'btn', 'Join'); b.setAttribute('aria-label', 'Join ' + q.name + "'s game"); b.onclick = () => ask(id, q);
      if (H.face(q.fighter)) { const c = el('canvas'); c.width = c.height = 52; c.getContext('2d').drawImage(H.face(q.fighter), 0, 0); c.setAttribute('aria-hidden', 'true'); li.append(c); } li.append(who, b); if (id === invite) li.className = 'inv'; box.append(li);
    }
    const on = Object.entries(lives).filter(([id, q]) => /^[a-z0-9]{8}$/.test(id) && q && q.uid !== db.uid && now - q.t < 3600000 && H.label(q.fa) && H.label(q.fb) && H.stage(q.stage)).sort((a, b) => b[1].t - a[1].t);
    for (const [id, q] of on) { const li = el('li', 'on'), who = el('div'), b = el('button', 'btn eye', 'Watch'), A = clean(String(q.a)) || 'Player', B = clean(String(q.b)) || 'Player'; who.append(el('b', '', A + ' v ' + B), el('span', '', 'On now · ' + H.label(q.fa) + ' v ' + H.label(q.fb) + ' at ' + H.stage(q.stage) + ' · ' + tidy(q.w, 5))); b.setAttribute('aria-label', 'Watch ' + A + ' v ' + B); b.onclick = () => spectate(id); li.append(pic(q.fa), pic(q.fb), who, b); box.append(li); }
    if (!all.length && !on.length && !invite) box.append(el('li', 'dim', 'No open games right now. Create one and invite a mate.'));
  }
  async function hello() { // sign in once, quietly
    if (db) return db; const M = await import('./firebase.js?v=' + (CFG.v || 1)); const d = await M.connect(CFG);
    d.on('.info/serverTimeOffset', v => { skew = v || 0; }); let up = false; d.on('.info/connected', v => { if (v && up) { here(); stay(); if (room && room.host) { if (!S) post().catch(() => {}); else db.onGone(wipe(room.id)).catch(() => {}); } } up = up || !!v; }); return db = d;
  }
  async function open() {
    H.show('online'); chips(); $('#oname').value = myName; view('busy', 'Connecting...');
    try { await hello(); } catch (e) { console.warn(e); view('note', "Couldn't reach the online service. Check your connection and try again."); return; }
    if (!at('busy')) return; if (inside) return lobby(); view('name'); if (!matchMedia('(pointer:coarse)').matches) { $('#oname').focus(); $('#oname').select(); }
  }
  function lobby(msg) { H.show('online'); view('home'); if (msg) say(msg); here('lobby'); chips(); drawList(); if (hub) drawPeople(); $('#clog').scrollTop = 1e6; if (!listOff) listOff = db.rooms(Date.now() + skew - 3600000, v => { loaded = true; list = Object.fromEntries(Object.entries(v).filter(([id, q]) => /^[a-z0-9]{8}$/.test(id) && q && typeof q.name === 'string' && H.label(q.fighter) && H.stage(q.stage)).map(([id, q]) => [id, { ...q, name: clean(q.name) || 'Player' }])); if (at('home')) drawList(); }, () => say("Couldn't load the list of games.")); }

  // ---------- hosting ----------
  const wipe = id => ({ ['rooms/' + id]: null, ['locks/' + id]: null, ['joins/' + id]: null, ['wires/' + id]: null, ...(hub ? { ['live/' + id]: null, ['feed/' + id]: null } : {}) });
  const roomRow = o => ({ uid: db.uid, name: myName, fighter: room.fighter, stage: room.stage, t: db.now, open: true, locked: !!room.lock, ...o });
  async function post() { const id = room.id; await db.update({ ['rooms/' + id]: roomRow(), ...(room.lock ? { ['locks/' + id]: room.lock } : {}) }); await db.onGone(wipe(id)); if (room && room.id === id && !S) watch(id); }
  // listens for whoever turns up. Set again after every reconnect, since the old listener dies with the old connection
  function watch(id) { if (room.off) room.off(); room.off = db.on('joins/' + id, j => { if (j && room && room.id === id && !S) { S = session(0, j.name, [room.fighter, j.fighter], room.stage); db.set('rooms/' + id + '/open', false).catch(() => {}); view('busy', clean(j.name || '?') + ' is joining...'); Snd.play('begin'); S.wire(id); } }, () => {}); }
  async function create() {
    const priv = $('#opriv').getAttribute('aria-pressed') === 'true', pw = $('#opw').value; if (!named()) return; if (priv && pw.trim().length < 3) { say('Choose a password with at least 3 characters.'); $('#opw').focus(); return; }
    if (busy) return; busy = 1; const id = rid(); room = { host: true, id, fighter: H.pick(), stage: H.venue(), lock: priv ? await lockOf(id, pw.trim()) : null };
    try { await post(); } catch (e) { console.warn(e); room = null; busy = 0; say("Couldn't create the game. Try again."); return; } busy = 0; if (!room) return;
    $('#owait').textContent = priv ? 'Private game. Send the link, and tell them the password: ' + pw.trim() : 'Your game is in the public list. You can send the link to a mate too.'; if (!S) { view('wait'); here('host'); if (hub) drawPeople(); $('#clog').scrollTop = 1e6; }
    room.beat = setInterval(() => { if (room && !S) db.set('rooms/' + id + '/t', db.now).catch(() => {}); }, 60000);
  }
  const link = () => { const u = new URL(location.href); u.search = ''; u.hash = ''; u.searchParams.set('v', CFG.v); u.searchParams.set('join', room.id); return u.href; };
  async function share() { const url = link(), b = $('#oshare'); try { if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ title: 'BESS Fighters', text: myName + ' wants to fight you in BESS Fighters', url }); await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; setTimeout(() => { b.textContent = 'Send link'; }, 2000); } catch (e) { if (e && e.name === 'AbortError') return; $('#olink').hidden = false; $('#olink').value = url; $('#olink').select(); } }
  // ---------- joining ----------
  function ask(id, q) { if (!named()) return; if (q.fighter === H.pick()) { say(q.name + ' is already using ' + H.label(q.fighter) + '. Tap Change to pick someone else.'); return; } target = { id, q }; if (!q.locked) return join(''); $('#ojpw').value = ''; view('pw', q.name + "'s game is private. Enter the password to join."); $('#ojpw').focus(); }
  async function join(pw) {
    if (busy || !target) return; busy = 1; const { id, q } = target; if (q.locked && !pw.trim()) { busy = 0; say('Enter the password.'); return; }
    const row = { uid: db.uid, name: myName, fighter: H.pick(), pw: q.locked ? await lockOf(id, pw.trim()) : '' };
    try { await db.set('joins/' + id, row); } catch (e) { busy = 0; const now = list[id]; if (!now || !now.open) lobby('That game has just gone. Pick another one.'); else if (q.locked) say("That password didn't work."); else lobby('Someone else got in first. Pick another game.'); return; }
    busy = 0; room = { host: false, id }; invite = null; try { history.replaceState(null, '', location.pathname); } catch (e) {} db.onGone({ ['joins/' + id]: null }).catch(() => {}); view('busy', 'Joining ' + q.name + '...'); S = session(1, q.name, [q.fighter, row.fighter], q.stage); S.wire(id);
  }
  function drop() { // leave whatever we're in and tidy up after ourselves
    const r = room, s = S; room = null; S = null; if (s) s.end(); if (r) { clearInterval(r.beat); if (r.off) r.off(); db.calmGone().then(stay).catch(() => {}); setTimeout(() => (r.host ? db.update(wipe(r.id)) : db.remove('joins/' + r.id)).catch(() => {}), s ? 1200 : 0); }
  }
  const leave = msg => { const s = S; if (s) s.bye(); drop(); H.stop(); lobby(msg); };

  // ---------- one opponent, one connection ----------
  // ---------- watching: the same fight, rebuilt here from both players' buttons ----------
  const A32 = '0123456789abcdefghijklmnopqrstuv', enc = v => A32[v >> 5 & 31] + A32[v & 31], deck = (s, i) => A32.indexOf(s[i]) << 5 | A32.indexOf(s[i + 1]), press_ = v => ({ x: Math.min(1, (v & 3) - 1), y: Math.min(1, (v >> 2 & 3) - 1), g: !!(v & 16), h: !!(v & 32), tap: (v >> 6 & 7) ? 'PKSTX'[(v >> 6 & 7) - 1] || null : null });
  function spectate(id) {
    if (busy || S || room) return; const q = { watch: true, live: false, slips: 0 }; let m = 0, n = 0, buf = [], sums = new Map(), off = null, offD = null, wait = true, since = 0, dead = false, rush = false; view('busy', 'Finding a seat...'); seat = id; here('watch'); q.crowd = () => stands(id); S = q;
    const gone = msg => { if (dead) return; drop(); H.stop(); lobby(msg); };
    offD = db.on('feed/' + id + '/d', raw => {
      if (dead) return; if (!raw) return gone(q.live ? 'That one has finished.' : "That fight isn't on any more."); let o; try { o = JSON.parse(raw); } catch (e) { return; }
      if (!o || o.m === m || !Number.isInteger(o.m) || !Array.isArray(o.f) || !(o.seed > 0 && o.seed < 2147483647) || !H.label(o.f[0]) || !H.label(o.f[1]) || o.f[0] === o.f[1] || !H.stage(o.s)) return; const w = Array.isArray(o.w) && o.w.length === 3 && o.w.every(v => Number.isInteger(v) && v >= 0 && v < 6) ? o.w : null;
      m = o.m; n = 0; buf = []; sums = new Map(); wait = true; rush = false; since = performance.now(); if (off) off();
      H.start({ fighters: o.f, stage: o.s, side: 0, seed: Math.floor(o.seed), score: w, names: [0, 1].map(i => clean(String((o.n || [])[i] || '')) || 'Player'), watch: true }); q.live = true;
      off = db.added('feed/' + id + '/i/' + m, (v, k) => { if (dead || typeof v !== 'string' || +k * 30 !== buf.length || v.length < 121) return; for (let i = 0; i < 120; i += 4) buf.push([deck(v, i), deck(v, i + 2)]); sums.set(buf.length, +v.slice(121)); }, () => {});
    }, () => gone("Couldn't get into that fight."));
    q.ready = () => { if (!q.live) return false; const have = buf.length - n, t = performance.now(); if (have > 0 && (!wait || have >= 45)) { wait = false; since = 0; if (!rush) H.stall(null); return true; } wait = true; since = since || t; if (t - since > 2500 && !H.over()) H.stall('Waiting for the players...'); return false; };
    q.rush = () => { const have = buf.length - n; if (have > 240) rush = true; if (have < 75) rush = false; return rush; }; // came in late, or fell behind: run ahead quietly until it's live
    q.turn = () => { const p = buf[n++] || [NEUTRAL, NEUTRAL]; return p.map(press_); };
    q.after = sum => { if (n % 30 === 0 && sums.has(n)) { if (sums.get(n) !== sum) { q.slips++; console.warn('watching: out of step at', n); } sums.delete(n); } };
    q.tap = q.again = q.bye = () => {}; q.seat = () => ({ n, have: buf.length - n, slips: q.slips, m });
    q.end = () => { dead = true; if (off) off(); if (offD) offD(); };
  }

  function session(side, foeName, fighters, stage) {
    const q = { side, foe: clean(foeName || '') || 'Player', live: false }, pub = !side && hub && room && !room.lock ? room.id : null; let air = '', airW = '', extra = 0, held = {}; const rid = room && room.id; q.crowd = () => stands(rid); const crowd = () => Object.entries(people).some(([id, v]) => v && id !== db.uid && v.at !== 'fight' && v.at !== 'host'); here('fight'); let pc = null, dc = null, relay = false, offs = [], ring = 0, wk = 0, dead = false, up = false;
    let outC = [], ctlN = 0, gotC = 0, heard = performance.now(), born = heard, lastSend = 0, rtt = [], pongs = null;
    let m = 0, n = 0, delay = 4, mine = [], theirs = [], acked = 0, sums = new Map(), theirSum = null, again = [0, 0], taps = [], stallAt = 0, fixing = 0;
    // how well we're keeping each other fed. Every half second each side reports the thinnest its buffer got; both use that to trim or pad their own button delay and to stay level with each other
    let lastP2P = performance.now(), lows = [], leadE = 0, wid = 0, rep = null, mineLow = 99, seenB = 0, adj = 0, good = 0, skip = 0, lastSkip = -99, late = 0, away = false, tries = 0, downAt = 0, lastRelay = 0;
    const room_ = () => direct() && !relay ? 16 : 30, lag = () => Math.max(0, mine.length - n) + adj;
    function tune(L) { const M = mineLow, avg = (Math.max(L, -14) + Math.max(M, -14)) / 2, lead = leadE = leadE * .6 + (L - M) * .2;
      if (L <= -24 || M <= -24) { good = 0; return; } // that was a dropout, not a wobble: more delay wouldn't have helped
      skip = lead >= 1.6 ? Math.min(2, Math.round(lead * .7)) : 0;
      if (avg < .6) { good = 0; adj = Math.min(adj + Math.min(3, Math.ceil(.6 - avg)), room_() - (mine.length - n)); } else if (avg > 2) { if (++good >= 4) { good = 2; if (lag() > 2) adj--; } } else good = 0; }
    const rescue = async () => { // the line went quiet: ask for a new route without leaving the fight
      if (dead || side || !pc || tries > 5) return; tries++; try { await pc.setLocalDescription(await pc.createOffer({ iceRestart: true })); wireOut({ sdp: pc.localDescription.toJSON() }); } catch (e) {} };
    const hid = () => { if (m) send(true); }; document.addEventListener('visibilitychange', hid); offs.push(() => document.removeEventListener('visibilitychange', hid));
    const base = () => 'wires/' + room.id + '/', me = side ? 'g' : 'h', them = side ? 'h' : 'g';
    const wireOut = o => { if (!dead && room) db.set(base() + me + '/s' + String(wk++).padStart(4, '0'), JSON.stringify(o)).catch(() => {}); };
    q.wire = id => {
      let made = false; const early = [];
      const ice = async c => { try { await pc.addIceCandidate(c); } catch (e) {} };
      const setup = ch => { dc = ch; ch.onopen = () => { heard = performance.now(); up = true; }; ch.onmessage = e => { lastP2P = performance.now(); got(e.data); }; };
      try {
        if (window.FOX_RELAY) throw 0; pc = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }); pc.onicecandidate = e => { if (e.candidate) wireOut({ ice: e.candidate.toJSON() }); }; pc.oniceconnectionstatechange = () => { const st = pc && pc.iceConnectionState; if (st === 'failed') { downAt = performance.now(); rescue(); } else if (st === 'disconnected') { const at = downAt = performance.now(); setTimeout(() => { if (downAt === at) rescue(); }, 1500); } else if (st === 'connected' || st === 'completed') { downAt = 0; tries = 0; } };
        if (side) pc.ondatachannel = e => setup(e.channel); else { setup(pc.createDataChannel('fox', { ordered: false, maxRetransmits: 0 })); pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => wireOut({ sdp: pc.localDescription.toJSON() })).catch(() => {}); }
      } catch (e) { pc = null; }
      const sig = async raw => { let o; try { o = JSON.parse(raw); } catch (e) { return; } if (!pc) return; if (o.sdp) { try { await pc.setRemoteDescription(o.sdp); made = true; for (const c of early) ice(c); if (side) { await pc.setLocalDescription(await pc.createAnswer()); wireOut({ sdp: pc.localDescription.toJSON() }); } } catch (e) {} } else if (o.ice) made ? ice(o.ice) : early.push(o.ice); };
      const hear = (v, k) => { if (dead) return; if (k[0] === 's') sig(v); else got(v); };
      offs.push(db.added(base() + them, hear, () => {}), db.changed(base() + them, hear, () => {}));
    };
    const direct = () => dc && dc.readyState === 'open';
    // anything that must arrive goes in a numbered list that is resent until the other side has it
    const ctl = o => { outC.push([++ctlN, o]); send(true); };
    function send(now) {
      if (dead || !room) return; const t = performance.now(), quiet = m && t - lastP2P > 450, viaRelay = !direct() || relay || quiet; if (viaRelay && !quiet && t - born < (window.FOX_RELAY ? 0 : 6000)) return; const dc_ = direct() && (now || t - lastSend >= 12), rl_ = viaRelay && (now || t - lastRelay >= (stallAt ? 50 : 66)); if (!dc_ && !rl_) return; if (dc_) lastSend = t; if (rl_) lastRelay = t;
      const p = { m, a: gotC, k: theirs.length, p: Math.round(t) }; if (outC.length) p.c = outC.slice(0, 6); if (pongs !== null) { p.q = pongs; pongs = null; } if (m) { p.f = acked; p.i = mine.slice(acked, acked + 240); if (sums.last) p.h = sums.last; if (rep) p.b = rep; } if (document.hidden) p.z = 1;
      const s = JSON.stringify(p); if (dc_) try { dc.send(s); } catch (e) {} if (rl_) db.set(base() + me + '/r' + (ring++ % 6), s).catch(() => {});
    }
    function got(raw) {
      let p; try { p = JSON.parse(raw); } catch (e) { return; } if (dead || !p || typeof p !== 'object' || String(raw).length > 20000) return; heard = performance.now(); relay = !direct() || heard - lastP2P > 450; away = !!p.z;
      if (typeof p.q === 'number') { const r = heard - p.q; if (r >= 0 && r < 5000) { rtt.push(r); if (rtt.length > 12) rtt.shift(); } } if (typeof p.p === 'number') pongs = p.p;
      while (outC.length && outC[0][0] <= p.a) outC.shift(); for (const [k, o] of Array.isArray(p.c) ? p.c : []) if (k === gotC + 1) { gotC = k; hearCtl(o); if (dead) return; }
      if (p.m !== m || !m) return; if (p.k > acked) acked = Math.min(p.k, mine.length);
      if (Array.isArray(p.i)) for (let j = 0; j < p.i.length; j++) if (p.f + j === theirs.length && theirs.length < n + 600) theirs.push(p.i[j] | 0);
      if (Array.isArray(p.b) && p.b[0] > seenB) { seenB = p.b[0]; if (n > 90) tune(+p.b[1] || 0); }
      if (p.h) { theirSum = p.h; match(); }
    }
    function hearCtl(o) {
      if (!o) return; if (o.bye) return gone(q.foe + ' left the game.'); if (o.go && side) return start(o.go); if (o.again) { again[1 - side] = 1; H.note(q.foe + ' wants a rematch'); rematch(); }
    }
    function match() { if (theirSum && sums.has(theirSum[0])) { const [k, v] = theirSum; theirSum = null; if (sums.get(k) !== v) { console.warn('out of step at', k); q.slips = (q.slips || 0) + 1; if (!side && !fixing) { fixing = 1; deal(H.score()); } } } }
    // the host deals every match: same dice, same delay, same fighters
    function deal(score) { const r = rtt.slice().sort((a, b) => a - b)[rtt.length >> 1] || 80; // only a starting point: it trims itself once the fight is on
      const go = { m: m + 1, seed: crypto.getRandomValues(new Uint32Array(1))[0] % 2147483646 + 1, d: Math.max(3, Math.min(direct() ? 12 : 24, Math.ceil(r / 2 / F_) + (direct() ? 2 : 6))), f: fighters, s: stage, w: score || null }; start(go); ctl({ go }); if (pub) { const w = score || [0, 0]; air = ''; held = {}; extra = 0; airW = w[0] + '-' + w[1];
        db.update({ ['live/' + pub]: { uid: db.uid, a: myName, b: q.foe, fa: fighters[0], fb: fighters[1], stage, w: airW, t: db.now }, ['feed/' + pub + '/d']: JSON.stringify({ ...go, n: [myName, q.foe] }), ['feed/' + pub + '/i']: null }).catch(() => {}); } }
    function cast(sum) { if (n % 30) return; const c = air; air = ''; if (c.length !== 120 || (H.over() && ++extra > 4)) return; held['feed/' + pub + '/i/' + m + '/' + String(n / 30 - 1).padStart(5, '0')] = c + '.' + sum; if (crowd()) { const out = held; held = {}; db.update(out).catch(() => {}); } /* nobody about, nothing sent: kept here until someone could be watching */ const w = H.score().slice(0, 2).join('-'); if (w !== airW) { airW = w; db.set('live/' + pub + '/w', w).catch(() => {}); } }
    function start(o) {
      const w = Array.isArray(o.w) && o.w.length === 3 && o.w.every(v => Number.isInteger(v) && v >= 0 && v < 6) ? o.w : null; if (!Number.isInteger(o.m) || o.m <= m || !Array.isArray(o.f) || !(o.seed > 0 && o.seed < 2147483647) || !H.label(o.f[0]) || !H.label(o.f[1]) || o.f[0] === o.f[1] || !H.stage(o.s)) return; m = o.m; delay = Math.max(1, Math.min(30, o.d | 0)); n = 0; mine = Array(delay).fill(NEUTRAL); theirs = Array(delay).fill(NEUTRAL); acked = delay; sums = new Map(); theirSum = null; again = [0, 0]; taps = []; fixing = 0; stallAt = 0; lows = []; mineLow = 99; leadE = wid = seenB = 0; rep = null; adj = good = skip = late = 0; lastSkip = -99; lastP2P = Math.max(lastP2P, performance.now() - 300); q.live = true;
      H.start({ fighters: o.f, stage: o.s, side, seed: Math.floor(o.seed), score: w, names: side ? [q.foe, myName] : [myName, q.foe] });
    }
    q.tap = k => { if (taps.length < 3) taps.push(k); };
    q.ready = () => { if (!q.live) return false; if (theirs.length > n) { if (stallAt) { const miss = Math.ceil((performance.now() - stallAt) / F_); for (let i = 0; i < Math.min(miss, 8); i++) lows.push(i - miss); stallAt = 0; } H.stall(null); if (skip > 0 && n - lastSkip >= 10) { skip--; lastSkip = n; return false; } return true; } // a hair ahead of them: give up one frame now rather than freeze later
      const t = performance.now(); stallAt = stallAt || t; if (t - stallAt > 900) H.stall(away ? q.foe + ' has switched away from the game...' : t - stallAt > 2500 ? q.foe + "'s connection dropped. Reconnecting..." : 'Waiting for ' + q.foe + '...'); send(); return false; };
    // one step: record our buttons for a moment from now, hand back what both sides pressed for this one
    q.turn = s => { lows.push(theirs.length - n); if (n % 30 === 29) { lows.sort((a, b) => a - b); mineLow = lows[2]; rep = [++wid, mineLow]; lows = []; }
      if (adj < 0 && mine.length - n > 2) adj++; else { mine.push((s.x + 1) | (s.y + 1) << 2 | (s.g ? 16 : 0) | (s.h ? 32 : 0) | (taps.length ? 'PKSTX'.indexOf(taps.shift()) + 1 : 0) << 6); if (adj > 0) { adj--; mine.push(mine.at(-1) & 63); } } const a = mine[n], b = theirs[n]; n++; if (pub) air += enc(a) + enc(b); return (side ? [b, a] : [a, b]).map(v => ({ x: Math.min(1, (v & 3) - 1), y: Math.min(1, (v >> 2 & 3) - 1), g: !!(v & 16), h: !!(v & 32), tap: (v >> 6 & 7) ? 'PKSTX'[(v >> 6 & 7) - 1] : null })); };
    q.after = sum => { if (pub) cast(sum); if (n % 30 === 0) { sums.set(n, sum); sums.last = [n, sum]; if (sums.size > 40) sums.delete(sums.keys().next().value); match(); } send(); };
    q.again = () => { if (again[side]) return; again[side] = 1; ctl({ again: 1 }); H.note('Waiting for ' + q.foe + '...'); rematch(); };
    const rematch = () => { if (!side && again[0] && again[1]) deal(); };
    q.bye = () => { if (!dead) { ctl({ bye: 1 }); send(true); } };
    const gone = msg => { if (dead) return; drop(); H.stop(); lobby(msg); };
    const beat = setInterval(() => { const t = performance.now(); if (!side && !m && (direct() || relay) && rtt.length >= 5) deal(); send(); if (t - heard > (m ? 20000 : 25000)) gone(m ? 'Lost the connection to ' + q.foe + '.' : "Couldn't connect to " + q.foe + '. Try again, or try on Wi-Fi.'); }, 50);
    q.end = () => { if (dead) return; const d = dc, c = pc; setTimeout(() => { dead = true; clearInterval(beat); offs.forEach(f => f()); try { d && d.close(); c && c.close(); } catch (e) {} }, 400); dead = true; };
    q.info = () => ({ m, n, now: mine.length - n, relay, ping: rtt.length ? rtt.slice().sort((a, b) => a - b)[rtt.length >> 1] : 0, delay, direct: !!direct(), rtt: rtt.at(-1), slips: q.slips || 0, buf: theirs.length - n }); return q;
  }
  const NEUTRAL = 1 | 1 << 2;

  function init(hooks) {
    H = hooks; if (!CFG || !CFG.databaseURL) return; $('#net').hidden = false; $('#net').onclick = () => { Snd.init(); Snd.play('move'); H.press($('#net'), open); }; $('#ochange').onclick = () => { Snd.play('move'); H.choose(true); };
    const press = (a, b) => { a.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-pressed', 'false'); const on = a.id === 'opriv'; $('#opwrow').hidden = !on; if (on) $('#opw').focus(); say(''); };
    $('#opub').onclick = () => press($('#opub'), $('#opriv')); $('#opriv').onclick = () => press($('#opriv'), $('#opub')); $('#onew').onclick = () => { if (named()) { view('create'); const on = id => { H.setArena(id); H.reel($('#ostages'), on); H.thumb($('#oprev'), id); }; H.reel($('#ostages'), on); H.thumb($('#oprev'), H.arena()); } };
    $('#ostages').replaceChildren();
    $('#ocreate').onsubmit = e => { e.preventDefault(); create(); }; $('#ojoin').onsubmit = e => { e.preventDefault(); join($('#ojpw').value); }; $('#oshare').onclick = share; $('#oenter').onsubmit = e => { e.preventDefault(); Snd.init(); Snd.play('move'); enterRoom(); }; $('#cform').onsubmit = e => { e.preventDefault(); chat(); }; $('#orename').onclick = () => { Snd.play('move'); view('name'); $('#oname').value = myName; $('#oname').focus(); }; $('#ohome').onclick = () => { drop(); quit(); if (listOff) { listOff(); listOff = null; } H.home(); }; for (const b of document.querySelectorAll('#online .oback')) b.onclick = () => { drop(); if (inside) lobby(); else { quit(); H.home(); } };
    addEventListener('pagehide', () => { if (S) S.bye(); }); if (invite) H.onEnter(open);
  }
  return { init, leave, open, get inside() { return inside; }, _w: () => S && S.seat && S.seat(), get on() { return S; }, _s: () => S && S.info && S.info() };
})();
