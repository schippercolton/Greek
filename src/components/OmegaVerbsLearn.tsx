import React, { useState } from "react";
import { omegaVerbs } from "../data/omegaVerbs";

export const OmegaVerbsLearn: React.FC = () => {
  const [selectedVerbIndex, setSelectedVerbIndex] = useState(0);
  const [selectedVoice, setSelectedVoice] = useState("active");
  const [selectedTense, setSelectedTense] = useState("present");

  const verb = omegaVerbs[selectedVerbIndex];

  const getVoiceColor = (voice: string): string => {
    switch (voice) {
      case "active":
        return "bg-purple-300";
      case "passive":
        return "bg-orange-300";
      default:
        return "bg-gray-300";
    }
  };

  const getTenseColor = (tense: string): string => {
    switch (tense) {
      case "present":
        return "bg-red-400";
      case "future":
        return "bg-green-400";
      default:
        return "bg-gray-400";
    }
  };

  const getTenseTextColor = (tense: string): string => {
    switch (tense) {
      case "present":
        return "text-red-600";
      case "future":
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  const getVerbForm = (): string => {
    if (selectedVoice === "active") {
      return selectedTense === "present" ? verb.presentActive : verb.futureActive;
    } else {
      return selectedTense === "present" ? verb.presentPassive : verb.futurePassive;
    }
  };

  const getExampleSentence = (): string => {
    const examples = verb.exampleSentences as Record<string, string>;
    const key = `${selectedTense}${selectedVoice === "active" ? "Active" : "Passive"}`;
    return examples[key] || examples["presentActive"];
  };

  const getVoiceExplanation = (): string => {
    if (selectedVoice === "active") {
      return "Active voice: The subject performs the action.";
    } else {
      return "Passive voice: The subject receives the action.";
    }
  };

  const getTenseExplanation = (): string => {
    if (selectedTense === "present") {
      return "Present tense: Describes actions happening now or habitually.";
    } else {
      return "Future tense: Describes actions that will happen.";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 py-10">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-gray-800 mb-2 text-center select-none">
          Omega Verbs
        </h1>
        <p className="text-center text-gray-600 mb-8 select-none">
          Learn the first two principal parts in active and passive voice
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Side - Verb Selection */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 select-none">Verbs</h2>
              <div className="space-y-2">
                {omegaVerbs.map((v, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedVerbIndex(index)}
                    className={`w-full text-left p-3 rounded-lg transition-colors select-none ${
                      selectedVerbIndex === index
                        ? "bg-blue-500 text-white font-semibold"
                        : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                    }`}
                  >
                    <div className="font-bold text-lg">{v.presentActive}</div>
                    <div className="text-sm">{v.meaning}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Middle - Voice and Tense Display */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 select-none">Select Voice & Tense</h2>
              
              {/* Voice Selection */}
              <div className="mb-8">
                <div className="text-sm font-bold text-gray-700 mb-2 select-none">Voice</div>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {["active", "passive"].map((voice) => (
                    <button
                      key={voice}
                      onClick={() => setSelectedVoice(voice)}
                      className={`p-4 rounded-lg font-semibold transition-all select-none ${
                        selectedVoice === voice
                          ? `${getVoiceColor(voice)} text-white shadow-lg scale-105`
                          : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                      }`}
                    >
                      {voice.charAt(0).toUpperCase() + voice.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tense Selection */}
              <div className="mb-8">
                <div className="text-sm font-bold text-gray-700 mb-2 select-none">Tense (Principal Part)</div>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {["present", "future"].map((tense) => (
                    <button
                      key={tense}
                      onClick={() => setSelectedTense(tense)}
                      className={`p-4 rounded-lg font-semibold transition-all select-none ${
                        selectedTense === tense
                          ? `${getTenseColor(tense)} text-white shadow-lg scale-105`
                          : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                      }`}
                    >
                      {tense.charAt(0).toUpperCase() + tense.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Form Display */}
              <div className={`${getVoiceColor(selectedVoice)} rounded-lg p-8 text-center mb-6 select-none`}>
                <div className="text-sm text-gray-700 mb-2 font-semibold">
                  {selectedTense === "present" ? "1st Principal Part" : "2nd Principal Part"}
                </div>
                <div 
                  className={`text-6xl font-bold ${getTenseTextColor(selectedTense)}`}
                  style={{
                    textShadow: '0 0 8px rgba(255, 255, 255, 0.9), 0 0 12px rgba(255, 255, 255, 0.7), 0 0 16px rgba(255, 255, 255, 0.5)',
                    WebkitTextStroke: '0.5px rgba(255, 255, 255, 0.5)'
                  }}
                >
                  {getVerbForm()}
                </div>
              </div>

              {/* Voice and Tense Information */}
              <div className="bg-gray-50 rounded-lg p-6 select-none">
                <h3 className="text-lg font-bold text-gray-800 mb-2">
                  {selectedVoice === "active" ? "Active" : "Passive"} {selectedTense === "present" ? "Present" : "Future"}
                </h3>
                <p className="text-gray-700 mb-3">
                  {getVoiceExplanation()}
                </p>
                <p className="text-gray-700 mb-4">
                  {getTenseExplanation()}
                </p>
                <p className="text-sm bg-white p-3 rounded border border-gray-200 font-semibold text-gray-800">
                  {getExampleSentence()}
                </p>
              </div>
            </div>
          </div>

          {/* Right Side - All Forms Column */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 select-none">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Principal Parts</h3>
              <div className="space-y-3">
                <div className="bg-purple-100 rounded-lg p-4">
                  <div className="text-xs font-bold text-gray-700 mb-1">1st PP Active</div>
                  <div 
                    className="text-2xl font-bold text-red-600"
                    style={{
                      textShadow: '0 0 6px rgba(255, 255, 255, 0.8), 0 0 10px rgba(255, 255, 255, 0.6)',
                      WebkitTextStroke: '0.3px rgba(255, 255, 255, 0.4)'
                    }}
                  >
                    {verb.presentActive}
                  </div>
                </div>
                <div className="bg-green-100 rounded-lg p-4">
                  <div className="text-xs font-bold text-gray-700 mb-1">2nd PP Active</div>
                  <div 
                    className="text-2xl font-bold text-green-600"
                    style={{
                      textShadow: '0 0 6px rgba(255, 255, 255, 0.8), 0 0 10px rgba(255, 255, 255, 0.6)',
                      WebkitTextStroke: '0.3px rgba(255, 255, 255, 0.4)'
                    }}
                  >
                    {verb.futureActive}
                  </div>
                </div>
                <div className="bg-orange-100 rounded-lg p-4">
                  <div className="text-xs font-bold text-gray-700 mb-1">1st PP Passive</div>
                  <div 
                    className="text-2xl font-bold text-red-600"
                    style={{
                      textShadow: '0 0 6px rgba(255, 255, 255, 0.8), 0 0 10px rgba(255, 255, 255, 0.6)',
                      WebkitTextStroke: '0.3px rgba(255, 255, 255, 0.4)'
                    }}
                  >
                    {verb.presentPassive}
                  </div>
                </div>
                <div className="bg-red-100 rounded-lg p-4">
                  <div className="text-xs font-bold text-gray-700 mb-1">2nd PP Passive</div>
                  <div 
                    className="text-2xl font-bold text-green-600"
                    style={{
                      textShadow: '0 0 6px rgba(255, 255, 255, 0.8), 0 0 10px rgba(255, 255, 255, 0.6)',
                      WebkitTextStroke: '0.3px rgba(255, 255, 255, 0.4)'
                    }}
                  >
                    {verb.futurePassive}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
