# Sofa So Good

A family party game pack. The TV shows the game and phones are the controllers.

## Play

1. On the computer plugged into the TV, open the site's `/tv` page and press **Start the show**.
2. Pick a game, on the TV or from the first phone to join.
3. Everyone else opens the site on a phone and types the four letters, or scans the square.
4. The first person to join starts the show.

The code stays in the corner of the TV for the whole game, so people can arrive at any time.

| Game | Players |
| --- | --- |
| Wrong on Purpose | 3 to 16 |
| Half a Beast | 3 to 8 |
| Family Court | 3 to 16 |
| Frankensong | 1 to 16 |

Anyone past the limit, or who arrives mid-game, joins the audience. People can also choose to only watch. The audience votes, comments, throws tomatoes, backs a player to win, scores the singing and adds ideas to each game. The TV marks all of it as coming from the audience, and the audience has its own points and winner. Up to 100 people can be in a room, and people who sat out get first pick of a seat next game.

TV keys: Space skips talking and F goes full screen. Move the mouse to see the other controls, including **Save the song** after Frankensong, **Comments** on or off, and **New room**, which sends everybody away and makes a new code. If the TV page reloads, the room and the people in it are still there.

## Change the content

Questions, charges, evidence, songs and Chester's lines are in `js/content.js`. New lines show as text only, unless you also add audio to `voice/`.

## How phones connect

The site passes messages between the phones and the TV, so any internet connection works, cellular included. Answers, drawings, comments and recordings pass through and are not stored.

## Run your own

The site is a Cloudflare Worker with one Durable Object per room. Create `.deploy.json` as described in `tools/deploy.mjs`, then run `npm install` and `npm run deploy`. On a plain file host such as GitHub Pages it still works, but phones then connect through the free PeerJS service, which some networks block.

## Credits

Exhibit art: Twemoji, CC BY 4.0. Voice: an original AI-generated character voice made with Qwen3-TTS and Chatterbox. Animation: GSAP. Fallback connections: PeerJS. QR code: qrcode-generator. Fonts: Titan One, Bowlby One, Alfa Slab One, Shrikhand and Nunito, under the SIL Open Font License.
