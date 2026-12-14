import { Picker } from './Picker'
import { selectedItems, isScene } from './scene.mjs'
import { tastes } from './campaigns.mjs'
import { styleProject, goals } from './generate.mjs'
import React, { useState, useRef, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { get, set, setMany, del, entries } from 'idb-keyval'
import {
  Sparkles,
  Target,
  WandSparkles,
  ChevronDown,
  ChevronRight,
  FolderClosed,
  Download,
  Undo2,
  Redo2,
  CloudCheck,
  CloudOff,
  Plus,
  Check,
  ImagePlus,
  ImageIcon,
  Layers,
  Type,
  CircleSlash,
  Trash2,
  Copy,
  Settings2,
  HelpCircle,
  Grid2X2,
  PencilLine,
  Package,
  RefreshCw,
  EyeOff,
  Globe,
  Shapes,
  SquarePen,
  RectangleVertical,
  SwatchBook,
  Aperture,
  LoaderCircle,
} from 'lucide-react'
import {
  Poster,
  Studio,
  LayerEditor,
  IconBtn,
  Dialog,
  TemplateList,
  Select,
  typeIcons,
} from './components'
import {
  types,
  sizes,
  templates,
  presets,
  sceneName,
  asset,
  roles,
  design,
  textLayer,
  applyTemplate,
} from './templates.mjs'
import { generate, withCopy, modelNames, availableModels } from './generate.mjs'
import { exportPoster } from './export.mjs'
import { loadPhoto } from './render.mjs'
import './fonts.css'
import './style.css'

const uid = () => crypto.randomUUID()
const makeProject = () => ({ ...design(), id: uid() })
const initial = makeProject()
const modes = ['Auto', 'English', 'ไทย']
const labels = { character: 'Character', wardrobe: 'Wardrobe', location: 'Location', props: 'Props' }
const titles = {
  variants: 'Choose ad copy',
  goals: 'Campaign goals',
  templates: 'Templates',
  edit: 'Edit layer',
  newText: 'Add text',
  image: 'Add image',
  elements: 'Elements',
  layers: 'Layers',
  export: 'Export poster',
  settings: 'AI settings',
  help: 'Studio guide',
  projects: 'My projects',
  name: 'Project name',
  ...labels,
}
const apiDefaults = { model: 'auto', openai: '', anthropic: '', passcode: '', images: false }
const blankHistory = () => ({ past: [], future: [], key: null, last: 0 })
function App() {
  const [goalDraft, setGoalDraft] = useState({})
  const [variants, setVariants] = useState([])
  const [p, setP] = useState(initial),
    [ready, setReady] = useState(false),
    [tab, setTab] = useState('Create'),
    [modal, open] = useState(''),
    [menu, setMenu] = useState(''),
    [selected, select] = useState(null),
    [focus, setFocus] = useState(false),
    [mobile, setMobile] = useState('poster')
  const [config, setConfig] = useState(apiDefaults),
    [draft, setDraft] = useState(config)
  const [toast, notify] = useState(''),
    [busy, setBusy] = useState(''),
    [saved, setSaved] = useState('Saving'),
    [projects, setProjects] = useState([]),
    [name, setName] = useState(''),
    [format, setFormat] = useState('PNG'),
    [mult, setMult] = useState(1),
    [pending, setPending] = useState(false),
    [confirmId, setConfirmId] = useState('')
  const history = useRef(blankHistory()),
    controller = useRef(),
    current = useRef(initial),
    file = useRef(),
    uploadKind = useRef(),
    saveVersion = useRef(0)
  const hist = history.current
  const layer = p.layers.find((l) => l.id === selected)
  useEffect(() => {
    get('current')
      .then((id) => (id ? get('doc:' + id) : null))
      .then((doc) => {
        if (doc) {
          current.current = doc
          setP(doc)
        }
      })
      .catch(() => setSaved('Unavailable'))
      .finally(() => setReady(true))
    fetch('/api/status')
      .then((r) => r.json())
      .then((data) =>
        setConfig((c) => ({ ...c, remoteOpen: !!data.openai, remoteClaude: !!data.anthropic })),
      )
      .catch(() => {})
  }, [])
  useEffect(() => {
    if (!ready) return
    const version = ++saveVersion.current
    setSaved('Saving')
    const save = () =>
      setMany([
        ['doc:' + p.id, { ...p, updated: Date.now() }],
        ['current', p.id],
      ])
        .then(() => {
          if (version === saveVersion.current) setSaved('Saved')
        })
        .catch(() => setSaved('Unavailable'))
    const timer = setTimeout(save, 180)
    window.addEventListener('pagehide', save)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pagehide', save)
    }
  }, [ready, p])
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => notify(''), 4200)
      return () => clearTimeout(t)
    }
  }, [toast])
  function change(next, key) {
    const h = history.current
    if (!key || key !== h.key || Date.now() - h.last > 750) {
      h.past = [...h.past.slice(-49), current.current]
    }
    h.last = Date.now()
    h.key = key
    h.future = []
    current.current = next
    setP(next)
  }
  function patch(fields, key) {
    change({ ...current.current, ...fields }, key)
  }
  function modify(fields, id = selected) {
    const doc = current.current
    patch(
      { layers: doc.layers.map((l) => (l.id === id ? { ...l, ...fields } : l)) },
      'edit' + id + Object.keys(fields).join(),
    )
  }
  function undo(redo = false) {
    const h = history.current,
      a = redo ? h.future : h.past,
      b = redo ? h.past : h.future
    if (!a.length) return
    b.push(current.current)
    h.key = null
    current.current = a.pop()
    setP(current.current)
    select(null)
    setMenu('')
  }
  function close() {
    open('')
    select(null)
    setConfirmId('')
  }
  function show(key) {
    setMenu('')
    if (key === 'projects')
      entries()
        .then((data) =>
          setProjects(
            data
              .filter(([k, v]) => k.startsWith('doc:') && v.id !== current.current.id)
              .map(([, v]) => v)
              .sort((a, b) => b.updated - a.updated),
          ),
        )
        .catch(() => notify('Browser storage is unavailable'))
    if (key === 'goals')
      setGoalDraft({ goal: p.goal || 0, audience: p.audience || '', business: p.business || '' })
    if (key === 'settings') setDraft(config)
    if (key === 'name') setName(p.name)
    if (key === 'export') {
      setMult(1)
      setFormat('PNG')
    }
    open(key)
  }
  useEffect(() => {
    function shortcuts(e) {
      if (e.key === 'Escape') {
        setMenu('')
        if (!modal) {
          select(null)
          setFocus(false)
          setMobile('poster')
        }
      }
      if (e.target.matches('input,textarea,select') || modal || busy) return
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        undo(e.shiftKey)
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        show('export')
      }
      if (selected && ['Delete', 'Backspace'].includes(e.key)) action('delete')
    }
    document.addEventListener('keydown', shortcuts)
    return () => document.removeEventListener('keydown', shortcuts)
  })
  async function goProject(next) {
    try {
      await set('doc:' + p.id, { ...p, updated: Date.now() })
    } catch {
      notify('Could not save the current project. Check browser storage.')
      return
    }
    current.current = next
    setP(next)
    history.current = blankHistory()
    close()
    setMenu('')
    setTab('Create')
    setMobile('poster')
  }
  function action(type) {
    if (type === 'done') return close()
    if (type === 'duplicate')
      return add({
        ...layer,
        role: layer.src || layer.shape ? 'sticker' : layer.role === 'plane' ? 'plane' : 'extra',
        y: Math.min(0.94, layer.y + 0.08),
      })
    const layers = p.layers.slice(),
      index = layers.findIndex((l) => l.id === selected)
    if (index < 0) return
    layers.splice(index, 1)
    if (type === 'delete') {
      if (layer.text !== undefined && layer.role !== 'extra')
        layers.splice(index, 0, { ...layer, text: '' })
      close()
    } else layers.splice(Math.max(0, index + (type === 'up' ? 1 : -1)), 0, layer)
    patch({ layers, ...(isScene(layer) && { rendered: '', lockScene: true }) })
    if (type !== 'delete') notify(type === 'up' ? 'Moved forward' : 'Moved back')
  }
  function edit(id) {
    select(id)
    show('edit')
  }
  function add(l) {
    const id = uid()
    patch({ layers: [...current.current.layers, { ...l, id }] })
    edit(id)
  }
  function addText() {
    add(
      textLayer('extra', 'Your text', 0.5, 0.48, 0.075, 0.91, '#ffffff', 'Modern', 800, {
        shadow: true,
      }),
    )
  }
  function choose(id) {
    if (id !== p.template) change(styleProject(applyTemplate(p, id), p.taste || 'Auto'))
    select(null)
    setTab('Create')
    setMobile('poster')
  }
  function sceneThumb(k) {
    const items = selectedItems(p, k)
    if (!items.length) return <Plus />
    const { preset, wear } = items[0]
    return <img alt="" src={asset(k, preset, wear)} />
  }
  function setScene(k, i) {
    const updates = { [k]: i, rendered: '', lockScene: true }
    if (k === 'location') updates.background = ''
    patch(updates)
    close()
  }
  function upload(kind) {
    uploadKind.current = kind
    file.current.click()
  }
  async function receive(e) {
    const input = e.target.files?.[0],
      kind = uploadKind.current
    e.target.value = ''
    if (!input) return
    try {
      if (input.size > 16000000) throw Error()
      const photo = await createImageBitmap(input)
      const canvas = document.createElement('canvas'),
        r = Math.min(1, 2200 / Math.max(photo.width, photo.height))
      canvas.width = photo.width * r
      canvas.height = photo.height * r
      canvas.getContext('2d').drawImage(photo, 0, 0, canvas.width, canvas.height)
      photo.close()
      const src = canvas.toDataURL('image/webp', 0.95)
      if (kind === 'background') {
        patch({ background: src, rendered: '', location: -1, lockScene: true })
        close()
        setMobile('poster')
      } else {
        const logo = kind === 'logo'
        const next = {
          id: uid(),
          role: kind,
          src,
          size: logo ? 0.14 : Math.min(0.47, (0.57 * canvas.width) / canvas.height),
          x: logo ? 0.15 : 0.61,
          y: logo ? 0.08 : 0.6,
        }
        patch({
          layers: [
            ...current.current.layers.filter((l) => !logo || !['brand', 'logo'].includes(l.role)),
            next,
          ],
        })
        edit(next.id)
      }
    } catch {
      notify('Choose a JPG, PNG or WebP image under 16 MB.')
    }
  }
  async function run(kind) {
    if (busy) return
    if (!p.prompt.trim()) {
      notify('Describe your ad first.')
      setTab('Create')
      return
    }
    const ctrl = new AbortController()
    controller.current = ctrl
    setBusy(
      kind === 'poster'
        ? 'Creating your poster…'
        : kind === 'enhance'
          ? 'Refining brief…'
          : 'Writing ad copy…',
    )
    try {
      const { target, result, local, image } = await generate(kind, p, config, ctrl.signal)
      if (ctrl.signal.aborted) return
      if (current.current !== p)
        throw Error('The design changed. Generate again to use your latest edits.')
      if (kind === 'variants') {
        setVariants(result)
        notify('')
        show('variants')
        return
      }
      if (kind === 'enhance') patch({ prompt: result })
      else {
        const doc = withCopy({ ...target, id: p.id }, result)
        if (image) {
          doc.rendered = image
          await loadPhoto(image)
        }
        if (ctrl.signal.aborted || current.current !== p) return
        change(doc)
        if (kind === 'copy') {
          setTab('Ad copy')
        } else setMobile('poster')
      }
      notify(
        (kind === 'enhance'
          ? 'Prompt enhanced'
          : kind === 'copy'
            ? 'Ad copy updated'
            : 'Poster created') +
          (local ? ' · Local studio' : ' · ' + modelNames[availableModels(config).model]),
      )
    } catch (e) {
      if (!ctrl.signal.aborted) notify(e.message)
    } finally {
      if (controller.current === ctrl) setBusy('')
    }
  }
  async function saveFile() {
    setPending(true)
    try {
      await exportPoster(p, format, mult)
      close()
      notify('Export ready')
    } catch {
      notify('Could not export. Try a smaller size.')
    } finally {
      setPending(false)
    }
  }
  const status =
    saved === 'Saved'
      ? 'Saved in this browser'
      : saved === 'Saving'
        ? 'Saving…'
        : 'Local storage unavailable'
  const server = !!(config.remoteOpen || config.remoteClaude)
  const local = availableModels(config).model === 'local'
  const activeModel = local ? 'Local studio' : modelNames[config.model]
  const switchMenu = (k) => setMenu(menu === k ? '' : k)
  const sidebar = (
    <>
      <div className="tabs">
        {['Create', 'Ad copy'].map((t, i) => (
          <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {i ? <SquarePen /> : <Sparkles />}
            {t}
          </button>
        ))}
      </div>
      {tab === 'Create' ? (
        <div className="form-scroll">
          <div className="field">
            <div className="heading">
              <label htmlFor="brief">Ad prompt</label>
              <button onClick={() => run('enhance')} className="link" disabled={!!busy}>
                <WandSparkles /> Enhance
              </button>
            </div>
            <div className="brief">
              <textarea
                maxLength={500}
                value={p.prompt}
                onChange={(e) => patch({ prompt: e.target.value }, 'prompt')}
                id="brief"
                placeholder="Describe your product, audience, offer and mood…"
              />
              <div className="heading">
                <button onClick={() => show('image')} className="attach">
                  <ImagePlus />
                  Add image
                </button>
                <button
                  className={'attach ' + (p.goal || p.business || p.audience ? 'has-goal' : '')}
                  onClick={() => show('goals')}
                >
                  <Target />
                  Goals
                </button>
                <small>{p.prompt.length}/500</small>
              </div>
            </div>
          </div>
          <div className="preferences">
            <Select
              title="Ad type"
              label={p.type}
              icon={typeIcons[types.indexOf(p.type)]}
              value={types.indexOf(p.type)}
              options={types}
              onChange={(i) => patch({ type: types[i] })}
            />
            <div className="field">
              <label htmlFor="style">Style</label>
              <select
                className="select"
                id="style"
                value={p.taste || 'Auto'}
                onChange={(e) => change(styleProject(p, e.target.value))}
              >
                {tastes.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <Select
            title="Poster size"
            label={sizes[p.size][0]}
            value={p.size}
            options={sizes.map((s) => s[0])}
            onChange={(i) => patch({ size: i })}
          />
          <div className="scenes">
            <div className="heading">
              <h3>Scene elements</h3>
              <IconBtn
                title="Reset scene"
                icon={RefreshCw}
                onClick={() => {
                  const d = design(p.template)
                  patch({
                    ...Object.fromEntries(Object.keys(labels).map((k) => [k, d[k]])),
                    rendered: '',
                    background: '',
                    lockScene: false,
                    customScene: d.customScene,
                    layers: [...d.layers.filter(isScene), ...p.layers.filter((l) => !isScene(l))],
                  })
                  notify('Scene reset')
                }}
              />
            </div>
            {Object.entries(labels).map(([k, title]) => (
              <button className="scene-row" key={k} onClick={() => show(k)}>
                <div className={'scene-thumb ' + k}>{sceneThumb(k)}</div>
                <span>{title}</span>
                <span className="choice">{sceneName(p, k)}</span>
                <ChevronRight />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="form-scroll copy-fields">
          <div className="heading">
            <h3>Poster text</h3>
            <button className="link" disabled={!!busy} onClick={() => run('variants')}>
              <WandSparkles />
              Suggest copy
            </button>
          </div>
          {['brand', 'hook', 'headline', 'sub', 'detail', 'caption', 'price', 'cta', 'legal'].map(
            (key) => {
              const l = p.layers.find((l) => l.role === key)
              return l ? (
                <label key={key}>
                  {roles[key]}
                  <input
                    type="text"
                    maxLength={key === 'legal' ? 200 : 90}
                    placeholder={'Add ' + roles[key].toLowerCase()}
                    value={l.text}
                    onChange={(e) => modify({ text: e.target.value, hidden: false }, l.id)}
                  />
                </label>
              ) : null
            },
          )}
          <button className="secondary" onClick={() => upload('logo')}>
            <ImagePlus />
            Upload brand logo
          </button>
        </div>
      )}
      <div className="generate-panel">
        <div className="ai-row">
          <button title={'AI settings · ' + activeModel} onClick={() => show('settings')}>
            <Aperture />
            {config.model === 'auto' ? 'Auto model' : activeModel}
            <ChevronDown />
          </button>
          <div className="relative">
            <button onClick={() => switchMenu('language')} title="Copy language">
              <Globe />
              {p.language === 'Auto' ? 'Auto language' : p.language}
              <ChevronDown />
            </button>
            {menu === 'language' && (
              <div className="popover above">
                {modes.map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      patch({ language: m })
                      setMenu('')
                    }}
                  >
                    {m === 'Auto' ? 'Match prompt' : m}
                    {m === p.language && <Check />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <button
          className="primary generate"
          disabled={!!busy}
          onClick={() => run(tab === 'Create' ? 'poster' : 'copy')}
        >
          {busy ? <LoaderCircle className="spin" /> : <Sparkles />}
          {busy || (tab === 'Create' ? 'Generate poster' : 'Generate copy')}
        </button>
      </div>
    </>
  )
  return (
    <div
      className={'app ' + (focus ? 'focus ' : '') + 'mobile-' + mobile}
      onClick={(e) => {
        if (!e.target.closest('.relative')) setMenu('')
      }}
    >
      <input type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={receive} ref={file} />
      <header>
        <div className="logo">
          <img src="/icon.svg" alt="" />
          PromptAds
        </div>
        <i />
        <div className="relative name">
          <button className="doc-name" onClick={() => switchMenu('doc')}>
            <span>{p.name}</span>
            <ChevronDown />
          </button>
          {menu === 'doc' && (
            <div className="popover">
              <button onClick={() => show('name')}>
                <PencilLine />
                Rename
              </button>
              <button onClick={() => goProject({ ...p, name: p.name + ' copy', id: uid() })}>
                <Copy />
                Duplicate
              </button>
              <button
                onClick={() => goProject({ ...makeProject(), name: 'Untitled poster', prompt: '' })}
              >
                <Plus />
                New poster
              </button>
              <button onClick={() => show('projects')}>
                <FolderClosed />
                My projects
              </button>
              <button onClick={() => show('settings')}>
                <Settings2 />
                AI settings
              </button>
            </div>
          )}
        </div>
        <span aria-label={status} title={status} className="status">
          {saved === 'Unavailable' ? <CloudOff /> : <CloudCheck />}
        </span>
        <div className="spacer" />
        <div className="line undo">
          <IconBtn title="Undo" icon={Undo2} disabled={!hist.past.length} onClick={() => undo()} />
          <IconBtn title="Redo" icon={Redo2} disabled={!hist.future.length} onClick={() => undo(true)} />
        </div>
        <i />
        <button className="projects-btn" onClick={() => show('projects')}>
          <FolderClosed />
          My projects
        </button>
        <button className="export" onClick={() => show('export')}>
          <Download />
          Export
        </button>
        <div className="relative account">
          <button className="avatar" aria-label="Workspace menu" onClick={() => switchMenu('account')}>
            <img src="/images/model4.webp" alt="" />
          </button>
          {menu === 'account' && (
            <div className="popover right">
              <button onClick={() => show('settings')}>
                <Settings2 />
                AI settings
              </button>
              <button onClick={() => show('help')}>
                <HelpCircle />
                Studio guide
              </button>
              <button onClick={() => show('projects')}>
                <FolderClosed />
                My projects
              </button>
            </div>
          )}
        </div>
      </header>
      <div className="desktop">
        <aside className="left">{sidebar}</aside>
        <Studio
          {...{ p, addText, selected, change, busy, edit, focus, setFocus }}
          open={show}
          setSelected={select}
          cancel={() => {
            controller.current.abort()
            setBusy('')
          }}
        />
        <aside className="right-panel">
          <TemplateList p={p} choose={choose} />
        </aside>
      </div>
      <nav className="mobile-nav">
        {[
          ['poster', 'Poster', RectangleVertical],
          ['create', 'Create', WandSparkles],
          ['copy', 'Ad copy', SquarePen],
          ['templates', 'Templates', Grid2X2],
        ].map(([key, title, Pic]) => (
          <button
            key={key}
            className={mobile === key ? 'on' : ''}
            onClick={() => {
              setMobile(key)
              setTab(key === 'copy' ? 'Ad copy' : 'Create')
            }}
          >
            <Pic />
            {title}
          </button>
        ))}
      </nav>
      {modal && (
        <Dialog title={titles[modal]} close={close} wide={modal === 'projects' || modal in presets}>
          {['character', 'wardrobe', 'props'].includes(modal) && (
            <Picker
              p={p}
              kind={modal}
              apply={(next) => {
                change({ ...next, lockScene: true })
                close()
                setMobile('poster')
              }}
            />
          )}
          {modal === 'location' && (
            <div className="preset-grid picker-grid">
              {[-1, ...presets[modal].map((_, i) => i)]
                .filter((i) => modal !== 'wardrobe' || i !== -1)
                .map((i) => (
                  <button
                    key={i}
                    className={p[modal] === i ? 'selected' : ''}
                    onClick={() => setScene(modal, i)}
                  >
                    <div className={'preset ' + modal}>
                      {i < 0 ? <CircleSlash /> : <img src={asset(modal, i, p.wardrobe)} alt="" />}
                      {p[modal] === i && (
                        <span className="check">
                          <Check size={14} />
                        </span>
                      )}
                    </div>
                    {i < 0 ? 'None' : sceneName({ ...p, [modal]: i }, modal)}
                  </button>
                ))}
            </div>
          )}
          {modal === 'goals' && (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault()
                patch(goalDraft)
                close()
              }}
            >
              <label>
                What should people do?
                <select
                  value={goalDraft.goal}
                  onChange={(e) => setGoalDraft({ ...goalDraft, goal: +e.target.value })}
                >
                  {goals.map(([title], i) => (
                    <option key={title} value={i}>
                      {title}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Brand or business
                <input
                  value={goalDraft.business}
                  maxLength={48}
                  placeholder="e.g. Siam Dental"
                  onChange={(e) => setGoalDraft({ ...goalDraft, business: e.target.value })}
                />
              </label>
              <label>
                Target audience
                <input
                  value={goalDraft.audience}
                  maxLength={100}
                  placeholder="e.g. Families in Bangkok"
                  onChange={(e) => setGoalDraft({ ...goalDraft, audience: e.target.value })}
                />
              </label>
              <p>
                These preferences guide the next generation and stay with this project when you switch
                templates.
              </p>
              <button className="primary">Save goals</button>
            </form>
          )}
          {modal === 'variants' && (
            <div className="stack compact">
              {variants.map((option, i) => (
                <button
                  key={i}
                  className="option variation"
                  onClick={() => {
                    change(withCopy(p, option))
                    close()
                    setMobile('poster')
                  }}
                >
                  <div className="mini-poster">
                    <Poster project={withCopy(p, option)} small />
                  </div>
                  <div>
                    <small>{option.hook}</small>
                    <strong>{option.headline}</strong>
                    <p>{option.sub}</p>
                    <small>{[option.price, option.cta].filter(Boolean).join(' · ')}</small>
                  </div>
                  <ChevronRight />
                </button>
              ))}
              <p>
                {local ? 'Local studio' : modelNames[availableModels(config).model]} · Select a
                suggestion to apply it to this poster.
              </p>
            </div>
          )}
          {modal === 'edit' && layer && (
            <LayerEditor l={layer} modify={modify} action={action} back={() => show('layers')} />
          )}
          {modal === 'layers' && (
            <div className="stack compact">
              {[...p.layers]
                .reverse()
                .filter((l) => !(p.rendered && isScene(l)) && (l.text !== '' || l.src || l.shape))
                .map((l) => (
                  <button className="option" key={l.id} onClick={() => edit(l.id)}>
                    {l.hidden ? <EyeOff /> : l.text ? <Type /> : l.src ? <ImageIcon /> : <Shapes />}
                    <span>{l.text || (isScene(l) ? presets[l.role][l.preset] : roles[l.role])}</span>
                    <ChevronRight />
                  </button>
                ))}
              <button className="option" onClick={() => upload('background')}>
                <ImagePlus />
                Replace background
              </button>
              <button className="secondary" onClick={addText}>
                <Plus />
                New text layer
              </button>
            </div>
          )}
          {modal === 'image' && (
            <div className="stack compact">
              <button className="option" onClick={() => upload('product')}>
                <Package />
                Product or photo <ChevronRight />
              </button>
              <button className="option" onClick={() => upload('logo')}>
                <SwatchBook />
                Brand logo <ChevronRight />
              </button>
              <button className="option" onClick={() => upload('background')}>
                <ImageIcon />
                Replace background <ChevronRight />
              </button>
              <p>
                JPG, PNG or WebP up to 16 MB. Uploads stay in this browser and can be moved and resized
                on your poster.
              </p>
            </div>
          )}
          {modal === 'elements' && (
            <div className="stack">
              <div className="preset-grid">
                {['star', 'circle', 'box', 'line'].map((shape) => (
                  <button
                    key={shape}
                    onClick={() =>
                      add({ shape, role: 'sticker', x: 0.3, y: 0.56, size: 0.21, color: '#ffce32' })
                    }
                  >
                    <div className="preset">
                      <span className={'shape ' + shape} />
                    </div>
                    {shape === 'star'
                      ? 'Burst'
                      : shape === 'box'
                        ? 'Square'
                        : shape[0].toUpperCase() + shape.slice(1)}
                  </button>
                ))}
              </div>
              <h3>Photo cutouts</h3>
              <div className="preset-grid">
                {presets.props.map((name, i) => (
                  <button
                    key={name}
                    onClick={() =>
                      add({ role: 'sticker', src: asset('props', i), x: 0.3, y: 0.59, size: 0.33 })
                    }
                  >
                    <div className="preset props">
                      <img src={asset('props', i)} alt="" />
                    </div>
                    {name}
                  </button>
                ))}
              </div>
            </div>
          )}
          {modal === 'name' && (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault()
                if (name.trim()) {
                  patch({ name: name.trim() })
                  close()
                }
              }}
            >
              <input
                autoFocus
                value={name}
                aria-label="Project name"
                maxLength={60}
                onChange={(e) => setName(e.target.value)}
              />
              <button className="primary" disabled={!name.trim()}>
                Save name
              </button>
            </form>
          )}
          {modal === 'projects' && (
            <div className="stack">
              <button
                className="secondary"
                onClick={() => goProject({ ...makeProject(), name: 'Untitled poster', prompt: '' })}
              >
                <Plus />
                New poster
              </button>
              <div className="project-grid">
                {[p, ...projects].map((doc) => (
                  <div key={doc.id}>
                    <button
                      className="project"
                      aria-label={doc.name}
                      onClick={() => (doc === p ? close() : goProject(doc))}
                    >
                      <div>
                        <Poster project={doc} small />
                      </div>
                      <span>{doc.name}</span>
                    </button>
                    {doc === p ? (
                      <small>Current poster</small>
                    ) : confirmId === doc.id ? (
                      <button
                        className="link"
                        onClick={async () => {
                          await del('doc:' + doc.id)
                          setProjects(projects.filter((x) => x.id !== doc.id))
                          setConfirmId('')
                        }}
                      >
                        Confirm delete
                      </button>
                    ) : (
                      <button className="text-btn tiny" onClick={() => setConfirmId(doc.id)}>
                        <Trash2 />
                        Delete
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <p>Projects and uploads are saved in this browser on this device.</p>
            </div>
          )}
          {modal === 'export' && (
            <div className="stack">
              <div className="export-preview">
                <Poster project={p} small />
              </div>
              <div className="format-group">
                <h3>Format</h3>
                <div className="line format-options">
                  {['PNG', 'JPG', 'PDF', 'ZIP'].map((f) => (
                    <button
                      key={f}
                      className={'secondary ' + (format === f ? 'on' : '')}
                      onClick={() => setFormat(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              {format === 'ZIP' ? (
                <p>
                  All six social sizes as individual PNG files, from Instagram posts to landscape
                  banners.
                </p>
              ) : (
                <label>
                  Resolution
                  <select value={mult} onChange={(e) => setMult(+e.target.value)}>
                    {(p.size === 6 ? [1] : [1, 2]).map((s) => (
                      <option key={s} value={s}>
                        {s}× · {sizes[p.size][2] * s} × {sizes[p.size][3] * s} px
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <button className="primary" onClick={saveFile} disabled={pending}>
                {pending ? <LoaderCircle className="spin" /> : <Download />}Download {format}
              </button>
            </div>
          )}
          {modal === 'settings' && (
            <div className="stack settings">
              <label>
                Copy model
                <select
                  value={draft.model}
                  onChange={(e) => setDraft({ ...draft, model: e.target.value })}
                >
                  {Object.entries(modelNames).map(([k, t]) => (
                    <option value={k} key={k}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
              <p>
                Auto uses GPT-6.3 Astra or Claude when connected. Local studio uses preset artwork and
                rule-based copy without API charges.
              </p>
              {server && (
                <label>
                  Workspace access code
                  <input
                    type="password"
                    autoComplete="off"
                    value={draft.passcode}
                    onChange={(e) => setDraft({ ...draft, passcode: e.target.value })}
                  />
                </label>
              )}
              {[
                ['openai', 'OpenAI'],
                ['anthropic', 'Anthropic'],
              ].map(([key, t]) => (
                <label key={key}>
                  {t} API key
                  <input
                    type="password"
                    autoComplete="off"
                    value={draft[key]}
                    placeholder={
                      draft[key === 'openai' ? 'remoteOpen' : 'remoteClaude']
                        ? 'Workspace key available'
                        : 'Optional · session only'
                    }
                    onChange={(e) => setDraft({ ...draft, [key]: e.target.value.trim() })}
                  />
                </label>
              ))}
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={draft.images}
                  disabled={!(draft.openai || draft.remoteOpen) || draft.model === 'local'}
                  onChange={(e) => setDraft({ ...draft, images: e.target.checked })}
                />
                Generate a new photo with GPT Image
              </label>
              <p>
                Online generation sends your brief and selected preset references through this app to the
                selected provider. Usage is billed by the provider. Personal keys stay in memory until
                reload.
              </p>
              <button
                className="primary"
                onClick={() => {
                  setConfig(draft)
                  close()
                }}
              >
                Apply settings
              </button>
            </div>
          )}
          {modal === 'help' && (
            <div className="stack guide">
              <h3>1. Pick a starting point</h3>
              <p>
                Choose a template, size and scene. The poster updates as you work. Add your own images
                with Image.
              </p>
              <h3>2. Write a brief</h3>
              <p>
                Include the offer, brand and target audience. Select a language or let Auto follow your
                prompt. Generate poster replaces the copy. In local mode, it can also match your brief to
                a template.
              </p>
              <h3>3. Make it yours</h3>
              <p>
                Click text to style it or drag it to reposition. Ad copy lets you edit several fields.
                Review all prices, claims and fine print before exporting.
              </p>
              <button className="secondary" onClick={() => show('settings')}>
                <Settings2 />
                AI settings
              </button>
            </div>
          )}
          {toast && (
            <div className="modal-toast" role="status">
              {toast}
            </div>
          )}
        </Dialog>
      )}
      {busy && mobile !== 'poster' && (
        <button
          className="mobile-cancel"
          onClick={() => {
            controller.current.abort()
            setBusy('')
          }}
        >
          Cancel generation
        </button>
      )}
      {toast && !modal && (
        <div className="toast" role="status" onClick={() => notify('')}>
          {toast}
        </div>
      )}
    </div>
  )
}
const container = document.getElementById('root')
const root = (container.__promptAdsRoot ||= createRoot(container))
root.render(<App />)
