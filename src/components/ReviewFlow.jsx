import React, { useState } from 'react'

export default function ReviewFlow({
  tailoredResume,
  onApprove,
  onEditSection,
  onRegenerate,
  onReject
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [showRegenModal, setShowRegenModal] = useState(false)
  const [feedback, setFeedback] = useState('')

  // Form State for manual edits
  const [summary, setSummary] = useState(tailoredResume?.summary || '')
  const [experience, setExperience] = useState(tailoredResume?.experience || [])
  const [skills, setSkills] = useState(tailoredResume?.skills || {})

  const handleSaveEdits = () => {
    // 1. Save summary
    onEditSection('summary', summary)

    // 2. Save experience
    experience.forEach((job, jobIdx) => {
      job.bullets.forEach((bullet, bulletIdx) => {
        onEditSection('experience', bullet, jobIdx, bulletIdx)
      })
    })

    // 3. Save skills directly as string values
    Object.keys(skills).forEach(category => {
      onEditSection(`skills.${category}`, skills[category])
    })

    setIsEditing(false)
  }

  const handleBulletChange = (jobIdx, bulletIdx, value) => {
    setExperience(prev => {
      const copy = JSON.parse(JSON.stringify(prev))
      copy[jobIdx].bullets[bulletIdx] = value
      return copy
    })
  }

  const handleSkillsChange = (category, value) => {
    setSkills(prev => ({
      ...prev,
      [category]: value
    }))
  }

  const triggerRegeneration = (e) => {
    e.preventDefault()
    if (feedback.trim() === '') return
    onRegenerate(feedback)
    setShowRegenModal(false)
    setFeedback('')
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      
      {/* Review Banner Prompt */}
      <div className="glassmorphic rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1.5 text-center md:text-left">
          <h3 className="text-xl font-bold text-slate-100 flex items-center justify-center md:justify-start space-x-2">
            <svg className="w-6 h-6 text-indigo-400 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <span>Are these tailored changes okay?</span>
          </h3>
          <p className="text-sm text-slate-400">
            Review the original-to-optimized comparison. Approve changes to preview the final PDF.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 w-full md:w-auto">
          <button
            onClick={() => setIsEditing(true)}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl border border-slate-700 active:scale-95 transition cursor-pointer"
          >
            Edit Manually
          </button>
          
          <button
            onClick={() => setShowRegenModal(true)}
            className="px-5 py-2.5 bg-violet-950/40 hover:bg-violet-900/40 border border-violet-800/30 text-violet-300 font-semibold rounded-xl active:scale-95 transition cursor-pointer"
          >
            Regenerate suggestions
          </button>
          
          <button
            onClick={onApprove}
            className="px-7 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-650/10 active:scale-95 transition cursor-pointer"
          >
            Approve & Generate PDF
          </button>
        </div>
      </div>

      {/* Manual Editor Overlay Panel */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-3xl bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <h3 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
                <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>Inline Resume Editor</span>
              </h3>
              <button
                onClick={() => setIsEditing(false)}
                className="text-slate-400 hover:text-slate-200 text-sm font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="space-y-6">
              {/* Profile Summary */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Profile Summary</label>
                <textarea
                  rows={4}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full p-4 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-indigo-500 text-sm leading-relaxed"
                />
              </div>

              {/* Experience Bullets */}
              <div className="space-y-4">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Experience Bullet Points</label>
                {experience.map((job, jobIdx) => (
                  <div key={jobIdx} className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl space-y-3">
                    <div className="flex justify-between text-xs font-semibold text-slate-400 border-b border-slate-900 pb-1.5">
                      <span>{job.company}</span>
                      <span>{job.title}</span>
                    </div>
                    {job.bullets.map((bullet, bulletIdx) => (
                      <div key={bulletIdx} className="space-y-1">
                        <span className="text-[10px] text-slate-500 font-mono">Bullet #{bulletIdx + 1}</span>
                        <textarea
                          rows={2}
                          value={bullet}
                          onChange={(e) => handleBulletChange(jobIdx, bulletIdx, e.target.value)}
                          className="w-full p-2.5 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {/* Skills */}
              <div className="space-y-4">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Technical Skills (Comma Separated)</label>
                {Object.keys(skills).map(category => (
                  <div key={category} className="space-y-1">
                    <span className="text-xs text-slate-400 capitalize">{category}</span>
                    <input
                      type="text"
                      value={skills[category]}
                      onChange={(e) => handleSkillsChange(category, e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-5 py-2 bg-slate-800 text-slate-300 font-semibold rounded-lg text-sm border border-slate-700 active:scale-95 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdits}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-sm active:scale-95 transition cursor-pointer"
              >
                Apply Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Regeneration Modal */}
      {showRegenModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <form onSubmit={triggerRegeneration} className="w-full max-w-md bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
              <svg className="w-5 h-5 text-indigo-400 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89H17" />
              </svg>
              <span>Refine Optimization</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Add specific guidance for Gemini's next optimization pass (e.g. "Focus more on highlighting my distributed systems work" or "Emphasize frontend UX and Tailwind experience").
            </p>

            <textarea
              rows={4}
              required
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="e.g. Emphasize backend scaling and microservices experience more..."
              className="w-full p-4 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500"
            />

            <div className="flex justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setShowRegenModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 font-semibold rounded-lg text-sm border border-slate-700 active:scale-95 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-sm active:scale-95 cursor-pointer"
              >
                Regenerate Now
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reject/Reset link */}
      <div className="text-center">
        <button
          onClick={onReject}
          className="text-slate-500 hover:text-slate-400 text-xs font-semibold underline tracking-wide transition cursor-pointer"
        >
          Discard suggestions and return to input
        </button>
      </div>

    </div>
  )
}
