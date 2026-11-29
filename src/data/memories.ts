import { PhotoMemory, SongTrack, VoiceNote } from "@/types/game";

export const PHOTOGRAPHS: PhotoMemory[] = [
  {
    id: "photo_terrace_rain",
    filename: "roof_rain_oct99.bmp",
    title: "Terrace After Monsoon",
    dateLabel: "14 OCT 1999",
    caption:
      "Two steel cups of ginger chai on the damp terrace parapet. Tara insisted the cloudy sky still counted as stargazing.",
    glitchCaption:
      "Two cups on the parapet. Wait—why does only one cup still have steam rising?",
    sceneKey: "terrace_rain",
  },
  {
    id: "photo_fairground",
    filename: "fairground_lights.bmp",
    title: "Evening String Lights",
    dateLabel: "22 OCT 1999",
    caption:
      "Tara holding a cheap sparkler under yellow bulbs near the old market. She laughed right as the film clicked.",
    glitchCaption:
      "04 NOV 1999 — The light bulbs are burnt out. She isn't looking at the camera anymore.",
    sceneKey: "fairground",
  },
  {
    id: "photo_canteen",
    filename: "canteen_notes.bmp",
    title: "Canteen Table & Walkman",
    dateLabel: "29 OCT 1999",
    caption:
      "Split earphones, physics notes covered in star doodles, and the blue cassette labelled 'T + D / TRACK 3'.",
    glitchCaption:
      "The margins read: 'DO NOT LEAVE THE TAPE IN THE RAIN.' Timestamp corrupted: 04:11 AM.",
    sceneKey: "canteen",
  },
  {
    id: "photo_last_window",
    filename: "last_photograph.bmp",
    title: "Ward Window — 06:18 AM",
    dateLabel: "04 NOV 1999",
    caption:
      "Early morning rain clearing over an empty bench by the east window. On the sill sits a single yellow hairpin and a folded paper star.",
    glitchCaption:
      "04 NOV 1999 — 06:18 AM. On the sill sits a single yellow hairpin and a folded paper star, left so you'd know she looked outside first.",
    sceneKey: "dawn_window",
    requiresTruth: true,
  },
];

export const VOICE_NOTES: VoiceNote[] = [
  {
    id: "voice_voicemail",
    filename: "voicemail_oct19.wav",
    title: "Late-Night Answering Tape",
    dateLabel: "19 OCT 1999 — 11:18 PM",
    durationSec: 12,
    ambientTone: "warm_hum",
    summary: "A crackly cassette voicemail Tara recorded on Dhruv's answering machine after a power cut.",
    lines: [
      { atSec: 0, speaker: "TAPE", text: "[Cassette relay clicks. Warm analog tape hiss.]" },
      { atSec: 1.5, speaker: "TARA", text: "Hello? Dhruv? Did you fall asleep on your keyboard again?" },
      { atSec: 5.0, speaker: "TARA", text: "Anyway, I stole your green pen. Don't call the police." },
      { atSec: 8.5, speaker: "TARA", text: "Look outside once the inverter stops beeping. Talk tomorrow." },
    ],
  },
  {
    id: "voice_terrace",
    filename: "terrace_rain_oct27.wav",
    title: "Roof Drizzle & Walkman Mic",
    dateLabel: "27 OCT 1999 — 07:45 PM",
    durationSec: 13,
    ambientTone: "rain_hiss",
    summary: "Short field recording captured on a pocket cassette mic while rain pattered against the terrace tin shed.",
    lines: [
      { atSec: 0, speaker: "TAPE", text: "[Steady monsoon drizzle patters against tin roofing.]" },
      { atSec: 2.0, speaker: "DHRUV", text: "Is the red record light actually on?" },
      { atSec: 4.5, speaker: "TARA", text: "Shh, you're ruining the rain sound! Just hold it near the railing." },
      { atSec: 8.5, speaker: "TARA", text: "See? Now whenever January gets too loud, we still have October." },
    ],
  },
  {
    id: "voice_final_04nov",
    filename: "final_tape_04nov.wav",
    title: "Recorded Message — 04 NOV 1999",
    dateLabel: "04 NOV 1999 — 02:04 AM",
    durationSec: 16,
    ambientTone: "final_musicbox",
    summary: "Recovered from C:\\TARA\\FINAL_MEMORIES. Low cassette volume; faint chime notes play on a tiny bedside radio.",
    requiresTruth: true,
    lines: [
      { atSec: 0, speaker: "TAPE", text: "[Slow tape spin-up. Quiet room hum. Distant rain fading.]" },
      { atSec: 2.2, speaker: "TARA", text: "Hey, idiot. If you're listening to this, I probably fell asleep before visiting hours." },
      { atSec: 6.8, speaker: "TARA", text: "Don't let the computer gather dust, okay? You still owe me a decent constellation." },
      { atSec: 11.2, speaker: "TARA", text: "Keep the cassette. Look up tonight. Hey... no worries." },
      { atSec: 14.5, speaker: "TAPE", text: "[Mechanical cassette stop clicks cleanly.]" },
    ],
  },
];

export const OUR_SONGS: SongTrack[] = [
  {
    id: "song_01",
    trackNumber: "01",
    title: "Midnight Bus (Lo-Fi Mix)",
    artist: "Kites Over Bandra",
    duration: "03:12",
    note: "Side A starts with 12 seconds of Dhruv's cousin shouting a cricket score.",
    isFavourite: false,
    tempoMs: 420,
    notesHz: [261.63, 293.66, 329.63, 293.66, 246.94, 261.63],
  },
  {
    id: "song_02",
    trackNumber: "02",
    title: "Static on Channel 9",
    artist: "Monsoon Radio",
    duration: "02:44",
    note: "Recorded straight off late-night FM through a coat-hanger antenna.",
    isFavourite: false,
    tempoMs: 460,
    notesHz: [220.0, 246.94, 261.63, 220.0, 196.0, 220.0],
  },
  {
    id: "song_03",
    trackNumber: "03",
    title: "Paper Lanterns at 2AM",
    artist: "The Terrace Tapes",
    duration: "03:48",
    note: "Labelled in blue ink: 'TRACK 3 — DON'T TAPE OVER THIS ONE.'",
    isFavourite: true,
    tempoMs: 480,
    notesHz: [329.63, 392.0, 440.0, 392.0, 349.23, 329.63, 293.66, 329.63],
  },
  {
    id: "song_04",
    trackNumber: "04",
    title: "Last Train From Dadar",
    artist: "Old Cassette",
    duration: "04:05",
    note: "B-side instrumental Dhruv played when studying past midnight.",
    isFavourite: false,
    tempoMs: 520,
    notesHz: [196.0, 246.94, 293.66, 329.63, 293.66, 246.94],
  },
  {
    id: "song_05",
    trackNumber: "05",
    title: "Still Awake",
    artist: "Dhruv's Demo (Unfinished)",
    duration: "01:52",
    note: "Four quiet chords recorded on a cheap desktop mic in November.",
    isFavourite: false,
    tempoMs: 560,
    notesHz: [261.63, 329.63, 392.0, 329.63, 246.94, 293.66],
  },
];

export const FAVOURITE_THINGS_LIST = [
  {
    title: "1. Wet plastic terrace chairs",
    detail: "Especially right after October thunder when the city smells like wet cement.",
  },
  {
    title: "2. Cutting masala chai in half",
    detail: "Two tiny glasses when neither of us checked our pockets before leaving college.",
  },
  {
    title: "3. Calling the brightest star 'Backup Flashlight'",
    detail: "Because Dhruv panics whenever the block has a power cut after 11 PM.",
  },
  {
    title: "4. Track 3 on the Walkman",
    detail: "Rewound with a ballpoint pen so the batteries last till the bus stop.",
  },
  {
    title: "5. Never saying 'goodbye'",
    detail: "\"Too dramatic. Just say 'no worries, look up' and log out properly.\"",
  },
];

export const README_CONTENT = [
  "ARCHIVE README — C:\\DHRUV\\BACKUP_1999",
  "----------------------------------------",
  "Copied off the old Pentium II before packing the desk.",
  "Do not format Sector 04.",
  "",
  "Contents preserved:",
  "  - C:\\TARA\\CHAT_HISTORY  (archived messenger logs)",
  "  - C:\\TARA\\PHOTOGRAPHS   (scanned film prints)",
  "  - C:\\TARA\\VOICE_NOTES   (cassette transfers)",
  "  - C:\\TARA\\OUR_SONGS     (walkman tape index)",
  "",
  "Note to self: some sectors were damaged after 04/11/1999.",
];

export const MAILBOX_ITEMS = [
  {
    id: "mail_1",
    folder: "INBOX",
    from: "tara_oct99@localnet.in",
    date: "30 OCT 1999 — 09:12 PM",
    subject: "Re: your terrible physics notes",
    body: "Scanned pages 4–9 and tucked them in our folder. Also brought extra samosas for Friday. Don't stay up past 1 AM again.",
  },
  {
    id: "mail_2",
    folder: "DRAFTS [1 UNSENT]",
    from: "star_gazer99@localnet.in",
    date: "04 NOV 1999 — 07:35 AM",
    subject: "I'm outside",
    body: "Tara, visiting hours start in twenty minutes. I brought the blue cassette and a thermos of ginger chai. Message me back if you're awake.\n\n[DELIVERY STATUS: DRAFT NEVER SENT — RECIPIENT ACCOUNT INACTIVE]",
  },
];

export const RECOVERY_RECORD_TEXT = `RECOVERY RECORD

User: DHRUV
Recipient: TARA

Last successful conversation:
04/11/1999 — 01:12 AM

Last message:
UNSENT

Account status:
INACTIVE`;

export const ROOM_INSPECTIONS: Record<string, { title: string; body: string }> = {
  look_around: {
    title: "DHRUV'S OLD BEDROOM",
    body: "Rain taps lightly against the glass. Dust hangs in the amber lamp glow. Everything sits nearly where you left it in late 1999—the rumpled bed, the cassette radio, the stopped clock, and the beige CRT waiting on the desk.",
  },
  inspect_desk: {
    title: "THE WOODEN DESK",
    body: "An old spiral notebook rests beside a faded coffee-cup ring. Inside the margin, someone drew a tiny five-point star next to '04/11'. The heavy tower beneath the desk still has its power cable plugged into the wall.",
  },
  inspect_radio: {
    title: "CASSETTE RADIO",
    body: "You nudge the tuning dial. Faint static crackles before settling onto a ghostly snippet of an old weather forecast: '...clear skies expected after midnight...' — then silence.",
  },
  inspect_clock: {
    title: "STOPPED WALL CLOCK",
    body: "The battery died years ago. Both hands rest frozen at 04:11.",
  },
  inspect_bookshelf: {
    title: "BOOKSHELF",
    body: "Worn physics textbooks lean beside three unlabeled cassette cases and a yellowing Dadar bus ticket tucked into a bookmark.",
  },
  inspect_window: {
    title: "RAINY WINDOW",
    body: "Thin rain streaks down the dark pane. Through the haze over the rooftops, the night sky is completely hidden behind overcast clouds—for now.",
  },
};
