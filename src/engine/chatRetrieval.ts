import { CONVERSATION_EXCHANGES } from "@/data/conversations";
import { ChatRetrievalResult, ConversationExchange } from "@/types/game";

const SHORTCUT_MAP: Record<string, string> = {
  u: "you",
  ur: "your",
  r: "are",
  fav: "favourite",
  favorite: "favourite",
  luv: "love",
  im: "i am",
  ive: "i have",
  cant: "can not",
  dont: "do not",
  didnt: "did not",
  whats: "what is",
  wheres: "where is",
  hows: "how is",
  remembering: "remember",
  photos: "photo",
  pictures: "picture",
  songs: "song",
  memories: "memory",
  missed: "miss",
  missing: "miss",
  stars: "star",
  died: "die",
};

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "is",
  "am",
  "are",
  "was",
  "were",
  "be",
  "to",
  "of",
  "and",
  "or",
  "in",
  "on",
  "at",
  "for",
  "with",
  "it",
  "this",
  "that",
  "me",
  "my",
  "your",
  "do",
  "did",
  "does",
  "can",
  "could",
  "would",
  "will",
  "please",
  "tell",
  "about",
  "just",
  "really",
  "still",
]);

export function normalizeQueryText(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return "";

  const tokens = cleaned.split(" ").map((token) => SHORTCUT_MAP[token] ?? token);
  return tokens.join(" ").replace(/\s+/g, " ").trim();
}

function truncateDisplayQuery(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length <= 120) return trimmed;
  return `${trimmed.slice(0, 117)}...`;
}

function scoreExchange(
  exchange: ConversationExchange,
  normalizedQuery: string,
  tokens: string[],
  meaningfulTokens: string[]
): number {
  let score = 0;

  for (const phrase of exchange.phrases) {
    const normPhrase = normalizeQueryText(phrase);
    if (!normPhrase) continue;
    if (normalizedQuery === normPhrase) {
      score += 14;
    } else if (normalizedQuery.includes(normPhrase)) {
      score += 10;
    }
  }

  for (const kw of exchange.keywords) {
    const normKw = normalizeQueryText(kw);
    if (tokens.includes(normKw)) {
      score += STOP_WORDS.has(normKw) ? 2 : 5;
    } else if (meaningfulTokens.some((t) => t.length >= 4 && normKw.startsWith(t))) {
      score += 3;
    }
  }

  for (const syn of exchange.synonyms) {
    const normSyn = normalizeQueryText(syn);
    if (tokens.includes(normSyn)) {
      score += 3;
    }
  }

  // Light bonus for matching words inside authored message text
  if (meaningfulTokens.length > 0) {
    const combinedMessages = normalizeQueryText(
      `${exchange.title} ${exchange.messages.map((m) => m.text).join(" ")}`
    );
    const msgWords = new Set(combinedMessages.split(" "));
    let textHits = 0;
    for (const token of meaningfulTokens) {
      if (token.length >= 3 && msgWords.has(token)) {
        textHits += 1;
      }
    }
    score += Math.min(textHits * 2, 6);
  }

  return score;
}

export function retrieveHistoricalConversation(
  rawQuery: string,
  truthUnlocked: boolean
): ChatRetrievalResult {
  const displayQuery = truncateDisplayQuery(rawQuery);
  const normalizedQuery = normalizeQueryText(rawQuery);

  if (!normalizedQuery) {
    return {
      matched: false,
      emptyQuery: true,
      normalizedQuery: "",
      displayQuery: "",
      score: 0,
      fallbackLines: [
        "INPUT EMPTY.",
        "Enter a word, phrase, or memory to search archived logs.",
      ],
    };
  }

  const tokens = normalizedQuery.split(" ");
  const meaningfulTokens = tokens.filter((t) => !STOP_WORDS.has(t));

  // Detect explicit last-day queries so Chapter 2 gives a restrained partial archive notice without spoilers
  const isLastDayQuery =
    normalizedQuery.includes("last day") ||
    normalizedQuery.includes("04 nov") ||
    normalizedQuery.includes("november 4") ||
    normalizedQuery.includes("what happened to tara") ||
    normalizedQuery.includes("final conversation");

  let bestExchange: ConversationExchange | undefined;
  let bestScore = 0;

  for (const exchange of CONVERSATION_EXCHANGES) {
    if (exchange.unlockChapterMin === "truth" && !truthUnlocked) {
      continue;
    }
    const candidateScore = scoreExchange(exchange, normalizedQuery, tokens, meaningfulTokens);
    if (candidateScore > bestScore) {
      bestScore = candidateScore;
      bestExchange = exchange;
    }
  }

  // Minimum threshold prevents unrelated gibberish from accidentally matching weak tokens
  const MIN_SCORE = 5;

  if (isLastDayQuery && !truthUnlocked) {
    const nov3Exchange = CONVERSATION_EXCHANGES.find((e) => e.id === "clinic_promise");
    return {
      matched: true,
      locked: true,
      normalizedQuery,
      displayQuery,
      exchange: nov3Exchange,
      score: 10,
      fallbackLines: [
        "PARTIAL ARCHIVE RECOVERED (03 NOV 1999).",
        "04 NOV 1999 LOG IS ENCRYPTED — UNLOCK C:\\TARA\\LAST_DAY.DAT TO READ.",
      ],
    };
  }

  if (!bestExchange || bestScore < MIN_SCORE) {
    return {
      matched: false,
      normalizedQuery,
      displayQuery,
      score: bestScore,
      fallbackLines: [
        "SEARCH COMPLETE.",
        "No matching conversation found.",
        "Try another memory.",
      ],
    };
  }

  return {
    matched: true,
    normalizedQuery,
    displayQuery,
    exchange: bestExchange,
    score: bestScore,
  };
}
