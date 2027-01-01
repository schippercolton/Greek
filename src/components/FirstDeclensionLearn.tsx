import React, { useState } from "react";
import { firstDeclensionNouns } from "../data/firstDeclension";

export const FirstDeclensionLearn: React.FC = () => {
  const [selectedNounIndex, setSelectedNounIndex] = useState(0);
  const [selectedCase, setSelectedCase] = useState("Nominative");

  const noun = firstDeclensionNouns[selectedNounIndex];

  const getCaseColor = (caseType: string): string => {
    switch (caseType) {
      case "Nominative":
        return "case-nom";
      case "Genitive":
        return "case-gen";
      case "Dative":
        return "case-dat";
      case "Accusative":
        return "case-acc";
      default:
        return "case-none";
    }
  };

  const getNounForm = () => {
    switch (selectedCase) {
      case "Nominative":
        return noun.nominativeSg;
      case "Genitive":
        return noun.genitiveSg;
      case "Dative":
        return noun.dativeSg;
      case "Accusative":
        return noun.accusativeSg;
      default:
        return noun.nominativeSg;
    }
  };

  const getExampleSentence = () => {
    const examples = noun.exampleSentences as Record<string, string>;
    return examples[selectedCase.toLowerCase()] || examples["nominative"];
  };

  return (
    <div className="temple-page py-10">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-bold ink mb-2 text-center select-none">
          First Declension (Feminine)
        </h1>
        <p className="text-center ink-soft mb-8 select-none">
          Learn how feminine nouns change based on their grammatical case
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Side - Noun Selection */}
          <div className="lg:col-span-1">
            <div className="stele p-6">
              <h2 className="text-2xl font-bold ink mb-4 select-none">Nouns</h2>
              <div className="space-y-2">
                {firstDeclensionNouns.map((n, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedNounIndex(index)}
                    className={`btn w-full text-left p-3 select-none ${
                      selectedNounIndex === index
                        ? "btn-gold font-semibold"
                        : "btn-stone"
                    }`}
                  >
                    <div className="font-bold">{n.nominativeSg}</div>
                    <div className="text-sm">{n.meaning}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Middle - Case Display */}
          <div className="lg:col-span-2">
            <div className="stele p-6">
              <h2 className="text-2xl font-bold ink mb-6 select-none">Select a Case</h2>
              <div className="grid grid-cols-2 gap-3 mb-8">
                {["Nominative", "Genitive", "Dative", "Accusative"].map((caseType) => (
                  <button
                    key={caseType}
                    onClick={() => setSelectedCase(caseType)}
                    className={`btn p-4 font-semibold select-none ${
                      selectedCase === caseType
                        ? `${getCaseColor(caseType)} raised`
                        : "btn-stone"
                    }`}
                  >
                    {caseType}
                  </button>
                ))}
              </div>

              {/* Form Display */}
              <div className={`${getCaseColor(selectedCase)} prompt-slab rounded-lg p-8 text-center mb-6 select-none`}>
                <div className="text-sm mb-2 font-semibold">Singular</div>
                <div className="text-6xl font-bold">{getNounForm()}</div>
              </div>

              {/* Case Information */}
              <div className="inlay rounded-lg p-6 select-none">
                <h3 className="text-lg font-bold ink mb-2">{selectedCase} Case</h3>
                <p className="ink mb-4">
                  {selectedCase === "Nominative" && "The subject of a sentence. Answers 'who?' or 'what?'"}
                  {selectedCase === "Genitive" && "Shows possession or relationship. Often answers 'whose?' or 'of what?'"}
                  {selectedCase === "Dative" && "Indicates an indirect object or location. Answers 'to/for whom?' or 'at/in what?'"}
                  {selectedCase === "Accusative" && "The direct object of a verb. Answers 'whom?' or 'what?'"}
                </p>
                <p className="text-sm stele-note p-3 rounded font-semibold ink">
                  {getExampleSentence()}
                </p>
              </div>
            </div>
          </div>

          {/* Right Side - Full Declension Column */}
          <div className="lg:col-span-1">
            <div className="stele p-6 select-none">
              <h3 className="text-xl font-bold ink mb-4">Full Declension</h3>
              <div className="space-y-3">
                <div className="row-nom rounded-lg p-4">
                  <div className="text-xs font-bold ink mb-1">Nominative</div>
                  <div className="text-2xl font-bold ink">{noun.nominativeSg}</div>
                </div>
                <div className="row-gen rounded-lg p-4">
                  <div className="text-xs font-bold ink mb-1">Genitive</div>
                  <div className="text-2xl font-bold ink">{noun.genitiveSg}</div>
                </div>
                <div className="row-dat rounded-lg p-4">
                  <div className="text-xs font-bold ink mb-1">Dative</div>
                  <div className="text-2xl font-bold ink">{noun.dativeSg}</div>
                </div>
                <div className="row-acc rounded-lg p-4">
                  <div className="text-xs font-bold ink mb-1">Accusative</div>
                  <div className="text-2xl font-bold ink">{noun.accusativeSg}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
