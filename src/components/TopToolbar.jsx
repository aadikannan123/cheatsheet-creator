import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import useEditorStore from '../store/useEditorStore'
import { exportToPDF } from '../utils/exportPDF'

export default function TopToolbar() {
  const navigate = useNavigate()
  const {
    zoom, zoomIn, zoomOut, resetZoom,
    undo, redo, history, historyIndex,
    gridSnap, toggleGrid,
    pages, currentPageIndex,
    pageSize, pageSizes, setPageSize, setCustomPageSize, toggleOrientation,
    autosave, lastSaved,
  } = useEditorStore()

  const [showPageSizeMenu, setShowPageSizeMenu] = useState(false)
  const [customW, setCustomW] = useState(pageSize.width)
  const [customH, setCustomH] = useState(pageSize.height)
  const [exporting, setExporting] = useState(false)
  const [saved, setSaved] = useState(false)

  const isLandscape = pageSize.width > pageSize.height

  // Flash "Saved" whenever autosave fires (from button click OR Ctrl+S)
  useEffect(() => {
    if (!lastSaved) return
    setSaved(true)
    const t = setTimeout(() => setSaved(false), 2000)
    return () => clearTimeout(t)
  }, [lastSaved])

  const handleSave = () => {
    autosave()
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      await exportToPDF(pages, pageSize)
    } finally {
      setExporting(false)
    }
  }
  const handlePageSizeSelect = (key) => {
    if (key !== 'Custom') {
      setPageSize(key)
      setShowPageSizeMenu(false)
    }
  }

  const handleCustomApply = () => {
    setCustomPageSize(customW, customH)
    setShowPageSizeMenu(false)
  }

  return (
    <div className="h-14 glass border-b border-white/5 flex items-center px-4 gap-3 z-50 shrink-0">

      {/* Logo */}
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 mr-2 hover:opacity-80 transition-opacity"
      >
        <span className="text-xl">📋</span>
        <span className="font-bold text-sm bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent hidden sm:block">
          CheatSheet
        </span>
      </button>

      <div className="w-px h-6 bg-white/10" />

      {/* Undo / Redo */}
      <div className="flex gap-1">
        <ToolBtn onClick={undo} disabled={historyIndex < 0} title="Undo (Ctrl+Z)">↩</ToolBtn>
        <ToolBtn onClick={redo} disabled={historyIndex >= history.length - 1} title="Redo (Ctrl+Y)">↪</ToolBtn>
      </div>

      <div className="w-px h-6 bg-white/10" />

      {/* Zoom */}
      <div className="flex items-center gap-1">
        <ToolBtn onClick={zoomOut} title="Zoom Out">−</ToolBtn>
        <button
          onClick={resetZoom}
          className="px-2 py-1 text-xs font-mono text-slate-300 hover:text-white hover:bg-white/5 rounded transition-all min-w-[52px] text-center"
        >
          {Math.round(zoom * 100)}%
        </button>
        <ToolBtn onClick={zoomIn} title="Zoom In">+</ToolBtn>
      </div>

      <div className="w-px h-6 bg-white/10" />

      {/* Grid snap */}
      <ToolBtn onClick={toggleGrid} title="Toggle Grid Snap" active={gridSnap}>
        ⊞
      </ToolBtn>

      <div className="w-px h-6 bg-white/10" />

      {/* Page size picker */}
      <div className="relative">
        <button
          onClick={() => setShowPageSizeMenu(v => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 transition-all"
        >
          <span>📄</span>
          <span>{pageSize.label}</span>
          <span className="text-slate-500">▾</span>
        </button>

        {showPageSizeMenu && (
          <div className="absolute top-full left-0 mt-1 w-52 glass rounded-xl border border-white/10 shadow-2xl z-50 p-2">
            {Object.keys(pageSizes).filter(k => k !== 'Custom').map(key => (
              <button
                key={key}
                onClick={() => handlePageSizeSelect(key)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                  pageSize.label === key
                    ? 'bg-indigo-600/30 text-indigo-300'
                    : 'hover:bg-white/5 text-slate-300'
                }`}
              >
                {key} — {pageSizes[key].width}×{pageSizes[key].height}px
              </button>
            ))}
            <div className="border-t border-white/10 mt-2 pt-2">
              <p className="text-xs text-slate-500 px-3 mb-2">Custom size</p>
              <div className="flex gap-2 px-3 mb-2">
                <input
                  type="number"
                  value={customW}
                  onChange={e => setCustomW(e.target.value)}
                  placeholder="W"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-white outline-none focus:border-indigo-500"
                />
                <input
                  type="number"
                  value={customH}
                  onChange={e => setCustomH(e.target.value)}
                  placeholder="H"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-white outline-none focus:border-indigo-500"
                />
              </div>
              <button
                onClick={handleCustomApply}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all mx-3"
                style={{ width: 'calc(100% - 24px)' }}
              >
                Apply
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Orientation toggle */}
      <button
        onClick={toggleOrientation}
        title={isLandscape ? 'Switch to Portrait' : 'Switch to Landscape'}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 transition-all"
      >
        {isLandscape ? (
          <>
            {/* Landscape icon — wide rectangle */}
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
              <rect x="1" y="4" width="14" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
            <span className="hidden sm:block">Landscape</span>
          </>
        ) : (
          <>
            {/* Portrait icon — tall rectangle */}
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
              <rect x="4" y="1" width="8" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
            <span className="hidden sm:block">Portrait</span>
          </>
        )}
      </button>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Page indicator */}
      <span className="text-xs text-slate-500">
        Page {currentPageIndex + 1} / {pages.length}
      </span>

      <div className="w-px h-6 bg-white/10" />

      {/* Save */}
      <button
        onClick={handleSave}
        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
          saved
            ? 'bg-green-600/20 border-green-500/30 text-green-400'
            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
        }`}
      >
        {saved ? '✓ Saved' : '💾 Save'}
      </button>

      {/* Export PDF */}
      <button
        onClick={handleExport}
        disabled={exporting}
        className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/20"
      >
        {exporting ? '⏳ Exporting…' : '📤 Export PDF'}
      </button>
    </div>
  )
}

function ToolBtn({ children, onClick, disabled, title, active }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all border ${
        active
          ? 'bg-indigo-600/25 border-indigo-500/40 text-indigo-300'
          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
      } disabled:opacity-30 disabled:cursor-not-allowed`}
    >
      {children}
    </button>
  )
}
