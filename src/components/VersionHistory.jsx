import React, { useState, useEffect } from 'react'

export default function VersionHistory({
  onLoadVersion,
  currentVersionId
}) {
  const [history, setHistory] = useState([])
  const [isOpen, setIsOpen] = useState(false)

  // Load history from localStorage
  const loadHistory = () => {
    const list = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith('ats-resume-')) {
        try {
          const item = JSON.parse(localStorage.getItem(key))
          list.push({
            id: key,
            title: item.title || 'Optimized Resume',
            company: item.company || 'Tailored Application',
            timestamp: item.timestamp,
            score: item.score || 0,
            resume: item.resume
          })
        } catch (e) {
          console.error('Error parsing history item:', e)
        }
      }
    }
    // Sort by timestamp desc (newest first)
    list.sort((a, b) => b.timestamp - a.timestamp)
    setHistory(list)
  }

  useEffect(() => {
    loadHistory()
    // Add custom listener for local storage changes
    window.addEventListener('storage', loadHistory)
    return () => window.removeEventListener('storage', loadHistory)
  }, [])

  // Listen to manual triggers to refresh list
  useEffect(() => {
    if (isOpen) loadHistory()
  }, [isOpen])

  const handleDelete = (e, id) => {
    e.stopPropagation()
    if (confirm('Are you sure you want to delete this version from history?')) {
      localStorage.removeItem(id)
      loadHistory()
    }
  }

  const formatTime = (ts) => {
    const date = new Date(ts)
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed right-6 bottom-6 z-40 bg-indigo-600 hover:bg-indigo-500 text-white p-4 rounded-full shadow-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-all hover:scale-105 border border-indigo-400/20 group"
        title="View Application History"
      >
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs group-hover:ml-2 font-semibold text-sm transition-all duration-300 ease-out whitespace-nowrap">
          History Drawer
        </span>
      </button>

      {/* Slide-out Sidebar Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex justify-end">
          {/* Backdrop Click Dismiss */}
          <div className="flex-1" onClick={() => setIsOpen(false)}></div>

          {/* Drawer Panel */}
          <div className="w-full max-w-md bg-slate-900 border-l border-slate-850 h-full flex flex-col shadow-2xl animate-slide-in">
            {/* Header */}
            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <h3 className="text-lg font-bold text-slate-100">Application History</h3>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200 transition cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-3">
                  <div className="p-4 bg-slate-950 rounded-full border border-slate-850 text-slate-500">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m-9 1V4a2 2 0 012-2h6l2 2h6a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-400">No History Saved Yet</h4>
                    <p className="text-xs text-slate-600 max-w-xs mx-auto mt-1">
                      Whenever you approve an optimized resume, it will be automatically logged here for easy access.
                    </p>
                  </div>
                </div>
              ) : (
                history.map(item => {
                  const isCurrent = currentVersionId === item.id
                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        onLoadVersion(item)
                        setIsOpen(false)
                      }}
                      className={`p-4 rounded-xl border transition-all duration-200 flex items-start justify-between gap-4 cursor-pointer hover:border-slate-700 hover:bg-slate-800/40 relative group ${
                        isCurrent
                          ? 'bg-indigo-950/20 border-indigo-500/50 shadow-md shadow-indigo-650/5'
                          : 'bg-slate-950/40 border-slate-850'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="space-y-0.5">
                          <h4 className="font-bold text-slate-200 text-sm leading-tight pr-4">
                            {item.title}
                          </h4>
                          <p className="text-xs font-semibold text-indigo-400">
                            {item.company}
                          </p>
                        </div>
                        <span className="text-[10px] text-slate-500 font-medium">
                          {formatTime(item.timestamp)}
                        </span>
                      </div>

                      <div className="flex items-center space-x-2.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          item.score >= 80
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : item.score >= 60
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {item.score}% ATS
                        </span>

                        <button
                          onClick={(e) => handleDelete(e, item.id)}
                          className="text-slate-500 hover:text-rose-400 p-1 hover:bg-slate-800 rounded opacity-0 group-hover:opacity-100 focus:opacity-100 transition cursor-pointer"
                          title="Delete history entry"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Clear all footer */}
            {history.length > 0 && (
              <div className="p-6 border-t border-slate-800 bg-slate-950/20 text-center">
                <button
                  onClick={() => {
                    if (confirm('Clear all resume history permanently? This cannot be undone.')) {
                      history.forEach(item => localStorage.removeItem(item.id))
                      loadHistory()
                    }
                  }}
                  className="text-xs text-rose-400/80 hover:text-rose-400 font-semibold underline transition cursor-pointer"
                >
                  Clear History List
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
