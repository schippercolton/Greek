import React, { useState, useEffect } from "react";
import { GameCard } from "./GameCard";
import { OptionsButton } from "./OptionsButton";
import { generateQuestion, validateAnswer } from "../utils/questionGenerator";
import type { Question, GameState } from "../types";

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
    <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 py-10">
      <div className="max-w-2xl mx-auto px-4">
        {/* Score Display */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Attic Greek Articles
          </h1>
          <p className="text-xl text-gray-700">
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
              <div className="text-2xl font-bold text-green-600">✓ Correct!</div>
            ) : (
              <div className="space-y-2">
                <div className="text-2xl font-bold text-red-600">✗ Incorrect</div>
                <p className="text-lg text-gray-700">
                  Correct answer: <span className="font-bold">{question.correctForm}</span>
                </p>
              </div>
            )}

            <div className="flex gap-4 justify-center pt-4">
              <button
                onClick={handleNext}
                className="px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition"
              >
                Next Question
              </button>
              <button
                onClick={handleReset}
                className="px-6 py-3 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-700 transition"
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
