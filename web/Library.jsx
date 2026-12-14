import React, { useState, useRef, useEffect } from 'react'
import {
  PanelsTopLeft,
  Users,
  Shirt,
  MapPin,
  Box,
  Upload,
  Search,
  Check,
  X,
  Maximize2,
  ChevronDown,
  ImagePlus,
  SlidersHorizontal,
  ArrowRight,
  Trash2,
  Blend,
  ArrowUpRight,
} from 'lucide-react'
import { templates, types, categories } from './templates.mjs'
import { presets, group, groups } from './scene.mjs'
import { keys, feature, picks, title, source, recommend, uploadFile, itemId } from './brief.mjs'

const tabs = ['Templates', 'Characters', 'Wardrobe', 'Locations', 'Props', 'Uploads']
const tabIcons = [PanelsTopLeft, Users, Shirt, MapPin, Box, Upload]
const categoryNames = {
  Tech: 'Electronics',
  Health: 'Health & clinics',
  Property: 'Real estate',
  Food: 'Food & drink',
}
export const mediums = ['Photorealistic', 'Graphic']
export function Dialog({ close, heading, children, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className={className}
      aria-label={heading}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
      onCancel={close}
    >
      <div className="dialogBody">
        <div className="between dialogTitle">
          <h2>{heading}</h2>
          <button aria-label="Close" className="icon" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Select({ children, value, onChange, label, icon: Icon }) {
  return (
    <label className="select">
      {Icon && <Icon size={16} />}
      <select value={value} aria-label={label} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
      <ChevronDown size={14} />
    </label>
  )
}
function Thumb({ k, n, large }) {
  return (
    <div className={'photo ' + k + (k === 'wardrobe' && n >= 3 ? ' crop' : '')}>
      <img
        width="400"
        height="500"
        loading={large ? 'eager' : 'lazy'}
        draggable="false"
        src={source(k, n)}
        alt=""
      />
    </div>
  )
}
function LookSelect({ b, patch, k, n }) {
  const id = itemId(k, n)
  return (
    <Select
      label={title(k, n) + ' image type'}
      value={b.looks[id] || ''}
      onChange={(v) => patch({ looks: { ...b.looks, [id]: v } })}
    >
      <option value="">Follow brief</option>
      {mediums.map((x) => (
        <option key={x}>{x}</option>
      ))}
    </Select>
  )
}
function RoleSelect({ b, patch, n }) {
  return (
    <Select
      label={'Use ' + n.name + ' as'}
      value={n.role}
      onChange={(role) => patch({ upload: b.upload.map((o) => (o === n ? { ...o, role } : o)) })}
    >
      {['Product', 'Character', 'Wardrobe', 'Location', 'Prop', 'Style'].map((t) => (
        <option key={t}>{t}</option>
      ))}
    </Select>
  )
}
export function Tray({ b, toggle, patch, review }) {
  const list = picks(b)
  return (
    <section className="trayBlock">
      <div className="between">
        <h3>References {list.length > 0 && <b className="count">{list.length}</b>}</h3>
        {list.length > 0 ? (
          <button className="text" onClick={review}>
            Review <ArrowUpRight size={14} />
          </button>
        ) : (
          <span className="hint">Optional</span>
        )}
      </div>
      {list.length === 0 ? (
        <div className="trayEmpty">
          <Blend size={20} />
          Select references to blend into one scene
        </div>
      ) : (
        <div className="tray">
          {list.map(({ k, n }) => (
            <button
              key={itemId(k, n)}
              aria-label={'Remove ' + title(k, n)}
              title={'Remove ' + title(k, n)}
              onClick={() => toggle(k, n)}
            >
              <Thumb k={k} n={n} large />
              <i>
                <X size={11} strokeWidth={3} />
              </i>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
export function Review({ b, patch, toggle, close }) {
  return (
    <Dialog close={close} heading="Selected references" className="review">
      <p>
        Set an image type for each subject, or let it follow the brief. Mixed styles and exact likenesses
        can vary. Outfits pair with people in selection order. You can specify who wears what in your
        prompt.
      </p>
      <div className="reviewList">
        {picks(b).map(({ k, n }) => (
          <div key={itemId(k, n)} className="reviewRow">
            <Thumb k={k} n={n} />
            <div className="reviewTitle">
              {title(k, n)}
              <small>{k === 'template' ? 'Art direction' : tabs[keys.indexOf(k)]}</small>
            </div>
            {k === 'upload' && <RoleSelect b={b} patch={patch} n={n} />}
            {k !== 'template' && <LookSelect k={k} n={n} b={b} patch={patch} />}
            <button className="icon" aria-label={'Remove ' + title(k, n)} onClick={() => toggle(k, n)}>
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
      <div className="between">
        <button
          className="text"
          onClick={() => {
            patch({
              ...Object.fromEntries(keys.map((k) => [k, []])),
              looks: {},
              unused: [...b.upload, ...(b.unused || [])],
            })
            close()
          }}
        >
          Clear references
        </button>
        <button className="primary compact" onClick={close}>
          Done
        </button>
      </div>
    </Dialog>
  )
}
export function Library({ b, toggle, patch, tab, setTab, showBrief, notify }) {
  const [q, search] = useState(''),
    [filter, choose] = useState('All'),
    [cat, setCat] = useState('All'),
    [view, inspect] = useState(null),
    [busy, setBusy] = useState(false)
  const file = useRef(),
    area = useRef()
  const temp = tab === 'template',
    upload = tab === 'upload',
    people = tab === 'character',
    index = keys.indexOf(tab)
  const pool = temp
    ? [...new Set([...feature, ...templates.map((t) => t.id)])]
    : upload
      ? [...b.upload, ...(b.unused || [])]
      : presets[tab].map((_, n) => n)
  const top = recommend(b, tab)
  const matching = [...new Set([...top, ...pool])].filter((n) => {
    const t = temp && templates[n]
    const words = [
      title(tab, n),
      ...(people ? [group(n)] : []),
      ...(temp
        ? [
            t.category,
            categoryNames[t.category],
            types[t.type],
            t.terms?.join(' '),
            t.headline,
            t.sub,
            t.english,
          ]
        : []),
    ].join(' ')
    return (
      words.toLowerCase().includes(q.trim().toLowerCase()) &&
      (!temp ||
        ((cat === 'All' || t.category === cat) && (filter === 'All' || types[t.type] === filter))) &&
      (!people || filter === 'All' || group(n) === filter)
    )
  })
  function change(k) {
    setTab(k)
    choose('All')
    search('')
    setCat('All')
    area.current.scrollTop = 0
  }
  async function add(files) {
    if (!files?.length || busy) return
    if (files.length + picks(b).filter((x) => x.k !== 'template').length > 16)
      return notify('Use up to 16 subject and scene photos together.')
    setBusy(true)
    try {
      const images = []
      for (const f of files) images.push(await uploadFile(f))
      patch({ upload: [...b.upload, ...images] })
    } catch (err) {
      notify(err.message)
    } finally {
      setBusy(false)
      if (file.current) file.current.value = ''
    }
  }
  function cards(items) {
    return (
      <div className={'grid ' + (temp ? 'posters' : tab + 'Grid')}>
        {items.map((n) => {
          const checked = b[tab].includes(n)
          const name = title(tab, n)
          return (
            <article key={itemId(tab, n)} className={'tile ' + (checked ? 'picked' : '')}>
              <button
                className="tileBtn"
                role="checkbox"
                aria-checked={checked}
                aria-label={name}
                onClick={() => toggle(tab, n)}
              >
                <div className="frame">
                  <Thumb k={tab} n={n} />
                  <span className="tick">{checked && <Check strokeWidth={3} size={15} />}</span>
                </div>
                <div className="tileLabel">{name}</div>
              </button>
              <button className="inspect" aria-label={'Preview ' + name} onClick={() => inspect(n)}>
                <Maximize2 size={15} />
              </button>
              {upload && checked && <RoleSelect n={n} b={b} patch={patch} />}
            </article>
          )
        })}
      </div>
    )
  }
  const related = matching.filter((n) => top.includes(n))
  return (
    <main className="library" ref={area}>
      <div className="shelf">
        <div className="between libraryHeading">
          <h1>Reference library</h1>
          {!upload && (
            <label className="search">
              <Search size={17} />
              <input
                value={q}
                type="search"
                aria-label="Search references"
                placeholder={'Search ' + tabs[index].toLowerCase() + '…'}
                name="reference"
                autoComplete="off"
                onChange={(e) => search(e.target.value)}
              />
            </label>
          )}
        </div>
        <nav className="tabs">
          {keys.map((k, i) => {
            const Icon = tabIcons[i]
            return (
              <button
                aria-label={tabs[i]}
                aria-current={tab === k ? 'page' : undefined}
                key={k}
                onClick={() => change(k)}
              >
                <Icon size={17} />
                {tabs[i]}
                {b[k].length > 0 && <b className="count">{b[k].length}</b>}
              </button>
            )
          })}
        </nav>
        {(temp || people) && (
          <div className="filters">
            <div className="compactFilters">
              <Select label="Filter references" value={filter} onChange={choose}>
                {['All', ...(temp ? types : groups)].map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? 'All ' + (temp ? 'templates' : 'characters') : t}
                  </option>
                ))}
              </Select>
            </div>
            <div className="scrollRow">
              {['All', ...(temp ? types : groups)].map((t) => (
                <button
                  key={t}
                  aria-pressed={filter === t}
                  className={'chip ' + (filter === t ? 'on' : '')}
                  onClick={() => choose(t)}
                >
                  {t === 'All' ? 'All ' + (temp ? 'templates' : 'characters') : t}
                </button>
              ))}
            </div>
            {temp && (
              <Select label="Industry" icon={SlidersHorizontal} value={cat} onChange={setCat}>
                {categories.map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? 'Industry' : categoryNames[t] || t}
                  </option>
                ))}
              </Select>
            )}
          </div>
        )}
        {!temp && !people && !upload && (
          <div className="promptInfo">
            {
              {
                wardrobe:
                  'Choose outfits in the same order as your characters. Specify pairings in the brief.',
                location: 'Select one or more places. Describe how they connect in your brief.',
                props: 'Choose products or objects for the scene. You can also upload your own.',
              }[tab]
            }
          </div>
        )}
      </div>
      <div className="catalog">
        {upload && (
          <>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              multiple
              ref={file}
              onChange={(e) => add(e.target.files)}
            />
            <button
              className="drop"
              onClick={() => file.current.click()}
              disabled={busy}
              onDrop={(e) => {
                e.preventDefault()
                add(e.dataTransfer.files)
              }}
              onDragOver={(e) => e.preventDefault()}
            >
              <ImagePlus size={29} />
              <strong>{busy ? 'Preparing photos…' : 'Upload reference images'}</strong>
              <span>Drop files here or click to choose JPG, PNG or WebP up to 16 MB each.</span>
            </button>
            <p>
              Choose what each photo represents. Selected images are sent to the AI when you generate.
            </p>
          </>
        )}
        {related.length > 0 && (
          <>
            <h3 className="reco">
              Suggested for{' '}
              {b.template
                .map((i) => templates[i].name)
                .slice(0, 2)
                .join(' + ')}
            </h3>
            {cards(related)}
            <h3 className="reco">More {tabs[index].toLowerCase()}</h3>
          </>
        )}
        {!matching.length && !upload && (
          <div className="empty">
            <Search />
            <h2>No matches</h2>
            <button className="outline" onClick={() => change(tab)}>
              Reset filters
            </button>
          </div>
        )}
        {cards(matching.filter((n) => !top.includes(n)))}
      </div>
      {view !== null && (
        <Dialog heading={title(tab, view)} close={() => inspect(null)} className="viewer">
          <Thumb k={tab} n={view} large />
          {temp && (
            <p>
              {templates[view].category} · {types[templates[view].type]} · Uses the design style and
              color palette. Your brief supplies the content.
            </p>
          )}
          <div className="between">
            {!temp && <LookSelect k={tab} n={view} b={b} patch={patch} />}
            <button
              className="primary"
              onClick={() => {
                toggle(tab, view)
                inspect(null)
              }}
            >
              {b[tab].includes(view) ? 'Remove reference' : 'Add reference'}
            </button>
          </div>
        </Dialog>
      )}
      <div className="mobileDock">
        <button className="primary" onClick={showBrief}>
          Creative brief {picks(b).length > 0 && '(' + picks(b).length + ')'} <ArrowRight size={17} />
        </button>
      </div>
    </main>
  )
}
