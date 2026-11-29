// ============================================================================
// Memory Database: Archived Chats, Documents, Songs, & Emotional Reveal Logs
// ============================================================================

export const DOCUMENTS = {
  dhruv_notes: {
    id: 'dhruv_notes',
    title: 'dhruv_notes.txt',
    date: 'AUG 22, 2004',
    author: 'Dhruv',
    content: `Note to self:
Don't forget Tara's folder password again.
She already laughed at me twice for writing "password123".

She hid the reminder inside the folder called NOTHING
(because she thinks she's hilarious).
Format is DDMM — the day we got trapped under the broken yellow umbrella.`
  },

  sticky_from_tara: {
    id: 'sticky_from_tara',
    title: 'small_clue.txt',
    date: 'AUG 15, 2004',
    author: 'Tara',
    content: `Congrats, Cloudhead! You opened a folder literally named NOTHING.
I knew reverse psychology works on you 100% of the time.

If you forgot the password to my folder again:
It's the 4-digit day & month (DDMM) we shared one broken yellow umbrella
in the August rain while eating soggy samosas at the bus stop.

(Hint: August is 08. Please don't type 0814 backwards like last time.)`
  },

  unsent_draft: {
    id: 'unsent_draft',
    title: 'unsent_apology.txt',
    date: 'NEVER DELETED',
    author: 'Tara',
    content: `[FILE METADATA: Deleted on — ERROR: THIS FILE WAS NEVER DELETED]

August 14th.
Rain ruined my canvas shoes and half my notebook.
You stood holding a bent yellow umbrella at an impossible angle
just so my shoulder wouldn't get wet, while your whole sleeve soaked through.

I didn't tell you then because you would've gotten embarrassed,
but that was my favourite Tuesday of the entire year.
— T.`
  },

  recursive_note: {
    id: 'recursive_note',
    title: 'stop_digging.txt',
    date: 'OCT 03, 2004',
    author: 'System / ???',
    content: `Folder inside a folder inside a folder.
You keep clicking deeper expecting something new at the bottom.

Sometimes the thing you're looking for was on the desktop the whole time.`
  },

  chai_recipe: {
    id: 'chai_recipe',
    title: 'tara_chai_rules.txt',
    date: 'AUG 29, 2004',
    author: 'Tara',
    content: `OFFICIAL CHAI PROTOCOL FOR DHRUV:

1. Stop putting ONLY four cardamom pods and calling it "spiced".
2. Crush the ginger. Actually crush it. Don't just wave it near the pot.
3. Let it boil twice. Patience, Astronomer.
4. If it's past midnight, make noodles too because I know you skipped dinner.

Error 404: Dhruv's common sense not found.
— Signed, Management.`
  },

  rules_for_dhruv: {
    id: 'rules_for_dhruv',
    title: 'rules_for_dhruv.txt',
    date: 'SEP 07, 2004',
    author: 'Tara',
    content: `THINGS I HAVE TO REMIND YOU OF EVERY WEEK:

- You are not allowed to stay up past 3 AM staring at the ceiling.
- Drink water that isn't coffee.
- Whenever you get quiet and stare up at the sky during a conversation,
  I'm calling you "Astronomer" until you blink back to Earth.
- You are actually very good at listening. Stop apologizing for being quiet.
- The yellow umbrella lives in your backpack now. Don't lose it.`
  },

  concert_ticket_stub: {
    id: 'concert_ticket_stub',
    title: 'ticket_stub_back.txt',
    date: 'SEP 19, 2004',
    author: 'Tara & Dhruv',
    content: `[Scanned back of a creased rooftop open-mic ticket]

Notes scribbled in blue ballpoint:
"You tapped the rhythm on your teacup while I hummed that dumb chorus
at 2:14 AM. We still haven't named the recording in OUR_SONGS."

Tara's handwriting at the bottom:
"Let's call it: Paper Lanterns.
Wait no, you hate cheesy names. Too bad, I already wrote it in ink."`
  },

  grocery_weird: {
    id: 'grocery_weird',
    title: 'grocery_list.txt',
    renamedTitle: 'you_promised_to_eat.txt',
    date: 'SEP 24, 2004',
    author: 'Dhruv',
    content: `- Milk
- Ginger
- Instant noodles (the spicy red packet)
- Batteries for the cheap voice recorder
- AA batteries? No, AAA.

[Added in different font at bottom:]
Why is the fridge empty, Dhruv?`
  },

  hidden_archive_prompt: {
    id: 'hidden_archive_prompt',
    title: 'locked_journal.enc',
    date: 'OCT 18, 2004',
    author: 'Archive Guardian',
    content: `[ENCRYPTED MEMORY FRAGMENT — OCT 18]

The last autumn logs were split apart when the drive went quiet.
To prove you remember the person behind the screen, enter the nickname
Tara used whenever you spaced out looking at the night sky.

(Check rules_for_dhruv.txt, the voice fragments, or search your chats for stars.)`
  },

  calendar_entries: {
    id: 'calendar_entries',
    title: 'calendar_entries.txt',
    date: 'NOV 2004 — ???',
    author: 'Dhruv',
    content: `OCTOBER 14 — Rooftop chai at 6 PM. She brought two extra sweaters.
OCTOBER 19 — Observatory Hill. Pointed out Vega. Laughed till our ribs hurt.
OCTOBER 23 — Last short voice note in the evening.
OCTOBER 27 — [NO ENTRIES]
NOVEMBER 01 — [NO ENTRIES]
NOVEMBER 14 — [NO ENTRIES]

...

(Handwritten note saved years later inside the same file:)

I left this computer unplugged in the bottom drawer for so long.
I think part of me believed that if I never turned it back on,
nothing after October would ever become real.

She's gone.
And the whole room feels too quiet to argue with.`
  },

  unfinished_chat_export: {
    id: 'unfinished_chat_export',
    title: 'after_october_log.txt',
    date: 'ARCHIVE EXPORT',
    author: 'Dhruv',
    content: `[LOCAL SENT BUFFER — MESSAGES NEVER DELIVERED]

OCT 30 — 10:14 PM
Dhruv: Hey. I made the ginger chai with way too much ginger like you said.

NOV 03 — 12:41 AM
Dhruv: Found your yellow umbrella behind the door.

NOV 12 — 02:09 AM
Dhruv: Terrible day again. Looked up at the sky on the walk home.

JAN 08 — 11:55 PM
Dhruv: I know nobody is on the other side of this chat window anymore.
Dhruv: I just didn't know where else to put the things I still want to tell you.`
  }
};

// ============================================================================
// Music Tracks & Voice Notes (OUR_SONGS + Puzzle 3B + Stage 7 Final Recording)
// ============================================================================

export const TRACKS = [
  {
    id: 'paper_lanterns',
    filename: '01_paper_lanterns_demo.wav',
    title: 'Paper Lanterns (2:14 AM Demo)',
    duration: 26,
    mood: 'warm',
    captions: [
      { at: 0, text: '[Soft teacup tapping rhythm begins...]' },
      { at: 4, text: 'Tara (quiet hum): "Wait, are you seriously tapping on my favourite mug?"' },
      { at: 9, text: 'Dhruv: "Shh, stay on key, it actually sounds good!"' },
      { at: 15, text: 'Tara (laughing): "Okay, okay... ♪ paper lanterns over cold tea ♪"' },
      { at: 21, text: '[Both burst out laughing; recording clips softly]' }
    ]
  },
  {
    id: 'rain_on_tin_roof',
    filename: '02_rain_on_tin_roof.wav',
    title: 'Rain on the Bus Stop Roof',
    duration: 24,
    mood: 'rain',
    captions: [
      { at: 0, text: '[Heavy August rain pattering against tin]' },
      { at: 5, text: 'Tara: "My umbrella just inverted. Again."' },
      { at: 11, text: 'Dhruv: "Stand closer, we can share the broken half."' },
      { at: 17, text: 'Tara: "August 14th. Remember this sound, Cloudhead."' }
    ]
  },
  {
    id: 'voice_note_tea',
    filename: '03_tara_voice_note_tea.wav',
    title: 'Voice Note — Drink Water',
    duration: 22,
    mood: 'voice',
    captions: [
      { at: 0, text: '[Cassette/mic click]' },
      { at: 3, text: 'Tara: "Hey. If you are playing this at 2 AM instead of sleeping..."' },
      { at: 9, text: 'Tara: "...go drink actual water. Coffee does not count as water."' },
      { at: 15, text: 'Tara: "Also, I stole your hoodie. Bye!"' }
    ]
  },
  {
    id: 'corrupted_track',
    filename: '04_CORRUPTED_FILE_04.wav',
    title: '??? (Play & Identify Title)',
    solvedTitle: 'Paper Lanterns (Alternate Hum)',
    duration: 20,
    mood: 'weird',
    requiresSongIdPuzzle: true,
    captions: [
      { at: 0, text: '[Slowed tape warble — familiar 4-note melody]' },
      { at: 5, text: 'Tara (distant): "...what did we call this one? Check the ticket stub..."' },
      { at: 11, text: '[Progress bar stutters backwards for a heartbeat]' },
      { at: 15, text: 'Tara: "I wrote it in blue ink on the back, remember?"' }
    ]
  },
  {
    id: 'observatory_bside',
    filename: '05_observatory_hill_wind.wav',
    title: 'Observatory Hill (B-Side)',
    duration: 22,
    mood: 'night',
    unlockedBy: 'song_id',
    captions: [
      { at: 0, text: '[Night wind in dry grass; quiet footsteps]' },
      { at: 5, text: 'Tara: "Look at the bright one near the zenith. Vega."' },
      { at: 11, text: 'Dhruv: "How do you even remember star names?"' },
      { at: 16, text: 'Tara: "So you have somewhere to look when you get stuck."' }
    ]
  }
];

export const AUDIO_FRAGMENTS_PUZZLE = [
  {
    id: 'frag_3',
    label: 'Fragment_X3.wav',
    correctOrder: 3,
    line: '"Promise me you won\'t stay up till 4 AM staring at nothing when things feel heavy."',
    toneHz: 392
  },
  {
    id: 'frag_1',
    label: 'Fragment_X1.wav',
    correctOrder: 1,
    line: '"Hey... is the red light blinking? Okay, hi. Don\'t laugh at how scratchy my voice is today."',
    toneHz: 330
  },
  {
    id: 'frag_4',
    label: 'Fragment_X4.wav',
    correctOrder: 4,
    line: '"Look up when it gets too quiet, okay, Astronomer? That\'s our deal."',
    toneHz: 440
  },
  {
    id: 'frag_2',
    label: 'Fragment_X2.wav',
    correctOrder: 2,
    line: '"Wait—let me sit by the window first. You always hated noisy recordings."',
    toneHz: 349
  }
];

export const FINAL_RECORDING_LINES = [
  { delay: 400, text: '[Soft click of an old plastic recorder.]' },
  { delay: 2200, text: '"Hey... test, test. Okay, the little light is on."' },
  { delay: 4600, text: '"If you\'re hearing this, you probably dug through every messy folder on this computer like a detective."' },
  { delay: 7800, text: '"You know, Dhruv... you always look at the stars when you don\'t know what to do."' },
  { delay: 11000, text: '"Even on terrible days. Especially on terrible days."' },
  { delay: 14200, text: '"So don\'t stay stuck inside a glowing screen in the dark, okay? Go look outside."' },
  { delay: 17500, text: '"Keep making the ginger chai wrong. Keep humming off-key. Keep laughing anyway."' },
  { delay: 21000, text: '"I\'m really glad it was you, Astronomer."' },
  { delay: 24200, text: '[A quiet breath. A small smile in the static. Then the tape stops.]' }
];

// ============================================================================
// Archived Chat Exchanges (50+ multi-turn exchanges across 20 intent buckets)
// ============================================================================

export const CHAT_ARCHIVES = [
  // GREETINGS
  {
    id: 'greet_1',
    intent: 'greetings',
    keywords: ['hi', 'hello', 'hey', 'tara', 'yo', 'sup', 'morning', 'evening'],
    date: 'AUG 16, 2004 • 09:12 PM',
    stageMin: 1,
    lines: [
      { who: 'Tara', text: 'Heyyy Cloudhead.' },
      { who: 'Dhruv', text: 'Did you seriously just call me that as a greeting?' },
      { who: 'Tara', text: 'Yes. It saves time. How was your day?' },
      { who: 'Dhruv', text: 'Long. Better now.' }
    ]
  },
  {
    id: 'greet_2',
    intent: 'greetings',
    keywords: ['hi', 'hello', 'hey', 'back', 'online', 'there'],
    date: 'SEP 02, 2004 • 08:40 PM',
    stageMin: 2,
    lines: [
      { who: 'Dhruv', text: 'Hey Tara.' },
      { who: 'Tara', text: 'Whoa, the rare Dhruv logs on before midnight!' },
      { who: 'Tara', text: 'Mark the calendar. Print a certificate.' },
      { who: 'Dhruv', text: 'I hate you 😭' },
      { who: 'Tara', text: 'Liar.' }
    ]
  },

  // FOOD
  {
    id: 'food_1',
    intent: 'food',
    keywords: ['eat', 'ate', 'food', 'dinner', 'lunch', 'breakfast', 'hungry', 'noodles', 'maggi'],
    date: 'AUG 19, 2004 • 11:05 PM',
    stageMin: 1,
    lines: [
      { who: 'Tara', text: 'Did you eat?' },
      { who: 'Dhruv', text: 'Not yet.' },
      { who: 'Tara', text: 'Of course. You never listen.' },
      { who: 'Dhruv', text: 'Okay mom 😭' },
      { who: 'Tara', text: 'Unfortunately for you, yes. Go boil water. Real food, not dry biscuits.' }
    ]
  },
  {
    id: 'food_2',
    intent: 'food',
    keywords: ['chai', 'tea', 'coffee', 'ginger', 'drink', 'thirsty', 'cup'],
    date: 'SEP 04, 2004 • 05:30 PM',
    stageMin: 2,
    lines: [
      { who: 'Dhruv', text: 'Made chai. Followed all four rules.' },
      { who: 'Tara', text: 'Did you crush the ginger or just stare politely at it?' },
      { who: 'Dhruv', text: 'Crushed it with a spoon like a civilized chef.' },
      { who: 'Tara', text: 'I am mildly proud. Save me a cup next time.' }
    ]
  },
  {
    id: 'food_3',
    intent: 'food',
    keywords: ['eat', 'hungry', 'noodles', 'snack', 'dinner', 'kitchen'],
    date: 'OCT 01, 2004 • 01:48 AM',
    stageMin: 2,
    lines: [
      { who: 'Tara', text: 'Why are you typing at 1:48 AM? I can hear your stomach from across town.' },
      { who: 'Dhruv', text: 'Bold of you to assume I am making spicy noodles.' },
      { who: 'Tara', text: 'Put an egg in it or I\'m revoking your kitchen license.' }
    ]
  },

  // BAD DAY / SAD
  {
    id: 'badday_1',
    intent: 'bad_day',
    keywords: ['terrible', 'bad', 'day', 'sad', 'awful', 'worst', 'tired', 'stressed', 'cry', 'hurt', 'rough', 'hard'],
    date: 'AUG 27, 2004 • 10:19 PM',
    stageMin: 1,
    lines: [
      { who: 'Dhruv', text: 'Had a really terrible day.' },
      { who: 'Tara', text: 'Okay. Put your elbows off the desk, breathe once, and tell me the dumbest part first.' },
      { who: 'Dhruv', text: 'Everything just felt heavy for no good reason.' },
      { who: 'Tara', text: 'You don\'t need a dramatic reason to be exhausted, Dhruv. Look out the window for ten seconds. I\'m right here.' }
    ]
  },
  {
    id: 'badday_2',
    intent: 'bad_day',
    keywords: ['terrible', 'sad', 'down', 'exhausted', 'overwhelmed', 'nothing', 'wrong'],
    date: 'SEP 21, 2004 • 09:50 PM',
    stageMin: 2,
    lines: [
      { who: 'Tara', text: 'Hey. On bad days, your brain turns into a very loud liar.' },
      { who: 'Dhruv', text: 'And what does your brain say?' },
      { who: 'Tara', text: 'Mine says we need samosas and an absurdly long walk.' },
      { who: 'Dhruv', text: 'Fair diagnosis.' }
    ]
  },

  // MISS YOU
  {
    id: 'miss_1',
    intent: 'miss_you',
    keywords: ['miss', 'missing', 'wish', 'lonely', 'alone', 'without', 'back', 'need'],
    date: 'SEP 12, 2004 • 11:22 PM',
    stageMin: 2,
    lines: [
      { who: 'Dhruv', text: 'I miss you.' },
      { who: 'Tara', text: 'We literally hung out four hours ago.' },
      { who: 'Dhruv', text: 'That is four whole hours too many.' },
      { who: 'Tara', text: 'Okay wait... don\'t say things like that casually, my face got warm.' }
    ]
  },
  {
    id: 'miss_2',
    intent: 'miss_you',
    keywords: ['miss', 'quiet', 'here', 'wish', 'alone', 'empty'],
    date: 'OCT 15, 2004 • 11:58 PM',
    stageMin: 3,
    lines: [
      { who: 'Tara', text: 'If you ever miss me when I\'m not around, open the old songs folder.' },
      { who: 'Dhruv', text: 'Why are you talking like you\'re going anywhere?' },
      { who: 'Tara', text: 'I mean when I\'m asleep and you\'re doing your 2 AM owl impression! Relax, Astronomer.' }
    ]
  },

  // ARE YOU THERE?
  {
    id: 'there_1',
    intent: 'are_you_there',
    keywords: ['there', 'alive', 'awake', 'listening', 'answer', 'reply', 'respond', 'hello?'],
    date: 'SEP 09, 2004 • 12:14 AM',
    stageMin: 1,
    lines: [
      { who: 'Dhruv', text: 'Are you there?' },
      { who: 'Tara', text: 'Barely. One eye open, wrapped in a blanket like a suspicious burrito.' },
      { who: 'Dhruv', text: 'Go to sleep then.' },
      { who: 'Tara', text: 'Five more minutes. Tell me something random.' }
    ]
  },
  {
    id: 'there_2',
    intent: 'are_you_there',
    keywords: ['there', 'hello', 'listen', 'hear', 'anyone', 'talk'],
    date: 'OCT 20, 2004 • ?? : ??',
    stageMin: 4,
    distorted: true,
    lines: [
      { who: 'Dhruv', text: 'Are you there?' },
      { who: 'SYSTEM', text: '[ARCHIVE NOTE: You are reading a cached log from 2004. No live socket exists.]', missing: true },
      { who: 'Tara', text: 'Always right here, Cloudhead.' },
      { who: 'SYSTEM', text: '[1 message following this line could not be recovered.]', missing: true }
    ]
  },

  // RAIN & AUGUST 14
  {
    id: 'rain_1',
    intent: 'memories_rain',
    keywords: ['rain', 'umbrella', 'yellow', 'august', '14', '1408', 'wet', 'storm', 'remember', 'day'],
    date: 'AUG 14, 2004 • 09:44 PM',
    stageMin: 1,
    lines: [
      { who: 'Tara', text: 'Did your shoes ever dry?' },
      { who: 'Dhruv', text: 'Nope. They squeak when I walk to the kitchen.' },
      { who: 'Tara', text: 'Worth it. The yellow umbrella survived three gusts of wind and one stray dog.' },
      { who: 'Dhruv', text: 'Best August 14th ever. Also, I\'m using 1408 so I stop forgetting PINs.' },
      { who: 'Tara', text: 'Shhh don\'t type passwords in chat, genius.' }
    ]
  },
  {
    id: 'rain_2',
    intent: 'memories_rain',
    keywords: ['remember', 'memory', 'past', 'samosa', 'bus', 'stop', 'umbrella'],
    date: 'SEP 28, 2004 • 06:15 PM',
    stageMin: 2,
    lines: [
      { who: 'Dhruv', text: 'Remember that day at the bus stop when your umbrella turned inside out?' },
      { who: 'Tara', text: 'Remember how you froze for three whole seconds holding half a samosa like a statue?' },
      { who: 'Dhruv', text: 'I was calculating wind physics.' },
      { who: 'Tara', text: 'You were buffering, Dhruv.' }
    ]
  },

  // STARS / SKY / ASTRONOMER
  {
    id: 'stars_1',
    intent: 'stars_sky',
    keywords: ['star', 'stars', 'sky', 'night', 'moon', 'look', 'up', 'vega', 'observatory', 'astronomer', 'nickname'],
    date: 'OCT 06, 2004 • 10:33 PM',
    stageMin: 2,
    lines: [
      { who: 'Tara', text: 'You did it again today.' },
      { who: 'Dhruv', text: 'Did what?' },
      { who: 'Tara', text: 'Stopped mid-sentence on the terrace and stared straight up at the sky.' },
      { who: 'Tara', text: 'New official nickname: Astronomer.' },
      { who: 'Dhruv', text: 'It was a really clear sky though.' }
    ]
  },
  {
    id: 'stars_2',
    intent: 'stars_sky',
    keywords: ['star', 'stars', 'vega', 'sky', 'observatory', 'hill', 'up', 'bright'],
    date: 'OCT 19, 2004 • 11:40 PM',
    stageMin: 3,
    lines: [
      { who: 'Dhruv', text: 'Still thinking about Observatory Hill tonight.' },
      { who: 'Tara', text: 'See? The sky always fixes half your mood.' },
      { who: 'Tara', text: 'If you ever get completely lost, just look up at the brightest star first. Say hi.' },
      { who: 'Dhruv', text: 'Deal. No worries.' }
    ]
  },

  // MUSIC / SONGS
  {
    id: 'music_1',
    intent: 'music_songs',
    keywords: ['song', 'songs', 'music', 'sing', 'hum', 'paper', 'lanterns', 'playlist', 'recording', 'track'],
    date: 'SEP 19, 2004 • 02:28 AM',
    stageMin: 2,
    lines: [
      { who: 'Dhruv', text: 'Listening back to our 2:14 AM recording.' },
      { who: 'Tara', text: 'DELETE IT. My humming sounds like a sleepy kettle.' },
      { who: 'Dhruv', text: 'Never. It\'s going in OUR_SONGS forever. Calling it Paper Lanterns like you wrote on the ticket.' },
      { who: 'Tara', text: 'Okay fine. Only because your teacup drumming carried the whole band.' }
    ]
  },

  // JOKES / TEASING / 404
  {
    id: 'joke_1',
    intent: 'jokes_teasing',
    keywords: ['joke', 'funny', 'laugh', 'lol', 'haha', '404', 'stupid', 'dumb', 'silly', 'meme', 'cloudhead'],
    date: 'AUG 25, 2004 • 07:45 PM',
    stageMin: 1,
    lines: [
      { who: 'Dhruv', text: 'Tell me a joke.' },
      { who: 'Tara', text: 'Error 404: Dhruv\'s common sense not found.' },
      { who: 'Dhruv', text: 'That is cyberbullying.' },
      { who: 'Tara', text: 'You walked into a glass door yesterday while waving at a cat.' },
      { who: 'Dhruv', text: '...the cat waved back.' }
    ]
  },
  {
    id: 'joke_2',
    intent: 'jokes_teasing',
    keywords: ['haha', 'lol', 'funny', 'tease', 'cat', 'joke', 'smile'],
    date: 'SEP 14, 2004 • 04:12 PM',
    stageMin: 2,
    lines: [
      { who: 'Tara', text: 'Quick: would you rather fight one horse-sized pigeon or thirty tiny angry scooters?' },
      { who: 'Dhruv', text: 'Why are these the options??' },
      { who: 'Tara', text: 'Answer the question, coward.' },
      { who: 'Dhruv', text: 'The pigeon. I can negotiate with bread.' }
    ]
  },

  // AFFECTION / LOVE
  {
    id: 'love_1',
    intent: 'affection_love',
    keywords: ['love', 'adore', 'heart', 'cute', 'care', 'like', 'favorite', 'favourite', 'best'],
    date: 'SEP 25, 2004 • 11:08 PM',
    stageMin: 1,
    lines: [
      { who: 'Dhruv', text: 'I love you, Tara.' },
      { who: 'Tara', text: 'Hold on, let me screen-capture this before you pretend your keyboard slipped.' },
      { who: 'Dhruv', text: 'Shut up, I mean it.' },
      { who: 'Tara', text: 'I know. I love you too, Dhruv. Even when you forget to eat.' }
    ]
  },
  {
    id: 'love_2',
    intent: 'affection_love',
    keywords: ['love', 'special', 'always', 'thank', 'grateful', 'glad'],
    date: 'OCT 11, 2004 • 09:02 PM',
    stageMin: 2,
    lines: [
      { who: 'Tara', text: 'Random thought: you make ordinary Tuesday evenings feel like a good song.' },
      { who: 'Dhruv', text: 'Look who\'s being soft now.' },
      { who: 'Tara', text: 'Don\'t get smug. Enjoy it quietly.' }
    ]
  },

  // ARGUMENTS / SORRY
  {
    id: 'sorry_1',
    intent: 'arguments_sorry',
    keywords: ['sorry', 'apologize', 'mad', 'angry', 'fight', 'argue', 'fault', 'forgive'],
    date: 'SEP 16, 2004 • 10:55 PM',
    stageMin: 2,
    lines: [
      { who: 'Dhruv', text: 'Hey, I\'m sorry about earlier. I got defensive for no reason.' },
      { who: 'Tara', text: 'Thank you for saying that. I snapped too.' },
      { who: 'Tara', text: 'Truce? Overpriced lemon soda tomorrow?' },
      { who: 'Dhruv', text: 'Truce. My treat.' }
    ]
  },

  // WHAT ARE YOU DOING
  {
    id: 'wyd_1',
    intent: 'what_doing',
    keywords: ['doing', 'wyd', 'busy', 'free', 'now', 'today', 'up'],
    date: 'AUG 30, 2004 • 08:17 PM',
    stageMin: 1,
    lines: [
      { who: 'Dhruv', text: 'What are you doing?' },
      { who: 'Tara', text: 'Trying to untangle earphones while pretending to study.' },
      { who: 'Tara', text: 'Currently losing to the earphones.' }
    ]
  },

  // SLEEP / LATE NIGHT
  {
    id: 'sleep_1',
    intent: 'sleep_latenight',
    keywords: ['sleep', 'bed', '2am', '3am', 'insomnia', 'late', 'night', 'dream', 'goodnight'],
    date: 'SEP 29, 2004 • 02:11 AM',
    stageMin: 2,
    lines: [
      { who: 'Tara', text: 'Go to sleep, Dhruv.' },
      { who: 'Dhruv', text: 'You\'re awake too.' },
      { who: 'Tara', text: 'I\'m enforcing curfew from the frontline. Eyes shut. Goodnight :)' }
    ]
  },

  // PASSWORDS / CLUES / COMPUTER
  {
    id: 'clue_1',
    intent: 'passwords_clues',
    keywords: ['password', 'clue', 'hint', 'folder', 'locked', 'nothing', 'secret', 'key', 'open'],
    date: 'AUG 23, 2004 • 06:04 PM',
    stageMin: 1,
    lines: [
      { who: 'Dhruv', text: 'Wait what did you set the folder password to?' },
      { who: 'Tara', text: 'I literally put a note inside NOTHING for you!' },
      { who: 'Tara', text: 'Four digits. Day and month of our August rain adventure.' }
    ]
  },

  // WEIRD COMPUTER / GLITCHES
  {
    id: 'weird_1',
    intent: 'weird_computer',
    keywords: ['weird', 'glitch', 'creepy', 'strange', 'broken', 'haunted', 'clock', 'computer', 'bug', 'scary'],
    date: '?? / ?? / ????',
    stageMin: 1,
    distorted: true,
    lines: [
      { who: 'SYSTEM', text: '[THIS CONVERSATION HAS ALREADY HAPPENED.]', missing: true },
      { who: 'Tara', text: 'Why is your computer fan sounding like an airplane again?' },
      { who: 'Dhruv', text: 'I think the hard drive remembers too much.' },
      { who: 'Tara', text: 'Good. Don\'t wipe it.' }
    ]
  },

  // PHOTOS / BENCH
  {
    id: 'photo_1',
    intent: 'photos_camera',
    keywords: ['photo', 'picture', 'pic', 'camera', 'bench', 'rooftop', 'smile', 'frame'],
    date: 'SEP 18, 2004 • 05:49 PM',
    stageMin: 2,
    lines: [
      { who: 'Tara', text: 'That blurry photo on the rooftop is actually my favourite.' },
      { who: 'Dhruv', text: 'Half my elbow is blocking the lens!' },
      { who: 'Tara', text: 'Yeah, but you can tell we were laughing.' }
    ]
  },

  // DEATH / ABSENCE / WHY (Handled delicately without inventing cause)
  {
    id: 'absence_1',
    intent: 'death_absence',
    keywords: ['dead', 'died', 'gone', 'why', 'leave', 'left', 'ghost', 'funeral', 'anymore', 'alive'],
    date: 'ARCHIVE END — OCT 23, 2004',
    stageMin: 1,
    distorted: true,
    lines: [
      { who: 'SYSTEM', text: '[SEARCHING ARCHIVE FOR: absence / why]', missing: true },
      { who: 'Tara', text: 'Hey... don\'t get trapped inside old boxes looking for yesterday.' },
      { who: 'Dhruv', text: 'I just want to talk to you again.' },
      { who: 'SYSTEM', text: '[No newer entries exist after October 23, 2004.]', missing: true }
    ]
  },

  // RANDOM / GIBBERISH / FALLBACKS
  {
    id: 'fallback_1',
    intent: 'fallback',
    keywords: [],
    date: 'SEP 05, 2004 • 09:31 PM',
    stageMin: 1,
    lines: [
      { who: 'Tara', text: 'Cloudhead, did you drop your chin on the keyboard again?' },
      { who: 'Dhruv', text: 'Maybe. Brain stopped cooperating.' },
      { who: 'Tara', text: 'Valid. Take a sip of water and try again.' }
    ]
  },
  {
    id: 'fallback_2',
    intent: 'fallback',
    keywords: [],
    date: 'SEP 11, 2004 • 08:04 PM',
    stageMin: 1,
    lines: [
      { who: 'Dhruv', text: 'Ever think about how weird it is that computers save tiny moments better than our heads?' },
      { who: 'Tara', text: 'Only because computers don\'t get sleepy. You\'re still better company than a beige box.' }
    ]
  },
  {
    id: 'fallback_3',
    intent: 'fallback',
    keywords: [],
    date: 'OCT 09, 2004 • 10:12 PM',
    stageMin: 2,
    lines: [
      { who: 'Tara', text: 'Wait, look at the clock. Make a wish.' },
      { who: 'Dhruv', text: 'It\'s 10:12, not 11:11.' },
      { who: 'Tara', text: 'Who cares, I\'m declaring 10:12 lucky too.' }
    ]
  }
];
