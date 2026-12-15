import React, { useState } from "react";
import { firstDeclensionNouns } from "../data/firstDeclension";

export const FirstDeclensionLearn: React.FC = () => {
  const [selectedNounIndex, setSelectedNounIndex] = useState(0);
  const [selectedCase, setSelectedCase] = useState("Nominative");

  const noun = firstDeclensionNouns[selectedNounIndex];

  const getCaseColor = (caseType: string): string => {
    switch (caseType) {
      case "Nominative":
        return "bg-red-400";
      case "Genitive":
        return "bg-yellow-300";
      case "Dative":
        return "bg-blue-400";
      case "Accusative":
        return "bg-green-400";
      default:
        return "bg-gray-400";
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
    <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 py-10">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-gray-800 mb-2 text-center select-none">
          First Declension (Feminine)
        </h1>
        <p className="text-center text-gray-600 mb-8 select-none">
          Learn how feminine nouns change based on their grammatical case
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Side - Noun Selection */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 select-none">Nouns</h2>
              <div className="space-y-2">
                {firstDeclensionNouns.map((n, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedNounIndex(index)}
                    className={`w-full text-left p-3 rounded-lg transition-colors select-none ${
                      selectedNounIndex === index
                        ? "bg-blue-500 text-white font-semibold"
                        : "bg-gray-100 text-gray-800 hover:bg-gray-200"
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
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 select-none">Select a Case</h2>
              <div className="grid grid-cols-2 gap-3 mb-8">
                {["Nominative", "Genitive", "Dative", "Accusative"].map((caseType) => (
                  <button
                    key={caseType}
                    onClick={() => setSelectedCase(caseType)}
                    className={`p-4 rounded-lg font-semibold transition-all select-none ${
                      selectedCase === caseType
                        ? `${getCaseColor(caseType)} text-white shadow-lg scale-105`
                        : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                    }`}
                  >
                    {caseType}
                  </button>
                ))}
              </div>

              {/* Form Display */}
              <div className={`${getCaseColor(selectedCase)} rounded-lg p-8 text-center mb-6 select-none`}>
                <div className="text-sm text-gray-700 mb-2 font-semibold">Singular</div>
                <div className="text-6xl font-bold text-white">{getNounForm()}</div>
              </div>

              {/* Case Information */}
              <div className="bg-gray-50 rounded-lg p-6 select-none">
                <h3 className="text-lg font-bold text-gray-800 mb-2">{selectedCase} Case</h3>
                <p className="text-gray-700 mb-4">
                  {selectedCase === "Nominative" && "The subject of a sentence. Answers 'who?' or 'what?'"}
                  {selectedCase === "Genitive" && "Shows possession or relationship. Often answers 'whose?' or 'of what?'"}
                  {selectedCase === "Dative" && "Indicates an indirect object or location. Answers 'to/for whom?' or 'at/in what?'"}
                  {selectedCase === "Accusative" && "The direct object of a verb. Answers 'whom?' or 'what?'"}
                </p>
                <p className="text-sm bg-white p-3 rounded border border-gray-200 font-semibold text-gray-800">
                  {getExampleSentence()}
                </p>
              </div>
            </div>
          </div>

          {/* Right Side - Full Declension Column */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 select-none">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Full Declension</h3>
              <div className="space-y-3">
                <div className="bg-red-100 rounded-lg p-4">
                  <div className="text-xs font-bold text-gray-700 mb-1">Nominative</div>
                  <div className="text-2xl font-bold text-gray-900">{noun.nominativeSg}</div>
                </div>
                <div className="bg-yellow-100 rounded-lg p-4">
                  <div className="text-xs font-bold text-gray-700 mb-1">Genitive</div>
                  <div className="text-2xl font-bold text-gray-900">{noun.genitiveSg}</div>
                </div>
                <div className="bg-blue-100 rounded-lg p-4">
                  <div className="text-xs font-bold text-gray-700 mb-1">Dative</div>
                  <div className="text-2xl font-bold text-gray-900">{noun.dativeSg}</div>
                </div>
                <div className="bg-green-100 rounded-lg p-4">
                  <div className="text-xs font-bold text-gray-700 mb-1">Accusative</div>
                  <div className="text-2xl font-bold text-gray-900">{noun.accusativeSg}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
