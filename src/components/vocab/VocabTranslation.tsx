import React, { useState, useEffect } from "react";
import { miss, reward } from "../../game/kleos";
import type { VocabWord } from "../../data/vocabData";

interface VocabTranslationProps {
  words: VocabWord[];
  allWords: VocabWord[];
  currentLevelId: number;
  onComplete: (score: number) => void;
}

export const VocabTranslation: React.FC<VocabTranslationProps> = ({ words, allWords, currentLevelId, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [answered, setAnswered] = useState<boolean[]>([]);
  const [results, setResults] = useState<boolean[]>([]);
  const [mixedWords, setMixedWords] = useState<VocabWord[]>([]);

  // Create mixed word list with previous vocab + current level words
  useEffect(() => {
    const currentLevelWords = words;
    const previousWords = allWords.filter(w => !currentLevelWords.some(clw => clw.greek === w.greek));
    
    // Mix: use all current level words, sprinkle in some previous ones (up to 50% of current level)
    const mixCount = Math.ceil(currentLevelWords.length / 2);
    const selectedPrevious = previousWords.slice(0, mixCount);
    
    const mixed = [...currentLevelWords, ...selectedPrevious].sort(() => Math.random() - 0.5);
    setMixedWords(mixed);
  }, [words, allWords, currentLevelId]);

  const currentWord = mixedWords[currentIndex];
  const progress = currentIndex + 1;
  const total = mixedWords.length;
  const isAnswered = answered[currentIndex];

  const checkAnswer = () => {
    const normalizedAnswer = userAnswer.toLowerCase().trim();
    const normalizedEnglish = currentWord.english.toLowerCase();
    
    const answerWords = normalizedAnswer.split(/[\/\(\),\s]+/).filter(w => w.length > 0);
    const englishWords = normalizedEnglish.split(/[\/\(\),\s]+/).filter(w => w.length > 0);
    
    const isCorrect = answerWords.some(word => englishWords.includes(word));
    
    setResults([...results, isCorrect]);
    setAnswered([...answered, true]);
    if (isCorrect) reward(); else miss();
  };

  const handleNext = () => {
    if (currentIndex < mixedWords.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setUserAnswer("");
    } else {
      const correctAnswerCount = results.filter(r => r).length;
      const score = Math.round((correctAnswerCount / results.length) * 100);
      onComplete(score);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (!isAnswered) {
        checkAnswer();
      } else {
        handleNext();
      }
    }
  };

  if (mixedWords.length === 0) return null;

  const isCorrect = results[currentIndex];
  const correctAnswerCount = results.filter(r => r).length;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress Bar */}
      <div className="mb-6 select-none">
        <p className="ink-soft mb-2">Word {progress} of {total}</p>
        <div className="meter w-full">
          <div
            className="meter-fill"
            style={{ width: `${(progress / total) * 100}%` }}
          />
        </div>
      </div>

      {/* Translation Card */}
      <div key={currentIndex} className="stele card-in p-8 mb-8">
        <div className="text-center mb-8">
          <p className="ink-soft text-sm mb-2">Translate this word:</p>
          <div className="text-5xl font-bold ink-gold">{currentWord.greek}</div>
          <p className="ink-soft text-sm mt-2">{currentWord.partOfSpeech}</p>
        </div>

        {!isAnswered ? (
          <div className="space-y-4">
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type the English translation..."
              className="w-full px-4 py-3 field rounded-lg text-lg"
              autoFocus
            />
            <button
              onClick={checkAnswer}
              className="btn btn-gold w-full font-bold py-3 px-6 "
            >
              Check Answer
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className={`p-4 rounded-lg border-2 ${
                isCorrect
                  ? "verdict-right"
                  : "verdict-wrong"
              }`}
            >
              <p
                className={`font-bold text-lg ${
                  isCorrect ? "ink-laurel" : "ink-blood"
                }`}
              >
                {isCorrect ? "✓ Correct!" : "✗ Not quite"}
              </p>
              <p className="ink mt-2">
                <strong>English:</strong> {currentWord.english}
              </p>
              {!isCorrect && (
                <p className="ink-soft text-sm mt-2">
                  <strong>Your answer:</strong> {userAnswer}
                </p>
              )}
            </div>
            <button
              onClick={handleNext}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleNext();
                }
              }}
              className="btn btn-gold w-full font-bold py-3 px-6 "
            >
              {currentIndex === mixedWords.length - 1 ? "Complete" : "Next"}
            </button>
          </div>
        )}
      </div>

      {/* Score Summary */}
      <div className="inlay rounded-lg p-4 text-center select-none">
        <p className="ink">
          <strong>{correctAnswerCount}</strong> of <strong>{answered.length}</strong> correct so far
        </p>
      </div>
    </div>
  );
};
