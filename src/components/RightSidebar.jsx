import React, { useRef } from 'react'
import useEditorStore from '../store/useEditorStore'

const FONT_FAMILIES = [
  'Inter', 'Arial', 'Georgia', 'Times New Roman', 'Courier New',
  'Verdana', 'Trebuchet MS', 'Impact', 'Comic Sans MS', 'Palatino',
]

const FONT_SIZES = [8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64, 72, 96]

export default function RightSidebar() {
  const {
    pages, currentPageIndex, selectedId,
    updateElement, deleteElement,
    copyElement, pasteElement,
    bringToFront, sendToBack,
    drawColor, drawStrokeWidth, setDrawColor, setDrawStrokeWidth,
    activeTool,
  } = useEditorStore()

  const page = pages[currentPageIndex]
  const element = page?.elements.find(e => e.id === selectedId)

  // Show draw/line tool settings when those tools are active and nothing is selected
  if (!element) {
    const isDrawTool = activeTool === 'draw' || activeTool === 'line'
    return (
      <div className="w-64 glass border-l border-white/5 flex flex-col shrink-0 z-40">
        {isDrawTool ? (
          <div className="p-4 flex flex-col gap-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              {activeTool === 'line' ? '╱ Line Tool' : '✏️ Draw Tool'}
            </p>
            <Section title="Color">
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={drawColor}
                  onChange={e => setDrawColor(e.target.value)}
                  className="w-10 h-10 rounded-lg border border-white/10 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={drawColor}
                  onChange={e => setDrawColor(e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 font-mono"
                />
              </div>
            </Section>
            <Section title="Stroke Width">
              <div className="flex items-center gap-3">
                <input
                  type="range" min={1} max={20} step={1}
                  value={drawStrokeWidth}
                  onChange={e => setDrawStrokeWidth(Number(e.target.value))}
                  className="flex-1 accent-indigo-500"
                />
                <span className="text-xs text-slate-400 w-8 text-right">{drawStrokeWidth}px</span>
              </div>
            </Section>
            <p className="text-xs text-slate-500 leading-relaxed">
              {activeTool === 'line'
                ? 'Click and drag on the canvas to draw a straight line.'
                : 'Click and drag freely on the canvas to draw.'}
            </p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="text-center px-6">
              <div className="text-4xl mb-3 opacity-30">↖</div>
              <p className="text-slate-500 text-sm leading-relaxed">
                Select an element on the canvas to edit its properties
              </p>
            </div>
          </div>
        )}
      </div>
    )
  }

  const update = (key, val) => updateElement(element.id, { [key]: val })

  // Label for element type header
  const typeLabel = {
    text:  '✏️ Text',
    image: '🖼 Image',
    line:  '╱ Line',
    draw:  '✏️ Drawing',
  }[element.type] ?? element.type

  return (
    <div className="w-64 glass border-l border-white/5 flex flex-col shrink-0 z-40 overflow-y-auto">
      <div className="p-4 border-b border-white/5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            {typeLabel}
          </span>
          <button
            onClick={() => deleteElement(element.id)}
            className="w-7 h-7 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs flex items-center justify-center transition-all"
            title="Delete (Del)"
          >
            🗑
          </button>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-4 flex-1">

        {/* Position & Size */}
        <Section title="Position & Size">
          <div className="grid grid-cols-2 gap-2">
            <NumberInput label="X" value={Math.round(element.x)} onChange={v => update('x', v)} />
            <NumberInput label="Y" value={Math.round(element.y)} onChange={v => update('y', v)} />
            <NumberInput label="W" value={Math.round(element.width)}  onChange={v => update('width', v)} />
            <NumberInput label="H" value={Math.round(element.height)} onChange={v => update('height', v)} />
          </div>
        </Section>

        {/* Text properties */}
        {element.type === 'text' && (
          <>
            <Section title="Font">
              {/* Font family */}
              <select
                value={element.fontFamily}
                onChange={e => update('fontFamily', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 transition-all"
              >
                {FONT_FAMILIES.map(f => (
                  <option key={f} value={f} style={{ fontFamily: f, background: '#1a1a2e' }}>{f}</option>
                ))}
              </select>

              {/* Font size */}
              <div className="flex items-center gap-2 mt-2">
                <select
                  value={element.fontSize}
                  onChange={e => update('fontSize', Number(e.target.value))}
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2 py-2 text-sm text-white outline-none focus:border-indigo-500"
                >
                  {FONT_SIZES.map(s => (
                    <option key={s} value={s} style={{ background: '#1a1a2e' }}>{s}px</option>
                  ))}
                </select>
                <input
                  type="number"
                  value={element.fontSize}
                  onChange={e => update('fontSize', Number(e.target.value))}
                  className="w-16 bg-white/5 border border-white/10 rounded-lg px-2 py-2 text-sm text-white outline-none focus:border-indigo-500 text-center"
                />
              </div>
            </Section>

            <Section title="Style">
              {/* Bold / Italic / Underline */}
              <div className="flex gap-2 mb-3">
                {[
                  { key: 'bold',      label: 'B', style: 'font-bold' },
                  { key: 'italic',    label: 'I', style: 'italic' },
                  { key: 'underline', label: 'U', style: 'underline' },
                ].map(({ key, label, style }) => (
                  <button
                    key={key}
                    onClick={() => update(key, !element[key])}
                    className={`flex-1 h-9 rounded-lg border text-sm font-semibold transition-all ${
                      element[key]
                        ? 'bg-indigo-600/30 border-indigo-500/50 text-indigo-300'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    <span className={style}>{label}</span>
                  </button>
                ))}
              </div>

              {/* Text align */}
              <div className="flex gap-2">
                {['left','center','right'].map(align => (
                  <button
                    key={align}
                    onClick={() => update('align', align)}
                    className={`flex-1 h-9 rounded-lg border text-sm transition-all ${
                      element.align === align
                        ? 'bg-indigo-600/30 border-indigo-500/50 text-indigo-300'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    {align === 'left' ? '⬅' : align === 'center' ? '↔' : '➡'}
                  </button>
                ))}
              </div>
            </Section>

            <Section title="Color">
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={element.color}
                  onChange={e => update('color', e.target.value)}
                  className="w-10 h-10 rounded-lg border border-white/10 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={element.color}
                  onChange={e => update('color', e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 font-mono"
                />
              </div>
            </Section>
          </>
        )}

        {/* Image properties */}
        {element.type === 'image' && (
          <>
            <Section title="Fit">
              <select
                value={element.objectFit || 'contain'}
                onChange={e => update('objectFit', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
              >
                {['contain','cover','fill','none'].map(v => (
                  <option key={v} value={v} style={{ background: '#1a1a2e' }}>{v}</option>
                ))}
              </select>
            </Section>

            <Section title="Opacity">
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0} max={1} step={0.05}
                  value={element.opacity ?? 1}
                  onChange={e => update('opacity', Number(e.target.value))}
                  className="flex-1 accent-indigo-500"
                />
                <span className="text-xs text-slate-400 w-8 text-right">
                  {Math.round((element.opacity ?? 1) * 100)}%
                </span>
              </div>
            </Section>

            <Section title="Border Radius">
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0} max={50} step={1}
                  value={element.borderRadius ?? 0}
                  onChange={e => update('borderRadius', Number(e.target.value))}
                  className="flex-1 accent-indigo-500"
                />
                <span className="text-xs text-slate-400 w-8 text-right">
                  {element.borderRadius ?? 0}px
                </span>
              </div>
            </Section>
          </>
        )}

        {/* Line properties */}
        {element.type === 'line' && (
          <>
            <Section title="Color">
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={element.color ?? '#1a1a1a'}
                  onChange={e => update('color', e.target.value)}
                  className="w-10 h-10 rounded-lg border border-white/10 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={element.color ?? '#1a1a1a'}
                  onChange={e => update('color', e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 font-mono"
                />
              </div>
            </Section>
            <Section title="Stroke Width">
              <div className="flex items-center gap-3">
                <input
                  type="range" min={1} max={20} step={1}
                  value={element.strokeWidth ?? 2}
                  onChange={e => update('strokeWidth', Number(e.target.value))}
                  className="flex-1 accent-indigo-500"
                />
                <span className="text-xs text-slate-400 w-8 text-right">{element.strokeWidth ?? 2}px</span>
              </div>
            </Section>
          </>
        )}

        {/* Draw properties */}
        {element.type === 'draw' && (
          <>
            <Section title="Color">
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={element.color ?? '#1a1a1a'}
                  onChange={e => update('color', e.target.value)}
                  className="w-10 h-10 rounded-lg border border-white/10 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={element.color ?? '#1a1a1a'}
                  onChange={e => update('color', e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500 font-mono"
                />
              </div>
            </Section>
            <Section title="Stroke Width">
              <div className="flex items-center gap-3">
                <input
                  type="range" min={1} max={20} step={1}
                  value={element.strokeWidth ?? 3}
                  onChange={e => update('strokeWidth', Number(e.target.value))}
                  className="flex-1 accent-indigo-500"
                />
                <span className="text-xs text-slate-400 w-8 text-right">{element.strokeWidth ?? 3}px</span>
              </div>
            </Section>
          </>
        )}

        {/* Layer order */}
        <Section title="Layer">
          <div className="flex gap-2">
            <button
              onClick={() => bringToFront(element.id)}
              className="flex-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 transition-all"
            >
              ↑ Front
            </button>
            <button
              onClick={() => sendToBack(element.id)}
              className="flex-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 transition-all"
            >
              ↓ Back
            </button>
          </div>
        </Section>

        {/* Copy / Paste */}
        <Section title="Actions">
          <div className="flex gap-2">
            <button
              onClick={copyElement}
              className="flex-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 transition-all"
            >
              📋 Copy
            </button>
            <button
              onClick={pasteElement}
              className="flex-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 transition-all"
            >
              📌 Paste
            </button>
          </div>
          <button
            onClick={() => deleteElement(element.id)}
            className="w-full mt-2 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-xs text-red-400 transition-all"
          >
            🗑 Delete Element
          </button>
        </Section>
      </div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div>
      <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">{title}</p>
      {children}
    </div>
  )
}

function NumberInput({ label, value, onChange }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] text-slate-500">{label}</label>
      <input
        type="number"
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white outline-none focus:border-indigo-500 transition-all text-center"
      />
    </div>
  )
}
