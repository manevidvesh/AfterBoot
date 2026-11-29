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

She hid the reminder inside the folder named NOTHING
because she thinks she's hilarious.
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
It's the 4-digit day and month we shared one broken yellow umbrella
in the August rain while eating soggy samosas at the bus stop.

Hint: August is 08. Please don't type 0814 backwards like last time.`
  },

  unsent_draft: {
    id: 'unsent_draft',
    title: 'unsent_apology.txt',
    date: 'AUG 14, 2004',
    author: 'Tara',
    content: `August 14th.
Rain ruined my canvas shoes and half my notebook.
You stood holding a bent yellow umbrella at an impossible angle
just so my shoulder wouldn't get wet, while your whole sleeve soaked through.

I didn't tell you then because you would've gotten embarrassed,
but that was my favourite Tuesday of the entire year.
— T.`
  },

  chai_recipe: {
    id: 'chai_recipe',
    title: 'tara_chai_rules.txt',
    date: 'AUG 29, 2004',
    author: 'Tara',
    content: `OFFICIAL CHAI PROTOCOL FOR DHRUV:

1. Stop putting ONLY four cardamom pods and calling it spiced.
2. Crush the ginger. Actually crush it.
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
  I'm calling you Astronomer until you blink back to Earth.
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
"You tapped the rhythm on your teacup while I hummed that dumb chorus at 2:14 AM.
We still haven't named the recording in OUR_SONGS."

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
- AA batteries? No, AAA.`
  },

  calendar_entries: {
    id: 'calendar_entries',
    title: 'calendar_entries.txt',
    date: 'NOV 2004',
    author: 'Dhruv',
    content: `OCTOBER 14 — Rooftop chai at 6 PM.
OCTOBER 19 — Observatory Hill. Pointed out Vega.
OCTOBER 23 — Last short voice note in the evening.

OCTOBER 27 — [NO ENTRIES]
NOVEMBER 01 — [NO ENTRIES]
NOVEMBER 14 — [NO ENTRIES]

...

I left this computer unplugged in the bottom drawer for so long.
I think part of me believed that if I never turned it back on,
nothing after October would ever become real.

She's gone.
And the whole room feels too quiet to argue with.`
  },

  unfinished_chat_export: {
    id: 'unfinished_chat_export',
    title: 'after_october_log.txt',
    date: 'LOCAL SENT BUFFER',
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
I just didn't know where else to put the things I still want to tell you.`
  },

  memorial_notice: {
    id: 'memorial_notice',
    title: 'memorial_notice.txt',
    date: 'NOVEMBER 2004',
    author: 'Memorial Archive',
    content: `IN LOVING MEMORY OF TARA

August 2004 — October 2004

A small gathering to remember a girl
who made ordinary days feel extraordinary.

November 2004.`
  }
};

// ============================================================================
// Music Tracks & Voice Notes (OUR_SONGS + Puzzle 3 Audio Fragments + Finale)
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
    line: '"Hey... test, test. Okay, the little light is on."',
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
// Archived Chat Exchanges (4 deterministic exchanges + fallback; never dynamic)
// ============================================================================

export const CHAT_ARCHIVES = [
  {
    id: 'chat_cloudhead_umbrella',
    intent: 'teasing',
    keywords: ['hi', 'cloudhead', 'umbrella', 'yellow', 'remember', 'joke', 'password', '1408', 'august'],
    date: 'AUG 15, 2004 • 09:42 PM',
    stageMin: 1,
    lines: [
      { who: 'Tara', text: 'Cloudhead, tell me you did NOT write password123 again.' },
      { who: 'Dhruv', text: 'In my defense, password123 is very easy to type.' },
      { who: 'Tara', text: 'Hopeless. Think about soggy samosas, August rain, and one bent yellow umbrella.' }
    ]
  },
  {
    id: 'chat_chai_argument',
    intent: 'chai',
    keywords: ['chai', 'tea', 'eat', 'dinner', 'noodles', 'ginger', 'hungry', 'coffee', 'water'],
    date: 'AUG 29, 2004 • 11:48 PM',
    stageMin: 1,
    lines: [
      { who: 'Tara', text: 'Status report: did you actually eat dinner or did you just boil sweet brown milk again?' },
      { who: 'Dhruv', text: 'It had cardamom! Mostly!' },
      { who: 'Tara', text: 'Four pods does not count, Dhruv. Crush the ginger next time and go make noodles.' }
    ]
  },
  {
    id: 'chat_terrible_day',
    intent: 'encouragement',
    keywords: ['terrible', 'sad', 'tired', 'miss', 'sorry', 'heavy', 'alone', 'gone', 'there'],
    date: 'SEP 14, 2004 • 01:18 AM',
    stageMin: 1,
    lines: [
      { who: 'Dhruv', text: 'Sorry I went quiet earlier. Terrible day. My head feels loud.' },
      { who: 'Tara', text: 'Stop apologizing for being quiet. You do enough for everybody all week.' },
      { who: 'Tara', text: 'Sit by the window for five minutes, Astronomer. Even bad nights pass.' }
    ]
  },
  {
    id: 'chat_stars_paper_lanterns',
    intent: 'stars',
    keywords: ['stars', 'sky', 'vega', 'observatory', 'astronomer', 'music', 'song', 'lanterns', 'paper', 'photo'],
    date: 'OCT 19, 2004 • 10:56 PM',
    stageMin: 2,
    lines: [
      { who: 'Tara', text: 'You were doing that thing on Bench #4 again—staring straight up while I talked about Paper Lanterns.' },
      { who: 'Dhruv', text: 'I was listening! Vega looked really bright tonight.' },
      { who: 'Tara', text: 'Good. Keep looking up when the noise gets too loud down here.' }
    ]
  },
  {
    id: 'fallback_quiet',
    intent: 'fallback',
    keywords: [],
    date: 'OCT 09, 2004 • 10:12 PM',
    stageMin: 1,
    lines: [
      { who: 'Tara', text: 'Wait, look at the clock. Make a wish.' },
      { who: 'Dhruv', text: 'It\'s 10:12, not 11:11.' },
      { who: 'Tara', text: 'Who cares, I\'m declaring 10:12 lucky too. Drink some water, Cloudhead.' }
    ]
  }
];
