import React from "react";
import { articles } from "../data/articles";
import type { Article } from "../types";

export const Learn: React.FC = () => {
  const [currentWord, setCurrentWord] = React.useState<Article | null>(null);
  const [selectedRow, setSelectedRow] = React.useState<number | null>(null);
  const [hoveredRow, setHoveredRow] = React.useState<number | null>(null);
  const [showRetryMessage, setShowRetryMessage] = React.useState(false);
  const [isStage1, setIsStage1] = React.useState(true);
  const [stage1Correct, setStage1Correct] = React.useState(false);
  const [isStage2, setIsStage2] = React.useState(false);
  const [stage2Correct, setStage2Correct] = React.useState(false);
  const [isStage3, setIsStage3] = React.useState(false);
  const [selectedGender, setSelectedGender] = React.useState<string | null>(null);
  const [genderCorrect, setGenderCorrect] = React.useState(false);
  const [hoveredColumn, setHoveredColumn] = React.useState<number | null>(null);
  const [hoveredTableNumber, setHoveredTableNumber] = React.useState<string | null>(null);
  const [selectedNumber, setSelectedNumber] = React.useState<string | null>(null);

  // Initialize game on mount
  React.useEffect(() => {
    generateNewWord();
  }, []);

  const generateNewWord = () => {
    const randomArticle = articles[Math.floor(Math.random() * articles.length)];
    setCurrentWord(randomArticle);
    setSelectedRow(null);
    setShowRetryMessage(false);
    setIsStage1(true);
    setStage1Correct(false);
    setIsStage2(false);
    setStage2Correct(false);
    setIsStage3(false);
    setSelectedGender(null);
    setGenderCorrect(false);
    setHoveredColumn(null);
    setHoveredTableNumber(null);
    setHoveredRow(null);
    setSelectedNumber(null);
  };

  const getCaseByIndex = (index: number): string => {
    const caseNames = ["Nominative", "Genitive", "Dative", "Accusative"];
    return caseNames[index] || "Nominative";
  };

  const getCaseIndex = (caseType: string): number => {
    switch (caseType) {
      case "Nominative":
        return 0;
      case "Genitive":
        return 1;
      case "Dative":
        return 2;
      case "Accusative":
        return 3;
      default:
        return 0;
    }
  };

  const getCaseColor = (caseType: string): string => {
    switch (caseType) {
      case "Nominative":
        return "text-red-500";
      case "Genitive":
        return "text-yellow-500";
      case "Dative":
        return "text-blue-500";
      case "Accusative":
        return "text-green-500";
      default:
        return "text-gray-500";
    }
  };

  const getCaseBgColor = (caseType: string): string => {
    switch (caseType) {
      case "Nominative":
        return "bg-red-200";
      case "Genitive":
        return "bg-yellow-200";
      case "Dative":
        return "bg-blue-200";
      case "Accusative":
        return "bg-green-200";
      default:
        return "";
    }
  };

  const getCardColor = (caseType: string): string => {
    switch (caseType) {
      case "Nominative":
        return "bg-red-400";
      case "Genitive":
        return "bg-yellow-300";
      case "Dative":
        return "bg-blue-400";
      case "Accusative":
        return "bg-green-400";
      default:
        return "bg-gray-400";
    }
  };

  const getGenderTextColor = (gender: string): string => {
    switch (gender) {
      case "M":
        return "text-sky-400";
      case "F":
        return "text-pink-400";
      case "N":
        return "text-black";
      default:
        return "text-black";
    }
  };

  const getGenderSymbol = (gender: string): string => {
    switch (gender) {
      case "M":
        return "♂";
      case "F":
        return "♀";
      case "N":
        return "⚲";
      default:
        return "";
    }
  };

  const getRandomArticleByCase = (caseType: string, excludeGender: string): Article | null => {
    const articlesByCase = articles.filter(
      (article) => article.case === caseType && article.gender !== excludeGender
    );
    if (articlesByCase.length === 0) return null;
    return articlesByCase[Math.floor(Math.random() * articlesByCase.length)];
  };

  const getArticleByGenderAndCase = (gender: string, caseType: string, number: string): Article | null => {
    return articles.find(
      (article) => article.gender === gender && article.case === caseType && article.number === number
    ) || null;
  };

  const handleRowClick = (rowIndex: number) => {
    if (!currentWord) return;

    const correctCaseIndex = getCaseIndex(currentWord.case);

    if (rowIndex === correctCaseIndex) {
      // Correct case - move to stage 3
      setSelectedRow(rowIndex);
      setStage2Correct(true);
      setIsStage2(false);
      setIsStage3(true);
    } else {
      // Wrong answer
      setShowRetryMessage(true);
      setTimeout(() => setShowRetryMessage(false), 2000);
    }
  };

  const handleColumnClick = (columnIndex: number) => {
    if (!currentWord) return;

    const genders = ["M", "F", "N"];
    const selectedGenderCode = genders[columnIndex];

    if (selectedGenderCode === currentWord.gender) {
      // Correct gender
      setSelectedGender(selectedGenderCode);
      setGenderCorrect(true);
    } else {
      // Wrong gender
      setShowRetryMessage(true);
      setTimeout(() => setShowRetryMessage(false), 2000);
    }
    setHoveredColumn(null);
  };

  const handleNumberClick = (number: string) => {
    if (!currentWord) return;

    if (number === currentWord.number) {
      // Correct number - move to stage 2
      setSelectedNumber(number);
      setStage1Correct(true);
      setIsStage1(false);
      setIsStage2(true);
    } else {
      // Wrong number
      setShowRetryMessage(true);
      setTimeout(() => setShowRetryMessage(false), 2000);
    }
  };

  const cases = [
    { singular: "Nominative Singular", plural: "Nominative Plural" },
    { singular: "Genitive Singular", plural: "Genitive Plural" },
    { singular: "Dative Singular", plural: "Dative Plural" },
    { singular: "Accusative Singular", plural: "Accusative Plural" },
  ];

  return (
    <div className="flex-1 flex items-center justify-center pt-12">
      <div className="w-full">
        <div className={`max-w-full mx-auto px-4 flex ${isStage1 ? "gap-0" : "flex-col gap-4"}`}>
          {/* Left Side - Word Display */}
          <div className={`${isStage1 ? "w-1/2" : "w-full"} flex flex-col items-center justify-center gap-2`}>
            {currentWord && (
              <>
                {isStage1 ? (
                  <div className={`bg-gray-400 ${currentWord.number === "Pl" ? "rounded-2xl" : ""} px-8 py-6 shadow-lg flex items-center justify-center`} style={{ minHeight: '200px', height: '200px' }}>
                    <div className="text-6xl font-bold text-black">
                      {currentWord.number === "Sg" ? "Singular" : "Plural"}
                    </div>
                  </div>
                ) : isStage2 ? (
                  <div className={`${getCardColor(currentWord.case)} ${selectedNumber === "Pl" ? "rounded-2xl" : ""} px-8 py-6 shadow-lg flex items-center justify-center`} style={{ minHeight: '200px', height: '200px' }}>
                    <div className="text-6xl font-bold text-black">
                      {currentWord.case}
                    </div>
                  </div>
                ) : (
                  <div className={`${getCardColor(currentWord.case)} ${selectedNumber === "Pl" ? "rounded-2xl" : ""} px-8 py-6 shadow-lg flex items-center justify-center`} style={{ minHeight: '200px', height: '200px' }}>
                    <div 
                      className={`text-9xl font-black ${getGenderTextColor(currentWord.gender)}`} 
                      style={{ 
                        fontWeight: 900,
                        textShadow: currentWord.gender === "M" 
                          ? '-2px -2px 0px black, -2px 2px 0px black, 2px -2px 0px black, 2px 2px 0px black, -2px 0px 0px black, 2px 0px 0px black, 0px -2px 0px black, 0px 2px 0px black, 3px 3px 0px rgba(0,0,0,0.5)'
                          : currentWord.gender === "F"
                          ? '-2px -2px 0px black, -2px 2px 0px black, 2px -2px 0px black, 2px 2px 0px black, -2px 0px 0px black, 2px 0px 0px black, 0px -2px 0px black, 0px 2px 0px black, 3px 3px 0px rgba(0,0,0,0.5)'
                          : '-2px -2px 0px white, -2px 2px 0px white, 2px -2px 0px white, 2px 2px 0px white, -2px 0px 0px white, 2px 0px 0px white, 0px -2px 0px white, 0px 2px 0px white, 3px 3px 0px rgba(255,255,255,0.5)',
                        WebkitTextStroke: '2px currentColor'
                      }}
                    >
                      {getGenderSymbol(currentWord.gender)}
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

                {genderCorrect && (
                  <button
                    onClick={generateNewWord}
                    className="mt-2 px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors text-sm"
                  >
                    Next Word
                  </button>
                )}
              </>
            )}
          </div>

          {/* Right Side - Tables */}
          <div className={`${isStage1 ? "w-1/2" : "w-full"} flex flex-col items-center justify-center`}>
              {/* Top Half Table (Singular) */}
              {(isStage1 || selectedNumber === "Sg") && (
                <div 
                  className={`bg-white rounded-lg shadow-lg overflow-hidden mb-4 w-full max-w-sm cursor-pointer ${
                    (isStage1 || isStage3) && hoveredTableNumber === "Sg" ? "outline outline-4 outline-blue-500" : ""
                  } hover:shadow-xl transition-shadow`}
                  onClick={() => (isStage1 || isStage3) && handleNumberClick("Sg")}
                  onMouseEnter={() => (isStage1 || isStage3) && setHoveredTableNumber("Sg")}
                  onMouseLeave={() => setHoveredTableNumber(null)}
                >
                  <table className="w-full border-collapse">
                    <tbody>
                      {cases.map((caseItem, index) => (
                        <tr
                          key={index}
                          className={`${
                            (isStage2 || isStage3) && selectedRow === index && stage2Correct
                              ? getCaseBgColor(currentWord?.case || "")
                              : isStage2 && hoveredRow === index
                              ? getCaseBgColor(getCaseByIndex(index))
                              : ""
                        } ${isStage3 ? "" : "cursor-pointer"}`}
                          onClick={() => isStage2 && handleRowClick(index)}
                          onMouseEnter={() => isStage2 && setHoveredRow(index)}
                          onMouseLeave={() => isStage2 && setHoveredRow(null)}
                        >
                          {[0, 1, 2].map((colIndex) => (
                            <td
                              key={colIndex}
                              className={`border border-gray-300 px-6 py-4 text-center h-16 w-24 ${isStage3 && selectedRow === index ? "cursor-pointer" : ""} text-lg font-semibold overflow-hidden`}
                              onClick={(e) => {
                                if (isStage3 && selectedRow === index) {
                                  e.stopPropagation();
                                  handleColumnClick(colIndex);
                                }
                              }}
                              onMouseEnter={() => isStage3 && selectedRow === index && setHoveredColumn(colIndex)}
                              onMouseLeave={() => isStage3 && selectedRow === index && setHoveredColumn(null)}
                            >
                              {isStage3 && selectedRow === index && (hoveredColumn === colIndex || (genderCorrect && selectedGender === ["M", "F", "N"][colIndex])) &&
                                getArticleByGenderAndCase(["M", "F", "N"][colIndex], getCaseByIndex(index), "Sg")?.form}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Bottom Half Table (Plural with Rounded Boxes) */}
              {(isStage1 || selectedNumber === "Pl") && (
                <div 
                  className={`rounded-lg p-3 w-full max-w-sm cursor-pointer ${
                    (isStage1 || isStage3) && hoveredTableNumber === "Pl" ? "outline outline-4 outline-blue-500" : ""
                  } hover:shadow-lg transition-shadow`}
                  onClick={() => (isStage1 || isStage3) && handleNumberClick("Pl")}
                  onMouseEnter={() => (isStage1 || isStage3) && setHoveredTableNumber("Pl")}
                  onMouseLeave={() => setHoveredTableNumber(null)}
                >
                  <div className="grid grid-rows-4 gap-2">
                    {cases.map((caseItem, index) => (
                      <div
                        key={index}
                        className={`grid grid-cols-3 gap-4 ${
                          (isStage2 || isStage3) && selectedRow === index && stage2Correct
                            ? getCaseBgColor(currentWord?.case || "")
                            : isStage2 && hoveredRow === index
                            ? getCaseBgColor(getCaseByIndex(index))
                            : ""
                        } rounded-lg p-2 ${isStage3 ? "" : "cursor-pointer"}`}
                        onClick={() => isStage2 && handleRowClick(index)}
                        onMouseEnter={() => isStage2 && setHoveredRow(index)}
                        onMouseLeave={() => isStage2 && setHoveredRow(null)}
                      >
                        {[0, 1, 2].map((colIndex) => (
                          <div
                            key={colIndex}
                            className={`bg-gray-50 border-2 border-gray-300 rounded-lg h-16 w-24 ${isStage3 && selectedRow === index ? "cursor-pointer" : ""} flex items-center justify-center text-lg font-semibold overflow-hidden`}
                            onClick={(e) => {
                              if (isStage3 && selectedRow === index) {
                                e.stopPropagation();
                                handleColumnClick(colIndex);
                              }
                            }}
                            onMouseEnter={() => isStage3 && selectedRow === index && setHoveredColumn(colIndex)}
                            onMouseLeave={() => isStage3 && selectedRow === index && setHoveredColumn(null)}
                          >
                            {isStage3 && selectedRow === index && (hoveredColumn === colIndex || (genderCorrect && selectedGender === ["M", "F", "N"][colIndex])) &&
                              getArticleByGenderAndCase(["M", "F", "N"][colIndex], getCaseByIndex(index), "Pl")?.form}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
        </div>

        {/* Building Text Box */}
        {stage1Correct && (
          <div className="mt-8 px-4 text-center">
            <div className="inline-block bg-gray-100 rounded-lg px-6 py-3 shadow-md">
              <p className="text-lg font-semibold text-gray-800">
                {selectedNumber === "Sg" ? "Singular" : "Plural"} + {stage2Correct ? currentWord?.case : "?"} + {genderCorrect ? (selectedGender === "M" ? "Masculine" : selectedGender === "F" ? "Feminine" : "Neuter") : "?"} = {genderCorrect ? getArticleByGenderAndCase(selectedGender || currentWord?.gender || "", currentWord?.case || "", selectedNumber || "")?.form : "?"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
