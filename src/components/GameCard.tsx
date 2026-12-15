import React from "react";
import type { Case, Gender, Number } from "../types";

interface GameCardProps {
  caseType: Case;
  number: Number;
  gender: Gender;
  categoryLabel: string;
  isAnswered: boolean;
  correctForm: string;
}

export const GameCard: React.FC<GameCardProps> = ({
  caseType,
  number,
  gender,
  categoryLabel,
  isAnswered,
  correctForm,
}) => {
  // Determine color based on case
  const getCardColor = () => {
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

  // Determine shape based on number
  const getCardShape = () => {
    return number === "Sg" ? "rounded-none" : "rounded-full";
  };

  // Determine text color based on case
  const getTextColor = () => {
    return caseType === "Genitive" ? "text-black" : "text-white";
  };

  // Get gender symbol
  const getGenderSymbol = (genderType: Gender): string => {
    switch (genderType) {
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

  // Get gender color
  const getGenderColor = (genderType: Gender): string => {
    switch (genderType) {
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

  // Get gender text shadow
  const getGenderShadow = (genderType: Gender): string => {
    if (genderType === "M") {
      return "-2px -2px 0px black, -2px 2px 0px black, 2px -2px 0px black, 2px 2px 0px black, -2px 0px 0px black, 2px 0px 0px black, 0px -2px 0px black, 0px 2px 0px black, 3px 3px 0px rgba(0,0,0,0.5)";
    } else if (genderType === "F") {
      return "-2px -2px 0px black, -2px 2px 0px black, 2px -2px 0px black, 2px 2px 0px black, -2px 0px 0px black, 2px 0px 0px black, 0px -2px 0px black, 0px 2px 0px black, 3px 3px 0px rgba(0,0,0,0.5)";
    } else {
      return "-2px -2px 0px white, -2px 2px 0px white, 2px -2px 0px white, 2px 2px 0px white, -2px 0px 0px white, 2px 0px 0px white, 0px -2px 0px white, 0px 2px 0px white, 3px 3px 0px rgba(255,255,255,0.5)";
    }
  };

  return (
    <div
      className={`
        w-80 h-64 flex flex-col items-center justify-center
        ${getCardColor()} ${getCardShape()}
        shadow-lg ${getTextColor()} font-bold text-lg
      `}
    >
      <div className="text-center px-4 flex flex-col items-center justify-center">
        <p className="text-sm font-semibold mb-4">{categoryLabel}</p>
        {isAnswered ? (
          <p className="text-7xl">{correctForm}</p>
        ) : (
          <div 
            className={`text-9xl font-black ${getGenderColor(gender)}`}
            style={{
              fontWeight: 900,
              textShadow: getGenderShadow(gender),
              WebkitTextStroke: '2px currentColor'
            }}
          >
            {getGenderSymbol(gender)}
          </div>
        )}
      </div>
    </div>
  );
};
