// Permanent games, shown in this order.
// Games added on the page itself come after these and are saved in that browser.
// Each entry: { name, about, play, repo, cover, multiplayer, maxPlayers }
//   play:  address the game runs at (or "" if it can only be viewed on GitHub)
//   repo:  GitHub address (optional)
//   cover: picture in the covers folder, 4:3 (optional; without one, pixel art is generated)
//   multiplayer: true only if the game itself supports online play (see README.md)
//   maxPlayers: the most players the game allows online (optional)
window.GAMES = [
  {
    name: 'SlimeBound',
    about: 'Eat. Evolve. Descend.',
    play: 'https://nanikamuzaraki.github.io/SlimeBound/',
    repo: 'https://github.com/nanikamuzaraki/SlimeBound',
    cover: 'covers/slimebound-title.png?v=2',
    multiplayer: true,
    maxPlayers: 4,
  },
  {
    name: 'BoneSoul',
    about: 'A very small skeleton, in a very old kingdom.',
    play: 'https://nanikamuzaraki.github.io/BoneSoul/',
    repo: 'https://github.com/nanikamuzaraki/BoneSoul',
    cover: 'covers/bonesoul-title.png?v=3',
    phone: true, // has buttons for phones: there it fills the screen and turns sideways
    multiplayer: true,
    maxPlayers: 4,
  },
  {
    name: 'Harvest Hollow',
    about: 'Grow a neglected farm into a thriving one.',
    play: 'https://nanikamuzaraki.github.io/HarvestHollow/',
    repo: 'https://github.com/nanikamuzaraki/HarvestHollow',
    cover: 'covers/harvesthollow-title.png?v=2',
    multiplayer: true,
    maxPlayers: 4,
  },
];
