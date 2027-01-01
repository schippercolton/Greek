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
        ? "btn-gold"
        : "btn-stone";
    }

    // After answering
    if (isSelected) {
      return isCorrect
        ? "btn-laurel"
        : "btn-blood";
    }

    return "btn-stone opacity-60";
  };

  return (
    <button
      onClick={onClick}
      disabled={isAnswered}
      className={`
        btn px-6 py-3 font-semibold text-2xl
        ${getButtonStyle()}
        ${isAnswered ? "cursor-not-allowed" : "cursor-pointer"}
      `}
    >
      {option}
    </button>
  );
};
