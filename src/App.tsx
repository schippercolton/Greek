import React from 'react'
import { Home } from './components/Home'
import { Game } from './components/Game'
import { Learn } from './components/Learn'
import { ErrorBoundary } from './components/ErrorBoundary'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = React.useState<'home' | 'learn' | 'game'>('home')

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 flex flex-col">
      <ErrorBoundary>
        {/* Tab Navigation */}
        <div className="bg-white border-b border-gray-300 sticky top-0 z-10">
          <div className="max-w-2xl mx-auto px-4 flex gap-4">
            <button
              onClick={() => setActiveTab('home')}
              className={`py-4 px-6 font-semibold text-lg transition-colors ${
                activeTab === 'home'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => setActiveTab('learn')}
              className={`py-4 px-6 font-semibold text-lg transition-colors ${
                activeTab === 'learn'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Learn
            </button>
            <button
              onClick={() => setActiveTab('game')}
              className={`py-4 px-6 font-semibold text-lg transition-colors ${
                activeTab === 'game'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Quiz
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="pt-4">
          {activeTab === 'home' && <Home />}
          {activeTab === 'learn' && <Learn />}
          {activeTab === 'game' && <Game />}
        </div>
      </ErrorBoundary>
    </div>
  )
}

export default App
