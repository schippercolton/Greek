export interface VerbSentenceChallenge {
  sentenceGreek: string;
  sentenceEnglish: string;
  targetVerbIndex: number;
  targetVoice: "active" | "passive";
  targetTense: "present" | "future";
  blankPosition: string;
  explanation: string;
}

export const verbSentenceChallenges: VerbSentenceChallenge[] = [
  {
    sentenceGreek: "Ὁ ἀνὴρ τὸν δεσμὸν ____.",
    sentenceEnglish: "The man is loosening the rope.",
    targetVerbIndex: 0,
    targetVoice: "active",
    targetTense: "present",
    blankPosition: "λύω",
    explanation: "Present active: The man is actively performing the action now."
  },
  {
    sentenceGreek: "Ὁ ἀνὴρ τὸν δεσμὸν ____.",
    sentenceEnglish: "The man will loosen the rope.",
    targetVerbIndex: 0,
    targetVoice: "active",
    targetTense: "future",
    blankPosition: "λύσω",
    explanation: "Future active: The man will perform the action in the future."
  },
  {
    sentenceGreek: "Ὁ δεσμὸς ____.",
    sentenceEnglish: "The rope is being loosened.",
    targetVerbIndex: 0,
    targetVoice: "passive",
    targetTense: "present",
    blankPosition: "λύομαι",
    explanation: "Present passive: The rope receives the action of being loosened now."
  },
  {
    sentenceGreek: "Ὁ δεσμὸς ____.",
    sentenceEnglish: "The rope will be loosened.",
    targetVerbIndex: 0,
    targetVoice: "passive",
    targetTense: "future",
    blankPosition: "λυθήσομαι",
    explanation: "Future passive: The rope will receive the action of being loosened."
  },
  {
    sentenceGreek: "Ὁ στρατὸς τοὺς πολεμίους ____.",
    sentenceEnglish: "The army is conquering the enemies.",
    targetVerbIndex: 1,
    targetVoice: "active",
    targetTense: "present",
    blankPosition: "νικάω",
    explanation: "Present active: The army actively conquers the enemies now."
  },
  {
    sentenceGreek: "Ὁ στρατὸς τοὺς πολεμίους ____.",
    sentenceEnglish: "The army will conquer the enemies.",
    targetVerbIndex: 1,
    targetVoice: "active",
    targetTense: "future",
    blankPosition: "νικήσω",
    explanation: "Future active: The army will conquer in the future."
  },
  {
    sentenceGreek: "Ὁ ἐχθρὸς ____.",
    sentenceEnglish: "The enemy is being defeated.",
    targetVerbIndex: 1,
    targetVoice: "passive",
    targetTense: "present",
    blankPosition: "νικῶμαι",
    explanation: "Present passive: The enemy receives the action of being defeated now."
  },
  {
    sentenceGreek: "Αἱ πόλεις ____.",
    sentenceEnglish: "The cities will be conquered.",
    targetVerbIndex: 1,
    targetVoice: "passive",
    targetTense: "future",
    blankPosition: "νικηθήσομαι",
    explanation: "Future passive: The cities will be conquered in the future."
  },
  {
    sentenceGreek: "Φιλῶ τὴν σοφίαν. Αἰεὶ ἐγὼ αὐτὴν ____.",
    sentenceEnglish: "I love wisdom. I will always love it.",
    targetVerbIndex: 2,
    targetVoice: "active",
    targetTense: "future",
    blankPosition: "φιλήσω",
    explanation: "Future active: 'I will love' expresses a future action."
  },
  {
    sentenceGreek: "Ὁ φίλος ὑπὸ πάντων ____.",
    sentenceEnglish: "The friend is loved by everyone.",
    targetVerbIndex: 2,
    targetVoice: "passive",
    targetTense: "present",
    blankPosition: "φιλοῦμαι",
    explanation: "Present passive: The friend receives love from everyone."
  },
  {
    sentenceGreek: "Τιμῶμεν τοὺς θεούς. Αἱ θυσίαι ὑπὸ ἡμῶν ____.",
    sentenceEnglish: "We honor the gods. The sacrifices are being made by us.",
    targetVerbIndex: 3,
    targetVoice: "passive",
    targetTense: "present",
    blankPosition: "τιμῶμαι",
    explanation: "Present passive: The sacrifices receive honor from us."
  },
  {
    sentenceGreek: "Ὁ ἱερεὺς ὑπὸ τῆς πόλεως ____.",
    sentenceEnglish: "The priest will be honored by the city.",
    targetVerbIndex: 3,
    targetVoice: "passive",
    targetTense: "future",
    blankPosition: "τιμηθήσομαι",
    explanation: "Future passive: The priest will receive honor in the future."
  },
  {
    sentenceGreek: "Ὁ δοῦλος τῷ κυρίῳ ἀεὶ ____.",
    sentenceEnglish: "The slave always serves the lord.",
    targetVerbIndex: 4,
    targetVoice: "active",
    targetTense: "present",
    blankPosition: "δουλεύω",
    explanation: "Present active: The slave actively performs the service."
  },
  {
    sentenceGreek: "Ἔσται ὅπως δουλεύσετε τῷ θεῷ.",
    sentenceEnglish: "It will be that you will serve God.",
    targetVerbIndex: 4,
    targetVoice: "active",
    targetTense: "future",
    blankPosition: "δουλεύσω",
    explanation: "Future active: 'You will serve' describes a future obligation."
  }
];
