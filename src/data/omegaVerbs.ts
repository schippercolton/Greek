export interface OmegaVerb {
  presentActive: string;
  futureActive: string;
  presentPassive: string;
  futurePassive: string;
  meaning: string;
  exampleSentences: {
    presentActive: string;
    futureActive: string;
    presentPassive: string;
    futurePassive: string;
  };
}

export const omegaVerbs: OmegaVerb[] = [
  {
    presentActive: "λύω",
    futureActive: "λύσω",
    presentPassive: "λύομαι",
    futurePassive: "λυθήσομαι",
    meaning: "to loosen, to break free",
    exampleSentences: {
      presentActive: "Ὁ ἀνὴρ λύει τὸν δεσμόν. (The man loosens the rope.)",
      futureActive: "Λύσω τὸν δεσμόν. (I will loosen the rope.)",
      presentPassive: "Ὁ δεσμὸς λύεται. (The rope is being loosened.)",
      futurePassive: "Ὁ δεσμὸς λυθήσεται. (The rope will be loosened.)"
    }
  },
  {
    presentActive: "νικάω",
    futureActive: "νικήσω",
    presentPassive: "νικῶμαι",
    futurePassive: "νικηθήσομαι",
    meaning: "to conquer, to defeat",
    exampleSentences: {
      presentActive: "Ὁ στρατὸς νικᾷ τοὺς πολεμίους. (The army conquers the enemies.)",
      futureActive: "Νικήσομεν τοὺς πολεμίους. (We will conquer the enemies.)",
      presentPassive: "Ὁ ἐχθρὸς νικᾶται. (The enemy is being defeated.)",
      futurePassive: "Αἱ πόλεις νικηθήσονται. (The cities will be conquered.)"
    }
  },
  {
    presentActive: "φιλέω",
    futureActive: "φιλήσω",
    presentPassive: "φιλοῦμαι",
    futurePassive: "φιληθήσομαι",
    meaning: "to love, to like",
    exampleSentences: {
      presentActive: "Φιλῶ τὴν σοφίαν. (I love wisdom.)",
      futureActive: "Φιλήσεις τὸν φίλον. (You will love the friend.)",
      presentPassive: "Ὁ φίλος φιλεῖται. (The friend is loved.)",
      futurePassive: "Αἱ γυναῖκες φιληθήσονται. (The women will be loved.)"
    }
  },
  {
    presentActive: "τιμάω",
    futureActive: "τιμήσω",
    presentPassive: "τιμῶμαι",
    futurePassive: "τιμηθήσομαι",
    meaning: "to honor, to respect",
    exampleSentences: {
      presentActive: "Τιμῶμεν τοὺς θεούς. (We honor the gods.)",
      futureActive: "Τιμήσουσιν τὸν βασιλέα. (They will honor the king.)",
      presentPassive: "Ὁ ἱερεὺς τιμᾶται. (The priest is honored.)",
      futurePassive: "Τὸ ἱερὸν τιμηθήσεται. (The temple will be honored.)"
    }
  },
  {
    presentActive: "δουλεύω",
    futureActive: "δουλεύσω",
    presentPassive: "δουλεύομαι",
    futurePassive: "δουλευθήσομαι",
    meaning: "to serve, to be enslaved",
    exampleSentences: {
      presentActive: "Δουλεύω τῷ κυρίῳ. (I serve the lord.)",
      futureActive: "Δουλεύσετε τῷ μάστερ. (You will serve the master.)",
      presentPassive: "Ὁ δοῦλος δουλεύεται. (The slave is enslaved.)",
      futurePassive: "Τῷ θεῷ δουλευθήσεσθε. (You will be enslaved to god.)"
    }
  }
];
