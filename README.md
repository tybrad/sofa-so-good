# Sofa So Good

A family party game pack. The TV shows the game and phones are the controllers.

## Put it online

It is a plain folder of files with no server and no build step. Upload the whole folder to any host that serves HTTPS, such as GitHub Pages or Netlify. HTTPS matters because phones only allow the microphone on secure pages.

## Play

1. Open the site on the TV's computer and press **This screen is the TV**.
2. Pick a game, on the TV or from the first phone to join.
3. Everyone scans the code, or opens the site on a phone and types the four letters.
4. The first person to join starts the show.

| Game | Players |
| --- | --- |
| Wrong on Purpose | 3 to 16 |
| Half a Beast | 3 to 8 |
| Family Court | 3 to 16 |
| Frankensong | 1 to 16 |

Anyone past the limit, or who arrives mid-game, joins the audience. The audience votes, heckles, throws tomatoes, adds ideas to each game and earns its own points. Up to 60 people can be in a room, and people who sat out get first pick of a seat next game.

TV keys: Space skips talking and F goes full screen. Move the mouse to see the other controls, including **Save the song** after Frankensong.

## Change the content

Questions, charges, evidence, songs and Chester's lines are in `js/content.js`. New lines show as text only, unless you also add audio to `voice/`.

## How phones connect

Phones talk directly to the TV over WebRTC. The free public PeerJS service introduces them to each other, so both need internet access. Answers, drawings and recordings are not stored on a server.

## Credits

Exhibit art: Twemoji, CC BY 4.0. Voice: an original AI-generated character voice made with Qwen3-TTS and Chatterbox. Animation: GSAP. Connections: PeerJS. QR code: qrcode-generator. Fonts: Titan One, Bowlby One, Alfa Slab One, Shrikhand and Nunito, under the SIL Open Font License.
