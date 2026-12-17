import React, { useState } from "react";
import type { VocabWord } from "../../data/vocabData";

interface VocabFlashcardProps {
  words: VocabWord[];
  onComplete: () => void;
}

export const VocabFlashcard: React.FC<VocabFlashcardProps> = ({ words, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleNext = () => {
    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsFlipped(false);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setIsFlipped(false);
    }
  };

  const currentWord = words[currentIndex];
  const progress = currentIndex + 1;
  const total = words.length;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress Bar */}
      <div className="mb-6 select-none">
        <p className="text-gray-600 mb-2">Card {progress} of {total}</p>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all"
            style={{ width: `${(progress / total) * 100}%` }}
          />
        </div>
      </div>

      {/* Flashcard */}
      <div
        onClick={() => setIsFlipped(!isFlipped)}
        className="bg-white rounded-lg shadow-xl p-12 h-80 flex flex-col items-center justify-center cursor-pointer hover:shadow-2xl transition-shadow mb-8 select-none"
      >
        <div className="text-center">
          {!isFlipped ? (
            <div>
              <p className="text-gray-500 text-sm mb-4">Greek</p>
              <div className="text-6xl font-bold text-purple-600 mb-4">
                {currentWord.greek}
              </div>
              <p className="text-gray-400 text-sm">Click to reveal English</p>
            </div>
          ) : (
            <div>
              <p className="text-gray-500 text-sm mb-4">English</p>
              <div className="text-4xl font-bold text-blue-600 mb-4">
                {currentWord.english}
              </div>
              <p className="text-gray-400 text-sm">{currentWord.partOfSpeech}</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between gap-4 select-none">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="flex-1 bg-gray-400 hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-colors"
        >
          ← Previous
        </button>
        <button
          onClick={handleNext}
          className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
        >
          {currentIndex === words.length - 1 ? "Complete →" : "Next →"}
        </button>
      </div>
    </div>
  );
};
