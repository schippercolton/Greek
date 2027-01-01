import React, { useState, useMemo, useEffect } from "react";
import { miss, reward, triumph, useTimedRound } from "../game/kleos";

type NumberType = "Sg" | "Pl";

const animationStyle = `
  @keyframes slideIn {
    from {
      opacity: 0;
      transform: scale(0.9);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
  .slide-in {
    animation: slideIn 0.3s ease-out;
  }
  * {
    user-select: none;
    -webkit-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
  }
`;

export const OmegaVerbsGame: React.FC = () => {
  useTimedRound();
  const [isStarted, setIsStarted] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [placedEndings, setPlacedEndings] = useState<Map<string, string>>(new Map());
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [times, setTimes] = useState<number[]>([]);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [bestTime, setBestTime] = useState<number | null>(null);
  const [shuffledEndings, setShuffledEndings] = useState<string[]>([]);
  const [currentEndingIndex, setCurrentEndingIndex] = useState(0);

  useEffect(() => {
    const savedBestTime = localStorage.getItem("omegaVerbsGameBestTime");
    if (savedBestTime) {
      setBestTime(parseFloat(savedBestTime));
    }
  }, []);

  const getEnding = (numberType: NumberType, person: number): string => {
    const endings = {
      Sg: ["-ω", "-εις", "-ει"],
      Pl: ["-ομεν", "-ετε", "-ουσι(ν)"]
    };
    return endings[numberType][person];
  };

  const getPersonLabel = (index: number): string => {
    return index === 0 ? "1st Person" : index === 1 ? "2nd Person" : "3rd Person";
  };

  const getCellKey = (numberType: NumberType, person: number): string => {
    return `${numberType}-${person}`;
  };

  const allEndings = useMemo(() => {
    const endings: string[] = [];
    for (let num of ["Sg", "Pl"] as NumberType[]) {
      for (let person = 0; person < 3; person++) {
        endings.push(getEnding(num, person));
      }
    }
    return endings;
  }, []);

  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const handleStart = () => {
    const shuffled = shuffleArray(allEndings);
    setShuffledEndings(shuffled);
    setIsStarted(true);
    setIsCompleted(false);
    setPlacedEndings(new Map());
    setTimes([]);
    setCurrentEndingIndex(0);
    setStartTime(Date.now());
  };

  const currentEnding = shuffledEndings[currentEndingIndex];

  const handleDragStart = (e: React.DragEvent, ending: string) => {
    setDraggedItem(ending);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, numberType: NumberType, person: number) => {
    e.preventDefault();

    if (!draggedItem || draggedItem !== currentEnding) return;
    place(draggedItem, numberType, person);
  };

  // Shared by dropping a card and tapping a cell
  const place = (ending: string, numberType: NumberType, person: number) => {
    if (!ending || placedEndings.has(getCellKey(numberType, person))) return;

    const correctEnding = getEnding(numberType, person);
    const cellKey = getCellKey(numberType, person);

    if (ending === correctEnding) {
      reward();
      const newPlaced = new Map(placedEndings);
      newPlaced.set(cellKey, correctEnding);
      setPlacedEndings(newPlaced);

      if (startTime) {
        const timeTaken = (Date.now() - startTime) / 1000;
        setTimes([...times, timeTaken]);
        setStartTime(Date.now());
      }

      if (newPlaced.size === 6) {
        const totalTime = times.reduce((a, b) => a + b, 0) + (startTime ? (Date.now() - startTime) / 1000 : 0);
        setIsCompleted(true);
        triumph("Omega Verbs");

        if (bestTime === null || totalTime < bestTime) {
          setBestTime(totalTime);
          localStorage.setItem("omegaVerbsGameBestTime", totalTime.toString());
        }
      } else {
        setCurrentEndingIndex(currentEndingIndex + 1);
      }
    } else {
      miss();
    }
    setDraggedItem(null);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  const handlePlayAgain = () => {
    handleStart();
  };

  if (!isStarted) {
    return (
      <>
        <style>{animationStyle}</style>
        <div className="temple-page py-10">
          <div className="max-w-2xl mx-auto px-4">
            <h1 className="text-4xl font-bold ink mb-8 text-center select-none">
              Omega Verbs Game
            </h1>

            <div className="stele p-8 select-none">
              <p className="text-lg ink mb-6 select-none">
                Drag each verb ending card to its correct cell in the table. Each ending can only be placed once. Fill all 6 cells to complete the game!
              </p>
              <div className="text-center">
                <button
                  onClick={handleStart}
                  className="btn btn-gold px-8 py-3 font-semibold select-none cursor-pointer"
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
    const totalTime = times.reduce((a, b) => a + b, 0);
    const averageTime = totalTime / times.length;

    return (
      <>
        <style>{animationStyle}</style>
        <div className="temple-page py-10 flex items-center justify-center">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h1 className="text-5xl font-bold ink mb-6 select-none">
              Congratulations!
            </h1>
            <p className="text-xl ink mb-8 select-none">
              You've successfully placed all 6 verb endings in the correct cells!
            </p>

            <div className="stele p-6 mb-8 select-none">
              <div className="space-y-3">
                <p className="text-lg ink">Average Time per Ending: <span className="font-bold ink-laurel">{averageTime.toFixed(2)}s</span></p>
                <p className="text-lg ink">Total Time: <span className="font-bold ink-aegean">{totalTime.toFixed(2)}s</span></p>
                {bestTime && (
                  <p className="text-lg ink pt-3 border-t">Best Time: <span className="font-bold ink-gold">{bestTime.toFixed(2)}s</span></p>
                )}
              </div>
            </div>

            <button
              onClick={handlePlayAgain}
              className="btn btn-laurel px-8 py-3 font-semibold select-none cursor-pointer"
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
            <h2 className="text-3xl font-bold ink">
              {placedEndings.size} / 6 Placed
            </h2>
          </div>

          <div className="flex flex-col md:flex-row gap-8 items-center justify-center">
            {/* Left Side - Single Draggable Card */}
            <div className="flex flex-col items-center justify-center gap-4">
              {currentEnding && (
                <div
                  key={currentEnding}
                  draggable
                  onDragStart={(e) => handleDragStart(e, currentEnding)}
                  onDragEnd={handleDragEnd}
                  className="cell cell-round rounded-lg h-16 w-24 coin-card flex items-center justify-center cursor-move"
                >
                  <div className="text-xl font-bold ink select-none">
                    {currentEnding}
                  </div>
                </div>
              )}
              <p className="ink-soft text-sm font-semibold select-none">Drag to the correct cell, or tap it</p>
              <p className="ink-soft text-xs select-none">{placedEndings.size + 1} of 6</p>
            </div>

            {/* Right Side - Table */}
            <div className="flex items-center justify-center">
              <div className="tablet overflow-hidden w-full max-w-md">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="cell-head">
                      <th className="cell px-4 py-3 text-lg font-bold">Person</th>
                      <th className="cell px-4 py-3 text-lg font-bold">Singular</th>
                      <th className="cell px-4 py-3 text-lg font-bold">Plural</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[0, 1, 2].map((rowIndex) => (
                      <tr key={rowIndex}>
                        <td className="cell px-4 py-4 text-center font-semibold ink">
                          {getPersonLabel(rowIndex)}
                        </td>
                        {/* Singular Column */}
                        <td
                          className={`cell px-4 py-4 text-center h-16 text-lg font-semibold cursor-pointer transition-colors ${
                            placedEndings.has(getCellKey("Sg", rowIndex))
                              ? "cell-won"
                              : "cell-live"
                          }`}
                          onDragOver={handleDragOver}
                          onDrop={(e) => handleDrop(e, "Sg", rowIndex)}
                          onClick={() => place(currentEnding, "Sg", rowIndex)}
                        >
                          {placedEndings.get(getCellKey("Sg", rowIndex)) || ""}
                        </td>
                        {/* Plural Column */}
                        <td
                          className={`cell px-4 py-4 text-center h-16 text-lg font-semibold cursor-pointer transition-colors ${
                            placedEndings.has(getCellKey("Pl", rowIndex))
                              ? "cell-won"
                              : "cell-live"
                          }`}
                          onDragOver={handleDragOver}
                          onDrop={(e) => handleDrop(e, "Pl", rowIndex)}
                          onClick={() => place(currentEnding, "Pl", rowIndex)}
                        >
                          {placedEndings.get(getCellKey("Pl", rowIndex)) || ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
