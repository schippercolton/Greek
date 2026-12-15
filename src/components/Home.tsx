import React from "react";

export const Home: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center py-10">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md text-center">
        <h1 className="text-5xl font-bold text-gray-800 mb-6 select-none">
          Welcome to my Greek Website!
        </h1>
        <p className="text-gray-600 text-lg select-none">
          For any questions of how it works, just shoot me a text at (920) - 858 - 8852
        </p>
      </div>
    </div>
  );
};
