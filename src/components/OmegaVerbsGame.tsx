import React, { useState, useEffect } from "react";
import { omegaVerbs } from "../data/omegaVerbs";
import { verbSentenceChallenges } from "../data/verbSentences";

export const OmegaVerbsGame: React.FC = () => {
  const [currentChallengeIndex, setCurrentChallengeIndex] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [draggedCard, setDraggedCard] = useState<string | null>(null);
  const [filledBlanks, setFilledBlanks] = useState<string[]>([]);
  const [times, setTimes] = useState<number[]>([]);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [bestTime, setBestTime] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [challenges, setChallenges] = useState(verbSentenceChallenges);

  useEffect(() => {
    const savedBestTime = localStorage.getItem("omegaVerbsGameBestTime");
    if (savedBestTime) setBestTime(parseFloat(savedBestTime));
  }, []);

  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const startGame = () => {
    const shuffledChallenges = shuffleArray(verbSentenceChallenges);
    setChallenges(shuffledChallenges);
    setIsStarted(true);
    setIsCompleted(false);
    setFilledBlanks([]);
    setTimes([]);
    setCurrentChallengeIndex(0);
    setShowExplanation(false);
    setStartTime(Date.now());
  };

  const restartGame = () => {
    startGame();
  };

  const challenge = challenges[currentChallengeIndex];
  const verb = omegaVerbs[challenge.targetVerbIndex];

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
        return "text-red-600";
      case "future":
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  const getVerbForm = (voice: string, tense: string): string => {
    if (voice === "active") {
      return tense === "present" ? verb.presentActive : verb.futureActive;
    } else {
      return tense === "present" ? verb.presentPassive : verb.futurePassive;
    }
  };

  const allCombinations = shuffleArray([
    { voice: "active" as const, tense: "present" as const },
    { voice: "active" as const, tense: "future" as const },
    { voice: "passive" as const, tense: "present" as const },
    { voice: "passive" as const, tense: "future" as const }
  ]);

  const correctForm = challenge.blankPosition;
  const isCorrect = filledBlanks.includes(currentChallengeIndex);

  const handleDragStart = (form: string) => {
    setDraggedCard(form);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (!draggedCard) return;

    if (draggedCard === correctForm) {
      const newFilledBlanks = [...filledBlanks, currentChallengeIndex];
      setFilledBlanks(newFilledBlanks);
      
      const elapsedTime = startTime ? (Date.now() - startTime) / 1000 : 0;
      setTimes([...times, elapsedTime]);

      if (newFilledBlanks.length === challenges.length) {
        const totalTime = times.reduce((a, b) => a + b, 0) + elapsedTime;
        setIsCompleted(true);
        if (bestTime === null || totalTime < bestTime) {
          setBestTime(totalTime);
          localStorage.setItem("omegaVerbsGameBestTime", totalTime.toString());
        }
      } else {
        setShowExplanation(true);
      }
    }
    setDraggedCard(null);
  };

  const goToNextChallenge = () => {
    setCurrentChallengeIndex(currentChallengeIndex + 1);
    setShowExplanation(false);
  };

  if (!isStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center py-10">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-4 select-none">Omega Verbs Game</h1>
          <p className="text-gray-600 mb-6 select-none">
            Drag the correct verb form into each sentence based on the voice (active/passive) and tense indicated by context.
          </p>
          <p className="text-sm text-gray-500 mb-6 select-none">
            {challenges.length} sentences to complete
          </p>
          <button
            onClick={startGame}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-lg transition-colors select-none"
          >
            Start Game
          </button>
        </div>
      </div>
    );
  }

  if (isCompleted) {
    const totalTime = times.reduce((a, b) => a + b, 0);
    const averageTime = totalTime / times.length;

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center py-10">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 select-none">Congratulations!</h1>
          <p className="text-gray-600 mb-6 select-none">You completed all sentences!</p>
          <div className="bg-blue-50 rounded-lg p-4 mb-6 select-none">
            <p className="text-gray-700 mb-2">
              Total Time: <span className="font-bold text-blue-600">{totalTime.toFixed(2)}s</span>
            </p>
            <p className="text-gray-700">
              Average per sentence: <span className="font-bold text-blue-600">{averageTime.toFixed(2)}s</span>
            </p>
            {bestTime && (
              <p className="text-gray-700 pt-3 border-t">
                Best Time: <span className="font-bold text-purple-600">{bestTime.toFixed(2)}s</span>
              </p>
            )}
          </div>
          <button
            onClick={restartGame}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-lg transition-colors select-none"
          >
            Play Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 py-4">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-6 select-none">
          <p className="text-gray-600">Sentence {currentChallengeIndex + 1} of {challenges.length}</p>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all"
              style={{ width: `${((currentChallengeIndex + 1) / challenges.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          {/* Sentence Display */}
          <div className="mb-6">
            <div className="text-center mb-4">
              <div className="text-2xl text-gray-800 select-none">{challenge.sentenceGreek}</div>
              <div className="text-sm text-gray-600 mt-2 select-none">{challenge.sentenceEnglish}</div>
            </div>
          </div>

          {/* Drop Zone */}
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`border-4 border-dashed rounded-lg p-8 text-center mb-6 transition-all select-none ${
              isCorrect
                ? "border-green-500 bg-green-50"
                : draggedCard
                ? "border-blue-400 bg-blue-50"
                : "border-gray-300 bg-gray-50"
            }`}
          >
            {isCorrect ? (
              <div>
                <div className="text-green-600 font-bold text-xl mb-1">Correct!</div>
                <div className={`${getVoiceColor(challenge.targetVoice)} text-white font-bold text-3xl px-4 py-2 rounded inline-block`}>
                  {correctForm}
                </div>
              </div>
            ) : (
              <div className="text-gray-500">Drag the correct form here</div>
            )}
          </div>

          {/* Verb Form Cards to Drag */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {allCombinations.map(({ voice, tense }) => {
              const form = getVerbForm(voice, tense);
              const isCorrectForm = form === correctForm;
              return (
                <div
                  key={`${voice}-${tense}`}
                  draggable={!isCorrect}
                  onDragStart={() => handleDragStart(form)}
                  className={
                    isCorrect && isCorrectForm
                      ? "p-4 rounded-lg cursor-not-allowed opacity-50 transition-all select-none"
                      : `p-4 rounded-lg cursor-move transition-all select-none ${getVoiceColor(voice)} hover:shadow-lg hover:scale-105`
                  }
                >
                  <div 
                    className={`text-4xl font-semibold ${getTenseColor(tense)}`}
                    style={{
                      textShadow: '0 0 8px rgba(255, 255, 255, 0.9), 0 0 12px rgba(255, 255, 255, 0.7), 0 0 16px rgba(255, 255, 255, 0.5)',
                      WebkitTextStroke: '0.5px rgba(255, 255, 255, 0.5)'
                    }}
                  >
                    {form}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Explanation and Next Button */}
          {showExplanation && (
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6 select-none">
              <p className="text-gray-800 font-semibold mb-2">Why this form?</p>
              <p className="text-gray-700 text-sm mb-4">{challenge.explanation}</p>
              <button
                onClick={goToNextChallenge}
                className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded transition-colors select-none"
              >
                Next Sentence
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
