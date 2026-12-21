// Permanent games. They fill the holders in this order, starting at holder 1.
// Games added on the page itself come after these and are saved in that browser.
// Each entry: { name, about, play, repo, cover }
//   play:  address the game runs at (or "" if it can only be viewed on GitHub)
//   repo:  GitHub address (optional)
//   cover: picture in the covers folder, 4:3 (optional; without one, pixel art is generated)
window.GAMES = [
  {
    name: 'SlimeBound',
    about: 'Eat. Evolve. Descend.',
    play: 'https://nanikamuzaraki.github.io/SlimeBound/',
    repo: 'https://github.com/nanikamuzaraki/SlimeBound',
    cover: 'covers/slimebound-title.png',
  },
];
