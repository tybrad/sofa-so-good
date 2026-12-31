# Sofa So Good

TV party games for Tyson's family, in the style of Jackbox. The TV runs the show, phones are controllers. The real site runs on Cloudflare: `npm run deploy` puts it live. A push to `main` also updates a spare copy on GitHub Pages, which uses a weaker connection.

## House rules
- Player answers are shown on the TV and never read aloud by a computer voice. No browser speech synthesis anywhere.
- No robot players. If a singer has no microphone, a kazoo stands in.
- Each phone screen asks for one thing at a time.
- Everyone gets something to do. Past a game's player limit, or mid-game, people join the audience (called crumbs) and still vote, write and score.
- The front page is only the code box, like jackbox.tv. The TV opens `/tv`.
- The room code stays on the TV for the whole game (`paintBadge`). Keep the top left corner, 290 by 150, clear in every scene.
- Anything from the audience says so on screen: votes, comments, ideas and scores.
- This repo is public. Never write the web address in it. It lives in `.deploy.json`, which git ignores.
- Family friendly. Chester, the couch, is a dry, warm, British host. Joining needs no app or account.

## How it fits together
Plain ES modules. The build only copies the public files into `dist/`.
- `worker/index.js` the website's rooms: one Durable Object per code passes messages between the TV and the phones over WebSockets. It stores the room's key and nothing else.
- `js/main.js` the code box, the `/tv` page, and `#CODE` in the address joins a room.
- `js/host.js` the TV. `start()` loops `menu()` (pick a game), `lobby(G)` (seats) and `run(G)`. `seat(G)` decides who plays and who watches.
  - `collect({screen, crowd})` asks phones for something and waits. Player answers come back as a Map and audience answers as `.crowd`.
  - `poll()` asks the audience something while the players are busy. `bet()` lets the audience back a winner until the first scores.
  - `save()` keeps the room and its people through a reload of the TV page.
  - `vote()` returns player votes `{by, counts}` and audience votes `{cr}`. `crumbBonus()` pays the audience's pick.
  - `say(key)` plays one of Chester's lines, `read(text)` only pauses so people can read.
- `js/phone.js` the controller, with one `v_<name>` method per screen.
- `js/net.js` the connection, with reconnects and answers that wait for the line to return. `js/net-peer.js` is the PeerJS fallback for plain file hosts such as GitHub Pages.
- `js/games/*.js` one file per game. Each exports `{key, min, max, title, run(S)}`.
- `js/songlab.js` singing: trimming, tuning, stitching, remix, kazoo.
- `js/content.js` every question, charge, song and spoken line.
- `voice/*.mp3` and `.json` Chester's recorded lines.

## Test before pushing
```
npm install
npm run dev                # the site on http://localhost:8100, in its own window
npm test /tmp/shots        # every check at once, about 90 seconds
npm test /tmp/shots song   # only some of them: edge song wrong beast court crowd relay
```
`play.mjs` plays a whole game with simulated phones and fails on any error or if the code leaves the screen. `edge.mjs` checks reloads, dropouts and seat swaps. `crowd.mjs` puts 60 people in the audience. `relay.mjs` checks the rooms alone. Look at the screenshots too: big groups (10 or more) are where layouts break.

## Put it online
`npm run deploy` reads `.deploy.json` (see `tools/deploy.mjs`) and publishes to that address.

## Change or add a spoken line
1. Edit `js/content.js`. A line with no recording shows as a silent speech bubble, so nothing breaks.
2. `node lines.mjs` writes `lines.json`.
3. `python voice.py takes lines.json 2` records the lines with Chatterbox, copying `chester_ref.wav`, and re-records any that come out wrong or lose the British accent. It expects local copies of Chatterbox (`cb/`), whisper-base.en (`wh/`) and the accent checker (`acc/`). Allow about 25 seconds a line without a graphics card.
4. `python pack.py takes` rebuilds `voice/`. Every current line is kept in `tools/takes/` as mp3, and a new `.wav` with the same name wins. For a small change, put only the new lines in `lines.json` for step 3, then run `node lines.mjs` again before packing.
