// Every question, charge, song and spoken line in the show. Lines with an id are voiced.
export const QUESTIONS = [
  ['q01','Why do flamingos stand on one leg?',['energy','effort','muscle','balance','tired','rest','warm','heat','easier','easy'],'It takes them almost no muscle effort. That\'s how a flamingo relaxes.'],
  ['q02','What was the first thing ever sold with a grocery store barcode?',['gum','chewing gum'],'A pack of chewing gum. Ohio, 1974.'],
  ['q03','What do you call a group of owls?',['parliament'],'A parliament. They get about as much done.'],
  ['q04','What did people erase pencil marks with before rubber erasers?',['bread','toast'],'Bread. Mistakes used to come with a sandwich.'],
  ['q05','What is the national animal of Scotland?',['unicorn'],'The unicorn. Truly. Scotland simply decided.'],
  ['q06','What is actually inside a camel\'s hump?',['fat','blubber'],'Fat. Not water. It\'s a backpack of snacks.'],
  ['q07','What was bubble wrap originally invented to be?',['wallpaper','wall paper'],'Wallpaper. Imagine the self-control that would take.'],
  ['q08','What is strange about wombat poop?',['cube','square','block','dice','boxy'],'It comes out in cubes. Nobody asked them to do that.'],
  ['q09','What was Play-Doh originally sold as?',['cleaner','wallpaper cleaner','cleaning','soap'],'Wallpaper cleaner. Then children got hold of it.'],
  ['q10','What do you call a baby puffin?',['puffling'],'A puffling. I need a moment. That\'s too sweet.'],
  ['q11','What is the dot over the letter i called?',['tittle','title'],'A tittle. You may use that at school.'],
  ['q12','What do sea otters do so they don\'t drift apart while they sleep?',['hold hands','hands','hand','paws','hold','holding','seaweed','kelp'],'They hold hands. Some of you could learn from that.'],
  ['q13','What is the loudest animal on Earth?',['whale','sperm whale'],'The sperm whale. Closely followed by whoever is sitting on my left side.'],
  ['q14','What were the first animals ever sent to space?',['fly','flies','fruit fly','fruit flies'],'Fruit flies, in 1947. They have not stopped talking about it.'],
  ['q15','What do you call a group of flamingos?',['flamboyance'],'A flamboyance. Correct on every level.'],
  ['q16','What does a snail have thousands of?',['teeth','tooth'],'Teeth. Thousands of tiny teeth. Good night, everyone.'],
  ['q17','What did Vikings never actually wear?',['horns','horned helmets','horn','helmet with horns','helmets with horns'],'Horned helmets. That was mostly the opera\'s idea.'],
  ['q18','What do butterflies taste their food with?',['feet','foot','legs','toes'],'Their feet. Every landing is a buffet.'],
  ['q19','What food can last for thousands of years without going bad?',['honey'],'Honey. Although I do have a cracker under here from 2015.'],
  ['q20','What is the smell of rain called?',['petrichor'],'Petrichor. Not wet dog. That\'s a different word.'],
  ['q21','What is the plastic tip on the end of a shoelace called?',['aglet'],'An aglet. I\'ve nine of them under my cushions.'],
  ['q22','Where is a shrimp\'s heart?',['head','thorax','face'],'In its head. Romantic, and also terrible planning.'],
  ['q23','What did Alexander Graham Bell want people to say when they answered the phone?',['ahoy','ahoy hoy','ahoy-hoy'],'Ahoy. We were this close to living like pirates.'],
  ['q24','What accident led to the microwave oven?',['chocolate','candy','melted','melt','candy bar','chocolate bar'],'A candy bar melted in a scientist\'s pocket. Warm trousers changed the world.'],
  ['q25','What does a penguin give another penguin to win its heart?',['pebble','rock','stone','pebbles','rocks'],'A pebble. Free, thoughtful, and very easy to wrap.'],
  ['q26','What was supposed to happen to the Eiffel Tower after twenty years?',['torn down','tear down','taken down','demolished','destroyed','removed','scrapped','knocked down','dismantled','come down'],'It was supposed to be taken down. Nobody could find the right screwdriver.'],
  ['q27','Who was the honorary mayor of a town in Alaska for twenty years?',['cat','a cat','stubbs','kitty'],'A cat named Stubbs. No scandals. Several naps.'],
  ['q28','In 1932, who did the Australian army lose a war against?',['emu','emus','birds','bird'],'Emus. Large birds. They remain undefeated.'],
  ['q29','What might it rain on Jupiter and Saturn?',['diamonds','diamond'],'Diamonds. Scientists think it may rain diamonds. Bring a bucket.'],
  ['q30','What was ketchup sold as in the 1830s?',['medicine','drug','pills','cure','remedy'],'Medicine. Take two fries, and call me in the morning.'],
  ['q31','What color is hippo sweat?',['red','pink','reddish','orange'],'It turns red. The hippo is fine. The hippo is just dramatic.'],
  ['q32','Why can\'t you hum while holding your nose?',['air','breath','breathe','breathing','no air'],'The air has nowhere to go. You\'re all trying it now. I can hear you.'],
].map(([id,q,a,fact]) => ({ id, q, a, fact }));
export const LIES = [
  ['l01','Scientists have confirmed that dads are sixty percent ______.'],
  ['l02','The moon landing was delayed because someone forgot the ______.'],
  ['l03','Doctors now recommend at least one ______ before bed.'],
  ['l04','George Washington\'s teeth were actually made of ______.'],
  ['l05','If you listen closely, cats are actually saying ______.'],
  ['l06','The real reason dinosaurs disappeared was ______.'],
  ['l07','Every couch is secretly full of ______.'],
  ['l08','The tooth fairy uses all those teeth to build ______.'],
  ['l09','Under the Statue of Liberty\'s robe, she is hiding ______.'],
  ['l10','The first rule of being a grandparent is ______.'],
  ['l11','Bigfoot never comes out because he is embarrassed about his ______.'],
  ['l12','The secret eighth day of the week is called ______.'],
].map(([id,q]) => ({ id, q, a:[], fact:'' }));

export const HEADS = ['a very tired dragon','a chicken who is late for work','a king with a bad haircut','a shark at the dentist','an alien seeing Earth for the first time','a grumpy pineapple','a moose with a secret','a robot who just woke up','a cat who knows what you did','a dinosaur in love','a wizard who lost his wand','an owl on too much hot chocolate','a potato with big dreams','a pirate who is scared of water','a monster with a cold','a llama posing for a school photo','a frog who won the lottery','a grandma from the future','a snowman in July','a walrus on a first date'];
export const LEGS = ['a ballerina','a cowboy','an octopus running late','a spider in fancy shoes','a mermaid','a chicken','a baby learning to walk','a horse on roller skates','a superhero','a rocket ship','a flamingo','a soccer player','a ghost','a snail with a jetpack','a penguin in rain boots','a table','a dad on vacation','a kangaroo','a centipede in socks','a tap dancer'];
export const SHOWS = [
  ['s01','Who would be the worst babysitter?'],['s02','Who would you want guarding your sandwich?'],['s03','Who definitely has a podcast?'],['s04','Who would get kicked out of the library?'],
  ['s05','Who would win a pie eating contest?'],['s06','Who has never once done the dishes?'],['s07','Who would you trust to fly the plane?'],['s08','Who is secretly the family favorite?'],
  ['s09','Who would be the best substitute teacher?'],['s10','Who would cry at a wedding?'],
].map(([id,q]) => ({ id, q }));

export const CHARGES = [
  ['c01','Leaving exactly one sip of milk in the carton.'],['c02','Pretending to be asleep to avoid chores.'],['c03','Eating the last cookie and putting back the empty box.'],
  ['c04','Saying "I\'m on my way" while still in the shower.'],['c05','Loading the dishwasher like a wild animal.'],['c06','Changing the thermostat and denying it.'],
  ['c07','Laughing at their own joke before finishing it.'],['c08','Using all the hot water and showing no remorse.'],['c09','Taking a bite out of the cheese and putting it back.'],
  ['c10','Hiding the good snacks behind the healthy ones.'],['c11','Singing the wrong words, very loudly, with total confidence.'],['c12','Losing the remote while sitting on the remote.'],
  ['c13','Saying "five more minutes" and meaning forty-five.'],['c14','Stealing everyone\'s phone chargers.'],['c15','Falling asleep during a movie they picked.'],
  ['c16','Leaving wet towels on a perfectly innocent bed.'],['c17','Being suspiciously good at hide and seek.'],['c18','Blaming a smell on the dog.'],
  ['c19','Putting an empty roll back and walking away.'],['c20','Starting a tickle fight they could not finish.'],['c21','Asking "what\'s for dinner" during dinner.'],
  ['c22','Talking to pets in a voice nobody else is allowed to mention.'],['c23','Claiming they do not snore.'],['c24','Cheating at board games in broad daylight.'],
].map(([id,q]) => ({ id, q }));
// name, twemoji code
export const EVIDENCE = [['an unpaid duck','1f986'],['one sock','1f9e6'],['a suspicious sandwich','1f96a'],['a banana','1f34c'],['a tiny violin','1f3bb'],['a fancy top hat','1f3a9'],['a live lobster','1f99e'],['a roll of toilet paper','1f9fb'],['a love letter','1f48c'],['an angry goose','1fabf'],['a bowling ball','1f3b3'],['half a pizza','1f355'],['a trumpet','1f3ba'],['a cactus','1f335'],['a crystal ball','1f52e'],['a left shoe','1f45e'],['a questionable haircut','1f487'],['a pickle','1f952'],['a yo-yo','1fa80'],['a map to nowhere','1f5fa'],['a very old egg','1f95a'],['a snorkel','1f93f'],['a disco ball','1faa9'],['a broom','1f9f9'],['a teddy bear','1f9f8'],['a plunger','1faa0'],['a stolen bicycle','1f6b2'],['a wedge of cheese','1f9c0'],['an old brass horn','1f4ef'],['a sleeping bat','1f987'],['a boomerang','1fa83'],['a broken umbrella','2602']];
export const OBJECTIONS = [
  ['o01','Overly suspicious! Continue in a tiny voice.'],['o02','Too calm! Continue, but panicking.'],['o03','Not dramatic enough! Continue like it is a movie trailer.'],['o04','Boring! Continue as a pirate.'],
  ['o05','Badgering the couch! Continue in slow motion.'],['o06','Hearsay! Continue as if you are telling a bedtime story.'],['o07','Leading the witness! Continue while hopping on one foot.'],['o08','Relevance! Continue, but you are now very sleepy.'],
  ['o09','Speculation! Continue like a sports announcer.'],['o10','Improper tone! Continue as royalty.'],['o11','Assumes facts! Continue without using your hands.'],['o12','Asked and answered! Continue in your best robot voice.'],
].map(([id,q]) => ({ id, q }));
export const SENTENCES = [
  ['n01','The court sentences you to give everyone in this room one sincere compliment.'],['n02','The court sentences you to speak only in questions until the next case.'],['n03','The court sentences you to refer to yourself as "your majesty" until the next case.'],
  ['n04','The court sentences you to one dramatic apology, addressed to the couch.'],['n05','The court sentences you to clap for everybody else for the rest of the game.'],['n06','The court sentences you to walk around the room like a crab. One lap.'],
  ['n07','The court sentences you to fetch a snack for the person who believed in you least.'],['n08','The court sentences you to a group hug. No appeals.'],
].map(([id,q]) => ({ id, q }));

const S = (lyric, notes, chords) => ({ lyric, notes, chords });
// notes: pitch:beats, r = rest. lyrics split on spaces and hyphens line up with notes. All public domain.
export const SONGS = [
  { id:'mary', title:'Mary Had a Little Lamb', bpm:118, meter:4, segs:[S('Ma-ry had a lit-tle lamb','E4:1 D4:1 C4:1 D4:1 E4:1 E4:1 E4:2','C C C C'),S('lit-tle lamb, lit-tle lamb','D4:1 D4:1 D4:2 E4:1 G4:1 G4:2','G G C C'),S('Ma-ry had a lit-tle lamb, its','E4:1 D4:1 C4:1 D4:1 E4:1 E4:1 E4:1 E4:1','C C C C'),S('fleece was white as snow','D4:1.5 D4:1.5 E4:1 D4:1 C4:3','G G C C')] },
  { id:'twinkle', title:'Twinkle, Twinkle, Little Star', bpm:118, meter:4, segs:[S('Twin-kle twin-kle lit-tle star','C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2','C C F C'),S('how I won-der what you are','F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2','F C G C'),S('up a-bove the world so high','G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2','C F C G'),S('like a dia-mond in the sky','G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2','C F C G')] },
  { id:'row', title:'Row, Row, Row Your Boat', bpm:78, meter:4, swing:1, segs:[S('Row, row, row your boat','C4:1 C4:1 C4:.667 D4:.333 E4:1','C C'),S('gent-ly down the stream','E4:.667 D4:.333 E4:.667 F4:.333 G4:2','C G'),S('mer-ri-ly mer-ri-ly mer-ri-ly mer-ri-ly','C5:.333 C5:.333 C5:.334 G4:.333 G4:.333 G4:.334 E4:.333 E4:.333 E4:.334 C4:.333 C4:.333 C4:.334','C C'),S('life is but a dream','G4:.667 F4:.333 E4:.667 D4:.333 C4:2','G C')] },
  { id:'mac', title:'Old MacDonald', bpm:122, meter:4, segs:[S('Old Mac-Don-ald had a farm','G4:1 G4:1 G4:1 D4:1 E4:1 E4:1 D4:2','G G C G'),S('E I E I O','B4:1 B4:1 A4:1 A4:1 G4:4','G D G G'),S('On that farm he had a cow','G4:1 G4:1 G4:1 D4:1 E4:1 E4:1 D4:2','G G C G'),S('E I E I MOO','B4:1 B4:1 A4:1 A4:1 G4:4','G D G G')] },
  { id:'london', title:'London Bridge', bpm:120, meter:4, segs:[S('Lon-don Bridge is fall-ing down','G4:1.5 A4:.5 G4:1 F4:1 E4:1 F4:1 G4:2','C C C C'),S('fall-ing down, fall-ing down','D4:1 E4:1 F4:2 E4:1 F4:1 G4:2','G G C C'),S('Lon-don Bridge is fall-ing down','G4:1.5 A4:.5 G4:1 F4:1 E4:1 F4:1 G4:2','C C C C'),S('my fair la-dy','D4:2 G4:2 E4:1 C4:3','G G C C')] },
  { id:'jingle', title:'Jingle Bells', bpm:138, meter:4, segs:[S('Jin-gle bells, jin-gle bells','E4:1 E4:1 E4:2 E4:1 E4:1 E4:2','C C C C'),S('jin-gle all the way','E4:1 G4:1 C4:1.5 D4:.5 E4:4','C C C C'),S('Oh what fun it is to ride in a','F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5','F F C C'),S('one horse o-pen sleigh','G4:1 G4:1 F4:1 D4:1 C4:4','G G C C')] },
  { id:'birthday', title:'Happy Birthday', bpm:112, meter:3, segs:[S('Hap-py birth-day to you','G4:.75 G4:.25 A4:1 G4:1 C5:1 B4:2','C G'),S('hap-py birth-day to you','G4:.75 G4:.25 A4:1 G4:1 D5:1 C5:2','G C'),S('hap-py birth-day dear Ches-ter','G4:.75 G4:.25 G5:1 E5:1 C5:1 B4:1 A4:1','C F'),S('hap-py birth-day to you','F5:.75 F5:.25 E5:1 C5:1 D5:1 C5:2','G C')] },
  { id:'yankee', title:'Yankee Doodle', bpm:140, meter:4, segs:[S('Yan-kee Doo-dle went to town','C4:1 C4:1 D4:1 E4:1 C4:1 E4:1 D4:2','C C C G'),S('rid-ing on a po-ny','C4:1 C4:1 D4:1 E4:1 C4:2 B3:2','C C C G'),S('stuck a fea-ther in his hat and','C4:1 C4:1 D4:1 E4:1 F4:1 E4:1 D4:1 C4:1','C C F F'),S('called it ma-ca-ro-ni','B3:1 G3:1 A3:1 B3:1 C4:2 C4:2','G G C C')] },
  { id:'baa', title:'Baa Baa Black Sheep', bpm:112, meter:4, segs:[S('Baa baa black sheep, have you a-ny wool?','C4:1 C4:1 G4:1 G4:1 A4:.5 B4:.5 C5:.5 A4:.5 G4:2','C C F C'),S('Yes sir, yes sir, three bags full','F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2','F C G C'),S('One for the mas-ter, one for the dame','G4:1 G4:.5 G4:.5 F4:1 F4:1 E4:1 E4:.5 E4:.5 D4:2','C F C G'),S('one for the lit-tle boy who lives down the lane','G4:1 G4:.5 G4:.5 F4:.5 G4:.5 A4:.5 F4:.5 E4:1 D4:.5 D4:.5 C4:2','C F C C')] },
  { id:'deck', title:'Deck the Halls', bpm:134, meter:4, segs:[S('Deck the halls with boughs of hol-ly','G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1','C G C C'),S('fa la la la la, la la la la','D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2','G C G C'),S('\'Tis the sea-son to be jol-ly','G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1','C G C C'),S('fa la la la la, la la la la','D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2','G C G C')] },
];
export const STYLES = [['y01','like an opera singer'],['y02','like a robot'],['y03','like a very sleepy cow'],['y04','like you are being chased'],['y05','like a tiny mouse'],['y06','like a grumpy old man'],['y07','like a movie trailer'],['y08','like you are underwater'],['y09','like a cowboy'],['y10','like a proud rooster'],['y11','like you have a cold'],['y12','like it is a secret']].map(([id,q]) => ({ id, q }));
export const AWARDS = [['w01','Who gave the performance of a lifetime?'],['w02','Who most likely scared a dog?'],['w03','Who should sing at my wedding?'],['w04','Who is legally not allowed to do that again?'],['w05','Who made that song better by making it worse?'],['w06','Who was the bravest?']].map(([id,q]) => ({ id, q }));

// Chester's lines. Several takes per moment so he doesn't repeat himself.
export const LINES = {
  welcome:["Oh! Hello. You can hear me? Eleven years you've been sitting on me, and tonight, finally, I get to talk!","Good evening! I'm Chester. I'm a couch. Let's not make it strange."],
  pick:["So! What shall we play?","Pick a game. Any game. I've nowhere to be, I'm furniture."],
  again:["Again? Oh, go on then. What's next?","Well, I'm warmed up now. Pick another."],
  lobby:["Phones out, everyone! Scan the square, and come and sit on me. Gently.","Scan the square, or type in the four letters. Then hop on.","Take your time. I'm a couch. Rushing isn't really my thing."],
  join:["Oof!","Ooh! Heavier than you look.","Welcome aboard!","Mind the springs!","Ah! A new cushion.","Oh, good. It's you."],
  crumbjoin:["The couch is full! You're a crumb now. It's actually quite an honour.","Another crumb! Get in there, between the cushions."],
  crumbs:["The crumbs have spoken!","And the crumbs have a favourite!","Ooh, the crumbs liked that one."],
  crumbwin:["And the finest crumb of the evening! Well done, you delicious little speck."],
  tenleft:["Ten seconds!","Ten seconds. No pressure. Well... some pressure."],
  timeup:["Time's up! Phones down. Dignity optional.","And... stop! Whatever you've got, that's what you've got."],
  scores:["Let's see those scores!","Scores! Try to be brave.","Here's where you all stand. Or sit."],
  winner:["We have a winner! The rest of you were also here.","And the winner, who I promise to be gentle with tonight, is... this one!"],
  nobody:["Nobody? Nothing? I've had livelier crumbs!"],
  tie:["A tie! How very polite of you all."],
  // Wrong on Purpose
  w_title:["Wrong... on Purpose!"],
  w_intro:["Welcome to Wrong on Purpose! I ask a question, and you give me the worst answer you can possibly think of.","You all vote for the best wrong answer. But be careful! If you accidentally get it right, I will be furious."],
  w_r1:["Round one! First question."], w_next:["Next question!","Here's another one.","Wipe your chins. Next question!"],
  w_r2:["Round two! Everything's worth double. Including the shame."],
  w_r3:["Final round! There's no right answer now. Just finish the sentence, and may someone forgive you."],
  w_reveal:["Right. Let's see what's wrong with you.","Here come the answers! Hold hands.","I've read these already. I'm not well."],
  w_vote:["Vote for your favourite wrong answer!","Which one is the best kind of terrible?"],
  w_right:["Stop everything! Somebody got it right!","Excuse me? That's correct! How dare you!"],
  w_all:["Everyone! They all voted for it! It's a clean sweep!"],
  w_truth:["And the actual answer?","The truth, if anybody still cares."],
  // Half a Beast
  b_title:["Half... a Beast!"],
  b_intro:["Welcome to Half a Beast! First, everybody draws a head. Only a head! Resist the urge.","Then you draw the legs for someone else's head, without seeing it. I stitch them together... and nature weeps."],
  b_heads:["Draw your head! And make sure the neck touches the two little marks."], b_legs:["Now draw a body and legs. You don't get to see what they belong to. That's the fun. It's also the crime."],
  b_parade:["It's alive! They're all alive! Let's meet them."], b_meet:["Oh, no.","Well. There it is.","I can never unsee that.","Beautiful! In the wrong light.","Somebody call its mother!","Oh, look at its little legs!","I have so many questions.","Don't make eye contact."],
  b_name:["These poor creatures need names! Check your phones."], b_battle:["Which name is the real one? You decide!","Several names. One beast. Vote!"],
  b_show:["And now... the Beast Show! All creatures to the ring!"], b_winner:["A star is born! Twice. In two pieces."],
  // Family Court
  c_title:["Family Court!"],
  c_intro:["All rise! Not me. I'm a couch, I can't. Family Court is now in session!","I read out a crime. You vote on who did it. Then the accused gets thirty seconds to defend themselves, with three pieces of evidence.","Everyone else may object. Once. Please, abuse this."],
  c_charge:["The charge is as follows.","Case number... whatever. The crime!","Bring out the next crime!"],
  c_vote:["Who did it? Accuse someone you love!","Point the finger! On your phones."],
  c_accused:["The accused will please rise. And try to look innocent.","Well, well, well. Stand up, criminal!","The family has spoken. Immediately, and without hesitation."],
  c_prep:["Look at your evidence. You've got a few seconds to come up with something."], c_go:["The defence may begin!"],
  c_jury:["The defence rests! Jury... guilty, or innocent?"], c_verdict:["We have reached a verdict."],
  c_guilty:["Guilty! Obviously guilty! Look at them!"], c_free:["Innocent! I'm as surprised as you are!"],
  c_crumbs:["Your sentence was written by the crumbs. I'm so sorry."],
  c_final:["Final case! Everything's worth double. Justice isn't free."],
  // Frankensong
  f_title:["Frankensong!"],
  f_intro:["Welcome to Frankensong! You all know this song. You are about to ruin it.","I play you your line. You get a countdown, and then... you sing! One retry each. That's all.","Then I stitch your voices together into one horrible, beautiful monster."],
  f_mic:["Everyone, turn on your microphones! If your phone's shy, you can borrow someone else's."],
  f_song:["Tonight's first victim!","Our next song. I apologise to it in advance."],
  f_styles:["This time, you'll each sing in a very particular way. Check the screen."],
  f_up:["You're up!","Your turn! Everyone, stare.","Next victim, please!","Breathe. Or don't. It won't help."],
  f_goes:["It goes like this.","Like so."], f_quiet:["Quiet in the room!","Hush, everyone."],
  f_keep:["Shall we keep that? Or bury it?"], f_retry:["Once more! With whatever that was, but less.","A retry! The first one goes in the blooper jar."],
  f_good:["Oh, that is going in!","Wonderful! In a way.","I felt that in my springs.","Nobody move. That was perfect! It wasn't. But nobody move."],
  f_stitch:["Stitching... stitching... There's an ear left over. Never mind!"], f_raw:["It's alive! Ladies and gentlemen... the monster!"],
  f_remix:["Now give me one moment. I also do remixes."], f_bloop:["And now... from the blooper jar!"],
  f_award:["Time for the awards!"],
};
