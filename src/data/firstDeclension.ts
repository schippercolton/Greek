export interface FirstDeclensionNoun {
  nominativeSg: string;
  genitiveSg: string;
  dativeSg: string;
  accusativeSg: string;
  nominativePl: string;
  genitivePl: string;
  dativePl: string;
  accusativePl: string;
  meaning: string;
  exampleSentences: {
    nominative: string;
    genitive: string;
    dative: string;
    accusative: string;
  };
}

export const firstDeclensionNouns: FirstDeclensionNoun[] = [
  {
    nominativeSg: "σοφία",
    genitiveSg: "σοφίας",
    dativeSg: "σοφίᾳ",
    accusativeSg: "σοφίαν",
    nominativePl: "σοφίαι",
    genitivePl: "σοφιῶν",
    dativePl: "σοφίαις",
    accusativePl: "σοφίας",
    meaning: "wisdom",
    exampleSentences: {
      nominative: "Ἡ σοφία ἀγαθή ἐστιν. (Wisdom is good.)",
      genitive: "Τὸ μέγα τῆς σοφίας. (The greatness of wisdom.)",
      dative: "Πιστεύω τῇ σοφίᾳ. (I trust in wisdom.)",
      accusative: "Ἀγαπῶ τὴν σοφίαν. (I love wisdom.)"
    }
  },
  {
    nominativeSg: "γραφή",
    genitiveSg: "γραφῆς",
    dativeSg: "γραφῇ",
    accusativeSg: "γραφήν",
    nominativePl: "γραφαί",
    genitivePl: "γραφῶν",
    dativePl: "γραφαῖς",
    accusativePl: "γραφάς",
    meaning: "writing, scripture",
    exampleSentences: {
      nominative: "Ἡ γραφή λέγει. (The scripture says.)",
      genitive: "Ἡ ἰσχὺς τῆς γραφῆς. (The power of scripture.)",
      dative: "Πιστεύω τῇ γραφῇ. (I believe in scripture.)",
      accusative: "Ἀναγινώσκω τὴν γραφήν. (I read the scripture.)"
    }
  },
  {
    nominativeSg: "οἰκία",
    genitiveSg: "οἰκίας",
    dativeSg: "οἰκίᾳ",
    accusativeSg: "οἰκίαν",
    nominativePl: "οἰκίαι",
    genitivePl: "οἰκιῶν",
    dativePl: "οἰκίαις",
    accusativePl: "οἰκίας",
    meaning: "house",
    exampleSentences: {
      nominative: "Ἡ οἰκία μεγάλη ἐστιν. (The house is large.)",
      genitive: "Ἡ θύρα τῆς οἰκίας. (The door of the house.)",
      dative: "Μένω ἐν τῇ οἰκίᾳ. (I remain in the house.)",
      accusative: "Βλέπω τὴν οἰκίαν. (I see the house.)"
    }
  },
  {
    nominativeSg: "ἡμέρα",
    genitiveSg: "ἡμέρας",
    dativeSg: "ἡμέρᾳ",
    accusativeSg: "ἡμέραν",
    nominativePl: "ἡμέραι",
    genitivePl: "ἡμερῶν",
    dativePl: "ἡμέραις",
    accusativePl: "ἡμέρας",
    meaning: "day",
    exampleSentences: {
      nominative: "Ἡ ἡμέρα καλή ἐστιν. (The day is beautiful.)",
      genitive: "Τὸ φῶς τῆς ἡμέρας. (The light of the day.)",
      dative: "Τῇ ἡμέρᾳ ἐργάζομαι. (On the day I work.)",
      accusative: "Ἰδοὺ τὴν ἡμέραν. (Behold the day.)"
    }
  },
  {
    nominativeSg: "δόξα",
    genitiveSg: "δόξης",
    dativeSg: "δόξῃ",
    accusativeSg: "δόξαν",
    nominativePl: "δόξαι",
    genitivePl: "δοξῶν",
    dativePl: "δόξαις",
    accusativePl: "δόξας",
    meaning: "glory",
    exampleSentences: {
      nominative: "Ἡ δόξα τοῦ θεοῦ. (The glory of God.)",
      genitive: "Τὸ μέγα τῆς δόξης. (The greatness of glory.)",
      dative: "Τιμᾶν τῇ δόξῃ. (To honor with glory.)",
      accusative: "Ὑμνέω τὴν δόξαν. (I sing the glory.)"
    }
  }
];
