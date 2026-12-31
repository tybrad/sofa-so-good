# Sofa So Good

TV party games for Tyson's family, in the style of Jackbox. The TV runs the show, phones are controllers. Hosted on GitHub Pages: a push to `main` goes live at https://tybrad.github.io/sofa-so-good/ after a minute or two.

## House rules
- Player answers are shown on the TV and never read aloud by a computer voice. No browser speech synthesis anywhere.
- No robot players. If a singer has no microphone, a kazoo stands in.
- Each phone screen asks for one thing at a time.
- Everyone gets something to do. Past a game's player limit, or mid-game, people join the audience (called crumbs) and still vote, write and score.
- Family friendly. Chester, the couch, is a dry, warm, British host. Joining needs no app or account.

## How it fits together
Plain ES modules with no build step. Serve the folder and open it.
- `js/main.js` landing page. `#CODE` in the address joins a room.
- `js/host.js` the TV. `start()` loops `menu()` (pick a game), `lobby(G)` (seats) and `run(G)`. `seat(G)` decides who plays and who watches.
  - `collect({screen, crowd})` asks phones for something and waits. Player answers come back as a Map and audience answers as `.crowd`.
  - `vote()` returns player votes `{by, counts}` and audience votes `{cr}`. `crumbBonus()` pays the audience's pick.
  - `say(key)` plays one of Chester's lines, `read(text)` only pauses so people can read.
- `js/phone.js` the controller, with one `v_<name>` method per screen.
- `js/net.js` WebRTC through PeerJS's free public broker.
- `js/games/*.js` one file per game. Each exports `{key, min, max, title, run(S)}`.
- `js/songlab.js` singing: trimming, tuning, stitching, remix, kazoo.
- `js/content.js` every question, charge, song and spoken line.
- `voice/*.mp3` and `.json` Chester's recorded lines.

## Test before pushing
```
cd tools && npm install
node broker.mjs &                          # local stand-in for the PeerJS broker
(cd .. && python3 -m http.server 8100) &
node play.mjs 0 5 6 /tmp/shots             # game 0-3, people, speed, screenshot folder
```
`node edge.mjs` checks reloads, dropouts and seat swaps. `play.mjs` plays a whole game with that many simulated phones and prints any errors. It needs Google Chrome at `/usr/bin/google-chrome`. Look at the screenshots: big groups (10 or more) are where layouts break.

## Change or add a spoken line
1. Edit `js/content.js`. A line with no recording shows as a silent speech bubble, so nothing breaks.
2. `node lines.mjs` writes `lines.json`.
3. `python voice.py takes lines.json 2` records the lines with Chatterbox, copying `chester_ref.wav`, and re-records any that come out wrong or lose the British accent. It expects local copies of Chatterbox (`cb/`), whisper-base.en (`wh/`) and the accent checker (`acc/`). Allow about 25 seconds a line without a graphics card.
4. `python pack.py takes` rebuilds `voice/`. Every current line is kept in `tools/takes/` as mp3, and a new `.wav` with the same name wins. For a small change, put only the new lines in `lines.json` for step 3, then run `node lines.mjs` again before packing.
