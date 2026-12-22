# GameLists

A page of browser games. Open `index.html`, or visit https://nanikamuzaraki.github.io/GameLists/.

- `games.js`: the game list. Add a game here to show it to everyone.
- `style.css`: the look, light and dark. The colours are at the top.
- `app.js`: the game list, search, adding games, and the player.
- `lobby.js`: multiplayer rooms. Talks to `app.js` only through `window.Lobby`.
- `open-rooms.js`: the list of public rooms.
- `covers/`: the cover art. `tools/make-cover.html` draws it (not used by the site).

## Rooms

Rooms connect players' browsers directly with [Trystero](https://github.com/dmotz/trystero), so there is no server to run. The host picks a game and starts it for everyone. If the host disconnects, the next player in line takes over.

A room is private or public. A private room can only be joined with its code or invite link. A public room also appears under **Public rooms** with the host's name, the game and the number of players. The host can switch at any time.

A room does **not** synchronise gameplay. Without its own networking, a game opens for everyone but each person plays separately.

## Adding online play to a game

1. Give the game its own networking (it can also use Trystero).
2. Set `multiplayer: true` on its entry in `games.js`, and `maxPlayers` if it has a limit.

SlimeBound, BoneSoul and Harvest Hollow already work this way.

When a room starts that game, its address gets these parameters:

| Parameter | Meaning |
| --- | --- |
| `room` | Match name, the same for every player and new each match, such as `K7M2QX-1` |
| `name` | This player's name |
| `host` | `1` for the player who was host when they opened the game, otherwise `0` |
| `players` | How many players were in the room when the game opened |

The game should join its own Trystero room with its own `appId` and the `room` value.
