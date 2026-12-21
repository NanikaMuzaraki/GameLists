const $ = id => document.getElementById(id);
const KEY = 'game-holder';
const COLORS = [['#0e5a6b','#ffd166'],['#8f2d3c','#ffd9c2'],['#2f4b8f','#a9e5ff'],['#25624a','#d5f58c'],['#d98a1f','#3b1d0b'],['#59377f','#ffc4e1'],['#b9c94a','#22330f'],['#d8644a','#fff1d6']];

function webUrl(text) {            // only http(s) addresses are ever accepted
  try { const u = new URL(text); return /^https?:$/.test(u.protocol) ? u : null; } catch { return null; }
}
function load() {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch { return []; }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(mine)); return true; }
  catch { say('This browser is blocking storage, so changes will be lost when you close the page.', true); return false; }
}
let mine = load(), editing = null;
const idOf = g => (g.repo || g.play).toLowerCase().replace(/\/+$/, '');
const same = (a, b) => idOf(a) === idOf(b) || !!a.play && a.play === b.play;
const all = () => { const fixed = window.GAMES || []; return [...fixed, ...mine.filter(m => !fixed.some(g => same(g, m)))]; };
const MIN_HOLDERS = 8, ROW = 4;

function say(text, bad = false) { $('status').textContent = text; $('status').className = bad ? 'bad' : ''; }
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

// Cover art: a mirrored pixel creature generated from the game's address, so it never changes.
function cover(id) {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rnd = () => { h = Math.imul(h ^ h >>> 15, 2246822507) + 0x9e3779b9 | 0; return ((h ^ h >>> 13) >>> 0) / 4294967296; };
  const [bg, fg] = COLORS[Math.floor(rnd() * COLORS.length)];
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 16 12'); svg.setAttribute('class', 'cover'); svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('shape-rendering', 'crispEdges');
  const box = (x, y, w, hh, f) => { const r = document.createElementNS(NS, 'rect'); for (const [k, v] of Object.entries({ x, y, width: w, height: hh, fill: f })) r.setAttribute(k, v); svg.append(r); };
  box(0, 0, 16, 12, bg);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) {
    const eye = y === 3 && x === 2, body = y > 1 && y < 6 && x > 1;
    if (!eye && (body || rnd() < .46)) { box(4 + x, 2 + y, 1, 1, fg); box(11 - x, 2 + y, 1, 1, fg); }
  }
  return svg;
}

function draw() {
  const games = all(), q = $('search').value.trim().toLowerCase();
  $('search').hidden = games.length < 2 && !q;
  const items = games.map((g, i) => [g, i]).filter(([g]) => `${g.name} ${g.about || ''}`.toLowerCase().includes(q)).map(([g, i]) => filled(g, i + 1));
  if (q) { if (!items.length) items.push(el('li', 'none', `No games match “${q}”.`)); }
  else {                          // always whole rows, with at least one holder free
    const total = Math.max(MIN_HOLDERS, Math.ceil((games.length + 1) / ROW) * ROW);
    for (let n = games.length + 1; n <= total; n++) items.push(vacant(n));
  }
  $('grid').replaceChildren(...items);
}

function filled(g, n) {
  const li = el('li', 'holder'), a = el('a', 'game'), slot = el('span', 'slot'), foot = el('div', 'foot');
  if (g.play) a.href = '#play=' + encodeURIComponent(idOf(g));
  else { a.href = g.repo; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  if (g.cover) { const i = el('img', 'cover'); i.alt = ''; i.src = g.cover; i.onerror = () => i.replaceWith(cover(idOf(g))); slot.append(i); }
  else slot.append(cover(idOf(g)));
  a.append(slot, el('span', 'name', g.name), el('span', 'about', g.play ? g.about : 'No play link yet. Opens on GitHub.'));
  foot.append(el('span', 'num', String(n)));
  if (g.repo) { const r = el('a', '', 'GitHub'); r.href = g.repo; r.target = '_blank'; r.rel = 'noopener noreferrer'; foot.append(r); }
  if (mine.includes(g)) {
    const b = el('button', '', 'Edit'); b.type = 'button'; b.setAttribute('aria-label', 'Edit ' + g.name);
    b.onclick = () => openEdit(g); foot.append(b);
  }
  li.append(a, foot); return li;
}

function vacant(n) {
  const li = el('li', 'holder vacant'), b = el('button', 'game'), slot = el('span', 'slot'), foot = el('div', 'foot');
  b.type = 'button'; b.setAttribute('aria-label', `Add a game to the next free holder (holder ${n} is empty)`);
  slot.append(el('span', 'plus', 'Add game')); b.append(slot, el('span', 'name', 'Empty'));
  b.onclick = () => { $('link').value = ''; $('addError').textContent = ''; $('adder').showModal(); };
  foot.append(el('span', 'num', String(n))); li.append(b, foot); return li;
}

// Turn a pasted link into a game. GitHub repos are looked up to find where the game runs.
async function resolve(text) {
  const u = webUrl(/^https?:\/\//i.test(text) ? text : 'https://' + text);
  if (!u || !u.hostname.includes('.')) throw Error('That is not a web link. Paste one like https://github.com/owner/game.');
  const parts = u.pathname.split('/').filter(Boolean);
  if (!/^(www\.)?github\.com$/i.test(u.hostname)) {
    const last = (parts.filter(p => !/\.html?$/i.test(p)).pop() || u.hostname).replace(/[-_]+/g, ' ');
    return { game: { name: last, about: '', play: u.href, repo: '' } };
  }
  if (parts.length < 2) throw Error('That link is a GitHub profile. Paste the link to one game’s repository.');
  const owner = parts[0], repo = parts[1].replace(/\.git$/, '');
  const pages = `https://${owner.toLowerCase()}.github.io/` + (repo.toLowerCase() === `${owner}.github.io`.toLowerCase() ? '' : repo + '/');
  const game = { name: repo.replace(/[-_]+/g, ' '), about: '', play: pages, repo: `https://github.com/${owner}/${repo}` };
  let res;
  try { res = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`); } catch { /* offline: handled below */ }
  if (res?.status === 404) throw Error('GitHub has no public repository at that link. Check the spelling, or whether it is private.');
  if (!res?.ok) return { game, note: 'GitHub could not be reached, so the play link is a guess. Use Edit if it does not load.' };
  const info = await res.json();
  game.about = (info.description || '').replace(/:[a-z0-9_+-]+:/g, '').trim();
  const home = info.homepage && webUrl(/^https?:\/\//i.test(info.homepage) ? info.homepage : 'https://' + info.homepage);
  // GitHub Pages first: it can be shown inside the player, while many official sites refuse to be.
  game.play = info.has_pages ? pages : home && !/(^|\.)github\.com$/i.test(home.hostname) ? home.href : '';
  return { game, note: game.play ? '' : 'It has no playable web page listed on GitHub. If you know where it runs, add the play link with Edit.' };
}

$('add').onsubmit = async e => {
  e.preventDefault();
  $('addGo').disabled = true; $('addGo').textContent = 'Looking up…'; $('addError').textContent = '';
  try {
    const { game, note } = await resolve($('link').value.trim());
    if (all().some(g => same(g, game))) throw Error(`${game.name} is already in a holder.`);
    if ($('adder').open) {        // closed while looking up means cancelled
      mine.push(game); $('search').value = ''; draw(); $('adder').close();
      if (save()) say(`Added ${game.name}. ${note || ''}`);
    }
  } catch (err) { $('addError').textContent = err.message; }
  $('addGo').disabled = false; $('addGo').textContent = 'Add game';
};
$('addCancel').onclick = () => $('adder').close();
$('search').oninput = draw;

function openEdit(g) { editing = g; $('eName').value = g.name; $('ePlay').value = g.play; $('ePlay').required = !g.repo; $('edit').showModal(); }
$('cancel').onclick = () => $('edit').close();
$('edit').querySelector('form').onsubmit = e => {
  const play = $('ePlay').value.trim();
  $('ePlay').setCustomValidity('');
  if (play && !webUrl(play)) { e.preventDefault(); $('ePlay').setCustomValidity('Use a link that starts with https://'); $('ePlay').reportValidity(); return; }
  editing.name = $('eName').value.trim() || editing.name; editing.play = play;
  if (save()) say(`Saved ${editing.name}.`); draw();
};
$('ePlay').oninput = () => $('ePlay').setCustomValidity('');
$('remove').onclick = () => {
  if (!confirm(`Remove ${editing.name} from its holder?`)) return;
  mine = mine.filter(g => g !== editing); $('edit').close();
  if (save()) say(`Removed ${editing.name}.`); draw();
};

// Player. The address hash holds the game, so the browser's Back button works too.
function route() {
  let id = '';
  try { id = decodeURIComponent((location.hash.match(/^#play=(.+)/) || [])[1] || ''); } catch { /* malformed hash */ }
  const g = id && all().find(x => x.play && idOf(x) === id);
  $('player').hidden = !g; $('shelf').hidden = !!g; $('stage').replaceChildren();
  document.title = g ? `${g.name} – Game Holder` : 'Game Holder';
  if (!g) return;
  $('playing').textContent = g.name; $('newtab').href = g.play;
  const f = el('iframe'); f.title = g.name;
  // Games can run and save progress, but cannot redirect this page.
  f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-pointer-lock allow-modals allow-downloads');
  f.allow = 'fullscreen; gamepad; autoplay'; f.src = g.play;
  f.onload = () => f.focus();
  $('stage').append(f);
}
$('restart').onclick = route;
$('full').onclick = () => $('stage').requestFullscreen?.();
addEventListener('hashchange', route);
draw(); route();
