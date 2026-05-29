import React, { useState, useEffect } from 'react'
import { resumeData as backendResume, aiResumeData } from './data/resumeData'
import { useResumeAI, convertResumeToText } from './hooks/useResumeAI'
import { atsScore } from './utils/atsScorer'
import JobInput from './components/JobInput'
import DiffPanel from './components/DiffPanel'
import ReviewFlow from './components/ReviewFlow'
import AtsScore from './components/AtsScore'
import VersionHistory from './components/VersionHistory'
import ResumePdf from './pdf/ResumePdf'

export default function App() {
  const [selectedResume, setSelectedResume] = useState(null)
  
  const {
    status,
    setStatus,
    tailoredData,
    setTailoredData,
    jobDescription,
    addedKeywords,
    errorMsg,
    apiKey,
    saveApiKey,
    anthropicApiKey,
    saveAnthropicApiKey,
    optimizeResume,
    approve,
    reject,
    updateSection
  } = useResumeAI(selectedResume || backendResume)

  const [currentVersionId, setCurrentVersionId] = useState(null)

  // Claude Optimization States
  const [claudeOptimizedResume, setClaudeOptimizedResume] = useState('')
  const [claudeScore, setClaudeScore] = useState(0)
  const [claudeMatched, setClaudeMatched] = useState([])
  const [claudeMissing, setClaudeMissing] = useState([])
  const [isClaudeLoading, setIsClaudeLoading] = useState(false)
  const [showClaudeModal, setShowClaudeModal] = useState(false)
  
  // Calculate live ATS scores dynamically
  const { score, matched, missing } = atsScore(tailoredData || selectedResume || backendResume, jobDescription)

  // Save current approved version into localStorage
  const handleSaveToHistory = () => {
    if (!tailoredData) return
    
    // Check if this version is already saved to avoid duplicates
    if (currentVersionId) return

    const timestamp = Date.now()
    const mainJob = tailoredData.experience?.[0] || { company: 'Tailored', title: 'Resume' }
    const company = mainJob.company
    const title = mainJob.title
    
    const newVersion = {
      title,
      company,
      timestamp,
      score,
      resume: tailoredData
    }

    const key = `ats-resume-${timestamp}`
    localStorage.setItem(key, JSON.stringify(newVersion))
    setCurrentVersionId(key)

    // Trigger a storage event to alert our VersionHistory component to reload
    window.dispatchEvent(new Event('storage'))
  }

  // Load a historic version back into App state
  const handleLoadHistoryVersion = (historyItem) => {
    setTailoredData(historyItem.resume)
    setCurrentVersionId(historyItem.id)
    setStatus('done')
  }

  const handleStartNew = () => {
    reject()
    setCurrentVersionId(null)
  }

  // Function to call Anthropic Claude API for 100% ATS score
  const handleClaudeOptimize = async () => {
    if (!anthropicApiKey) {
      alert('Please configure your Anthropic API Key in the settings block first.')
      return
    }

    setIsClaudeLoading(true)
    
    const selectedResumeText = convertResumeToText(tailoredData || selectedResume || backendResume)
    
    const systemPrompt = "You are an expert resume writer and ATS optimization specialist. You will receive a resume and a job description. Your task is to rewrite the resume to naturally incorporate all missing keywords from the job description without fabricating experience. Preserve all facts, dates, and company names. Return only the full rewritten resume text, no explanations."
    
    const userPrompt = `RESUME:\n${selectedResumeText}\n\nJOB DESCRIPTION:\n${jobDescription}\n\nMISSING KEYWORDS TO INCORPORATE:\n${missing.join(', ')}\n\nRewrite the resume so it naturally includes all missing keywords above. Do not add fake experience. Return the full resume text only.`

    try {
      const payload = {
        model: "claude-sonnet-4-20250514",
        max_tokens: 4000,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: userPrompt
          }
        ]
      }

      let response = await fetch('/api/anthropic/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': anthropicApiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-danger-out-of-band-cors': 'true'
        },
        body: JSON.stringify(payload)
      })

      // Fallback to direct public endpoint if Vite proxy is bypassed
      if (!response.ok) {
        response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': anthropicApiKey,
            'anthropic-version': '2023-06-01',
            'anthropic-danger-out-of-band-cors': 'true'
          },
          body: JSON.stringify(payload)
        })
      }

      // Try older model fallback if the new model name returns an error
      if (!response.ok) {
        payload.model = "claude-3-5-sonnet-20241022"
        response = await fetch('/api/anthropic/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': anthropicApiKey,
            'anthropic-version': '2023-06-01',
            'anthropic-danger-out-of-band-cors': 'true'
          },
          body: JSON.stringify(payload)
        })
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData?.error?.message || `Anthropic API request failed with status ${response.status}`)
      }

      const data = await response.json()
      const textResult = data?.content?.[0]?.text

      if (!textResult) {
        throw new Error('Claude API did not return any text content.')
      }

      setClaudeOptimizedResume(textResult)

      // Re-run ATS scoring on the Claude-rewritten plain text
      const newScoreData = atsScore(textResult, jobDescription)
      setClaudeScore(newScoreData.score)
      setClaudeMatched(newScoreData.matched)
      setClaudeMissing(newScoreData.missing)
      
      setShowClaudeModal(true)

    } catch (err) {
      console.error('Claude Optimization Error:', err)
      alert(`Claude Optimization Failed: ${err.message}`)
    } finally {
      setIsClaudeLoading(false)
    }
  }

  // Visual selector on initial load
  if (!selectedResume) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 font-sans">
        <div className="max-w-3xl w-full glassmorphic border border-slate-900 bg-slate-900/60 backdrop-blur-2xl p-8 rounded-3xl shadow-2xl space-y-8 text-center animate-fade-in relative overflow-hidden">
          {/* Top glowing radial flare */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="space-y-3">
            <div className="inline-block bg-gradient-to-tr from-indigo-650 to-violet-500 p-3 rounded-2xl text-white shadow-xl shadow-indigo-650/15">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h2 className="text-3xl font-black font-outfit text-white tracking-tight sm:text-4xl uppercase">
              Resumify <span className="text-indigo-400">AI</span>
            </h2>
            <p className="text-slate-400 text-sm max-w-md mx-auto leading-relaxed">
              Select which resume profile you would like to tailor against your target job description.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            {/* Backend Option Card */}
            <button
              onClick={() => setSelectedResume(backendResume)}
              className="group text-left p-6 rounded-2xl bg-slate-950 border border-slate-800/80 hover:border-indigo-500/50 hover:bg-slate-950/80 transition duration-300 relative overflow-hidden cursor-pointer shadow-lg active:scale-98"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl group-hover:bg-indigo-500/10 transition duration-300" />
              <div className="space-y-4">
                <div className="p-2.5 bg-indigo-550/10 text-indigo-400 rounded-xl inline-block">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-7 8h.01" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-bold text-slate-100 text-base group-hover:text-indigo-300 transition duration-200">Senior Backend Engineer</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Corrected MERN & AWS architecture resume with fixed skills categories and verified date range formatting.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  <span className="text-[9px] font-bold px-2 py-0.5 bg-slate-900 border border-slate-850 rounded-full text-slate-400">Node.js</span>
                  <span className="text-[9px] font-bold px-2 py-0.5 bg-slate-900 border border-slate-850 rounded-full text-slate-400">Express</span>
                  <span className="text-[9px] font-bold px-2 py-0.5 bg-slate-900 border border-slate-850 rounded-full text-slate-400">AWS</span>
                </div>
              </div>
            </button>

            {/* AI Option Card */}
            <button
              onClick={() => setSelectedResume(aiResumeData)}
              className="group text-left p-6 rounded-2xl bg-slate-950 border border-slate-800/80 hover:border-violet-500/50 hover:bg-slate-950/80 transition duration-300 relative overflow-hidden cursor-pointer shadow-lg active:scale-98"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/5 rounded-full blur-xl group-hover:bg-violet-500/10 transition duration-300" />
              <div className="space-y-4">
                <div className="p-2.5 bg-violet-550/10 text-violet-400 rounded-xl inline-block">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 113.536 0V21h2v-2.757" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-bold text-slate-100 text-base group-hover:text-violet-300 transition duration-200">AI Engineer Resume</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    AI/LLM-focused resume containing systems work inside OpenAI, Claude, LangChain, vector databases, and multi-agents.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  <span className="text-[9px] font-bold px-2 py-0.5 bg-slate-900 border border-slate-850 rounded-full text-slate-400">LLM Systems</span>
                  <span className="text-[9px] font-bold px-2 py-0.5 bg-slate-900 border border-slate-850 rounded-full text-slate-400">Multi-Agent</span>
                  <span className="text-[9px] font-bold px-2 py-0.5 bg-slate-900 border border-slate-850 rounded-full text-slate-400">RAG</span>
                </div>
              </div>
            </button>
          </div>
          
          <div className="text-[10px] text-slate-500 border-t border-slate-900 pt-6">
            Both resumes will automatically render inside Yamini Kandrekula's 100% centered compact ATS PDF blueprint.
          </div>
        </div>
      </div>
    )
  }

  return (
    <div key={selectedResume.title} className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      
      {/* Dynamic Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30 px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-tr from-indigo-600 to-violet-500 p-2 rounded-xl text-white shadow-lg shadow-indigo-650/10">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight font-outfit text-white">RESUMIFY <span className="text-indigo-400">AI</span></h1>
              <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">Advanced ATS Optimization</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSelectedResume(null)}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-xs rounded-lg border border-slate-800 transition duration-200 cursor-pointer"
            >
              ? Change Profile
            </button>
            {status !== 'idle' && status !== 'analyzing' && (
              <button
                onClick={handleStartNew}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-xs rounded-lg border border-slate-800 transition duration-200 cursor-pointer"
              >
                Tailor New Role
              </button>
            )}
            <span className="text-xs font-semibold px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full">
              {selectedResume.title.includes('AI') ? 'AI Profile Selected' : 'Backend Profile Selected'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-6 space-y-8">
        
        {/* Error notification */}
        {status === 'error' && errorMsg && (
          <div className="w-full max-w-4xl mx-auto p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start space-x-3 text-rose-400 text-sm animate-fade-in">
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div className="flex-1">
              <h5 className="font-bold mb-1">Configuration Required</h5>
              <p className="text-xs leading-relaxed text-rose-400/80">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* State Machine Renderer */}
        {/* 1. INPUT STAGE */}
        {(status === 'idle' || status === 'analyzing') && (
          <div className="space-y-8 animate-fade-in">
            <div className="text-center max-w-2xl mx-auto space-y-3 py-4">
              <h2 className="text-3xl font-extrabold font-outfit text-white tracking-tight sm:text-4xl">
                Tailor Your Resume for Any Job Instantly
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed sm:text-base">
                Optimize your resume for applicant tracking systems. Paste the job description, and Gemini will rephrase, reorder, and align your skills truthfully with the target role.
              </p>
            </div>
            
            <JobInput
              onSubmit={optimizeResume}
              loading={status === 'analyzing'}
              apiKey={apiKey}
              onSaveApiKey={saveApiKey}
              anthropicApiKey={anthropicApiKey}
              onSaveAnthropicApiKey={saveAnthropicApiKey}
            />
          </div>
        )}

        {/* 2. REVIEW & APPROVAL STAGE */}
        {status === 'review' && (
          <div className="space-y-8 animate-fade-in">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h2 className="text-2xl font-bold font-outfit text-white">Review & Fine-Tune Edits</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Gemini customized your professional summary, reordered bullet points, and prioritized relevant skills. Review edits below before generating the final PDF.
              </p>
            </div>

            {/* ATS Score Display */}
            <div className="relative group">
              <AtsScore score={score} matched={matched} missing={missing} />
              
              {/* Claude 100% Match Trigger Button */}
              {missing.length > 0 && (
                <div className="flex justify-center -mt-2 mb-4">
                  <button
                    onClick={handleClaudeOptimize}
                    disabled={isClaudeLoading}
                    className="px-6 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-650/15 select-none active:scale-95 transition-all cursor-pointer flex items-center space-x-2 border border-violet-500/20"
                  >
                    <svg className="w-4 h-4 text-violet-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span>Optimize Resume for 100% ATS Match (Claude)</span>
                  </button>
                </div>
              )}
            </div>

            {/* Review Flow Decisions Bar */}
            <ReviewFlow
              tailoredResume={tailoredData}
              onApprove={approve}
              onEditSection={updateSection}
              onRegenerate={(comment) => optimizeResume(jobDescription, comment)}
              onReject={handleStartNew}
            />

            {/* Interactive Visual Diff Panel */}
            <DiffPanel
              original={selectedResume}
              updated={tailoredData}
              addedKeywords={addedKeywords}
            />
          </div>
        )}

        {/* 3. GENERATION & PREVIEW STAGE */}
        {(status === 'generating' || status === 'done') && (
          <div className="space-y-8 animate-fade-in">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h2 className="text-2xl font-bold font-outfit text-white">Preview Your Final Resume</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Choose a design layout to render your resume PDF. Double-check details inside the interactive preview before downloading.
              </p>
            </div>

            {/* Live ATS Match Metric */}
            <div className="relative">
              <AtsScore score={score} matched={matched} missing={missing} />
              
              {/* Claude 100% Match Trigger Button (Secondary) */}
              {missing.length > 0 && (
                <div className="flex justify-center -mt-2 mb-4">
                  <button
                    onClick={handleClaudeOptimize}
                    disabled={isClaudeLoading}
                    className="px-6 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-650/15 select-none active:scale-95 transition-all cursor-pointer flex items-center space-x-2 border border-violet-500/20"
                  >
                    <svg className="w-4 h-4 text-violet-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span>Optimize Resume for 100% ATS Match (Claude)</span>
                  </button>
                </div>
              )}
            </div>

            {/* @react-pdf/renderer Viewer and Download button dashboard */}
            <ResumePdf
              data={tailoredData}
              onSaveToHistory={handleSaveToHistory}
            />
          </div>
        )}

      </main>

      {/* Floating Application History Sidebar Trigger */}
      <VersionHistory
        onLoadVersion={handleLoadHistoryVersion}
        currentVersionId={currentVersionId}
      />

      {/* Claude Optimization Loading Overlay Spinner */}
      {isClaudeLoading && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center space-y-4 animate-fade-in">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-violet-550/10 border-t-4 border-t-violet-500 animate-spin" />
            <div className="absolute inset-0.5 rounded-full border-4 border-indigo-550/10 border-b-4 border-b-indigo-500 animate-spin animate-reverse" />
          </div>
          <div className="text-center space-y-1">
            <h4 className="font-bold text-slate-100 text-sm">Weaving keywords with Claude 3.5...</h4>
            <p className="text-slate-500 text-[10px] uppercase font-semibold tracking-widest leading-relaxed">Targeting 100% ATS Match Relevance</p>
          </div>
        </div>
      )}

      {/* Claude Result Textarea Modal */}
      {showClaudeModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-4xl bg-slate-900 border border-slate-850 rounded-3xl p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto relative animate-scale-up">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-tr from-violet-600 to-indigo-500 rounded-xl text-white shadow-md shadow-indigo-650/10">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-100 font-outfit">Claude 100% ATS Optimized Resume</h3>
                  <p className="text-xs text-slate-400 font-medium">Naturally enriched text containing all target keywords</p>
                </div>
              </div>
              
              <button
                onClick={() => setShowClaudeModal(false)}
                className="text-slate-400 hover:text-slate-200 text-xs font-semibold cursor-pointer border border-slate-800 px-3 py-1.5 rounded-lg hover:bg-slate-800 transition"
              >
                Close
              </button>
            </div>

            {/* Score & Matches Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-950/50 p-4 border border-slate-850 rounded-2xl flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">New ATS Score</span>
                <span className={`text-3xl font-black font-outfit ${claudeScore >= 90 ? 'text-emerald-400' : 'text-indigo-400'}`}>
                  {claudeScore}%
                </span>
                <span className="text-[9px] font-medium text-slate-500 mt-0.5">Calculated using upgraded stem logic</span>
              </div>
              
              <div className="bg-slate-950/50 p-4 border border-slate-850 rounded-2xl md:col-span-2 space-y-2">
                <div className="flex justify-between items-center text-xs font-bold border-b border-slate-900 pb-1.5">
                  <span className="text-slate-400 uppercase tracking-wider">Matched Keywords ({claudeMatched.length})</span>
                  <span className="text-emerald-400 uppercase">Success</span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-16 overflow-y-auto">
                  {claudeMatched.map(kw => (
                    <span key={kw} className="text-[9px] font-bold px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full capitalize">
                      {kw}
                    </span>
                  ))}
                  {claudeMatched.length === 0 && (
                    <span className="text-slate-600 text-xs italic">No matches calculated</span>
                  )}
                </div>
              </div>
            </div>

            {/* Read-Only Text Area Block */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-bold text-slate-400">
                <span>REWRITTEN RESUME TEXT</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(claudeOptimizedResume)
                    alert('Resume text copied successfully!')
                  }}
                  className="px-3 py-1 bg-indigo-650 hover:bg-indigo-500 text-white font-bold text-[10px] rounded-lg shadow-md cursor-pointer active:scale-95 transition flex items-center space-x-1"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m-5 10v6m0 0l-3-3m3 3l3-3" />
                  </svg>
                  <span>Copy to Clipboard</span>
                </button>
              </div>
              <textarea
                readOnly
                rows={14}
                value={claudeOptimizedResume}
                className="w-full p-5 bg-slate-950 border border-violet-500/20 focus:border-violet-500/35 focus:ring-1 focus:ring-violet-500/30 rounded-2xl text-slate-300 font-mono text-xs leading-relaxed resize-y focus:outline-none"
              />
            </div>
            
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowClaudeModal(false)}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg active:scale-95 transition cursor-pointer"
              >
                Close Optimization
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modern footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        <p>© 2026 Resumify AI. Built with React, Tailwind CSS & Google Gemini 2.5 Flash. All rights reserved.</p>
      </footer>

    </div>
  )
}
