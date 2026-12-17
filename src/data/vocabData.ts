export type VocabWord = {
  greek: string;
  english: string;
  partOfSpeech: string;
};

export type VocabSet = {
  id: number;
  words: VocabWord[];
};

export const vocabSets: VocabSet[] = [
  {
    id: 1,
    words: [
      { greek: "λέγω", english: "I say", partOfSpeech: "verb" },
      { greek: "εἰμί", english: "I am", partOfSpeech: "verb" },
      { greek: "ποιέω", english: "I do/make", partOfSpeech: "verb" },
      { greek: "γίνομαι", english: "I become/happen", partOfSpeech: "verb" },
      { greek: "δίδωμι", english: "I give", partOfSpeech: "verb" },
    ]
  },
  {
    id: 2,
    words: [
      { greek: "ὁράω", english: "I see", partOfSpeech: "verb" },
      { greek: "ἀκούω", english: "I hear", partOfSpeech: "verb" },
      { greek: "ἔρχομαι", english: "I come/go", partOfSpeech: "verb" },
      { greek: "λαλέω", english: "I speak", partOfSpeech: "verb" },
      { greek: "λαμβάνω", english: "I take/receive", partOfSpeech: "verb" },
    ]
  },
  {
    id: 3,
    words: [
      { greek: "πορεύομαι", english: "I go/travel", partOfSpeech: "verb" },
      { greek: "ἐξέρχομαι", english: "I go out", partOfSpeech: "verb" },
      { greek: "εἰσέρχομαι", english: "I enter", partOfSpeech: "verb" },
      { greek: "ἔχω", english: "I have/hold", partOfSpeech: "verb" },
      { greek: "ἀναβαίνω", english: "I ascend/go up", partOfSpeech: "verb" },
    ]
  },
  {
    id: 4,
    words: [
      { greek: "ἐσθίω", english: "I eat", partOfSpeech: "verb" },
      { greek: "ἀποθνῄσκω", english: "I die", partOfSpeech: "verb" },
      { greek: "γινώσκω", english: "I know", partOfSpeech: "verb" },
      { greek: "ἵστημι", english: "I stand/set", partOfSpeech: "verb" },
      { greek: "ἀποστέλλω", english: "I send", partOfSpeech: "verb" },
    ]
  },
  {
    id: 5,
    words: [
      { greek: "κατοικέω", english: "I dwell", partOfSpeech: "verb" },
      { greek: "εὑρίσκω", english: "I find", partOfSpeech: "verb" },
      { greek: "καλέω", english: "I call/name", partOfSpeech: "verb" },
      { greek: "φέρω", english: "I carry/bring", partOfSpeech: "verb" },
      { greek: "τίθημι", english: "I put/place", partOfSpeech: "verb" },
    ]
  },
  {
    id: 6,
    words: [
      { greek: "ἐπιστρέφω", english: "I return/turn", partOfSpeech: "verb" },
      { greek: "φυλάσσω", english: "I guard/keep", partOfSpeech: "verb" },
      { greek: "καταβαίνω", english: "I descend/go down", partOfSpeech: "verb" },
      { greek: "ἀνίστημι", english: "I rise/raise", partOfSpeech: "verb" },
      { greek: "εὐλογέω", english: "I bless", partOfSpeech: "verb" },
    ]
  },
  {
    id: 7,
    words: [
      { greek: "οἰκοδομέω", english: "I build", partOfSpeech: "verb" },
      { greek: "ἀποστρέφω", english: "I turn away", partOfSpeech: "verb" },
      { greek: "πατάσσω", english: "I strike", partOfSpeech: "verb" },
      { greek: "ἐντέλλομαι", english: "I command", partOfSpeech: "verb" },
      { greek: "βασιλεύω", english: "I reign", partOfSpeech: "verb" },
    ]
  },
  {
    id: 8,
    words: [
      { greek: "κρίνω", english: "I judge", partOfSpeech: "verb" },
      { greek: "γράφω", english: "I write", partOfSpeech: "verb" },
      { greek: "σῴζω", english: "I save/rescue", partOfSpeech: "verb" },
      { greek: "ζητέω", english: "I seek", partOfSpeech: "verb" },
      { greek: "φοβέομαι", english: "I fear", partOfSpeech: "verb" },
    ]
  },
  {
    id: 9,
    words: [
      { greek: "ἀφίημι", english: "I release/forgive", partOfSpeech: "verb" },
      { greek: "ἀγαπάω", english: "I love", partOfSpeech: "verb" },
      { greek: "ἀπόλλυμι", english: "I destroy/perish", partOfSpeech: "verb" },
      { greek: "παραδίδωμι", english: "I hand over", partOfSpeech: "verb" },
      { greek: "προσφέρω", english: "I bring/offer", partOfSpeech: "verb" },
    ]
  },
  {
    id: 10,
    words: [
      { greek: "ἁμαρτάνω", english: "I sin/err", partOfSpeech: "verb" },
      { greek: "προσκυνέω", english: "I worship/bow down", partOfSpeech: "verb" },
      { greek: "ζάω", english: "I live", partOfSpeech: "verb" },
      { greek: "πίνω", english: "I drink", partOfSpeech: "verb" },
      { greek: "δύναμαι", english: "I am able", partOfSpeech: "verb" },
    ]
  },
];
