import React, { useState } from 'react'
import { PDFViewer, PDFDownloadLink } from '@react-pdf/renderer'
import ClassicTemplate from './templates/ClassicTemplate'
import ModernTemplate from './templates/ModernTemplate'

export default function ResumePdf({
  data,
  onSaveToHistory
}) {
  const [template, setTemplate] = useState('modern') // classic (Times Serif) | modern (Helvetica Sans)

  if (!data) return null

  // Helper to select the correct template component
  const renderTemplate = () => {
    switch (template) {
      case 'classic':
        return <ClassicTemplate data={data} />
      case 'modern':
      default:
        return <ModernTemplate data={data} />
    }
  }

  // Create clean filenames
  const safeFilename = `${data.name.replace(/\s+/g, '_')}_Resume_ATS_Tailored.pdf`

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in">
      
      {/* Template Control Dashboard */}
      <div className="glassmorphic rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-xl font-bold text-slate-100 flex items-center justify-center sm:justify-start space-x-2">
            <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>Your ATS-Optimized Resume is Ready!</span>
          </h3>
          <p className="text-xs text-slate-400">
            Download your finalized single-column PDF resume below. Layout and styling remain 100% identical.
          </p>
        </div>

        <div className="flex flex-wrap justify-center items-center gap-4 w-full sm:w-auto">
          {/* Template Picker */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setTemplate('modern')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition duration-200 cursor-pointer ${
                template === 'modern'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Original ATS (Helvetica Sans)
            </button>
            <button
              onClick={() => setTemplate('classic')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition duration-200 cursor-pointer ${
                template === 'classic'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Original ATS (Times Serif)
            </button>
          </div>

          {/* Download Button */}
          <PDFDownloadLink
            document={renderTemplate()}
            fileName={safeFilename}
            onClick={onSaveToHistory}
            className="w-full sm:w-auto text-center"
          >
            {({ loading }) => (
              <button
                disabled={loading}
                className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-sm rounded-xl transition duration-200 active:scale-95 shadow-lg shadow-emerald-650/10 cursor-pointer"
              >
                {loading ? 'Compiling PDF...' : 'Download Resume PDF'}
              </button>
            )}
          </PDFDownloadLink>
        </div>
      </div>

      {/* PDF View Container */}
      <div className="glassmorphic rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl p-4 overflow-hidden h-[750px] shadow-2xl relative">
        {/* Sleek loading background for render wait */}
        <div className="absolute inset-0 z-0 bg-slate-950/20 flex items-center justify-center pointer-events-none">
          <div className="flex flex-col items-center space-y-3">
            <svg className="animate-spin h-8 w-8 text-indigo-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span className="text-xs text-slate-500 font-medium">Generating PDF Preview...</span>
          </div>
        </div>

        {/* Dynamic PDF Viewer */}
        <PDFViewer className="w-full h-full rounded-xl border border-slate-800 z-10 relative bg-slate-950" showToolbar={true}>
          {renderTemplate()}
        </PDFViewer>
      </div>

    </div>
  )
}
