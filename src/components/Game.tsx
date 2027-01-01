import React, { useState, useEffect } from "react";
import { miss, reward } from "../game/kleos";
import { GameCard } from "./GameCard";
import { OptionsButton } from "./OptionsButton";
import { generateQuestion, validateAnswer } from "../utils/questionGenerator";
import type { GameState } from "../types";

export const Game: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    currentQuestion: null,
    selectedOption: null,
    isAnswered: false,
    isCorrect: false,
    score: { correct: 0, total: 0 },
  });

  // Initialize game on mount
  useEffect(() => {
    loadNewQuestion();
  }, []);

  const loadNewQuestion = () => {
    const newQuestion = generateQuestion();
    setGameState({
      currentQuestion: newQuestion,
      selectedOption: null,
      isAnswered: false,
      isCorrect: false,
      score: gameState.score,
    });
  };

  const handleOptionClick = (option: string) => {
    if (gameState.isAnswered) return;

    const isCorrect = validateAnswer(option, gameState.currentQuestion!);
    if (isCorrect) reward(); else miss();
    setGameState((prev) => ({
      ...prev,
      selectedOption: option,
      isAnswered: true,
      isCorrect,
      score: {
        correct: isCorrect ? prev.score.correct + 1 : prev.score.correct,
        total: prev.score.total + 1,
      },
    }));
  };

  const handleNext = () => {
    loadNewQuestion();
  };

  const handleReset = () => {
    setGameState({
      currentQuestion: null,
      selectedOption: null,
      isAnswered: false,
      isCorrect: false,
      score: { correct: 0, total: 0 },
    });
    loadNewQuestion();
  };

  if (!gameState.currentQuestion) {
    return <div className="text-center py-10">Loading...</div>;
  }

  const question = gameState.currentQuestion;
  const { case: caseType, number } = question.targetArticle;

  return (
    <div className="temple-page py-10">
      <div className="max-w-2xl mx-auto px-4">
        {/* Score Display */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold ink mb-2">
            Attic Greek Articles
          </h1>
          <p className="text-xl ink">
            Score: {gameState.score.correct}/{gameState.score.total}
          </p>
        </div>

        {/* Game Card */}
        <div className="flex justify-center mb-8">
          <GameCard
            caseType={caseType}
            number={number}
            gender={question.targetArticle.gender}
            categoryLabel={question.categoryLabel}
            isAnswered={gameState.isAnswered}
            correctForm={question.correctForm}
          />
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          {question.options.map((option, index) => (
            <OptionsButton
              key={index}
              option={option}
              isSelected={gameState.selectedOption === option}
              isAnswered={gameState.isAnswered}
              isCorrect={
                gameState.isAnswered &&
                validateAnswer(option, question)
              }
              onClick={() => handleOptionClick(option)}
            />
          ))}
        </div>

        {/* Feedback and Controls */}
        {gameState.isAnswered && (
          <div className="text-center space-y-4">
            {gameState.isCorrect ? (
              <div className="text-2xl font-bold ink-laurel">✓ Correct!</div>
            ) : (
              <div className="space-y-2">
                <div className="text-2xl font-bold ink-blood">✗ Incorrect</div>
                <p className="text-lg ink">
                  Correct answer: <span className="font-bold">{question.correctForm}</span>
                </p>
              </div>
            )}

            <div className="flex gap-4 justify-center pt-4">
              <button
                onClick={handleNext}
                className="btn btn-gold px-6 py-3 font-bold "
              >
                Next Question
              </button>
              <button
                onClick={handleReset}
                className="btn btn-stone px-6 py-3 font-bold "
              >
                Reset
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
