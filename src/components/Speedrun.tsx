import React, { useState, useEffect } from "react";
import { articles } from "../data/articles";
import type { Article } from "../types";

const animationStyle = `
  @keyframes scaleArticle {
    0% { transform: scale(1); }
    50% { transform: scale(1.1); }
    100% { transform: scale(1); }
  }
  .article-pulse {
    animation: scaleArticle 0.4s ease-in-out;
  }
`;

export const Speedrun: React.FC = () => {
  const [currentArticle, setCurrentArticle] = useState<Article | null>(null);
  const [previousArticle, setPreviousArticle] = useState<Article | null>(null);
  const [isStarted, setIsStarted] = useState(false);
  const [showError, setShowError] = useState(false);
  const [playAnimation, setPlayAnimation] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [times, setTimes] = useState<number[]>([]);
  const [lastClickTime, setLastClickTime] = useState(Date.now());
  const [showSettings, setShowSettings] = useState(true);
  
  // Settings state
  const [selectedNumbers, setSelectedNumbers] = useState<Set<string>>(new Set(["Sg", "Pl"]));
  const [selectedCases, setSelectedCases] = useState<Set<string>>(new Set(["Nominative", "Genitive", "Dative", "Accusative"]));
  const [selectedGenders, setSelectedGenders] = useState<Set<string>>(new Set(["M", "F", "N"]));

  const getFilteredArticles = () => {
    return articles.filter(
      (a) => 
        selectedNumbers.has(a.number) &&
        selectedCases.has(a.case) &&
        selectedGenders.has(a.gender)
    );
  };

  const generateNewArticle = () => {
    setPlayAnimation(true);
    const filteredArticles = getFilteredArticles();
    
    if (filteredArticles.length === 0) return; // Guard against empty filter
    
    let randomArticle = filteredArticles[Math.floor(Math.random() * filteredArticles.length)];
    
    // Make sure we don't repeat the same article
    while (randomArticle.form === currentArticle?.form && filteredArticles.length > 1) {
      randomArticle = filteredArticles[Math.floor(Math.random() * filteredArticles.length)];
    }
    
    setPreviousArticle(currentArticle);
    setCurrentArticle(randomArticle);
    setElapsedTime(0);
    setLastClickTime(Date.now());
  };

  useEffect(() => {
    if (playAnimation) {
      const timer = setTimeout(() => setPlayAnimation(false), 400);
      return () => clearTimeout(timer);
    }
  }, [playAnimation]);

  // Timer effect - update elapsed time every 10ms
  useEffect(() => {
    if (!isStarted || !currentArticle) return;
    
    const interval = setInterval(() => {
      const now = Date.now();
      const elapsed = Math.floor((now - lastClickTime) / 1000 * 100) / 100; // 2 decimal places
      setElapsedTime(elapsed);
    }, 10);
    
    return () => clearInterval(interval);
  }, [isStarted, lastClickTime, currentArticle]);

  const handleArticleClick = (clickedArticle: Article) => {
    if (currentArticle && clickedArticle.form === currentArticle.form) {
      // Correct answer - record time and generate new article
      const newTimes = [...times, elapsedTime];
      setTimes(newTimes);
      generateNewArticle();
    } else {
      // Incorrect answer - show error
      setShowError(true);
      setTimeout(() => setShowError(false), 500);
    }
  };

  const handleStart = () => {
    setShowSettings(false);
    setIsStarted(true);
    setTimes([]);
    setElapsedTime(0);
    setLastClickTime(Date.now());
    generateNewArticle();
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

  const getGenderShadow = (gender: string): string => {
    if (gender === "M") {
      return "-2px -2px 0px black, -2px 2px 0px black, 2px -2px 0px black, 2px 2px 0px black, -2px 0px 0px black, 2px 0px 0px black, 0px -2px 0px black, 0px 2px 0px black, 3px 3px 0px rgba(0,0,0,0.5)";
    } else if (gender === "F") {
      return "-2px -2px 0px black, -2px 2px 0px black, 2px -2px 0px black, 2px 2px 0px black, -2px 0px 0px black, 2px 0px 0px black, 0px -2px 0px black, 0px 2px 0px black, 3px 3px 0px rgba(0,0,0,0.5)";
    } else {
      return "-2px -2px 0px white, -2px 2px 0px white, 2px -2px 0px white, 2px 2px 0px white, -2px 0px 0px white, 2px 0px 0px white, 0px -2px 0px white, 0px 2px 0px white, 3px 3px 0px rgba(255,255,255,0.5)";
    }
  };

  if (showSettings) {
    const toggleNumber = (num: string) => {
      const newSet = new Set(selectedNumbers);
      if (newSet.has(num)) {
        newSet.delete(num);
      } else {
        newSet.add(num);
      }
      setSelectedNumbers(newSet);
    };

    const toggleCase = (caseType: string) => {
      const newSet = new Set(selectedCases);
      if (newSet.has(caseType)) {
        newSet.delete(caseType);
      } else {
        newSet.add(caseType);
      }
      setSelectedCases(newSet);
    };

    const toggleGender = (gender: string) => {
      const newSet = new Set(selectedGenders);
      if (newSet.has(gender)) {
        newSet.delete(gender);
      } else {
        newSet.add(gender);
      }
      setSelectedGenders(newSet);
    };

    const isValid = selectedNumbers.size > 0 && selectedCases.size > 0 && selectedGenders.size > 0;

    return (
      <>
        <style>{animationStyle}</style>
        <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 py-10">
          <div className="max-w-2xl mx-auto px-4">
            <h1 className="text-4xl font-bold text-gray-800 mb-8 text-center">
              Speedrun Settings
            </h1>
            
            <div className="bg-white rounded-lg shadow-lg p-8">
              <p className="text-lg text-gray-700 mb-8">
                Choose which articles you'd like to practice with:
              </p>

              {/* Numbers Section */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Number</h2>
                <div className="flex gap-4">
                  {["Sg", "Pl"].map((num) => (
                    <button
                      key={num}
                      onClick={() => toggleNumber(num)}
                      className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                        selectedNumbers.has(num)
                          ? "bg-blue-500 text-white"
                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      }`}
                    >
                      {num === "Sg" ? "Singular" : "Plural"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cases Section */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Cases</h2>
                <div className="grid grid-cols-2 gap-4">
                  {["Nominative", "Genitive", "Dative", "Accusative"].map((caseType) => (
                    <button
                      key={caseType}
                      onClick={() => toggleCase(caseType)}
                      className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                        selectedCases.has(caseType)
                          ? "bg-blue-500 text-white"
                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      }`}
                    >
                      {caseType}
                    </button>
                  ))}
                </div>
              </div>

              {/* Genders Section */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Genders</h2>
                <div className="flex gap-4">
                  {["M", "F", "N"].map((gender) => {
                    const genderName = gender === "M" ? "Masculine" : gender === "F" ? "Feminine" : "Neuter";
                    return (
                      <button
                        key={gender}
                        onClick={() => toggleGender(gender)}
                        className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                          selectedGenders.has(gender)
                            ? "bg-blue-500 text-white"
                            : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                        }`}
                      >
                        {genderName}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="text-center">
                <button 
                  onClick={handleStart}
                  disabled={!isValid}
                  className={`px-8 py-3 rounded-lg font-semibold transition-colors ${
                    isValid
                      ? "bg-green-500 text-white hover:bg-green-600"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  Start Speedrun
                </button>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (!isStarted) {
    return (
      <>
        <style>{animationStyle}</style>
        <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 py-10">
        <div className="max-w-2xl mx-auto px-4">
          <h1 className="text-4xl font-bold text-gray-800 mb-8 text-center">
            Speedrun Mode
          </h1>
          
          <div className="bg-white rounded-lg shadow-lg p-8">
            <p className="text-lg text-gray-700 mb-6">
              Challenge yourself to answer as many articles as you can in the fastest time possible. The box on the left will show you the article information through visual clues: shape indicates singular/plural, color indicates the case, and the symbol indicates the gender.
            </p>
            <div className="text-center">
              <button 
                onClick={() => setShowSettings(true)}
                className="px-8 py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors"
              >
                Configure & Start
              </button>
            </div>
          </div>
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
        <div className="flex gap-8 items-center justify-center">
          {/* Left Side - Article Display */}
          <div className="flex flex-col items-center justify-center gap-4">
            {currentArticle && (
              <div 
                className={`${getCardColor(currentArticle.case)} ${currentArticle.number === "Pl" ? "rounded-full" : "rounded-none"} px-8 py-6 shadow-lg flex items-center justify-center ${playAnimation ? 'article-pulse' : ''}`}
                style={{ minHeight: '200px', height: '200px' }}
              >
                <div 
                  className={`text-9xl font-black ${getGenderTextColor(currentArticle.gender)} select-none`}
                  style={{
                    fontWeight: 900,
                    textShadow: getGenderShadow(currentArticle.gender),
                    WebkitTextStroke: '2px currentColor',
                    userSelect: 'none'
                  }}
                >
                  {getGenderSymbol(currentArticle.gender)}
                </div>
              </div>
            )}
            
            {/* Stats Display */}
            <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-xs text-center">
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-1">Current Time</p>
                <p className="text-3xl font-bold text-blue-600">{elapsedTime.toFixed(2)}s</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Average Time</p>
                <p className="text-2xl font-bold text-green-600">
                  {times.length > 0 ? (times.reduce((a, b) => a + b, 0) / times.length).toFixed(2) : '—'}s
                </p>
              </div>
            </div>
          </div>

          {/* Right Side - Tables */}
          <div className="flex flex-col items-center justify-center gap-4">
            {currentArticle && (
              <>
                {/* Singular Table */}
                {selectedNumbers.has("Sg") && (
                  <div className="bg-white rounded-lg shadow-lg overflow-hidden w-full max-w-sm select-none">
                    <table className="w-full border-collapse select-none" style={{ userSelect: 'none' }}>
                      <tbody>
                        {["Nominative", "Genitive", "Dative", "Accusative"].map((caseType, index) => (
                          selectedCases.has(caseType) && (
                            <tr key={index}>
                              {["M", "F", "N"].map((gender) => (
                                selectedGenders.has(gender) && (
                                  <td
                                    key={gender}
                                    className={`border border-gray-300 px-6 py-4 text-center h-16 w-24 text-lg font-semibold cursor-pointer hover:bg-gray-300 transition-colors ${showError ? "bg-red-500" : ""}`}
                                    onClick={() => {
                                      const article = articles.find(
                                        (a) =>
                                          a.case === caseType &&
                                          a.gender === gender &&
                                          a.number === "Sg"
                                      );
                                      article && handleArticleClick(article);
                                    }}
                                  >
                                    {articles.find(
                                      (a) =>
                                        a.case === caseType &&
                                        a.gender === gender &&
                                        a.number === "Sg"
                                    )?.form || ""}
                                  </td>
                                )
                              ))}
                            </tr>
                          )
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Plural Grid */}
                {selectedNumbers.has("Pl") && (
                  <div className="rounded-lg w-full max-w-sm select-none" style={{ height: 'auto' }}>
                    <div className="grid grid-rows-4 gap-0" style={{ userSelect: 'none' }}>
                      {["Nominative", "Genitive", "Dative", "Accusative"].map((caseType, index) => (
                        selectedCases.has(caseType) && (
                          <div key={index} className="grid grid-cols-3 gap-1" style={{ marginBottom: '-2.5rem', paddingBottom: '3rem' }}>
                            {["M", "F", "N"].map((gender) => (
                              selectedGenders.has(gender) && (
                                <div
                                  key={gender}
                                  className={`bg-gray-50 border-2 border-gray-300 rounded-lg h-16 w-24 flex items-center justify-center text-lg font-semibold cursor-pointer hover:bg-gray-300 transition-colors ${showError ? "bg-red-500" : ""}`}
                                  onClick={() => {
                                    const article = articles.find(
                                      (a) =>
                                        a.case === caseType &&
                                        a.gender === gender &&
                                        a.number === "Pl"
                                    );
                                    article && handleArticleClick(article);
                                  }}
                                >
                                  {articles.find(
                                    (a) =>
                                      a.case === caseType &&
                                      a.gender === gender &&
                                      a.number === "Pl"
                                  )?.form || ""}
                                </div>
                              )
                            ))}
                          </div>
                        )
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      </div>
    </>
  );
};
