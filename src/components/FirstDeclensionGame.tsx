import React, { useState, useEffect } from "react";
import { miss, reward, triumph, useTimedRound } from "../game/kleos";
import { firstDeclensionNouns } from "../data/firstDeclension";
import { declensionSentenceChallenges } from "../data/firstDeclensionSentences";

export const FirstDeclensionGame: React.FC = () => {
  useTimedRound();
  const [currentChallengeIndex, setCurrentChallengeIndex] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [draggedCard, setDraggedCard] = useState<string | null>(null);
  const [filledBlanks, setFilledBlanks] = useState<number[]>([]);
  const [times, setTimes] = useState<number[]>([]);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [bestTime, setBestTime] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [challenges, setChallenges] = useState(declensionSentenceChallenges);

  useEffect(() => {
    const savedBestTime = localStorage.getItem("firstDeclensionGameBestTime");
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
    const shuffledChallenges = shuffleArray(declensionSentenceChallenges);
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
  const noun = firstDeclensionNouns[challenge.targetNounIndex];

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

  const getNounForm = (caseType: string): string => {
    const caseMap: Record<string, keyof typeof noun> = {
      Nominative: "nominativeSg",
      Genitive: "genitiveSg",
      Dative: "dativeSg",
      Accusative: "accusativeSg"
    };
    return noun[caseMap[caseType]] as string;
  };

  const allCases = ["Nominative", "Genitive", "Dative", "Accusative"];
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
    if (draggedCard) answer(draggedCard);
  };

  // Shared by dropping a card and tapping it
  const answer = (form: string) => {
    if (isCorrect) return;
    if (form === correctForm) {
      reward();
      const newFilledBlanks = [...filledBlanks, currentChallengeIndex];
      setFilledBlanks(newFilledBlanks);
      
      const elapsedTime = startTime ? (Date.now() - startTime) / 1000 : 0;
      setTimes([...times, elapsedTime]);

      // Check if all challenges completed
      if (newFilledBlanks.length === challenges.length) {
        const totalTime = times.reduce((a, b) => a + b, 0) + elapsedTime;
        setIsCompleted(true);
        triumph("First Declension");
        if (bestTime === null || totalTime < bestTime) {
          setBestTime(totalTime);
          localStorage.setItem("firstDeclensionGameBestTime", totalTime.toString());
        }
      } else {
        setShowExplanation(true);
      }
    } else {
      miss();
    }
    setDraggedCard(null);
  };

  const goToNextChallenge = () => {
    setCurrentChallengeIndex(currentChallengeIndex + 1);
    setShowExplanation(false);
  };

  if (!isStarted) {
    return (
      <div className="temple-page flex items-center justify-center py-10">
        <div className="stele p-8 max-w-md text-center">
          <h1 className="text-4xl font-bold ink mb-4 select-none">1st Declension Game</h1>
          <p className="ink-soft mb-6 select-none">
            Drag the correct case form of the noun into each sentence based on its grammatical context.
          </p>
          <p className="ink-soft mb-6 select-none">
            {challenges.length} sentences to complete
          </p>
          <button
            onClick={startGame}
            className="btn btn-gold font-bold py-3 px-8 select-none"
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
      <div className="temple-page flex items-center justify-center py-10">
        <div className="stele p-8 max-w-md text-center">
          <h1 className="text-4xl font-bold ink mb-2 select-none">Congratulations!</h1>
          <p className="ink-soft mb-6 select-none">You completed all sentences!</p>
          <div className="inlay rounded-lg p-4 mb-6 select-none">
            <p className="ink mb-2">
              Total Time: <span className="font-bold ink-aegean">{totalTime.toFixed(2)}s</span>
            </p>
            <p className="ink">
              Average per sentence: <span className="font-bold ink-aegean">{averageTime.toFixed(2)}s</span>
            </p>
            {bestTime && (
              <p className="ink pt-3 border-t">
                Best Time: <span className="font-bold ink-gold">{bestTime.toFixed(2)}s</span>
              </p>
            )}
          </div>
          <button
            onClick={restartGame}
            className="btn btn-gold font-bold py-3 px-8 select-none"
          >
            Play Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="temple-page py-4">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-6 select-none">
          <p className="ink-soft">Sentence {currentChallengeIndex + 1} of {challenges.length}</p>
          <div className="meter w-full mt-2">
            <div
              className="meter-fill"
              style={{ width: `${((currentChallengeIndex + 1) / challenges.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="stele p-8 mb-6">
          {/* Sentence Display */}
          <div className="mb-6">
            <div className="text-center mb-4">
              <div className="text-2xl ink select-none">{challenge.sentenceGreek}</div>
              <div className="text-sm ink-soft mt-2 select-none">{challenge.sentenceEnglish}</div>
            </div>
          </div>

          {/* Drop Zone */}
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`dropzone rounded-lg p-8 text-center mb-6 transition-all select-none ${
              isCorrect
                ? "won"
                : draggedCard
                ? "ready"
                : ""
            }`}
          >
            {isCorrect ? (
              <div>
                <div className="ink-laurel font-bold text-xl mb-1">Correct!</div>
                <div className={`${getCaseColor(challenge.targetCase)} raised font-bold text-3xl px-4 py-2 rounded inline-block`}>
                  {correctForm}
                </div>
                <div className="ink-laurel font-semibold mt-2">{challenge.targetCase}</div>
              </div>
            ) : (
              <div className="ink-soft">Drag the correct form here, or tap it</div>
            )}
          </div>

          {/* Case Cards to Drag */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {allCases.map((caseType) => {
              const form = getNounForm(caseType);
              const isCorrectForm = form === correctForm;
              return (
                <div
                  key={caseType}
                  draggable={!isCorrect}
                  onDragStart={() => handleDragStart(form)}
                  onClick={() => answer(form)}
                  className={`btn p-4 cursor-move select-none text-center ${
                    isCorrect && isCorrectForm
                      ? "opacity-50 cursor-not-allowed"
                      : getCaseColor(caseType) + " font-bold"
                  }`}
                >
                  <div className="text-2xl mb-1">{form}</div>
                  <div className="text-xs font-semibold opacity-90">{caseType}</div>
                </div>
              );
            })}
          </div>

          {/* Explanation and Next Button */}
          {showExplanation && (
            <div className="inlay card-in rounded-lg p-4 mb-6 select-none">
              <p className="ink font-semibold mb-2">Why {challenge.targetCase}?</p>
              <p className="ink text-sm mb-4">{challenge.explanation}</p>
              <button
                onClick={goToNextChallenge}
                className="btn btn-gold font-bold py-2 px-4 select-none"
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
