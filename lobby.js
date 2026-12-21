// Multiplayer lobby: rooms, players, host, and launching one game for everybody.
// It connects players' browsers directly (Trystero, loaded only when a room is opened).
// It does NOT synchronise gameplay: each game does that itself. See README.md.
// app.js talks to it only through window.Lobby, at the bottom of this file.
(() => {
  const CDN = 'https://esm.sh/trystero@0.27.0';
  const APP_ID = 'nanikamuzaraki.github.io/GameLists';
  const SITE = 'https://nanikamuzaraki.github.io/GameLists/';   // used for invites when the page is opened from disk
  const MAX_PLAYERS = 8, LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const NAME_KEY = 'game-holder-name', HOST_KEY = 'game-holder-hosting';

  // Only the host changes this. Everyone else holds a copy.
  // term goes up each time the host changes, rev each time the host changes something.
  const blank = () => ({ host: '', term: 0, rev: 0, game: '', status: 'lobby', match: 0, open: false, order: [] });   // open: a public room, shown in the list

  let room = null, phase = 'idle', me = '', code = '', state = blank(), visit = 0;
  let send = {}, leaving = Promise.resolve(), getSockets = () => ({}), poll = 0, electTimer = 0, waitTimer = 0, unanswered = false;
  let name = '', playing = false;
  const people = new Map();                 // other players: id -> { name, where }

  const isHost = () => !!me && state.host === me;
  const inRoom = () => phase === 'open';
  const library = () => window.GAMES || []; // rooms use the shared list only, so no web address is ever taken from another player
  const chosen = () => library().find(g => g.play && idOf(g) === state.game);
  const cleanName = v => (typeof v === 'string' ? v : '').replace(/\s+/g, ' ').trim().slice(0, 20);
  const nameOf = id => id === me ? name : people.get(id)?.name || 'A player';
  const store = (area, key, value) => { try { value === null ? area.removeItem(key) : area.setItem(key, value); } catch { /* storage blocked */ } };
  const recall = (area, key) => { try { return area.getItem(key); } catch { return null; } };

  function note(text, bad = false) {
    $('roomNote').textContent = text; $('roomNote').className = bad ? 'bad' : '';
    $('playNote').textContent = playing ? text : '';
  }

  // ---- Entering and leaving -------------------------------------------------
  const newCode = () => [...crypto.getRandomValues(new Uint32Array(6))].map(n => LETTERS[n % LETTERS.length]).join('');
  function readCode(text) {                 // accepts a code or a whole invite link
    let t = text.trim();
    try { t = new URL(t).searchParams.get('room') || ''; } catch { /* not a link */ }
    t = t.toUpperCase().replace(/[\s-]/g, '');
    return /^[A-Z0-9]{4,12}$/.test(t) ? t : '';
  }
  function setAddress(c) {
    try { const u = new URL(location.href); c ? u.searchParams.set('room', c) : u.searchParams.delete('room'); history.replaceState(null, '', u); } catch { /* not allowed on some file:// pages */ }
  }
  const invite = () => (location.protocol === 'file:' ? SITE : location.origin + location.pathname) + '?room=' + code;

  async function enter(c, create, open = false) {
    if (phase !== 'idle') return;
    const mine = ++visit;
    OpenRooms.look(false);
    phase = 'opening'; code = c; note(create ? 'Opening the room…' : `Joining room ${c}…`); render();
    let r;
    try {
      await leaving;
      const lib = await import(CDN);
      if (mine !== visit) return;
      getSockets = lib.getRelaySockets || getSockets;
      // A new identity for every visit. Otherwise someone who leaves and comes back answers connection offers that were
      // meant for their last visit, and can wait a minute or more to be connected.
      await lib.clearUserIdentity(APP_ID);
      if (mine !== visit) return;
      // Some home networks refuse a direct link between two players. scale() then passes their messages through
      // someone both can reach. Without it, only the host would see everyone.
      r = lib.joinRoom({ appId: APP_ID, identity: 'none', maxUsers: MAX_PLAYERS, use: [lib.scale()] }, c);
      listen(r, mine);
      const self = await r.getSelf();
      if (mine !== visit) return;           // left while connecting; leave() already closed it
      me = self.userId;
    } catch (err) {
      console.error('Multiplayer could not start:', err);
      if (mine === visit) leave('Multiplayer could not start. Check your internet connection, then refresh the page and try again.', true);
      return;
    }
    phase = 'open'; setAddress(c); poll = setInterval(signal, 2000);
    if (create) { state.open = open; claim(); note(open ? 'Public room open. Anyone can join it, and you can still send the invite link.' : 'Private room open. Send the invite link to your friends.'); }
    else if (!state.host) {
      note('Looking for the other players…');
      let saved = null;
      try { saved = JSON.parse(recall(sessionStorage, HOST_KEY)); } catch { /* ignore */ }
      const wasHost = saved?.code === c;    // this tab hosted the room and was refreshed
      waitTimer = setTimeout(() => {
        if (state.host) return;
        if (wasHost) { state = { ...state, term: Number(saved.term) || 0, match: Number(saved.match) || 0, game: String(saved.game || ''), open: saved.open === true }; claim(); note('You are hosting again.'); return; }
        unanswered = true; note('No host has answered yet. Check the code, keep waiting, or host this room yourself.', true); render();
      }, wasHost ? 8000 : 20000);
    }
    render(); draw();
  }

  function leave(message = 'You left the room.', bad = false) {
    visit++;
    clearInterval(poll); clearTimeout(electTimer); clearTimeout(waitTimer);
    if (room) leaving = room.leave().catch(() => {});
    room = null; phase = 'idle'; me = ''; code = ''; state = blank(); send = {}; people.clear(); unanswered = false;
    store(sessionStorage, HOST_KEY, null); setAddress(''); advertise();
    note(message, bad); render(); draw(); label();
  }

  // ---- Messages between players --------------------------------------------
  function listen(r, mine) {
    room = r;
    const live = fn => (...a) => { if (mine === visit) fn(...a); };
    const channel = key => { const a = r.makeAction(key); return { on: fn => a.onMessage(live(fn)), send: (d, target) => a.send(d, target ? { target } : {}).catch(() => { /* that player just left */ }) }; };
    send = { hello: channel('hello'), state: channel('state'), order: channel('order') };

    send.hello.on((d, { userId }) => {
      const known = people.get(userId), n = cleanName(d?.name) || 'Player';
      people.set(userId, { name: n, where: d?.where === 'game' ? 'game' : 'lobby' });
      if (!known?.name) note(`${n} joined.`);
      render();
    });
    send.state.on((d, { userId }) => receive(d, userId));
    send.order.on((d, { userId }) => {      // instructions only the current host may give
      if (userId !== state.host) return;
      if (d === 'host') { claim(); note('You are now the host.'); }
      if (d === 'remove') leave('The host removed you from the room.', true);
    });

    r.onUserJoin(live(({ userId }) => {
      if (!people.has(userId)) people.set(userId, { name: '', where: 'lobby' });
      send.hello.send({ name, where: playing ? 'game' : 'lobby' }, userId);
      if (isHost()) change({ order: roster() });
      render();
    }), { replay: true });
    r.onUserLeave(live(({ userId }) => {
      const who = nameOf(userId); people.delete(userId);
      note(`${who} disconnected.`);
      if (isHost()) change({ order: roster() });
      else if (userId === state.host) elect(who);
      render();
    }));
    r.onError(live(err => {
      if (err.code === 'room-full' && !people.size) leave('That room is full.', true);
      else if (err.code === 'peer-connect-failed' && !people.size) note('Another player was found, but a firewall or network blocked the direct connection.', true);
      else if (err.code === 'relay-failed') note('The connection service cannot be reached right now.', true);
    }));
  }
  const hello = () => { if (inRoom()) send.hello.send({ name, where: playing ? 'game' : 'lobby' }); };

  // ---- Host ownership -------------------------------------------------------
  // Join order, dropping anyone gone and adding anyone new. The next in line takes over if the host vanishes.
  function roster() {
    const here = [me, ...people.keys()];
    return [...state.order.filter(id => here.includes(id)), ...here.filter(id => !state.order.includes(id))];
  }
  function claim() {
    clearTimeout(electTimer); clearTimeout(waitTimer); unanswered = false;
    const before = state;
    state = { ...state, host: me, term: state.term + 1, rev: 1, order: roster() };
    publish(before);
  }
  function change(patch) {
    if (!isHost()) return;
    const before = state;
    state = { ...state, ...patch, rev: state.rev + 1 };
    publish(before);
  }
  function publish(before) {
    send.state.send(state);
    store(sessionStorage, HOST_KEY, JSON.stringify({ code, term: state.term, match: state.match, game: state.game, open: state.open }));
    apply(before);
  }
  function receive(d, from) {
    if (!d || d.host !== from || ![d.term, d.rev, d.match].every(Number.isSafeInteger) || typeof d.game !== 'string' || !Array.isArray(d.order)) return;
    const newer = d.term > state.term || d.term === state.term && (d.host === state.host ? d.rev > state.rev : !state.host || d.host < state.host);
    if (!newer) { if (isHost()) send.state.send(state, from); return; }   // tell an outdated host who is in charge
    clearTimeout(electTimer); clearTimeout(waitTimer); unanswered = false;
    const before = state;
    state = { host: d.host, term: d.term, rev: d.rev, match: d.match, game: d.game.slice(0, 300), status: d.status === 'playing' ? 'playing' : 'lobby', open: d.open === true, order: d.order.filter(x => typeof x === 'string').slice(0, 32) };
    if (before.host !== state.host) {
      if (before.host === me) store(sessionStorage, HOST_KEY, null);
      note(before.host ? `${nameOf(state.host)} is now the host.` : 'You are in the room.');
    }
    apply(before);
  }
  function elect(who) {
    const line = roster().filter(id => id !== state.host), turn = Math.max(0, line.indexOf(me));
    note(`${who} (host) disconnected. Choosing a new host…`);
    clearTimeout(electTimer);
    electTimer = setTimeout(() => {         // later players wait longer, in case the first in line has gone too
      if (inRoom() && !people.has(state.host) && !isHost()) { claim(); note('The host left, so you are now the host.'); }
    }, 2000 + turn * 3000);
  }

  // React to a new state, whether it is ours or the host's.
  function apply(before) {
    const joined = !!before.host || isHost();     // someone arriving mid-match gets a button instead of being thrown in
    if (state.status === 'playing' && state.match !== before.match && joined) launch();
    else if (state.status === 'lobby' && before.status === 'playing' && playing) { location.hash = ''; note('The host ended the match.'); }
    render(); draw(); label(); advertise();
  }
  // The host keeps the list of open rooms up to date. See open-rooms.js.
  function advertise() {
    OpenRooms.announce(isHost() && state.open ? { code, name, game: state.game, playing: state.status === 'playing', count: people.size + 1, max: MAX_PLAYERS } : null);
  }
  function launch() {
    if (!chosen()) { note('Your page is out of date and does not have this game. Refresh the page.', true); return; }
    const hash = '#play=' + encodeURIComponent(state.game);
    if (location.hash === hash) route(); else location.hash = hash;
  }

  // ---- Drawing --------------------------------------------------------------
  function signal() {
    const online = navigator.onLine !== false && (people.size > 0 || Object.values(getSockets()).some(s => (s?.socket || s)?.readyState === 1));
    const text = phase === 'opening' ? 'Connecting' : !online ? 'Reconnecting' : people.size ? 'Connected' : 'Online, no one else here yet';
    if ($('signal').textContent !== text) $('signal').textContent = text;
    $('signal').className = text === 'Connected' ? 'on' : text.startsWith('Online') ? 'ready' : '';
  }
  function button(text, spoken, fn) { const b = el('button', 'small', text); b.type = 'button'; b.setAttribute('aria-label', spoken); b.onclick = fn; return b; }

  function render() {
    const open = phase !== 'idle', host = isHost(), g = chosen(), live = state.status === 'playing';
    const crowded = !!g?.maxPlayers && people.size + 1 > g.maxPlayers;
    $('roomDoor').hidden = open; $('roomInside').hidden = !open; renderOpen();
    if (!open) return;
    $('roomCode').textContent = code; signal();
    $('copyLink').disabled = !inRoom(); $('shareLink').hidden = !navigator.share || !inRoom();
    $('takeOver').hidden = !unanswered;
    $('accessText').textContent = state.open ? 'Public: anyone can find and join.' : 'Private: only with the code or link.';
    $('accessSwitch').hidden = !host; $('accessSwitch').textContent = state.open ? 'Make private' : 'Make public';

    const ids = me ? roster() : [];
    $('count').textContent = `${ids.length} of ${MAX_PLAYERS}`;
    $('players').replaceChildren(...ids.map((id, i) => {
      const li = el('li'), p = people.get(id), who = el('span', 'who', id === me ? `${name} (you)` : p.name || 'New player');
      li.append(el('span', 'port', `${i + 1}P`), who);
      if (id === state.host) li.append(el('span', 'crown', 'Host'));
      li.append(el('span', 'where', id !== me && !p.name ? 'Connecting' : (id === me ? playing : p.where === 'game') ? 'In game' : 'In lobby'));
      if (host && id !== me) li.append(
        button('Make host', `Make ${nameOf(id)} the host`, () => send.order.send('host', id)),
        button('Remove', `Remove ${nameOf(id)} from the room`, () => { if (confirm(`Remove ${nameOf(id)} from the room?`)) send.order.send('remove', id); }));
      return li;
    }));

    $('pickArt').replaceChildren(...(g ? [art(g)] : []));
    $('pickName').textContent = g ? g.name : state.game ? 'Unknown game' : 'No game picked yet';
    $('pickInfo').textContent = !g ? (state.game ? 'Refresh the page to get the newest game list.' : host ? 'Pick one of the games below.' : 'The host picks the game.')
      : crowded && !live ? `Too many players: ${g.name} allows up to ${g.maxPlayers}.`
      : (live ? 'Match in progress. ' : host ? 'Ready to start. ' : 'Waiting for the host to start. ')
        + (g.multiplayer ? `You play together online${g.maxPlayers ? `, up to ${g.maxPlayers} players` : ''}.` : 'It opens for everyone, but each player plays separately: this game has no online mode yet.');
    $('start').hidden = !host || live; $('start').disabled = !g || crowded;
    $('rejoin').hidden = !live || !g; $('endMatch').hidden = !host || !live;
  }
  function renderOpen() {
    const on = OpenRooms.looking() && phase === 'idle', list = on ? OpenRooms.list() : [];
    $('findRooms').textContent = on ? 'Hide public rooms' : 'Public rooms'; $('findRooms').setAttribute('aria-expanded', on);
    $('openRooms').hidden = !on; if (!on) return;
    $('openNote').textContent = list.length ? '' : { failed: 'The list could not be reached. Check your internet connection and try again.', ready: 'No public rooms right now. Create one and it shows up here for others.', searching: 'Looking for public rooms…' }[OpenRooms.status()];
    const had = document.activeElement?.dataset?.code;
    $('openList').replaceChildren(...list.map(r => {
      const li = el('li'), g = library().find(x => x.play && idOf(x) === r.game), full = r.count >= r.max, words = el('div', 'openWords');
      words.append(el('span', 'who', `${r.name}’s room`), el('span', 'where', `${g ? g.name : 'No game picked yet'}${r.playing ? ', match in progress' : ''}`));
      const b = button(full ? 'Full' : 'Join', full ? `${r.name}’s room is full` : `Join ${r.name}’s room`, () => enter(r.code, false)); b.disabled = full; b.dataset.code = r.code;
      li.append(words, el('span', 'port', `${r.count} of ${r.max}`), b); return li;
    }));
    if (had) $('openList').querySelector(`[data-code="${had}"]`)?.focus({ preventScroll: true });
  }
  function label() {
    $('back').textContent = inRoom() ? 'Back to lobby' : 'Back to games';
    if (!playing) $('playNote').textContent = '';
  }

  // ---- Controls -------------------------------------------------------------
  function init() {
    name = cleanName(recall(localStorage, NAME_KEY)) || 'Player ' + (1000 + crypto.getRandomValues(new Uint32Array(1))[0] % 9000);
    $('myName').value = name;
    $('myName').onchange = () => { name = cleanName($('myName').value) || name; $('myName').value = name; store(localStorage, NAME_KEY, name); hello(); render(); advertise(); };
    $('accessSwitch').onclick = () => { change({ open: !state.open }); note(state.open ? 'The room is public now.' : 'The room is private now.'); };
    $('createPublic').onclick = () => enter(newCode(), true, true);
    $('findRooms').onclick = () => { OpenRooms.look(!OpenRooms.looking(), renderOpen); };
    $('create').onclick = () => enter(newCode(), true);
    $('joinForm').onsubmit = e => {
      e.preventDefault();
      const c = readCode($('joinCode').value);
      if (c) { $('joinCode').value = ''; enter(c, false); } else note('That is not a room code. Codes look like K7M2QX.', true);
    };
    $('copyLink').onclick = async () => {
      try { await navigator.clipboard.writeText(invite()); note('Invite link copied.'); } catch { prompt('Copy this invite link:', invite()); }
    };
    $('shareLink').onclick = () => navigator.share({ title: 'Game Holder', text: `Join my game room: ${code}`, url: invite() }).catch(() => {});
    $('leave').onclick = () => leave();
    $('takeOver').onclick = () => { claim(); note('You are hosting this room.'); };
    $('start').onclick = () => { if (chosen()) change({ status: 'playing', match: state.match + 1 }); };
    $('rejoin').onclick = launch;
    $('endMatch').onclick = () => { if (!people.size || confirm('End the match and bring everyone back to the lobby?')) change({ status: 'lobby' }); };
    addEventListener('pagehide', () => { if (room) room.leave(); });
    addEventListener('pageshow', e => { if (e.persisted && inRoom()) location.reload(); });

    const asked = new URLSearchParams(location.search).get('room');
    if (asked !== null) {
      const c = readCode(asked);
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      if (c) enter(c, false); else { setAddress(''); note('That invite link has a broken room code. Ask for a new one.', true); }
    }
    render();
  }

  window.Lobby = {
    init, inRoom,
    // A game was clicked on the shelf. Returns true when the room handled it.
    pick(g) {
      if (!inRoom()) return false;
      const id = idOf(g);
      if (!isHost()) note(state.status === 'playing' && id === state.game ? 'Press Join match to play.' : 'The host picks the game. Leave the room to play on your own.');
      else if (state.status === 'playing') note('End the match before picking another game.');
      else if (!g.play || !library().includes(g)) note('Only games on the shared list can be played in a room. Games you added yourself are not on your friends’ pages.');
      else { change({ game: id }); note(`${g.name} picked.`); }
      $('lobby').scrollIntoView({ block: 'nearest' });
      return true;
    },
    picked: g => inRoom() && state.game === idOf(g),
    playLabel: g => !inRoom() ? '' : state.game === idOf(g) ? 'Picked' : isHost() ? 'Pick for room' : 'Host picks',
    // In a room, only the game the host started may open.
    blocks: g => inRoom() && !(state.status === 'playing' && state.game === idOf(g)),
    // Games marked multiplayer: true are told which room they belong to. Others open unchanged.
    address(g) {
      if (!inRoom() || !g.multiplayer) return g.play;
      const u = new URL(g.play);
      for (const [k, v] of Object.entries({ room: `${code}-${state.match}`, name, host: isHost() ? '1' : '0', players: String(people.size + 1) })) u.searchParams.set(k, v);
      return u.href;
    },
    moved(inGame) { playing = inGame; label(); hello(); render(); },
  };
})();
