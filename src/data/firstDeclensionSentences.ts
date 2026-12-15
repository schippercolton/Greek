export interface DeclensionSentenceChallenge {
  sentenceGreek: string;
  sentenceEnglish: string;
  targetNounIndex: number; // which noun from firstDeclensionNouns
  targetCase: "Nominative" | "Genitive" | "Dative" | "Accusative";
  blankPosition: string; // e.g., "____"
  explanation: string;
}

export const declensionSentenceChallenges: DeclensionSentenceChallenge[] = [
  {
    sentenceGreek: "Ἡ ____ ἀγαθή ἐστιν.",
    sentenceEnglish: "The wisdom is good.",
    targetNounIndex: 0, // σοφία
    targetCase: "Nominative",
    blankPosition: "σοφία",
    explanation: "Nominative: The subject of the sentence (what 'is' good)"
  },
  {
    sentenceGreek: "Τὸ μέγα τῆς ____ ἐστιν.",
    sentenceEnglish: "The greatness of wisdom is.",
    targetNounIndex: 0, // σοφία
    targetCase: "Genitive",
    blankPosition: "σοφίας",
    explanation: "Genitive: Shows possession ('of wisdom')"
  },
  {
    sentenceGreek: "Πιστεύω τῇ ____.",
    sentenceEnglish: "I trust in the wisdom.",
    targetNounIndex: 0, // σοφία
    targetCase: "Dative",
    blankPosition: "σοφίᾳ",
    explanation: "Dative: Indirect object ('to/in the wisdom')"
  },
  {
    sentenceGreek: "Ἀγαπῶ τὴν ____.",
    sentenceEnglish: "I love the wisdom.",
    targetNounIndex: 0, // σοφία
    targetCase: "Accusative",
    blankPosition: "σοφίαν",
    explanation: "Accusative: Direct object (the thing being loved)"
  },
  {
    sentenceGreek: "Ἡ ____ λέγει.",
    sentenceEnglish: "The scripture says.",
    targetNounIndex: 1, // γραφή
    targetCase: "Nominative",
    blankPosition: "γραφή",
    explanation: "Nominative: The subject doing the action"
  },
  {
    sentenceGreek: "Ἡ ἰσχὺς τῆς ____ εἰ μεγάλη.",
    sentenceEnglish: "The power of the scripture is great.",
    targetNounIndex: 1, // γραφή
    targetCase: "Genitive",
    blankPosition: "γραφῆς",
    explanation: "Genitive: Possession ('of the scripture')"
  },
  {
    sentenceGreek: "Πιστεύω τῇ ____.",
    sentenceEnglish: "I believe in the scripture.",
    targetNounIndex: 1, // γραφή
    targetCase: "Dative",
    blankPosition: "γραφῇ",
    explanation: "Dative: Shows what you trust in"
  },
  {
    sentenceGreek: "Ἀναγινώσκω τὴν ____.",
    sentenceEnglish: "I read the scripture.",
    targetNounIndex: 1, // γραφή
    targetCase: "Accusative",
    blankPosition: "γραφήν",
    explanation: "Accusative: Direct object being read"
  },
  {
    sentenceGreek: "Ἡ ____ μεγάλη ἐστιν.",
    sentenceEnglish: "The house is large.",
    targetNounIndex: 2, // οἰκία
    targetCase: "Nominative",
    blankPosition: "οἰκία",
    explanation: "Nominative: The subject"
  },
  {
    sentenceGreek: "Ἡ θύρα τῆς ____.",
    sentenceEnglish: "The door of the house.",
    targetNounIndex: 2, // οἰκία
    targetCase: "Genitive",
    blankPosition: "οἰκίας",
    explanation: "Genitive: Possession ('of the house')"
  },
  {
    sentenceGreek: "Μένω ἐν τῇ ____.",
    sentenceEnglish: "I remain in the house.",
    targetNounIndex: 2, // οἰκία
    targetCase: "Dative",
    blankPosition: "οἰκίᾳ",
    explanation: "Dative: Location ('in the house')"
  },
  {
    sentenceGreek: "Βλέπω τὴν ____.",
    sentenceEnglish: "I see the house.",
    targetNounIndex: 2, // οἰκία
    targetCase: "Accusative",
    blankPosition: "οἰκίαν",
    explanation: "Accusative: Direct object"
  },
  {
    sentenceGreek: "Ἡ ____ καλή ἐστιν.",
    sentenceEnglish: "The day is beautiful.",
    targetNounIndex: 3, // ἡμέρα
    targetCase: "Nominative",
    blankPosition: "ἡμέρα",
    explanation: "Nominative: The subject"
  },
  {
    sentenceGreek: "Τὸ φῶς τῆς ____.",
    sentenceEnglish: "The light of the day.",
    targetNounIndex: 3, // ἡμέρα
    targetCase: "Genitive",
    blankPosition: "ἡμέρας",
    explanation: "Genitive: Possession ('of the day')"
  },
  {
    sentenceGreek: "Τῇ ____ ἐργάζομαι.",
    sentenceEnglish: "On the day I work.",
    targetNounIndex: 3, // ἡμέρα
    targetCase: "Dative",
    blankPosition: "ἡμέρᾳ",
    explanation: "Dative: Time ('on the day')"
  },
  {
    sentenceGreek: "Ἰδοὺ τὴν ____.",
    sentenceEnglish: "Behold the day.",
    targetNounIndex: 3, // ἡμέρα
    targetCase: "Accusative",
    blankPosition: "ἡμέραν",
    explanation: "Accusative: Direct object"
  }
];
