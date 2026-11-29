export interface BrowserHistoryEntry {
  id: string;
  url: string;
  title: string;
  visitedAt: string;
  isClue?: boolean;
}

export const BROWSER_HISTORY: BrowserHistoryEntry[] = [
  {
    id: "hist_weather",
    url: "http://localnet.in/weather",
    title: "Mumbai Weather — 04 Nov 1999",
    visitedAt: "04 Nov 1999, 01:02 AM",
  },
  {
    id: "hist_archive",
    url: "ARCHIVE / 1999 / [PAGE MISSING]",
    title: "The night we promised",
    visitedAt: "04 Nov 1999, 01:12 AM",
    isClue: true,
  },
  {
    id: "hist_radio",
    url: "http://localnet.in/fm-schedule",
    title: "Late Night FM 104.2",
    visitedAt: "03 Nov 1999, 11:40 PM",
  },
];

export const RECYCLE_BIN_ITEM = {
  id: "del_lookup",
  name: "look-up.html",
  originalLocation: "C:\\ARCHIVE\\1999\\",
  deletedDate: "04 Nov 1999, 04:11 AM",
  size: "4 KB",
  previewPhrase: "You always told me to do this.",
};

export interface ArchiveDoc {
  id: string;
  title: string;
  date: string;
  author: string;
  content: string;
}

export const ARCHIVE_DOCUMENTS: Record<string, ArchiveDoc> = {
  dhruv_notes: {
    id: "dhruv_notes",
    title: "dhruv_notes.txt",
    date: "AUG 22, 1999",
    author: "Dhruv",
    content: `Note to self:
Don't forget Tara's folder password again.
She hid the reminder inside the folder named NOTHING
(because she thinks she's hilarious).

Format is DDMM — the day we got trapped under the broken yellow umbrella.`,
  },
  small_clue: {
    id: "small_clue",
    title: "small_clue.txt",
    date: "AUG 15, 1999",
    author: "Tara",
    content: `Congrats, Cloudhead! You opened a folder literally named NOTHING.

If you forgot the PIN to my folder again:
It's the 4-digit day & month (DDMM) we shared one broken yellow umbrella
in the August rain at the bus stop — August 14th.

(Hint: August is 08. Please don't type 0814 backwards like last time.)`,
  },
  rules_for_dhruv: {
    id: "rules_for_dhruv",
    title: "rules_for_dhruv.txt",
    date: "SEP 07, 1999",
    author: "Tara",
    content: `THINGS I HAVE TO REMIND YOU OF EVERY WEEK:

- You are not allowed to stay up past 3 AM staring at the ceiling.
- Drink water that isn't coffee.
- Whenever you get quiet and stare up at the sky during a conversation,
  I'm calling you "Astronomer" until you blink back to Earth.
- Remember the night the block lost power?
  "See that bright one above the water tank? Just look up, idiot. No worries."`,
  },
  ticket_stub_back: {
    id: "ticket_stub_back",
    title: "ticket_stub_back.txt",
    date: "SEP 19, 1999",
    author: "Tara & Dhruv",
    content: `[Scanned back of a creased rooftop open-mic ticket]

Notes scribbled in blue ballpoint:
"You tapped the rhythm on your teacup while I hummed that dumb chorus
at 2:14 AM. We still haven't named the corrupted track in OUR_SONGS."

Tara's handwriting at the bottom:
"Let's call it: Paper Lanterns."`,
  },
  tara_chai_rules: {
    id: "tara_chai_rules",
    title: "tara_chai_rules.txt",
    date: "AUG 29, 1999",
    author: "Tara",
    content: `OFFICIAL CHAI PROTOCOL FOR DHRUV:

1. Stop putting ONLY four cardamom pods and calling it "spiced".
2. Crush the ginger. Actually crush it.
3. Let it boil twice. Patience, Astronomer.
4. Error 404: Dhruv's common sense not found.
— Signed, Management.`,
  },
  calendar_entries: {
    id: "calendar_entries",
    title: "calendar_entries.txt",
    date: "NOV 1999 — ???",
    author: "Dhruv",
    content: `OCTOBER 14 — Rooftop chai at 6 PM. She brought two extra sweaters.
OCTOBER 19 — Observatory Hill. Pointed out Vega. Laughed till our ribs hurt.
OCTOBER 23 — Last short voice note in the evening.
NOVEMBER 04 — [NO ENTRIES]

I left this computer unplugged in the corner for so long.
I think part of me believed that if I never turned it back on,
nothing after October would ever become real.`,
  },
};

export interface TapeTrack {
  id: string;
  filename: string;
  title: string;
  solvedTitle?: string;
  durationSec: number;
  notesHz: number[];
  tempoMs: number;
  requiresSongIdPuzzle?: boolean;
  captions: { at: number; text: string }[];
}

export const TAPE_TRACKS: TapeTrack[] = [
  {
    id: "paper_lanterns",
    filename: "01_paper_lanterns_demo.wav",
    title: "Paper Lanterns (2:14 AM Demo)",
    durationSec: 12,
    notesHz: [329.63, 392.0, 440.0, 392.0, 349.23, 329.63],
    tempoMs: 460,
    captions: [
      { at: 0, text: "[Soft teacup tapping rhythm begins...]" },
      { at: 3, text: 'Tara: "Wait, are you seriously tapping on my favourite mug?"' },
      { at: 7, text: 'Tara (laughing): "♪ paper lanterns over cold tea ♪"' },
    ],
  },
  {
    id: "rain_on_tin_roof",
    filename: "02_rain_on_tin_roof.wav",
    title: "Rain on the Bus Stop Roof",
    durationSec: 12,
    notesHz: [220.0, 246.94, 261.63, 220.0, 196.0],
    tempoMs: 500,
    captions: [
      { at: 0, text: "[August rain pattering against tin]" },
      { at: 4, text: 'Tara: "My umbrella just inverted. Again."' },
      { at: 8, text: 'Tara: "August 14th. Remember this sound, Cloudhead."' },
    ],
  },
  {
    id: "corrupted_track",
    filename: "03_CORRUPTED_FILE_03.wav",
    title: "??? (Identify Corrupted Track)",
    solvedTitle: "Paper Lanterns (Alternate Hum)",
    durationSec: 12,
    notesHz: [261.63, 293.66, 329.63, 293.66, 261.63],
    tempoMs: 520,
    requiresSongIdPuzzle: true,
    captions: [
      { at: 0, text: "[Slowed tape warble — familiar 4-note melody]" },
      { at: 4, text: 'Tara (distant): "...what did we call this one? Check the ticket stub..."' },
      { at: 8, text: 'Tara: "I wrote it in blue ink on the back, remember?"' },
    ],
  },
];

export const AUDIO_FRAGMENTS_PUZZLE = [
  {
    id: "frag_1",
    label: "Fragment A",
    line: '"Wait, is the red light blinking? Okay, good—"',
    toneHz: 293.66,
  },
  {
    id: "frag_2",
    label: "Fragment B",
    line: '"You always drop your pen when you are trying to look serious."',
    toneHz: 329.63,
  },
  {
    id: "frag_3",
    label: "Fragment C",
    line: '"Keep the blue sweater if it gets cold next month."',
    toneHz: 392.0,
  },
  {
    id: "frag_4",
    label: "Fragment D",
    line: '"Look up once in a while, Astronomer. No worries."',
    toneHz: 440.0,
  },
];

export interface CuratedExchange {
  id: string;
  date: string;
  lines: { speaker: "TARA" | "DHRUV" | "SYSTEM"; text: string }[];
}

export const CURATED_TARA_EXCHANGES: CuratedExchange[] = [
  {
    id: "ex_1",
    date: "08 SEP 1999 — 09:14 PM",
    lines: [
      { speaker: "DHRUV", text: "Hey. Did the modem finally stop screaming?" },
      { speaker: "TARA", text: "Look who finally figured out dial-up without disconnecting his landline." },
    ],
  },
  {
    id: "ex_2",
    date: "14 OCT 1999 — 10:42 PM",
    lines: [
      { speaker: "TARA", text: "You're awake again?" },
      { speaker: "DHRUV", text: "Couldn't sleep." },
      { speaker: "TARA", text: "Annoying me at 10:42 PM isn't a hobby, Dhruv." },
    ],
  },
  {
    id: "ex_3",
    date: "25 OCT 1999 — 04:15 PM",
    lines: [
      { speaker: "DHRUV", text: "How are you feeling today? You sounded wiped out after class." },
      { speaker: "TARA", text: "Just my lungs acting dramatic on the third-floor stairs again. Stop worrying." },
    ],
  },
  {
    id: "ex_4",
    date: "31 OCT 1999 — 11:58 PM",
    lines: [
      { speaker: "TARA", text: "See that ridiculously bright star above the water tank?" },
      { speaker: "TARA", text: "That's me. Backup flashlight. Even if streetlights go out, look up. No worries." },
    ],
  },
  {
    id: "ex_5",
    date: "04 NOV 1999 — 01:12 AM",
    lines: [
      { speaker: "TARA", text: "Don't bring sad flowers if I sleep past morning visiting hours, okay?" },
      { speaker: "TARA", text: "Just look up at the sky tonight. Same sky. Hey—no worries." },
      { speaker: "SYSTEM", text: "TARA HAS SIGNED OFF. (04/11/1999)" },
      { speaker: "DHRUV", text: "Tara? I'm outside with the cassette. [MESSAGE UNSENT]" },
    ],
  },
];

export const FINAL_VOICE_TRANSCRIPT = [
  { time: "00:00", speaker: "TAPE", text: "[Slow cassette spin-up. Quiet room hum.]" },
  { time: "00:03", speaker: "TARA", text: "Hey, idiot. If you're listening to this, I probably fell asleep before visiting hours." },
  { time: "00:08", speaker: "TARA", text: "Keep the page online, okay? Look up tonight. No worries." },
];
