import React from "react";

export const Home: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 py-10">
      <div className="max-w-2xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-gray-800 mb-8 text-center">
          Attic Greek Articles
        </h1>

        <div className="space-y-6">
          <p className="text-lg text-gray-700 leading-relaxed bg-white rounded-lg p-6 shadow-md">
            The Learn Tab is designed to get you very familiar with the chart for the definite articles. I have color-coded the cases to help remember which row each case is in. You will also notice the card is rounded for plural articles and boxed for singular.
          </p>

          <p className="text-lg text-gray-700 leading-relaxed bg-white rounded-lg p-6 shadow-md">
            The Quiz Tab has a card with the same memory clues in the Learn Tab. You simply have to select the correct article.
          </p>
        </div>
      </div>
    </div>
  );
};
