import React, { useState, useEffect } from "react";
import { vocabSets } from "../data/vocabData";
import { VocabFlashcard } from "./vocab/VocabFlashcard";
import { VocabTranslation } from "./vocab/VocabTranslation";

interface SessionProgress {
  setId: number;
  repetitionCount: number;
  flashcardComplete: boolean;
  translationComplete: boolean;
  nextReviewTime: number | null;
  translationScore: number;
}

interface LevelProgress {
  level: number;
  completed: boolean;
  score: number;
}

export const VocabLearn: React.FC = () => {
  const [currentSetId, setCurrentSetId] = useState(1);
  const [sessions, setSessions] = useState<SessionProgress[]>([]);
  const [levelProgress, setLevelProgress] = useState<LevelProgress[]>([]);
  const [currentStage, setCurrentStage] = useState<"levelSelect" | "flashcard" | "translation" | "waiting" | "scoreReview">("levelSelect");
  const [timeUntilReview, setTimeUntilReview] = useState(300);
  const [lastScore, setLastScore] = useState<number | null>(null);

  // Load progress from localStorage on mount
  useEffect(() => {
    const savedSessions = localStorage.getItem("vocabSessions");
    const savedLevelProgress = localStorage.getItem("vocabLevelProgress");
    
    if (savedSessions) {
      setSessions(JSON.parse(savedSessions));
    }
    
    if (savedLevelProgress) {
      setLevelProgress(JSON.parse(savedLevelProgress));
    } else {
      const initialProgress = Array.from({ length: vocabSets.length }, (_, i) => ({
        level: i + 1,
        completed: false,
        score: 0,
      }));
      setLevelProgress(initialProgress);
    }
  }, []);

  // Save progress to localStorage whenever it changes
  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem("vocabSessions", JSON.stringify(sessions));
    }
  }, [sessions]);

  useEffect(() => {
    if (levelProgress.length > 0) {
      localStorage.setItem("vocabLevelProgress", JSON.stringify(levelProgress));
    }
  }, [levelProgress]);

  // Timer for waiting stage
  useEffect(() => {
    if (currentStage !== "waiting") return;

    const timer = setInterval(() => {
      setTimeUntilReview((prev) => {
        if (prev <= 1) {
          setCurrentStage("flashcard");
          return 300;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentStage]);

  const currentSession = sessions.find((s) => s.setId === currentSetId) || {
    setId: currentSetId,
    repetitionCount: 0,
    flashcardComplete: false,
    translationComplete: false,
    nextReviewTime: null,
    translationScore: 0,
  };

  const currentSet = vocabSets.find((s) => s.id === currentSetId);

  const handleLevelSelect = (levelId: number) => {
    setCurrentSetId(levelId);
    setCurrentStage("flashcard");
  };

  const handleFlashcardComplete = () => {
    updateSession({ ...currentSession, flashcardComplete: true });
    setCurrentStage("translation");
  };

  const handleTranslationComplete = (score: number) => {
    setLastScore(score);
    
    if (score >= 80) {
      const updatedSession = {
        ...currentSession,
        translationComplete: true,
        translationScore: score,
      };

      if (currentSession.repetitionCount < 3) {
        updatedSession.flashcardComplete = false;
        updatedSession.translationComplete = false;
        updatedSession.repetitionCount = currentSession.repetitionCount + 1;
        updatedSession.nextReviewTime = Date.now() + 300000;
        updateSession(updatedSession);
        setCurrentStage("waiting");
        setTimeUntilReview(300);
      } else {
        const updatedProgress = levelProgress.map((lp) =>
          lp.level === currentSetId
            ? { ...lp, completed: true, score }
            : lp
        );
        setLevelProgress(updatedProgress);
        updateSession(updatedSession);
        
        if (currentSetId < vocabSets.length) {
          setCurrentSetId(currentSetId + 1);
          setCurrentStage("levelSelect");
        }
      }
    } else {
      setCurrentStage("scoreReview");
    }
  };

  const updateSession = (updated: SessionProgress) => {
    const newSessions = sessions.filter((s) => s.setId !== currentSetId);
    setSessions([...newSessions, updated]);
  };

  const retryCurrentLevel = () => {
    const newSessions = sessions.filter((s) => s.setId !== currentSetId);
    setSessions(newSessions);
    setCurrentStage("flashcard");
  };

  if (currentStage === "levelSelect") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 py-10">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 text-center select-none">Vocabulary Levels</h1>
          <p className="text-center text-gray-600 mb-8 select-none">
            Level Progress: {Math.max(...levelProgress.map(lp => lp.completed ? lp.level : 0), 1)} of {vocabSets.length}
          </p>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {levelProgress.map((lp) => {
              const isCompleted = lp.completed;

              return (
                <button
                  key={lp.level}
                  onClick={() => handleLevelSelect(lp.level)}
                  className={`p-6 rounded-lg font-bold text-xl transition-all select-none ${
                    isCompleted
                      ? "bg-green-500 hover:bg-green-600 text-white shadow-lg"
                      : "bg-blue-500 hover:bg-blue-600 text-white shadow-lg"
                  }`}
                >
                  <div>{lp.level}</div>
                  {isCompleted && <div className="text-xs mt-1">✓ {lp.score}%</div>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (currentStage === "scoreReview") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center py-10">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4 select-none">Almost there!</h1>
          <div className="text-6xl font-bold mb-4">
            <span className={lastScore! >= 80 ? "text-green-600" : "text-red-600"}>{lastScore}%</span>
          </div>
          <p className="text-gray-700 mb-6 select-none">
            You need <strong>80%</strong> to move to the next level. Try again!
          </p>
          <button
            onClick={retryCurrentLevel}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg transition-colors select-none w-full"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!currentSet) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center py-10">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 select-none">🎉</h1>
          <p className="text-gray-700 text-xl select-none">You've completed all vocabulary levels!</p>
          <button
            onClick={() => {
              setCurrentSetId(1);
              setCurrentStage("levelSelect");
            }}
            className="mt-6 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded-lg transition-colors select-none"
          >
            Back to Levels
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 py-10">
      <div className="max-w-2xl mx-auto px-4">
        <div className="mb-6">
          <button
            onClick={() => setCurrentStage("levelSelect")}
            className="text-blue-600 hover:text-blue-800 font-semibold select-none"
          >
            ← Back to Levels
          </button>
        </div>
        
        <h1 className="text-4xl font-bold text-gray-800 mb-2 text-center select-none">Level {currentSetId}</h1>
        <p className="text-center text-gray-600 mb-8 select-none">
          Repetition {currentSession.repetitionCount + 1} of 3
        </p>

        {currentStage === "flashcard" && (
          <VocabFlashcard
            words={currentSet.words}
            onComplete={handleFlashcardComplete}
          />
        )}

        {currentStage === "translation" && (
          <VocabTranslation
            words={currentSet.words}
            allWords={vocabSets.slice(0, currentSetId).flatMap((s) => s.words)}
            currentLevelId={currentSetId}
            onComplete={handleTranslationComplete}
          />
        )}

        {currentStage === "waiting" && (
          <div className="bg-white rounded-lg shadow-xl p-8 max-w-md mx-auto text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 select-none">Great work!</h2>
            <p className="text-gray-600 mb-6 select-none">
              Come back in {Math.ceil(timeUntilReview / 60)} minute{Math.ceil(timeUntilReview / 60) !== 1 ? "s" : ""} to review this level again.
            </p>
            <div className="text-5xl font-bold text-blue-600 select-none">
              {`${Math.floor(timeUntilReview / 60)}:${String(timeUntilReview % 60).padStart(2, "0")}`}
            </div>
            <p className="text-sm text-gray-500 mt-4 select-none">
              You'll review this level {3 - currentSession.repetitionCount} more time{3 - currentSession.repetitionCount !== 1 ? "s" : ""} before moving to the next level.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
