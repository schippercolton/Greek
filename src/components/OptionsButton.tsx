import React from "react";

interface OptionsButtonProps {
  option: string;
  isSelected: boolean;
  isAnswered: boolean;
  isCorrect: boolean;
  onClick: () => void;
}

export const OptionsButton: React.FC<OptionsButtonProps> = ({
  option,
  isSelected,
  isAnswered,
  isCorrect,
  onClick,
}) => {
  const getButtonStyle = () => {
    if (!isAnswered) {
      return isSelected
        ? "bg-blue-500 text-white border-2 border-blue-700"
        : "bg-white text-black border-2 border-gray-300 hover:border-blue-500 hover:bg-blue-50";
    }

    // After answering
    if (isSelected) {
      return isCorrect
        ? "bg-green-500 text-white border-2 border-green-700"
        : "bg-red-500 text-white border-2 border-red-700";
    }

    return "bg-white text-black border-2 border-gray-300 opacity-60";
  };

  return (
    <button
      onClick={onClick}
      disabled={isAnswered}
      className={`
        px-6 py-3 rounded-lg font-semibold text-lg
        transition-all duration-200
        ${getButtonStyle()}
        ${isAnswered ? "cursor-not-allowed" : "cursor-pointer"}
      `}
    >
      {option}
    </button>
  );
};
