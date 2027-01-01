import React, { useState } from "react";
import { omegaVerbs } from "../data/omegaVerbs";

type NumberType = "Sg" | "Pl";

export const OmegaVerbsLearn: React.FC = () => {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isStage1, setIsStage1] = useState(true);
  const [stage1Complete, setStage1Complete] = useState(false);
  const [isStage2, setIsStage2] = useState(false);
  const [selectedNumber, setSelectedNumber] = useState<NumberType | null>(null);
  const [selectedPerson, setSelectedPerson] = useState<number | null>(null);
  const [showRetryMessage, setShowRetryMessage] = useState(false);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [hoveredCol, setHoveredCol] = useState<number | null>(null);
  const [quizNumber, setQuizNumber] = useState<NumberType>("Sg");
  const [quizPerson, setQuizPerson] = useState<number>(0);

  const currentWord = omegaVerbs[currentWordIndex];

  React.useEffect(() => {
    generateNewWord();
  }, []);

  const generateNewWord = () => {
    const newNumber: NumberType = Math.random() > 0.5 ? "Sg" : "Pl";
    const newPerson = Math.floor(Math.random() * 3);
    setQuizNumber(newNumber);
    setQuizPerson(newPerson);
    setIsStage1(true);
    setStage1Complete(false);
    setIsStage2(false);
    setSelectedNumber(null);
    setSelectedPerson(null);
    setShowRetryMessage(false);
    setHoveredRow(null);
    setHoveredCol(null);
  };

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

  const handleColumnClick = (column: number) => {
    if (!isStage1 || stage1Complete) return;
    
    const clickedNumber: NumberType = column === 0 ? "Sg" : "Pl";
    if (clickedNumber === quizNumber) {
      setSelectedNumber(clickedNumber);
      setStage1Complete(true);
      setIsStage1(false);
      setIsStage2(true);
    } else {
      setShowRetryMessage(true);
      setTimeout(() => setShowRetryMessage(false), 2000);
    }
  };

  const handleCellClick = (row: number, column: number) => {
    if (!isStage2) return;

    const clickedNumber: NumberType = column === 0 ? "Sg" : "Pl";
    if (row === quizPerson && clickedNumber === selectedNumber) {
      setSelectedPerson(row);
      setIsStage2(false);
    } else {
      setShowRetryMessage(true);
      setTimeout(() => setShowRetryMessage(false), 2000);
    }
  };

  const isGameComplete = stage1Complete && selectedPerson !== null;

  return (
    <div className="flex-1 flex items-center justify-center pt-12">
      <div className="w-full">
        <div className={`max-w-full mx-auto px-4 flex ${isStage1 ? "gap-0" : "flex-col gap-4"}`}>
          {/* Left Side - Card Display */}
          <div className={`${isStage1 ? "w-1/2" : "w-full"} flex flex-col items-center justify-center gap-4`}>
            {currentWord && (
              <>
                {isStage1 ? (
                  <div className="bg-gray-400 px-8 py-6 shadow-lg flex items-center justify-center rounded-lg" style={{ minHeight: '200px', height: '200px' }}>
                    <div className="text-5xl font-bold text-black text-center">
                      {quizNumber === "Sg" ? "Singular" : "Plural"}
                    </div>
                  </div>
                ) : isStage2 && selectedPerson === null ? (
                  <div className="bg-blue-400 px-8 py-6 shadow-lg flex items-center justify-center rounded-lg" style={{ minHeight: '200px', height: '200px' }}>
                    <div className="text-4xl font-bold text-black text-center">
                      <div className="mb-3">{selectedNumber === "Sg" ? "Singular" : "Plural"}</div>
                      <div className="text-5xl">{getPersonLabel(quizPerson)}</div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-green-400 px-8 py-6 shadow-lg flex items-center justify-center rounded-lg" style={{ minHeight: '200px', height: '200px' }}>
                    <div className="text-7xl font-bold text-white">
                      {selectedNumber && selectedPerson !== null ? getEnding(selectedNumber, selectedPerson) : "?"}
                    </div>
                  </div>
                )}

                <div className="h-12 flex items-center justify-center">
                  {showRetryMessage && (
                    <div className="text-lg font-bold text-red-500 animate-pulse">
                      Try again!
                    </div>
                  )}
                </div>

                {isGameComplete && (
                  <button
                    onClick={() => {
                      setCurrentWordIndex((prev) => (prev + 1) % omegaVerbs.length);
                      generateNewWord();
                    }}
                    className="mt-2 px-6 py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors"
                  >
                    Next Word
                  </button>
                )}
              </>
            )}
          </div>

          {/* Right Side - Single Table */}
          <div className={`${isStage1 ? "w-1/2" : "w-full"} flex items-center justify-center`}>
            <div className="bg-white rounded-lg shadow-lg overflow-hidden w-full max-w-md">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-200">
                    <th className="border border-gray-300 px-4 py-3 text-lg font-bold">Person</th>
                    <th className="border border-gray-300 px-4 py-3 text-lg font-bold">Singular</th>
                    <th className="border border-gray-300 px-4 py-3 text-lg font-bold">Plural</th>
                  </tr>
                </thead>
                <tbody>
                  {[0, 1, 2].map((rowIndex) => (
                    <tr
                      key={rowIndex}
                      className={`${
                        selectedPerson === rowIndex ? "bg-green-200" : ""
                      }`}
                    >
                      <td className="border border-gray-300 px-4 py-4 text-center font-semibold text-gray-700">
                        {getPersonLabel(rowIndex)}
                      </td>
                      {/* Singular Column */}
                      <td
                        className={`border border-gray-300 px-4 py-4 text-center h-16 text-lg font-semibold cursor-pointer ${
                          isStage1 && hoveredCol === 0 ? "bg-yellow-100" : ""
                        } ${
                          isStage2 && hoveredRow === rowIndex ? "bg-blue-100" : ""
                        } ${
                          selectedNumber === "Sg" && selectedPerson === rowIndex
                            ? "bg-yellow-300"
                            : ""
                        }`}
                        onClick={(e) => {
                          if (isStage1) {
                            e.stopPropagation();
                            handleColumnClick(0);
                          } else if (isStage2) {
                            handleCellClick(rowIndex, 0);
                          }
                        }}
                        onMouseEnter={() => {
                          if (isStage1) setHoveredCol(0);
                          if (isStage2) setHoveredRow(rowIndex);
                        }}
                        onMouseLeave={() => {
                          if (isStage1) setHoveredCol(null);
                          if (isStage2) setHoveredRow(null);
                        }}
                      >
                        {selectedNumber === "Sg" && selectedPerson === rowIndex
                          ? getEnding("Sg", rowIndex)
                          : ""}
                      </td>
                      {/* Plural Column */}
                      <td
                        className={`border border-gray-300 px-4 py-4 text-center h-16 text-lg font-semibold cursor-pointer ${
                          isStage1 && hoveredCol === 1 ? "bg-yellow-100" : ""
                        } ${
                          isStage2 && hoveredRow === rowIndex ? "bg-blue-100" : ""
                        } ${
                          selectedNumber === "Pl" && selectedPerson === rowIndex
                            ? "bg-yellow-300"
                            : ""
                        }`}
                        onClick={(e) => {
                          if (isStage1) {
                            e.stopPropagation();
                            handleColumnClick(1);
                          } else if (isStage2) {
                            handleCellClick(rowIndex, 1);
                          }
                        }}
                        onMouseEnter={() => {
                          if (isStage1) setHoveredCol(1);
                          if (isStage2) setHoveredRow(rowIndex);
                        }}
                        onMouseLeave={() => {
                          if (isStage1) setHoveredCol(null);
                          if (isStage2) setHoveredRow(null);
                        }}
                      >
                        {selectedNumber === "Pl" && selectedPerson === rowIndex
                          ? getEnding("Pl", rowIndex)
                          : ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Building Text Box */}
        {stage1Complete && (
          <div className="mt-8 px-4 text-center">
            <div className="inline-block bg-gray-100 rounded-lg px-6 py-3 shadow-md">
              <p className="text-lg font-semibold text-gray-800">
                {selectedNumber === "Sg" ? "Singular" : "Plural"} + {selectedPerson !== null ? getPersonLabel(selectedPerson) : "?"} = {selectedPerson !== null && selectedNumber ? getEnding(selectedNumber, selectedPerson) : "?"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
