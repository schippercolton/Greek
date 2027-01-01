import React from 'react'
import { Home } from './components/Home'
import { Game } from './components/Game'
import { GameDragAndDrop } from './components/GameDragAndDrop'
import { Learn } from './components/Learn'
import { Speedrun } from './components/Speedrun'
import { FirstDeclensionLearn } from './components/FirstDeclensionLearn'
import { FirstDeclensionGame } from './components/FirstDeclensionGame'
import { OmegaVerbsLearn } from './components/OmegaVerbsLearn'
import { OmegaVerbsGame } from './components/OmegaVerbsGame'
import { VocabLearn } from './components/VocabLearn'
import { ErrorBoundary } from './components/ErrorBoundary'
import './App.css'

type ActiveTab = 'home' | 'learn' | 'game' | 'gamedrag' | 'speedrun' | 'firstDeclLearn' | 'firstDeclGame' | 'omegaVerbLearn' | 'omegaVerbGame' | 'vocab'

function App() {
  const [activeTab, setActiveTab] = React.useState<ActiveTab>('home')
  const [openDropdown, setOpenDropdown] = React.useState<string | null>(null)

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 flex flex-col">
      <ErrorBoundary>
        {/* Tab Navigation */}
        <div className="bg-white border-b border-gray-300 sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-4 flex gap-4">
            <button
              onClick={() => setActiveTab('home')}
              className={`py-4 px-6 font-semibold text-lg transition-colors select-none ${
                activeTab === 'home'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Home
            </button>

            {/* Article Chart Dropdown */}
            <div className="relative">
              <button
                onClick={() => setOpenDropdown(openDropdown === 'articles' ? null : 'articles')}
                className={`py-4 px-6 font-semibold text-lg transition-colors select-none flex items-center gap-2 ${
                  ['learn', 'game', 'gamedrag', 'speedrun'].includes(activeTab)
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Article Chart
                <svg
                  className={`w-4 h-4 transition-transform ${openDropdown === 'articles' ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </button>
              {openDropdown === 'articles' && (
                <div className="absolute top-full left-0 mt-0 bg-white border border-gray-300 rounded-b-lg shadow-lg">
                  <button
                    onClick={() => {
                      setActiveTab('learn')
                      setOpenDropdown(null)
                    }}
                    className="block w-full text-left px-6 py-3 text-gray-700 hover:bg-blue-50 select-none"
                  >
                    Learn
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('gamedrag')
                      setOpenDropdown(null)
                    }}
                    className="block w-full text-left px-6 py-3 text-gray-700 hover:bg-blue-50 border-t border-gray-200 select-none"
                  >
                    Game
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('game')
                      setOpenDropdown(null)
                    }}
                    className="block w-full text-left px-6 py-3 text-gray-700 hover:bg-blue-50 border-t border-gray-200 select-none"
                  >
                    Quiz
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('speedrun')
                      setOpenDropdown(null)
                    }}
                    className="block w-full text-left px-6 py-3 text-gray-700 hover:bg-blue-50 border-t border-gray-200 select-none"
                  >
                    Speedrun
                  </button>
                </div>
              )}
            </div>

            {/* 1st Declension Dropdown */}
            <div className="relative">
              <button
                onClick={() => setOpenDropdown(openDropdown === 'firstDecl' ? null : 'firstDecl')}
                className={`py-4 px-6 font-semibold text-lg transition-colors select-none flex items-center gap-2 ${
                  ['firstDeclLearn', 'firstDeclGame'].includes(activeTab)
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                1st Declension
                <svg
                  className={`w-4 h-4 transition-transform ${openDropdown === 'firstDecl' ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </button>
              {openDropdown === 'firstDecl' && (
                <div className="absolute top-full left-0 mt-0 bg-white border border-gray-300 rounded-b-lg shadow-lg">
                  <button
                    onClick={() => {
                      setActiveTab('firstDeclLearn')
                      setOpenDropdown(null)
                    }}
                    className="block w-full text-left px-6 py-3 text-gray-700 hover:bg-blue-50 select-none"
                  >
                    Learn
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('firstDeclGame')
                      setOpenDropdown(null)
                    }}
                    className="block w-full text-left px-6 py-3 text-gray-700 hover:bg-blue-50 border-t border-gray-200 select-none"
                  >
                    Game
                  </button>
                </div>
              )}
            </div>

            {/* Omega Verbs Dropdown */}
            <div className="relative">
              <button
                onClick={() => setOpenDropdown(openDropdown === 'omegaVerb' ? null : 'omegaVerb')}
                className={`py-4 px-6 font-semibold text-lg transition-colors select-none flex items-center gap-2 ${
                  ['omegaVerbLearn', 'omegaVerbGame'].includes(activeTab)
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Omega Verbs
                <svg
                  className={`w-4 h-4 transition-transform ${openDropdown === 'omegaVerb' ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </button>
              {openDropdown === 'omegaVerb' && (
                <div className="absolute top-full left-0 mt-0 bg-white border border-gray-300 rounded-b-lg shadow-lg">
                  <button
                    onClick={() => {
                      setActiveTab('omegaVerbLearn')
                      setOpenDropdown(null)
                    }}
                    className="block w-full text-left px-6 py-3 text-gray-700 hover:bg-blue-50 select-none"
                  >
                    Learn
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('omegaVerbGame')
                      setOpenDropdown(null)
                    }}
                    className="block w-full text-left px-6 py-3 text-gray-700 hover:bg-blue-50 border-t border-gray-200 select-none"
                  >
                    Game
                  </button>
                </div>
              )}
            </div>

            {/* Vocab Button */}
            <button
              onClick={() => setActiveTab('vocab')}
              className={`py-4 px-6 font-semibold text-lg transition-colors select-none ${
                activeTab === 'vocab'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Vocab
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="pt-4">
          {activeTab === 'home' && <Home />}
          {activeTab === 'learn' && <Learn />}
          {activeTab === 'game' && <Game />}
          {activeTab === 'gamedrag' && <GameDragAndDrop />}
          {activeTab === 'speedrun' && <Speedrun />}
          {activeTab === 'firstDeclLearn' && <FirstDeclensionLearn />}
          {activeTab === 'firstDeclGame' && <FirstDeclensionGame />}
          {activeTab === 'omegaVerbLearn' && <OmegaVerbsLearn />}
          {activeTab === 'omegaVerbGame' && <OmegaVerbsGame />}
          {activeTab === 'vocab' && <VocabLearn />}
        </div>
      </ErrorBoundary>
    </div>
  )
}

export default App
