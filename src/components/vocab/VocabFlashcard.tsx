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
        <p className="ink-soft mb-2">Card {progress} of {total}</p>
        <div className="meter w-full">
          <div
            className="meter-fill"
            style={{ width: `${(progress / total) * 100}%` }}
          />
        </div>
      </div>

      {/* Flashcard: a two-sided tablet that turns in 3D */}
      <button
        key={currentIndex}
        type="button"
        onClick={() => setIsFlipped(!isFlipped)}
        className={`flip-card card-in mb-8 ${isFlipped ? "flipped" : ""}`}
      >
        <span className="flip-body">
          <span className="stele flip-face" aria-hidden={isFlipped}>
            <span className="ink-soft text-sm mb-4">Greek</span>
            <span className="text-6xl font-bold ink-gold mb-4">{currentWord.greek}</span>
            <span className="ink-soft text-sm">Click to reveal English</span>
          </span>
          <span className="stele flip-face flip-back" aria-hidden={!isFlipped}>
            <span className="ink-soft text-sm mb-4">English</span>
            <span className="text-4xl font-bold ink-aegean mb-4">{currentWord.english}</span>
            <span className="ink-soft text-sm">{currentWord.partOfSpeech}</span>
          </span>
        </span>
      </button>

      {/* Navigation Buttons */}
      <div className="flex justify-between gap-4 select-none">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="btn btn-stone flex-1 font-bold py-3 px-6 "
        >
          ← Previous
        </button>
        <button
          onClick={handleNext}
          className="btn btn-gold flex-1 font-bold py-3 px-6 "
        >
          {currentIndex === words.length - 1 ? "Complete →" : "Next →"}
        </button>
      </div>
    </div>
  );
};
