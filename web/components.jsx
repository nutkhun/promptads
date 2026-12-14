import React, { useRef, useState, useEffect, useLayoutEffect } from 'react'
import {
  ChevronDown,
  ChevronRight,
  Check,
  X,
  Search,
  Minus,
  Plus,
  Maximize,
  Type,
  ImagePlus,
  Shapes,
  Layers,
  LoaderCircle,
  MoveUp,
  MoveDown,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  AlignLeft,
  AlignCenter,
  ArrowLeft,
  Minimize,
  BadgePercent,
  Megaphone,
  Package,
  CalendarDays,
  Printer,
  Flag,
  RectangleVertical,
  RectangleHorizontal,
  ChevronLeft,
} from 'lucide-react'
import { templates, sizes, roles, fonts, design, types, categories } from './templates.mjs'
import { render } from './render.mjs'

export function IconBtn({ title, icon: Icon, className = '', ...props }) {
  return (
    <button title={title} aria-label={title} className={'icon-btn ' + className} {...props}>
      <Icon size={18} />
    </button>
  )
}
export function Dialog({ title, close, children, wide = false }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className={wide ? 'wide' : ''}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialog-content">
        <div className="heading">
          <h2>{title}</h2>
          <IconBtn icon={X} title="Close" onClick={close} />
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Poster({ project, small = false, onBounds }) {
  const ref = useRef()
  useLayoutEffect(() => {
    let live = true
    const off = document.createElement('canvas')
    render(off, project, small ? 360 : Math.min(sizes[project.size][2], 1920))
      .then((bounds) => {
        if (!live) return
        const target = ref.current
        target.width = off.width
        target.height = off.height
        target.getContext('2d').drawImage(off, 0, 0)
        onBounds?.(bounds)
      })
      .catch(console.error)
    return () => {
      live = false
    }
  }, [project, small])
  return <canvas ref={ref} aria-label={project.name + ' poster'} />
}
const thumbs = templates.map((t) => design(t.id))
const featured = [
  0, 12, 30, 24, 41, 27, 43, 14, 21, 34, 49, 36, 3, 18, 51, 56, 50, 44, 38, 1, 2, 4, 5, 6, 7, 8, 9, 10,
  11,
]
const library = [
  ...featured.map((i) => templates[i]),
  ...templates.filter((t) => !featured.includes(t.id)),
]
function Preview({ id }) {
  const [loaded, setLoaded] = useState(false),
    ref = useRef()
  useEffect(() => {
    const ob = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          ob.disconnect()
          setLoaded(true)
        }
      },
      { rootMargin: '300px' },
    )
    if (ref.current) ob.observe(ref.current)
    return () => ob.disconnect()
  }, [])
  return loaded ? (
    <Poster project={thumbs[id]} small />
  ) : (
    <span className="thumb-placeholder" ref={ref} />
  )
}
export function TemplateList({ p, choose }) {
  const [active, setActive] = useState('All'),
    [q, setQ] = useState(''),
    [search, setSearch] = useState(false)
  const ref = useRef()
  const [scroll, setScroll] = useState([false, true])
  const filter = library.filter(
    (t) =>
      (active === 'All' || active === t.category) &&
      (
        t.name +
        ' ' +
        t.category +
        ' ' +
        t.headline +
        ' ' +
        types[t.type] +
        ' ' +
        t.prompt +
        ' ' +
        (t.terms || []).join(' ') +
        ' ' +
        (t.english || '')
      )
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  )
  function sync() {
    const el = ref.current
    setScroll([el.scrollLeft > 5, el.scrollLeft + el.clientWidth < el.scrollWidth - 4])
  }
  useLayoutEffect(() => {
    const ob = new ResizeObserver(sync)
    if (ref.current) ob.observe(ref.current)
    return () => ob.disconnect()
  }, [])
  return (
    <>
      <div className="template-head">
        <div className="heading">
          {search ? (
            <>
              <input
                autoFocus
                className="search"
                placeholder="Search templates"
                type="search"
                aria-label="Search templates"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <IconBtn
                title="Close search"
                icon={X}
                onClick={() => {
                  setSearch(false)
                  setQ('')
                }}
              />
            </>
          ) : (
            <>
              <h2>
                Templates <small className="count">{filter.length}</small>
              </h2>
              <IconBtn
                title="Search templates"
                icon={Search}
                onClick={() => (setActive('All'), setSearch(true))}
              />
            </>
          )}
        </div>
        <div className="category-wrap">
          {scroll[0] && (
            <button
              className="scroll scrollback"
              aria-label="Previous categories"
              onClick={() => ref.current.scrollBy({ left: -160, behavior: 'smooth' })}
            >
              <ChevronLeft size={16} />
            </button>
          )}
          <div ref={ref} className="categories" onScroll={sync}>
            {categories.map((c) => (
              <button
                key={c}
                className={c === active ? 'active' : ''}
                onClick={(e) => {
                  setActive(c)
                  e.currentTarget.scrollIntoView({
                    inline: 'center',
                    block: 'nearest',
                    behavior: 'smooth',
                  })
                }}
              >
                {c}
              </button>
            ))}
          </div>
          {scroll[1] && (
            <button
              className="scroll"
              aria-label="More categories"
              onClick={() => ref.current.scrollBy({ left: 160, behavior: 'smooth' })}
            >
              <ChevronRight size={16} />
            </button>
          )}
        </div>
      </div>
      <div className="template-scroll" key={q + active}>
        <div className="template-grid">
          {filter.map((t) => (
            <button
              key={t.id}
              className={'template ' + (p.template === t.id ? 'selected' : '')}
              onClick={() => choose(t.id)}
              title={t.name}
              aria-label={'Use ' + t.name}
              aria-pressed={t.id === p.template}
            >
              <Preview id={t.id} />
              {p.template === t.id && (
                <span className="check">
                  <Check size={14} strokeWidth={3} />
                </span>
              )}
            </button>
          ))}
        </div>
        {!filter.length && (
          <div className="empty">
            No templates match your search.
            <button
              className="link"
              onClick={() => {
                setQ('')
                setActive('All')
              }}
            >
              Show all templates
            </button>
          </div>
        )}
      </div>
    </>
  )
}
export const typeIcons = [Megaphone, Package, Flag, Printer, CalendarDays, BadgePercent]
export function SizeIcon({ index }) {
  if (index <= 2)
    return (
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle fill="currentColor" cx="17.4" cy="6.7" r=".5" />
      </svg>
    )
  return index <= 4 ? <RectangleHorizontal /> : <RectangleVertical />
}
export function Select({ title, icon: Icon, label, options, value, onChange }) {
  const [open, setOpen] = useState(false),
    ref = useRef()
  useEffect(() => {
    const close = (e) => {
      if (!ref.current.contains(e.target) || e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [])
  return (
    <div className="field" ref={ref}>
      <label>{title}</label>
      <button
        className="select"
        aria-label={title + ', ' + label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {Icon ? <Icon /> : <SizeIcon index={value} />}
        <span>{label}</span>
        {!Icon && <small>{sizes[value][1]}</small>}
        <ChevronDown />
      </button>
      {open && (
        <div
          className={
            'select-options ' +
            (ref.current?.getBoundingClientRect().bottom > window.innerHeight * 0.6 ? 'above' : '')
          }
        >
          {options.map((name, i) => {
            const Pic = typeIcons[i]
            return (
              <button
                key={i}
                className={value === i ? 'chosen' : ''}
                onClick={() => {
                  setOpen(false)
                  onChange(i)
                }}
              >
                {Icon ? <Pic size={18} /> : <SizeIcon index={i} />}
                <span>
                  {name}
                  {!Icon && (
                    <small>
                      {sizes[i][2]} × {sizes[i][3]} px
                    </small>
                  )}
                </span>
                {value === i && <Check size={16} />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
export function Studio({
  p,
  open,
  addText,
  selected,
  setSelected,
  change,
  busy,
  cancel,
  edit,
  focus,
  setFocus,
}) {
  const [bounds, setBounds] = useState([]),
    [zoom, setZoom] = useState(1),
    [frame, setFrame] = useState([0, 0])
  const area = useRef(),
    card = useRef(),
    drag = useRef()
  const [, , width, height] = sizes[p.size]
  useLayoutEffect(() => {
    const ob = new ResizeObserver(([entry]) =>
      setFrame([entry.contentRect.width, entry.contentRect.height]),
    )
    ob.observe(area.current)
    return () => ob.disconnect()
  }, [])
  useEffect(() => {
    setZoom(1)
  }, [p.size])
  const ratio = Math.min(frame[0] / width, frame[1] / height)
  const scale = ratio * zoom
  const clicked = bounds.find((b) => b.id === selected)
  const onStart = (e) => {
    if (e.button !== 0) return
    const rect = card.current.getBoundingClientRect()
    const x = (e.clientX - rect.x) / rect.width,
      y = (e.clientY - rect.y) / rect.height
    const matches = bounds.filter(
      (b) => x >= b.x - 0.006 && x <= b.x + b.w + 0.006 && y >= b.y - 0.006 && y <= b.y + b.h + 0.006,
    )
    const hit = matches.find((b) => b.id === selected) || matches.at(-1)
    if (!hit) {
      setSelected(null)
      return
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    setSelected(hit.id)
    const target = p.layers.find((l) => l.id === hit.id)
    drag.current = { rect, hit, target, x, y, moved: false }
  }
  function pointerMove(e) {
    const d = drag.current
    if (!d) return
    const dx = (e.clientX - d.rect.x) / d.rect.width - d.x,
      dy = (e.clientY - d.rect.y) / d.rect.height - d.y
    if (!d.moved && Math.abs(dx) + Math.abs(dy) < 0.005) return
    d.moved = true
    const clamp = (n) => Math.max(0, Math.min(1, n))
    change(
      {
        ...p,
        layers: p.layers.map((l) =>
          l.id === d.hit.id
            ? {
                ...d.target,
                x: clamp(d.target.x + dx * d.hit.dx),
                y: clamp(d.target.y + dy * (d.hit.dy || 1)),
              }
            : l,
        ),
      },
      'drag' + d.target.id,
    )
  }
  function endDrag() {
    if (drag.current && !drag.current.moved) edit(drag.current.hit.id)
    drag.current = null
  }
  return (
    <main
      className="studio"
      onPointerDown={(e) => {
        if (!card.current.contains(e.target) && !e.target.closest('button')) setSelected(null)
      }}
    >
      <div className="bar tools">
        <button onClick={addText}>
          <Type />
          Text
        </button>
        <button onClick={() => open('image')}>
          <ImagePlus />
          Image
        </button>
        <button onClick={() => open('elements')}>
          <Shapes />
          Elements
        </button>
        <button onClick={() => open('layers')}>
          <Layers />
          Layers
        </button>
      </div>
      <div className="workspace" ref={area}>
        <div className="canvas-holder">
          <div
            className={'canvas ' + (clicked ? 'move' : '')}
            style={{ width: width * scale, height: height * scale }}
            ref={card}
            onPointerDown={onStart}
            onPointerMove={pointerMove}
            onPointerUp={endDrag}
            onPointerCancel={() => (drag.current = null)}
          >
            <Poster project={p} onBounds={setBounds} />
            {clicked && (
              <div
                className="outline"
                style={{
                  left: clicked.x * 100 + '%',
                  top: clicked.y * 100 + '%',
                  width: clicked.w * 100 + '%',
                  height: clicked.h * 100 + '%',
                  transform: 'rotate(' + clicked.angle + 'deg)',
                }}
              />
            )}
          </div>
        </div>
      </div>
      {busy && (
        <div className="busy">
          <LoaderCircle className="spin" />
          {busy}
          <button onClick={cancel}>Cancel</button>
        </div>
      )}
      <div className="bar zoom">
        <IconBtn
          title="Zoom out"
          icon={Minus}
          disabled={zoom <= 0.51}
          onClick={() => setZoom(Math.max(0.5, zoom - 0.2))}
        />
        <button className="percent" title="Fit poster" onClick={() => setZoom(1)}>
          {Math.round(scale * 100)}%
        </button>
        <IconBtn
          title="Zoom in"
          icon={Plus}
          disabled={zoom >= 3}
          onClick={() => setZoom(Math.min(3, zoom + 0.2))}
        />
        <i />
        <IconBtn
          icon={focus ? Minimize : Maximize}
          title={focus ? 'Exit focus mode' : 'Focus mode'}
          onClick={() => {
            setFocus(!focus)
            setZoom(1)
          }}
        />
      </div>
    </main>
  )
}
export function LayerEditor({ l, modify, action, back }) {
  return (
    <div className="stack editor">
      <div className="heading">
        <button className="text-btn" onClick={back}>
          <ArrowLeft size={17} />
          All layers
        </button>
        <div className="line">
          <IconBtn
            title={l.hidden ? 'Show' : 'Hide'}
            icon={l.hidden ? EyeOff : Eye}
            onClick={() => modify({ hidden: !l.hidden })}
          />
          <IconBtn icon={Copy} title="Duplicate layer" onClick={() => action('duplicate')} />
          <IconBtn icon={Trash2} title="Delete layer" onClick={() => action('delete')} />
        </div>
      </div>
      {l.text !== undefined && (
        <>
          <label>
            {roles[l.role]}
            <textarea
              autoFocus
              value={l.text}
              maxLength={200}
              onChange={(e) => modify({ text: e.target.value })}
            />
          </label>
          <label>
            Typeface
            <select value={l.font} onChange={(e) => modify({ font: e.target.value })}>
              {Object.keys(fonts).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <div className="line">
            <button
              className={'format ' + (l.weight >= 700 ? 'on' : '')}
              onClick={() =>
                modify({
                  weight: l.weight >= 700 ? 500 : 800,
                  font: ['Modern', 'Thai'].includes(l.font) ? l.font : 'Modern',
                })
              }
            >
              <b>B</b>
            </button>
            <button
              className={'format ' + (l.italic ? 'on' : '')}
              onClick={() => modify({ italic: !l.italic })}
            >
              <em>I</em>
            </button>
            <button
              className={'format ' + (l.left ? 'on' : '')}
              title="Text alignment"
              onClick={() => modify({ left: !l.left, x: l.left ? 0.5 : 0.07 })}
            >
              {l.left ? <AlignLeft size={18} /> : <AlignCenter size={18} />}
            </button>
            <button
              className={'format ' + (l.shadow ? 'on' : '')}
              onClick={() => modify({ shadow: !l.shadow })}
            >
              Shadow
            </button>
          </div>
        </>
      )}
      {l.color && (
        <label className="heading">
          Color{' '}
          <input type="color" value={l.color} onChange={(e) => modify({ color: e.target.value })} />
        </label>
      )}
      {l.fill && (
        <label className="heading">
          Button color{' '}
          <input type="color" value={l.fill} onChange={(e) => modify({ fill: e.target.value })} />
        </label>
      )}
      <label>
        Size
        <input
          type="range"
          min=".012"
          max={l.src ? 1.3 : l.shape ? 0.9 : 0.4}
          step=".001"
          value={l.size}
          onChange={(e) => modify({ size: +e.target.value })}
        />
      </label>
      <label>
        Rotation
        <input
          type="range"
          min="-180"
          max="180"
          step="1"
          value={l.angle || 0}
          onChange={(e) => modify({ angle: +e.target.value })}
        />
      </label>
      <div className="line">
        <button className="secondary" onClick={() => action('up')}>
          <MoveUp />
          Forward
        </button>
        <button className="secondary" onClick={() => action('down')}>
          <MoveDown />
          Back
        </button>
      </div>
      <button className="primary" onClick={() => action('done')}>
        Done
      </button>
    </div>
  )
}
