import React, { useState } from 'react'
import { diffWords } from 'diff'

function DiffText({ oldText = '', newText = '' }) {
  if (oldText === newText) {
    return <p className="text-slate-400 text-sm">{oldText}</p>
  }

  const diff = diffWords(oldText, newText)
  
  return (
    <div className="font-sans leading-relaxed text-sm bg-slate-950/80 p-4 rounded-xl border border-slate-850 whitespace-pre-wrap text-slate-300">
      {diff.map((part, i) => {
        let color = 'text-slate-300'
        let bg = ''
        if (part.added) {
          color = 'text-emerald-400 font-semibold'
          bg = 'bg-emerald-500/10 px-1 py-0.5 rounded'
        } else if (part.removed) {
          color = 'text-rose-400 line-through font-semibold'
          bg = 'bg-rose-500/10 px-1 py-0.5 rounded'
        }
        return (
          <span key={i} className={`${color} ${bg}`}>
            {part.value}
          </span>
        )
      })}
    </div>
  )
}

export default function DiffPanel({
  original,
  updated,
  addedKeywords
}) {
  const [activeTab, setActiveTab] = useState('summary') // summary | experience | skills

  if (!original || !updated) return null

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="glassmorphic rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl p-6 space-y-6">
        
        {/* Keywords Ribbon */}
        {addedKeywords && addedKeywords.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center space-x-2">
              <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Successfully Woven ATS Keywords ({addedKeywords.length})</span>
            </h4>
            <div className="flex flex-wrap gap-2">
              {addedKeywords.map((keyword, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-full flex items-center space-x-1"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <span>{keyword}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        <hr className="border-slate-800" />

        {/* Tab Selectors */}
        <div className="flex space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-850">
          {[
            { id: 'summary', name: 'Profile Summary' },
            { id: 'experience', name: 'Work Experience' },
            { id: 'skills', name: 'Technical Skills' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition duration-200 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>

        {/* Diff Content View */}
        <div className="space-y-6 min-h-[300px]">
          
          {/* Summary Tab */}
          {activeTab === 'summary' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Original Summary</span>
                  <div className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl text-slate-400 text-sm leading-relaxed min-h-[120px]">
                    {original.summary}
                  </div>
                </div>
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-emerald-500 uppercase tracking-wider">Tailored Summary</span>
                  <div className="p-4 bg-emerald-950/5 border border-emerald-900/10 rounded-xl text-slate-200 text-sm leading-relaxed min-h-[120px]">
                    {updated.summary}
                  </div>
                </div>
              </div>
              <div className="space-y-2 pt-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>Summary Comparison (Visual Diff)</span>
                </span>
                <DiffText oldText={original.summary} newText={updated.summary} />
              </div>
            </div>
          )}

          {/* Experience Tab */}
          {activeTab === 'experience' && (
            <div className="space-y-8">
              {updated.experience.map((job, jobIdx) => {
                const origJob = original.experience[jobIdx] || { company: '', title: '', bullets: [] }
                return (
                  <div key={jobIdx} className="space-y-4 p-5 bg-slate-950/20 border border-slate-850 rounded-2xl">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-2 border-b border-slate-800 gap-2">
                      <div>
                        <h4 className="text-lg font-bold text-slate-100">{job.title}</h4>
                        <p className="text-sm font-semibold text-indigo-400">{job.company}, {job.location}</p>
                      </div>
                      <span className="text-xs font-mono text-slate-500 bg-slate-900 px-2.5 py-1 rounded-full">
                        {job.dates}
                      </span>
                    </div>

                    <div className="space-y-4">
                      {job.bullets.map((bullet, bulletIdx) => {
                        const origBullet = origJob.bullets[bulletIdx] || ''
                        return (
                          <div key={bulletIdx} className="space-y-2">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                              Bullet Point #{bulletIdx + 1}
                            </span>
                            <DiffText oldText={origBullet} newText={bullet} />
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Skills Tab */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              {Object.keys(updated.skills).map(category => {
                const rawOrig = original.skills[category] || ''
                const rawNew = updated.skills[category] || ''

                // Safeguard against string/array inputs
                const origList = Array.isArray(rawOrig)
                  ? rawOrig
                  : String(rawOrig).split(',').map(s => s.trim()).filter(Boolean)
                const newList = Array.isArray(rawNew)
                  ? rawNew
                  : String(rawNew).split(',').map(s => s.trim()).filter(Boolean)

                const formattedCategory = category
                  .replace(/([A-Z])/g, ' $1')
                  .replace(/^./, str => str.toUpperCase())
                  .trim()

                return (
                  <div key={category} className="space-y-3 p-5 bg-slate-950/20 border border-slate-850 rounded-2xl">
                    <h4 className="text-sm font-bold text-slate-200 capitalize flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                      <span>{formattedCategory} Optimization</span>
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Original order</span>
                        <div className="flex flex-wrap gap-1.5 p-3 bg-slate-950 border border-slate-850 rounded-xl">
                          {origList.map((s, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-slate-900 text-slate-400 text-xs rounded border border-slate-800">{s}</span>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">ATS Prioritized order</span>
                        <div className="flex flex-wrap gap-1.5 p-3 bg-slate-950 border border-slate-850 rounded-xl">
                          {newList.map((s, idx) => {
                            const isNew = !origList.includes(s)
                            return (
                              <span
                                key={idx}
                                className={`px-2 py-0.5 text-xs rounded border ${
                                  isNew
                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-semibold'
                                    : 'bg-indigo-500/5 text-indigo-300 border-indigo-500/10'
                                }`}
                              >
                                {s}
                              </span>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}

              {/* Projects highlight */}
              {updated.projects && updated.projects.map((proj, projIdx) => {
                const origProj = original.projects[projIdx] || { bullets: [] }
                return (
                  <div key={projIdx} className="space-y-3 p-5 bg-slate-950/20 border border-slate-850 rounded-2xl">
                    <h4 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                      <span>Project: {proj.name}</span>
                    </h4>
                    <div className="space-y-4">
                      {proj.bullets.map((bullet, bIdx) => {
                        const origBullet = origProj.bullets?.[bIdx] || ''
                        return (
                          <div key={bIdx} className="space-y-1">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                              Project Bullet #{bIdx + 1}
                            </span>
                            <DiffText oldText={origBullet} newText={bullet} />
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
