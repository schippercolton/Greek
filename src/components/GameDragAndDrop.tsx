import React, { useState, useRef, useMemo, useEffect } from "react";
import { articles } from "../data/articles";
import type { Article } from "../types";

const animationStyle = `
  * {
    user-select: none;
    -webkit-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
  }
`;

export const GameDragAndDrop: React.FC = () => {
  const [currentArticle, setCurrentArticle] = useState<Article | null>(null);
  const [isStarted, setIsStarted] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [placedArticles, setPlacedArticles] = useState<Map<string, Article>>(new Map());
  const draggedItem = useRef<Article | null>(null);
  const [times, setTimes] = useState<Array<{ time: number; article: Article }>>([]);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [bestTime, setBestTime] = useState<number | null>(null);

  // Load best time from localStorage on mount
  useEffect(() => {
    const savedBestTime = localStorage.getItem('gameDragDropBestTime');
    if (savedBestTime) {
      setBestTime(parseFloat(savedBestTime));
    }
  }, []);

  const getCellKey = (caseType: string, gender: string, number: string): string => {
    return `${caseType}-${gender}-${number}`;
  };

  const remainingArticles = useMemo(() => {
    return articles.filter(a => {
      const cellKey = getCellKey(a.case, a.gender, a.number);
      return !placedArticles.has(cellKey);
    });
  }, [placedArticles]);

  const handleStart = () => {
    setIsStarted(true);
    setIsCompleted(false);
    setPlacedArticles(new Map());
    setTimes([]);
    draggedItem.current = null;
    setStartTime(Date.now());
    if (articles.length > 0) {
      const randomArticle = articles[Math.floor(Math.random() * articles.length)];
      setCurrentArticle(randomArticle);
    }
  };

  const handleDragStart = (e: React.DragEvent, article: Article) => {
    draggedItem.current = article;
    e.dataTransfer.setData("text/plain", article.form);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, targetArticle: Article | null) => {
    e.preventDefault();
    
    const article = draggedItem.current;
    if (!article || !targetArticle || startTime === null) return;

    const cellKey = getCellKey(targetArticle.case, targetArticle.gender, targetArticle.number);
    if (article.form === targetArticle.form && !placedArticles.has(cellKey)) {
      // Correct!
      const newPlaced = new Map(placedArticles);
      newPlaced.set(cellKey, targetArticle);
      setPlacedArticles(newPlaced);

      const now = Date.now();
      const timeTaken = (now - startTime) / 1000;
      setTimes([...times, { time: timeTaken, article: targetArticle }]);
      setStartTime(now);

      if (newPlaced.size === 24) {
        // All articles placed!
        const totalTime = times.reduce((a, b) => a + b.time, 0) + timeTaken;
        setIsCompleted(true);
        setCurrentArticle(null);
        
        // Check if this is a new best time
        if (bestTime === null || totalTime < bestTime) {
          setBestTime(totalTime);
          localStorage.setItem('gameDragDropBestTime', totalTime.toString());
        }
      } else {
        const availableArticles = articles.filter(a =>
          !newPlaced.has(getCellKey(a.case, a.gender, a.number))
        );
        const differentForms = availableArticles.filter(a => a.form !== article.form);
        const candidates = differentForms.length > 0 ? differentForms : availableArticles;
        setCurrentArticle(candidates[Math.floor(Math.random() * candidates.length)]);
      }
    }
    draggedItem.current = null;
  };

  const handleDragEnd = () => {
    draggedItem.current = null;
  };

  const handlePlayAgain = () => {
    handleStart();
  };

  if (!isStarted) {
    return (
      <>
        <style>{animationStyle}</style>
        <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 py-10">
          <div className="max-w-2xl mx-auto px-4">
            <h1 className="text-4xl font-bold text-gray-800 mb-8 text-center select-none">
              Fill the Tables
            </h1>

            <div className="bg-white rounded-lg shadow-lg p-8 select-none">
              <p className="text-lg text-gray-700 mb-6 select-none">
                Drag each definite article card to its correct cell in the tables. Each article can only be placed once. Fill all 24 cells to complete the game!
              </p>
              <div className="text-center">
                <button
                  onClick={handleStart}
                  className="px-8 py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors select-none cursor-pointer"
                >
                  Start Game
                </button>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (isCompleted) {
    return (
      <>
        <style>{animationStyle}</style>
        <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 py-10 flex items-center justify-center">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h1 className="text-5xl font-bold text-gray-800 mb-6 select-none">
              Congratulations!
            </h1>
            <p className="text-xl text-gray-700 mb-8 select-none">
              You've successfully filled all 24 cells with the correct definite articles!
            </p>
            
            {/* Stats */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-8 select-none">
              <div className="space-y-3">
                <p className="text-lg text-gray-700">Average Time per Article: <span className="font-bold text-green-600">{(times.reduce((a, b) => a + b.time, 0) / times.length).toFixed(2)}s</span></p>
                <p className="text-lg text-gray-700">Total Time: <span className="font-bold text-blue-600">{times.reduce((a, b) => a + b.time, 0).toFixed(2)}s</span></p>
                {bestTime && (
                  <p className="text-lg text-gray-700 pt-3 border-t">Best Time: <span className="font-bold text-purple-600">{bestTime.toFixed(2)}s</span></p>
                )}
              </div>
            </div>
            
            <button
              onClick={handlePlayAgain}
              className="px-8 py-3 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors select-none cursor-pointer"
            >
              Play Again
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{animationStyle}</style>
      <div className="flex-1 flex items-center justify-center pt-12">
        <div className="w-full max-w-6xl px-4">
          <div className="mb-8 text-center select-none">
            <h2 className="text-3xl font-bold text-gray-800">
              {placedArticles.size} / 24 Placed
            </h2>
          </div>

          <div className="flex gap-8 items-center justify-center">
            {/* Left Side - Draggable Card */}
            <div className="flex flex-col items-center justify-center gap-4">
              {currentArticle && (
                <div
                  draggable
                  onDragStart={(e) => handleDragStart(e, currentArticle)}
                  onDragEnd={handleDragEnd}
                  className="bg-white border-2 border-gray-300 rounded-lg h-16 w-24 shadow-lg flex items-center justify-center cursor-move hover:shadow-xl transition-shadow"
                >
                  <div
                    className="text-xl font-bold text-gray-800 select-none"
                    style={{ userSelect: "none" }}
                  >
                    {currentArticle.form}
                  </div>
                </div>
              )}
              <p className="text-gray-600 text-sm font-semibold select-none">Drag to correct cell</p>
              <p className="text-gray-500 text-xs select-none">{remainingArticles.length} articles remaining</p>
            </div>

            {/* Right Side - Drop Zones */}
            <div className="flex flex-col items-center justify-center gap-4">
              {/* Singular Table */}
              <div className="bg-white rounded-lg shadow-lg overflow-hidden w-full max-w-sm select-none">
                <table className="w-full border-collapse select-none" style={{ userSelect: "none" }}>
                  <tbody>
                    {["Nominative", "Genitive", "Dative", "Accusative"].map((caseType, index) => (
                      <tr key={index}>
                        {["M", "F", "N"].map((gender) => {
                          const article = articles.find(
                            (a) =>
                              a.case === caseType &&
                              a.gender === gender &&
                              a.number === "Sg"
                          );
                          const cellKey = article ? getCellKey(article.case, article.gender, article.number) : null;
                          const placedArticle = cellKey ? placedArticles.get(cellKey) : null;

                          return (
                            <td
                              key={gender}
                              className="border border-gray-300 px-6 py-4 text-center h-16 w-24 text-lg font-semibold bg-white"
                              onDragOver={handleDragOver}
                              onDrop={(e) => article && handleDrop(e, article)}
                            >
                              {placedArticle ? (
                                <span className="text-xl font-bold text-gray-800">{placedArticle.form}</span>
                              ) : (
                                ""
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Plural Grid */}
              <div className="rounded-lg w-full max-w-sm select-none" style={{ height: "auto" }}>
                <div className="grid grid-rows-4 gap-1" style={{ userSelect: "none" }}>
                  {["Nominative", "Genitive", "Dative", "Accusative"].map((caseType, index) => (
                    <div key={index} className="grid grid-cols-3 gap-1">
                      {["M", "F", "N"].map((gender) => {
                        const article = articles.find(
                          (a) =>
                            a.case === caseType &&
                            a.gender === gender &&
                            a.number === "Pl"
                        );
                        const cellKey = article ? getCellKey(article.case, article.gender, article.number) : null;
                        const placedArticle = cellKey ? placedArticles.get(cellKey) : null;

                        return (
                          <div
                            key={gender}
                            className="bg-white border-2 border-gray-300 rounded-lg h-16 w-24 flex items-center justify-center text-lg font-semibold"
                            onDragOver={handleDragOver}
                            onDrop={(e) => article && handleDrop(e, article)}
                          >
                            {placedArticle ? (
                              <span className="text-xl font-bold text-gray-800">{placedArticle.form}</span>
                            ) : (
                              ""
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
