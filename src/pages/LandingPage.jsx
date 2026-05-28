import React from 'react'
import { useNavigate } from 'react-router-dom'

const features = [
  { icon: '✏️', title: 'Free-form Text', desc: 'Click anywhere to add text. Drag, resize, and style it freely.' },
  { icon: '🖼️', title: 'Image Upload', desc: 'Drop in images from your computer and position them anywhere.' },
  { icon: '📄', title: 'Multiple Pages', desc: 'Build multi-page cheat sheets with A4, A5, Letter, or custom sizes.' },
  { icon: '📤', title: 'PDF Export', desc: 'Export your finished cheat sheet as a print-ready PDF instantly.' },
  { icon: '↩️', title: 'Undo / Redo', desc: 'Full history support so you can experiment without fear.' },
  { icon: '💾', title: 'Autosave', desc: 'Your work is automatically saved in the browser — never lose progress.' },
]

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-[#0f0f13] text-white flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/5">
        <div className="flex items-center gap-2">
          <span className="text-2xl">📋</span>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            CheatSheet Creator
          </span>
        </div>
        <button
          onClick={() => navigate('/editor')}
          className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/25"
        >
          Open Editor →
        </button>
      </nav>

      {/* Hero */}
      <section className="flex flex-col items-center justify-center text-center px-6 pt-24 pb-16 flex-1">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-8">
          ✨ Free, browser-based, no sign-up needed
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight mb-6">
          Create beautiful
          <br />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            cheat sheets
          </span>
        </h1>

        <p className="text-lg text-slate-400 max-w-xl mb-10 leading-relaxed">
          A Canva-style editor for building printable cheat sheets. Add text, images, and export to PDF — all in your browser.
        </p>

        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => navigate('/editor')}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-lg transition-all duration-200 hover:shadow-2xl hover:shadow-indigo-500/30 hover:-translate-y-0.5"
          >
            Start Creating — It's Free
          </button>
          <button
            onClick={() => navigate('/editor')}
            className="px-8 py-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold text-lg transition-all duration-200"
          >
            View Demo
          </button>
        </div>

        {/* Preview mockup */}
        <div className="mt-20 w-full max-w-4xl rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-black/50">
          <div className="bg-[#1a1a2e] px-4 py-3 flex items-center gap-2 border-b border-white/5">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
            <div className="w-3 h-3 rounded-full bg-green-500/70" />
            <span className="ml-3 text-xs text-slate-500 font-mono">cheatsheet-creator — editor</span>
          </div>
          <div className="bg-[#13131f] h-72 flex items-center justify-center">
            <div className="flex gap-4 items-start">
              {/* Fake sidebar */}
              <div className="w-12 bg-[#1a1a2e] rounded-xl h-52 flex flex-col items-center gap-3 py-3">
                {['T','⬜','🖼','⚙'].map((icon, i) => (
                  <div key={i} className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs ${i === 0 ? 'bg-indigo-600' : 'bg-white/5'}`}>
                    {icon}
                  </div>
                ))}
              </div>
              {/* Fake canvas */}
              <div className="w-48 h-52 bg-white rounded-lg shadow-xl relative overflow-hidden">
                <div className="absolute top-4 left-4 right-4">
                  <div className="h-3 bg-slate-200 rounded mb-2 w-3/4" />
                  <div className="h-2 bg-slate-100 rounded mb-1" />
                  <div className="h-2 bg-slate-100 rounded mb-1 w-5/6" />
                  <div className="h-2 bg-slate-100 rounded w-4/6" />
                </div>
                <div className="absolute top-20 left-4 w-16 h-12 bg-indigo-100 rounded border-2 border-indigo-300" />
                <div className="absolute top-20 right-4 left-24">
                  <div className="h-2 bg-slate-200 rounded mb-1" />
                  <div className="h-2 bg-slate-200 rounded mb-1 w-4/5" />
                  <div className="h-2 bg-slate-200 rounded w-3/5" />
                </div>
              </div>
              {/* Fake properties panel */}
              <div className="w-28 bg-[#1a1a2e] rounded-xl h-52 p-3">
                <div className="h-2 bg-white/10 rounded mb-3 w-3/4" />
                <div className="h-6 bg-white/5 rounded mb-2" />
                <div className="h-6 bg-white/5 rounded mb-2" />
                <div className="h-6 bg-indigo-600/30 rounded mb-2" />
                <div className="h-2 bg-white/10 rounded mt-4 mb-2 w-1/2" />
                <div className="flex gap-1">
                  {['B','I','U'].map(l => (
                    <div key={l} className="flex-1 h-6 bg-white/5 rounded text-xs flex items-center justify-center text-slate-400">{l}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20 max-w-5xl mx-auto w-full">
        <h2 className="text-3xl font-bold text-center mb-12 text-slate-100">Everything you need</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div key={i} className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] transition-all duration-200 hover:-translate-y-1">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-slate-100 mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="text-center px-6 py-20">
        <h2 className="text-3xl font-bold mb-4">Ready to build your cheat sheet?</h2>
        <p className="text-slate-400 mb-8">No account needed. Works entirely in your browser.</p>
        <button
          onClick={() => navigate('/editor')}
          className="px-10 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-lg transition-all duration-200 hover:shadow-2xl hover:shadow-indigo-500/30 hover:-translate-y-0.5"
        >
          Open Editor →
        </button>
      </section>

      <footer className="text-center py-6 text-slate-600 text-sm border-t border-white/5">
        CheatSheet Creator — Built with React + Vite
      </footer>
    </div>
  )
}
