# Handoff notes

Last updated 23 December 2026. Use it to continue this work on another PC with Claude Code. This file is public, like the rest of the repo: keep private details out of it.

## Start here on the other PC

1. Put the four repos side by side in one folder:

   ```
   git clone https://github.com/NanikaMuzaraki/GameLists.git
   git clone https://github.com/NanikaMuzaraki/BoneSoul.git
   git clone https://github.com/NanikaMuzaraki/SlimeBound.git
   git clone https://github.com/NanikaMuzaraki/HarvestHollow.git
   ```

   If they are already there, run `git pull` in each one.
2. Open that folder in Claude Code and say: "Read GameLists/HANDOFF.md and continue from there."

On the first PC the folders have other names: `Game Holders Browser` is GameLists, `BoneSoul` has the same name, and `SlimeBound Browser Game` is SlimeBound.

## The projects

| Repo | What it is | Live page |
| --- | --- | --- |
| GameLists | Game Holder: a rack of games with multiplayer rooms | https://nanikamuzaraki.github.io/GameLists/ |
| BoneSoul | Metroidvania, solo or online co-op for up to 4 | https://nanikamuzaraki.github.io/BoneSoul/ |
| SlimeBound | Slime game with online co-op | https://nanikamuzaraki.github.io/SlimeBound/ |
| HarvestHollow | Farming game, solo or online co-op for up to 4 | https://nanikamuzaraki.github.io/HarvestHollow/ |

`README.md` in this repo explains the files, the rooms, and how a room starts a game.

## Done

- Game Holder page, with SlimeBound, BoneSoul and Harvest Hollow on the rack.
- Rooms with a code and invite link. The host picks and starts the game, and a new host takes over if the host leaves.
- Starting SlimeBound, BoneSoul or Harvest Hollow from a room puts everyone in the same online match.
- BoneSoul co-op. The old classic version was removed.
- BoneSoul 0.6 (all six regions) checked on the first PC on 22 December: every room runs and draws without errors, and old saves still load. A co-op test the same day over the real meeting servers passed: four players with one blocked pair, a shared Old Briar fight, quick rejoins and a new leader. Details are in BoneSoul's `CONTINUE.md`.
- BoneSoul save options, built, tested and pushed on 22 December: download a journey as a file, send it to another computer with a six character code, or copy it as text, also for shared co-op journeys. See BoneSoul's `CONTINUE.md`.
- BoneSoul Items update, built, tested and pushed on 22 December (commit `f7814d6`): 12 relics, Grave Dust and Soul Embers, Hob the Bone Smith (weapon upgrades to +3), five new weapons, and Mister Penny the Collector, who buys trinkets. Co-op version `NET_V` is now 4. See BoneSoul's `CONTINUE.md`.
- BoneSoul world expansion step 1, built, tested and pushed on 22 December (commit `f7814d6`): 28 planned area maps (`EXPANSION.md`), acts, area maps with a Quill, a zoomable world map, a camera that pulls back in big rooms, and the first new district, the Mossmere Grottos (11 rooms under the Well of Boards). See BoneSoul's `CONTINUE.md`.
- BoneSoul world expansion Phase 1, built, tested and pushed on 22 December (commit `f7814d6`): Hallowmere, a city of the dead on top of the graveyard. It starts quiet, and the people you rescue move into its tombs and open shops. Also the Lantern Stair, a fast-travel lift that you unlock from the inside, and two new districts, the Marrow Quarry and Sallowfen, with 11 rooms each and two new enemies. See BoneSoul's `CONTINUE.md`.
- BoneSoul world expansion Phase 2, built, tested and pushed on 22 December (commit `f7814d6`): five skill districts with 52 rooms (the Tidewrack Docks, the Slagfall Pits, the Galestep Heights, the Hoarfrost Terraces and Saltlantern Bay) and three skills learned at shrines behind trials: Tide Lung (dive in deep water), Ember Stride (walk on slag) and Gale Cloak (glide and ride rising air). It also adds seven enemies, 11 relics, and a lamp keeper who moves into Hallowmere. All district, reachability, item, save and co-op tests pass.
- BoneSoul smoother animation, built, tested and pushed on 22 December (commit `32f14da`): skeletons (yours and friends') blend between poses, flip when turning and have follow-through on the skull and weapon. Every enemy and boss winds up, strikes, recoils when hit, steps and breathes, and fallen enemies topple and fade. Grass sways and parts as you walk through, doors ease, levers swing and chests pop open. Drawing only; all tests, including co-op, pass.
- BoneSoul shops you walk into and backstories, built, tested and pushed on 22 December (commit `32f14da`): traders now keep shops indoors behind signed doors (15 interiors, including homes in Hallowmere's tombs and two new traders on the routes), and every person tells their story when asked "Who are you?".
- BoneSoul world expansion Phase 3, the City of Bone, finished and pushed on 22 December (commits `32f14da` and `539b3a8`, live site checked after each): the Lantern Hook, the Ossein Gate, the Lamplighters' Ward (a market, an inn and Wickstreet, where three rescued people open shops), the Choir of Hollow Bells, the Gearwork Marrow and the High Strongvaults (57 rooms), plus eight lost city lamps.
- BoneSoul Depth update and world expansion Phase 4, pushed on 22 December (commit `af80fb8`, live site checked: files identical, live tests pass): a Bestiary and Progress page, Boss Remembrance, people who react to what you have done, emotes, and six new Act Two districts with 60 rooms (the Lantern Hollows, the Rootdeep, the Drowned Steeples, the Glasscoral Reef, Fort Brinewall and the Shellwrack Isles), six new people and enemies, and a shrine race in each district. Next: Phase 5.
- BoneSoul world expansion Phase 5, pushed on 22 December (commit `25ef08e`, live site checked: files identical, live tests pass), with a story pass (hints, reactions, STORY.md): the Inkwell Galleries (Truesight and hidden walls), Act Three, the Summit Crown and the Undertow (31 mapped rooms, so all 320 are built), four hidden bosses (the Root Mother, the Ninth Lamplighter, Provost Aurel, the Nameless) and five endings. Also fixes broken crack walls on room edges turning back into rock. All single-player and co-op tests pass. Details in BoneSoul's CONTINUE.md.
- BoneSoul enemy respawn timer and Boss Rush, pushed on 22 December (commit `b3c649b`, live site checked): beaten enemies come back about 2 minutes later (resting still resets everything, with a setting for 1 minute, 2 minutes or only when resting), elites return without a second ember, and Boss Rush at the remembrance stones once three bosses are beaten.
- BoneSoul co-op join fix, pushed on 22 December (commit `fd1f7a2`, live site checked): players joining a journey already under way (for example mid boss fight, from the Game Holder list) now always get in. The host re-sends the journey every 3 seconds to anyone not in it yet, and a late joiner keeps trying to stand beside a friend for up to 20 seconds.
- BoneSoul cloud saves, built, tested and pushed on 22 December: username and password only, no email (Firebase project `bonesouls`, talked to with plain `fetch`). Upload and download per slot, uploads when resting at an altar, Delete my account. See BoneSoul's `CONTINUE.md`.
- BoneSoul Wardrobe, built, tested and pushed on 22 December: hats, back pieces (scarf, cape, lantern, wings) and eye colours, looks only. Some free, some for Bone Shards, some given by bosses. The outfit is kept per player, not per journey, and friends see it in co-op. See BoneSoul's `CONTINUE.md`.
- BoneSoul instant turning, pushed on 22 December (commit `c429859`, live site checked): skeletons and enemies turn round at once instead of flipping through edge-on, after player feedback.
- Harvest Hollow phase 8a, built, tested and pushed on 23 December: the south bank of the village (inn, library, bakery, cottage, a park with a lake), four new villagers, portraits with moods, 26 stories, courting and marriage. Co-op version `NET_V` is now 8, so everyone needs the new version. Next: the rest of phase 8, see its `CONTINUE.md`.
- Harvest Hollow rooms and new portraits, built, tested and pushed on 23 December: the farmhouse and all ten village buildings can be entered and are furnished; the portraits were repainted to look friendlier. Co-op version `NET_V` is now 9. See its `CONTINUE.md`.
- Harvest Hollow story, opening on the bus, seven new villagers and a repainted village: built, tested and pushed on 23 December. All 20 portraits are repainted as detailed pixel art, shown from face to collar, looking straight ahead, and turned when they react. Also added: music, goats and sheep, a way to separate, sunlight and cloud shadows, a clearer font. Everybody's background was made to agree, with journal pages for Elara, Grandma Wren and Thorne, and each portrait has its own build. Co-op version `NET_V` is now 11, so everyone needs the new version. See its `CONTINUE.md`.
- Harvest Hollow, six more villagers who arrive with the story, an old school with a clock tower, a sixth story chapter with a closing supper, and two hidden extras: built, tested and pushed on 23 December. Co-op version `NET_V` is now 12, so everyone needs the new version. See its `CONTINUE.md`.
- Harvest Hollow, a house for every farmer in co-op (up to four, each with its own bed, upgrades and husband or wife), married couples asleep in a shared bed, and portrait fixes (braids, sleeves, Tobin): built, tested with four players and pushed on 23 December. Co-op version `NET_V` is now 13, so everyone needs the new version. See its `CONTINUE.md`.
- Harvest Hollow, making your farmer (name and looks) before a new game, a wider map with a bus station, and a new opening that takes place there: built, tested and pushed on 23 December. Farms opened from a room skip both, as before. Co-op version `NET_V` is now 14, so everyone needs the new version. See its `CONTINUE.md`.
- New covers on 22 December: every game on the rack has key art with a pixel logo, its tagline and an "Online co-op, 1-4 players" badge, drawn by `tools/make-cover.html` from the game screenshots in `tools/cover-scenes/`.
- No GitHub links on the rack (22 December), as the owner asked: players should only see the game pages. The small GitHub link under each game is gone, and the address bar now names a game by its play address instead of its repository. The repositories are still public, so anyone who finds them can read them.
- **New look for the Game Holder** (23 December): minimalist, light or dark to match the computer. The game covers are the only big colour, the empty holders are gone, Add game is a button at the top, and Play with friends sits under the games until you are in a room, then above them. All colours are at the top of `style.css`.
- BoneSoul polish round and the Bonecarver's Ordeal, pushed on 23 December (commit `8d2e4f1`, live file checked): a hard platforming area, new platforms, houses and looks for each area, new music, controller support, and a fix for light trails breaking with sound on. 364 rooms. `NET_V` is 7, so everyone in a party must refresh. See BoneSoul's `CONTINUE.md`.
- BoneSoul menu picture (23 December): the tombstone now stands in the ground, the menu says Version 1.0, and BoneSoul's cover here is redrawn from it.
- BoneSoul enemy deaths, pushed on 23 December (commit `e6537c7`): all 46 regular enemies have their own death animation; bosses unchanged. See BoneSoul's `CONTINUE.md`.
- BoneSoul on phones and tablets, pushed on 23 December (commit `90b6744`): touch buttons and menus that fit, only on touch devices. Here, a game with `phone: true` in `games.js` opens full screen and sideways on a phone, and the player bar becomes small signs. Tested in an emulated phone only, not yet on a real one.
- Cloud save button in the player bar, pushed on 23 December: while BoneSoul is open, "Cloud save: create a BoneSoul account" (a cloud sign on phones) opens a card that explains where to make the account in the game, and that it is for BoneSoul only. It only points the way: signing in still happens inside the game. Any game can get the button by adding `cloud: '...'` to its entry in `games.js`. Tested in headless Chrome on desktop, an upright phone and a sideways phone.
- BoneSoul small polish, tested and pushed on 24 December (commit `d284aa1`): messages no longer cover the Map button, bigger map and Bestiary buttons on touch screens, and clearer wording. See BoneSoul's `CONTINUE.md`.
- Fixed: with 3 or more players, only the host saw everyone in the room.
- Public and private rooms: "Create public room", "Create private room", a "Public rooms" list with Join buttons, and a "Make private / Make public" switch for the host.
- Fixed: after leaving a room and quickly joining another, players could take up to 50 seconds to find each other.

All of this is pushed. Checks passed for public and private rooms, the player list with four people, and starting BoneSoul and Harvest Hollow from a room (Harvest Hollow with two players). They all ran on one computer.

## Next

1. **Test with a friend on a different internet connection.** This has not been done for public rooms.
2. **BoneSoul: check for the slow reconnect after leaving and rejoining.** It connects in a similar way to the Game Holder, but this has not been tested. If it happens, the likely fix is the one in `lobby.js`: call `clearUserIdentity(APP_ID)` before `joinRoom` (BoneSoul's connection code is in `src/net/net.js`).
3. **Idea, not agreed yet:** a "Suggest a game" button. People send a game link as a GitHub issue, and it appears on the rack only after the owner approves it.

## Rules for this work

- Static pages only: no server, no npm, no build process for the Game Holder.
- Multiplayer is optional. Solo play must keep working.
- Keep each game's look, and use original designs only.
- The owner commits and pushes. Ask before doing either.
- Update this file at the end of every task on any of these projects: the date at the top, Done, Next, and any new technical notes. Run `git pull` first, so changes from the other PC are not lost.

## Technical notes

- A game's id (`idOf` in `app.js`) is its play address, falling back to the repo for games with no play link. Rooms and `#play=` links use it. Generated cover art still uses the repo (`artOf`), so it does not change. Keep `repo` in `games.js`: it is not shown, but games added from a GitHub link need it.
- Harvest Hollow in a room: the host's own saved farm opens (a new one if there is none), and the others join it. See `fromRoom` in its `src/main.js`.
- Multiplayer uses Trystero 0.27.0 from `https://esm.sh/trystero@0.27.0`.
- `use: [scale()]` passes messages through another player when two guests cannot connect directly. Removing it brings back the missing players bug.
- `clearUserIdentity(APP_ID)` before each join gives a new ID per visit. Without it, old connection messages left on the public servers caused the slow rejoin.
- Do **not** add `clearUserIdentity` to SlimeBound: it uses that ID to recognise returning players.
- Players find each other through free public servers. Only one or two of the five in use worked reliably, and one allows ten messages per minute. Many quick rejoins, or many test browsers at once, can therefore look like a connection bug. Test with few browsers before changing code.
- There is no TURN relay server, so some strict networks may still fail to connect.
- Everything in the public room list comes from strangers. `open-rooms.js` checks it before it is shown; keep that check.
- After changing `app.js`, `lobby.js`, `open-rooms.js` or `style.css`, raise its `?v=` number in `index.html`. `games.js` is always fetched fresh.
- After changing anything in BoneSoul's `src/`, run `python3 tools/bundle.py` in that repo.
- Covers: to make one for a new game, add its screenshot to `tools/cover-scenes/` and a drawing function to `GAMES` in `tools/make-cover.html`, then run the Chrome command written at the top of that file. Covers are shown whole, at 4:3. After changing a cover, raise its `?v=` in `games.js`.
- To run a page locally, use `python3 -m http.server` in its folder and open the address it prints.

## Not in the repos

- The automated browser tests were temporary scripts on the first PC. They need to be written again if wanted.
- The Claude Code chat and its saved memory stay on the first PC. This file replaces them.
