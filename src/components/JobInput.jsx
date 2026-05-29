import React, { useState } from 'react'

export default function JobInput({
  onSubmit,
  loading,
  apiKey,
  onSaveApiKey,
  anthropicApiKey,
  onSaveAnthropicApiKey
}) {
  const [jd, setJd] = useState('')
  const [showSettings, setShowSettings] = useState(!apiKey || !anthropicApiKey)
  const [tempKey, setTempKey] = useState(apiKey)
  const [tempAnthropicKey, setTempAnthropicKey] = useState(anthropicApiKey)

  const wordCount = jd.trim() === '' ? 0 : jd.trim().split(/\s+/).length

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!apiKey) {
      setShowSettings(true)
      return
    }
    if (jd.trim().length < 50) {
      alert('Please enter a longer job description (at least 50 characters) to optimize effectively.')
      return
    }
    onSubmit(jd)
  }

  const handleSaveKeys = (e) => {
    e.preventDefault()
    onSaveApiKey(tempKey)
    onSaveAnthropicApiKey(tempAnthropicKey)
    setShowSettings(false)
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Settings Block */}
      <div className="glassmorphic rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl overflow-hidden transition-all duration-300">
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-800/40 transition-colors"
        >
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${(apiKey && anthropicApiKey) ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-slate-100">API Key Credentials</h3>
              <p className="text-xs text-slate-400">
                {apiKey && anthropicApiKey ? 'API Credentials configured and ready' : 'Configure Gemini & Anthropic keys to unlock all features'}
              </p>
            </div>
          </div>
          <span className="text-slate-400">
            {showSettings ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            )}
          </span>
        </button>

        {showSettings && (
          <div className="px-6 pb-6 pt-2 border-t border-slate-800 bg-slate-950/40 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="apiKeyInput" className="text-xs font-semibold uppercase tracking-wider text-slate-400">Gemini API Key</label>
                <input
                  id="apiKeyInput"
                  type="password"
                  value={tempKey || ''}
                  onChange={(e) => setTempKey(e.target.value)}
                  placeholder="Paste Gemini key..."
                  className="w-full px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors text-xs"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="anthropicApiKeyInput" className="text-xs font-semibold uppercase tracking-wider text-slate-400">Anthropic API Key</label>
                <input
                  id="anthropicApiKeyInput"
                  type="password"
                  value={tempAnthropicKey || ''}
                  onChange={(e) => setTempAnthropicKey(e.target.value)}
                  placeholder="Paste Anthropic key..."
                  className="w-full px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors text-xs"
                />
              </div>
            </div>
            <div className="flex justify-between items-center pt-2">
              <p className="text-[10px] text-slate-500 max-w-lg">
                Your keys are stored securely inside your browser's local storage and are sent directly to the respective API proxy endpoints.
              </p>
              <button
                onClick={handleSaveKeys}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white text-xs font-semibold rounded-lg transition duration-200 cursor-pointer"
              >
                Save Credentials
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Job Input Block */}
      <form onSubmit={handleSubmit} className="glassmorphic rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl p-6 space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label htmlFor="jdInput" className="font-semibold text-slate-100 text-lg">Job Description</label>
            <span className="text-xs text-slate-400 font-mono bg-slate-800 px-2.5 py-1 rounded-full">
              {wordCount} words
            </span>
          </div>
          <p className="text-sm text-slate-400">
            Paste the requirements, key qualifications, or complete job posting below. Gemini will analyze the terms to optimize your resume.
          </p>
        </div>

        <div className="relative group">
          <textarea
            id="jdInput"
            rows={10}
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            disabled={loading}
            placeholder="Paste Job Description here (e.g. Acme Corp seeking Senior React Developer with experience in distributed system streaming, Apache Kafka, serverless, and robust CI/CD)..."
            className="w-full p-5 bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none font-sans leading-relaxed resize-y transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          />
          {jd.trim() === '' && (
            <button
              type="button"
              onClick={async () => {
                const text = await navigator.clipboard.readText().catch(() => '')
                if (text) setJd(text)
              }}
              className="absolute right-4 bottom-4 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 rounded-lg flex items-center space-x-1.5 transition active:scale-95 cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <span>Quick Paste</span>
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <div className="flex items-center space-x-2 text-slate-400 text-xs">
            <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Honesty Guarantee: The AI rephrases and reorders data without inventing roles.</span>
          </div>

          <button
            type="submit"
            disabled={loading || !jd.trim()}
            className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold flex items-center justify-center space-x-2.5 transition duration-300 select-none shadow-lg shadow-indigo-600/20 active:scale-98 cursor-pointer ${
              loading || !jd.trim()
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-indigo-600 text-white hover:bg-indigo-500 hover:-translate-y-0.5'
            }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Analyzing and Tailoring...</span>
              </>
            ) : (
              <>
                <span>Tailor My Resume</span>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
