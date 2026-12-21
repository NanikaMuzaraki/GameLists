// The list of public rooms. There is no server: hosts of public rooms and players who are looking meet in one
// shared Trystero room, where each host announces their own. Nobody is connected to it unless they host a public room
// or pressed "Public rooms". lobby.js talks to it only through window.OpenRooms.
(() => {
  const CDN = 'https://esm.sh/trystero@0.27.0', APP_ID = 'nanikamuzaraki.github.io/GameLists', PLACE = '~open-rooms', MOST = 50;
  const rooms = new Map();                   // host id -> their room
  let link = null, send = () => {}, visit = 0, leaving = Promise.resolve(), mine = null, looking = false, slow = false, failed = false, changed = () => {};

  // Announcements come from strangers, so every field is checked. Only a room code is ever used from them, never an address.
  function check(d) {
    if (!d || typeof d !== 'object' || !/^[A-Z0-9]{4,12}$/.test(d.code)) return null;
    const text = (v, n) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '';
    const max = Number.isInteger(d.max) ? Math.min(Math.max(d.max, 1), 32) : 8;
    return { code: d.code, name: text(d.name, 20) || 'A player', game: text(d.game, 300), playing: d.playing === true, max, count: Number.isInteger(d.count) ? Math.min(Math.max(d.count, 1), max) : 1 };
  }

  async function connect() {
    const now = ++visit, live = fn => (...a) => { if (now === visit) fn(...a); };
    slow = failed = false;
    setTimeout(live(() => { slow = true; changed(); }), 7000);     // long enough to say that nobody is there
    try {
      await leaving;
      const { joinRoom, scale, clearUserIdentity } = await import(CDN);
      await clearUserIdentity(APP_ID);       // a new identity for every visit, see lobby.js
      if (now !== visit) return;
      link = joinRoom({ appId: APP_ID, identity: 'none', use: [scale()] }, PLACE);
      const ad = link.makeAction('room');
      send = target => ad.send(mine || { off: true }, target ? { target } : {}).catch(() => { /* they just left */ });
      ad.onMessage(live((d, { userId }) => {
        const r = check(d);
        if (!r) rooms.delete(userId); else if (rooms.has(userId) || rooms.size < MOST) rooms.set(userId, r);
        changed();
      }));
      link.onUserJoin(live(({ userId }) => { if (mine) send(userId); }), { replay: true });
      link.onUserLeave(live(({ userId }) => { if (rooms.delete(userId)) changed(); }));
      if (mine) send();
    } catch (err) {
      console.error('The list of open rooms could not be reached:', err);
      if (now === visit) { visit++; failed = true; changed(); }
    }
  }
  let wanted = false;
  function update() {
    const want = looking || !!mine;
    if (want === wanted && !failed) return;
    wanted = want;
    if (want) return connect();
    visit++; rooms.clear(); send = () => {};
    if (link) leaving = link.leave().catch(() => {});
    link = null; failed = false;
  }
  addEventListener('pagehide', () => { if (link) link.leave(); });

  window.OpenRooms = {
    list: () => [...rooms.values()].sort((a, b) => (a.count >= a.max) - (b.count >= b.max) || a.playing - b.playing || a.name.localeCompare(b.name)),
    status: () => failed ? 'failed' : slow ? 'ready' : 'searching',
    looking: () => looking,
    look(on, fn) { if (fn) changed = fn; looking = on; update(); changed(); },
    announce(room) {                         // null takes it off the list
      if (JSON.stringify(room) === JSON.stringify(mine)) return;
      const was = mine; mine = room;
      if (link && (room || was)) send();
      if (room || !was) update(); else setTimeout(update, 300);     // let the goodbye go out first
    },
  };
})();
