// Permanent games, shown in this order.
// Games added on the page itself come after these and are saved in that browser.
// Each entry: { name, about, play, repo, cover, multiplayer, maxPlayers }
//   play:  address the game runs at (or "" if it can only be viewed on GitHub)
//   repo:  GitHub address (optional)
//   cover: picture in the covers folder, 4:3 (optional; without one, pixel art is generated)
//   multiplayer: true only if the game itself supports online play (see README.md)
//   maxPlayers: the most players the game allows online (optional)
//   cloud: how to make an account for cloud saves inside the game (optional; shows a Cloud save button above it)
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
    cloud: 'BoneSoul can keep your journeys online, so you can carry on from any computer. Create a free BoneSoul account in the game: open Load game, then Cloud saves, or the Cloud tab in the pause menu. The account is for BoneSoul only. You only need a username and a password, no email. Write your password down: it cannot be reset.',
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
