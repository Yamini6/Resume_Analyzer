import React from 'react'

export default function AtsScore({
  score,
  matched = [],
  missing = []
}) {
  // SVG Config for Circular Gauge
  const radius = 50
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (score / 100) * circumference

  // Color mapping based on score
  let scoreColor = 'text-rose-500'
  let scoreBg = 'bg-rose-500/10'
  let strokeColor = '#f43f5e' // tailwind rose-500

  if (score >= 80) {
    scoreColor = 'text-emerald-400'
    scoreBg = 'bg-emerald-500/10'
    strokeColor = '#10b981' // tailwind emerald-500
  } else if (score >= 60) {
    scoreColor = 'text-amber-400'
    scoreBg = 'bg-amber-500/10'
    strokeColor = '#f59e0b' // tailwind amber-500
  }

  return (
    <div className="w-full max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
      
      {/* Circle Score Card */}
      <div className="glassmorphic rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl p-6 flex flex-col items-center justify-center text-center space-y-4">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Estimated ATS Match Score
        </h4>
        
        <div className="relative flex items-center justify-center w-36 h-36">
          <svg className="w-full h-full transform -rotate-90">
            {/* Background Circle */}
            <circle
              cx="72"
              cy="72"
              r={radius}
              className="text-slate-800"
              strokeWidth="10"
              stroke="currentColor"
              fill="transparent"
            />
            {/* Foreground Score Circle */}
            <circle
              cx="72"
              cy="72"
              r={radius}
              stroke={strokeColor}
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <span className={`text-4xl font-extrabold font-outfit ${scoreColor}`}>
              {score}%
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
              {score >= 80 ? 'Excellent' : score >= 60 ? 'Competitive' : 'Needs Optimization'}
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed px-4">
          ATS algorithms rank candidates by keyword alignment. An 80%+ score generally places you in the top tier.
        </p>
      </div>

      {/* Keywords Breakdown (Missing vs Matched) */}
      <div className="md:col-span-2 glassmorphic rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
        
        {/* Matched Keywords */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>Matched Jd Keywords ({matched.length})</span>
          </h4>
          {matched.length === 0 ? (
            <p className="text-slate-500 text-xs italic">No matching keywords detected.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5 max-h-[160px] overflow-y-auto pr-1">
              {matched.map((word, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded"
                >
                  {word}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Missing Keywords */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
            <span>Missing Jd Keywords ({missing.length})</span>
          </h4>
          {missing.length === 0 ? (
            <p className="text-emerald-400 text-xs font-semibold flex items-center space-x-1.5">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>100% Core Alignment!</span>
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5 max-h-[160px] overflow-y-auto pr-1">
              {missing.map((word, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold rounded hover:bg-indigo-500/10 hover:text-indigo-300 hover:border-indigo-500/20 transition duration-200 cursor-pointer"
                  title="Click to learn how to weave in this keyword"
                  onClick={() => alert(`Tip: Try adjusting your summary or an experience bullet point to naturally mention '${word}' if you have authentic experience with it.`)}
                >
                  {word}
                </span>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  )
}
