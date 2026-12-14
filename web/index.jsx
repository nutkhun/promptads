import React, { useEffect, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { get, set, entries, del } from 'idb-keyval'
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Check,
  Settings2,
  FolderClosed,
  Plus,
  SlidersHorizontal,
  Download,
  Languages,
  Ratio,
  Trash2,
  LoaderCircle,
  ArrowUpRight,
  Image as ImageIcon,
  Sparkles,
  RefreshCw,
  X,
} from 'lucide-react'
import { blank, picks, payload, modes, treatment, photo } from './brief.mjs'
import { templates, sizes, types } from './templates.mjs'
import { paint, accentFor } from './artwork.mjs'
import { exportPoster } from './export.mjs'
import { Library, Review, Tray, Select, Dialog, mediums } from './Library'
import './fonts.css'
import '@fontsource-variable/manrope'
import './studio.css'

const providers = { studio: 'Studio AI', openai: 'GPT', astra: 'Astra 6.3', claude: 'Claude' }
const initialConfig = { provider: 'studio', openai: '', claude: '', code: '' }
const editFields = [
  ['brand', 'Brand', 45],
  ['hook', 'Hook', 32],
  ['headline', 'Headline', 52],
  ['sub', 'Subheadline', 94],
  ['detail', 'Details', 100],
  ['price', 'Offer', 42],
  ['cta', 'Call to action', 26],
]
const example = {
  ...blank(),
  template: [35],
  character: [18, 12],
  wardrobe: [18, 12],
  props: [4],
  location: [1],
  brand: 'Mellow',
  offer: '79 บาท',
  action: 'แวะมาลอง',
  prompt:
    'เปิดตัวร้านกาแฟในห้างที่กรุงเทพฯ บาริสต้าส่งกาแฟเย็นให้ลูกค้าสาวในเสื้อไหมสีชมพู แสงแดดยามบ่ายโทนอุ่น เน้นรสชาติกาแฟหอมเข้ม',
  styles: ['Editorial'],
}
const flip = (a, v) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v])

function Field({ name, label, value, onChange, max = 80, placeholder, type = 'text' }) {
  return (
    <label className="field">
      {label}
      <input
        name={name}
        type={type}
        autoComplete="off"
        spellCheck={type !== 'password'}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        maxLength={max}
      />
    </label>
  )
}
function Config({ config, change, close }) {
  const [draft, update] = useState(config)
  const [status, info] = useState(null)
  useEffect(() => {
    fetch('/api/status')
      .then((r) => r.json())
      .then(info)
      .catch(() => {})
  }, [])
  return (
    <Dialog heading="AI settings" close={close}>
      <div className="formStack">
        <Select
          label="AI provider"
          value={draft.provider}
          onChange={(provider) => update({ ...draft, provider })}
        >
          {Object.entries(providers).map(([id, v]) => (
            <option value={id} key={id}>
              {v}
            </option>
          ))}
        </Select>
        {draft.provider === 'studio' ? (
          <p>
            Studio AI uses GPT-OSS for the brief and FLUX.2 for the artwork on Cloudflare. The studio
            shares 24 generations per day, resetting at 07:00 Bangkok time. Up to 16 photos are grouped
            into a maximum of four reference images. For best fidelity, use a small set.
          </p>
        ) : (
          <>
            <p>
              {draft.provider === 'claude'
                ? 'Claude writes the copy and directs the scene. OpenAI creates the image.'
                : draft.provider === 'astra'
                  ? 'Uses the configured Astra 6.3 model on OpenAI. Availability depends on your API account.'
                  : 'Uses OpenAI for copy and image generation.'}{' '}
              Provider charges may apply. Keys stay in this tab until reload and travel through the
              site’s server when you generate.
            </p>
            {[
              'openai',
              ...(draft.provider === 'claude' ? ['claude'] : []),
              ...(status?.openai ? ['code'] : []),
            ].map((k) => (
              <Field
                key={k}
                name={k}
                type="password"
                label={
                  {
                    openai: 'OpenAI API key',
                    claude: 'Anthropic API key',
                    code: 'Or use a studio access code',
                  }[k]
                }
                max={512}
                value={draft[k]}
                onChange={(v) => update({ ...draft, [k]: v.trim() })}
              />
            ))}
          </>
        )}
        <button
          className="primary"
          onClick={() => {
            change(draft)
            close()
          }}
        >
          Save settings
        </button>
      </div>
    </Dialog>
  )
}
function Sizes({ b, patch, close }) {
  return (
    <Dialog close={close} heading="Output sizes">
      <p>
        The first size sets the composition. Other sizes adapt the same scene. You can download them
        together after generation.
      </p>
      <div className="list">
        {sizes.map(([name, ratio, w, h], i) => (
          <button
            role="checkbox"
            aria-checked={b.sizes.includes(i)}
            key={name}
            onClick={() => {
              const next = flip(b.sizes, i)
              if (next.length) patch({ sizes: next })
            }}
          >
            <div className="ratio">
              <div style={{ width: 22 * Math.min(1, w / h), height: 22 * Math.min(1, h / w) }} />
            </div>
            <span>
              {name}{' '}
              <small>
                {ratio} &nbsp; {w} × {h}
              </small>
            </span>
            {i === b.sizes[0] && <span className="hint">Primary</span>}
            <span className="tick">{b.sizes.includes(i) && <Check size={14} strokeWidth={3} />}</span>
          </button>
        ))}
      </div>
      <button className="primary" onClick={close}>
        Use {b.sizes.length} size{b.sizes.length > 1 ? 's' : ''}
      </button>
    </Dialog>
  )
}
function Direction({ b, patch, close }) {
  return (
    <Dialog close={close} heading="Art direction">
      <div className="formStack">
        {[
          [modes, 'styles', 'Visual style'],
          [types, 'goals', 'Campaign goals'],
        ].map(([items, k, heading]) => (
          <div key={k}>
            <h3>{heading}</h3>
            <div className="chips">
              {items.map((x) => (
                <button
                  className={'chip ' + (b[k].includes(x) ? 'on' : '')}
                  key={x}
                  aria-pressed={b[k].includes(x)}
                  onClick={() => patch({ [k]: flip(b[k], x) })}
                >
                  {x}
                </button>
              ))}
            </div>
          </div>
        ))}
        <div className="pair">
          <Field
            name="brand"
            label="Brand"
            value={b.brand}
            max={45}
            onChange={(brand) => patch({ brand })}
            placeholder="e.g. Mellow…"
          />
          <Field
            name="offer"
            label="Offer"
            value={b.offer}
            max={42}
            onChange={(offer) => patch({ offer })}
            placeholder="e.g. ฿790…"
          />
        </div>
        <Field
          name="audience"
          label="Audience"
          value={b.audience}
          max={108}
          onChange={(audience) => patch({ audience })}
          placeholder="Who do you want to reach?"
        />
        <Field
          name="action"
          label="Call to action"
          value={b.action}
          max={26}
          onChange={(action) => patch({ action })}
          placeholder="e.g. Reserve a table…"
        />
        <button className="primary" onClick={close}>
          Done
        </button>
      </div>
    </Dialog>
  )
}
function Brief({ b, patch, toggle, open, generate, config, back, issue }) {
  const isEmpty = !picks(b).length && !b.prompt && !b.offer && !b.brand
  const count =
    b.styles.length + b.goals.length + [b.brand, b.offer, b.action, b.audience].filter(Boolean).length
  return (
    <aside id="brief">
      <div className="briefScroll">
        <div className="between head">
          <button className="mobileBack icon" aria-label="Back to references" onClick={back}>
            <ArrowLeft />
          </button>
          <h2>Creative brief</h2>
          <button className="model" onClick={() => open('config')}>
            {providers[config.provider]}
            <ChevronDown size={14} />
          </button>
        </div>
        <Tray {...{ b, toggle, patch }} review={() => open('review')} />
        <div className="description">
          <div className="between">
            <label htmlFor="prompt">Describe your ad</label>
            {isEmpty && (
              <button className="text" onClick={() => patch(example)}>
                Try example <ArrowUpRight size={13} />
              </button>
            )}
          </div>
          <textarea
            id="prompt"
            name="prompt"
            autoComplete="off"
            placeholder="A new café in Bangkok. Show the barista handing a cold brew to a customer in warm afternoon light…"
            value={b.prompt}
            maxLength={1200}
            onChange={(e) => patch({ prompt: e.target.value })}
            aria-invalid={!!issue && !b.prompt.trim()}
          />
          {issue && (
            <div className="error" role="alert">
              {issue}
            </div>
          )}
        </div>
        <section>
          <div className="between">
            <h3>Image type</h3>
            <span className="hint">Select one or both</span>
          </div>
          <div className="media">
            {mediums.map((m) => (
              <button
                className={b.medium.includes(m) ? 'active' : ''}
                key={m}
                role="checkbox"
                aria-checked={b.medium.includes(m)}
                onClick={() => {
                  const a = flip(b.medium, m)
                  patch({ medium: a.length ? a : mediums.filter((x) => x !== m) })
                }}
              >
                <img src={'/images/' + m + '.webp'} width="200" height="100" alt="" />
                <div>
                  <span className="smallCheck">
                    {b.medium.includes(m) && <Check size={12} strokeWidth={3} />}
                  </span>
                  {m}
                </div>
              </button>
            ))}
          </div>
        </section>
        <div className="controls">
          <button onClick={() => open('size')}>
            <Ratio />
            Output size
            <span>
              {sizes[b.sizes[0]][1]}
              {b.sizes.length > 1
                ? ' +' + (b.sizes.length - 1)
                : ' ' + sizes[b.sizes[0]][0].replace('Instagram ', '').replace('A4 ', '')}
            </span>
            <ChevronRight />
          </button>
          <label>
            <Languages />
            Language<span>{b.language}</span>
            <select
              aria-label="Copy language"
              value={b.language}
              onChange={(e) => patch({ language: e.target.value })}
            >
              {['Auto', 'Thai', 'English'].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <ChevronDown />
          </label>
          <button onClick={() => open('direction')}>
            <SlidersHorizontal />
            Art direction<span>{count ? count + ' set' : 'Optional'}</span>
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="bar">
        <button className="primary" onClick={generate}>
          <Sparkles size={18} />
          Generate poster
        </button>
      </div>
    </aside>
  )
}
function Poster({ post, width = 950, report }) {
  const ref = useRef()
  useEffect(() => {
    let on = true
    const c = document.createElement('canvas')
    const draw = async () => {
      if (post.image) await paint(c, post, width)
      else await (await import('./render.mjs')).render(c, post, width)
      if (on && ref.current) {
        const node = ref.current
        node.width = c.width
        node.height = c.height
        node.getContext('2d').drawImage(c, 0, 0)
      }
    }
    draw().catch(
      () => on && report?.('The preview could not be drawn. Reopen the saved poster to retry.'),
    )
    return () => {
      on = false
    }
  }, [post, width])
  return (
    <canvas
      aria-label={post.name || 'Poster'}
      ref={ref}
      style={{ aspectRatio: sizes[post.size][2] + '/' + sizes[post.size][3] }}
    />
  )
}
function Result({ post, update, edit, generate, notify, saveState }) {
  const [resizing, resize] = useState(false)
  const [format, choose] = useState('PNG'),
    [saving, busy] = useState(false)
  const b = post.brief
  async function download(f) {
    busy(true)
    try {
      await exportPoster(post, f, 1)
    } catch {
      notify('Export failed. Try a smaller size or another format.')
    } finally {
      busy(false)
    }
  }
  return (
    <div className="work result">
      <main className="proof" id="proof">
        <div className="proofTop">
          <button className="text" onClick={edit}>
            <ArrowLeft size={17} /> Edit brief
          </button>
          <span className="hint">{saveState}</span>
        </div>
        <div className="proofImage">
          <Poster post={post} report={notify} />
        </div>
        <div className="proofSizes">
          {b.sizes.map((i) => (
            <button key={i} aria-pressed={post.size === i} onClick={() => update({ size: i })}>
              {sizes[i][1]}
            </button>
          ))}
          <button aria-label="Change output sizes" onClick={() => resize(true)}>
            <Plus size={16} />
          </button>
          {resizing && (
            <Sizes
              b={b}
              patch={(next) =>
                update({
                  brief: { ...b, ...next },
                  size: next.sizes.includes(post.size) ? post.size : next.sizes[0],
                })
              }
              close={() => resize(false)}
            />
          )}
          <small>
            {sizes[post.size][2]} × {sizes[post.size][3]} px
          </small>
        </div>
      </main>
      <aside>
        <div className="briefScroll">
          <div className="between">
            <h2>Finish poster</h2>
            <button className="text" onClick={generate}>
              <RefreshCw size={14} />
              Regenerate
            </button>
          </div>
          <div>
            <h3>Design</h3>
            <div className="chips">
              {modes.map((m) => (
                <button
                  key={m}
                  className={'chip ' + (post.mode === m ? 'on' : '')}
                  aria-pressed={post.mode === m}
                  onClick={() =>
                    update({ mode: m, accent: accentFor(m, templates[b.template[0]]?.accent) })
                  }
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div className="between">
            <Select
              label="Text placement"
              value={post.clean ? 'clean' : post.position}
              onChange={(v) =>
                update({
                  clean: v === 'clean',
                  ...(v !== 'clean' ? { position: v, framing: undefined } : {}),
                })
              }
            >
              <option value="top">{[3, 4].includes(post.size) ? 'Text on left' : 'Text at top'}</option>
              <option value="bottom">
                {[3, 4].includes(post.size) ? 'Text on right' : 'Text at bottom'}
              </option>
              <option value="clean">Image only</option>
            </Select>
            <label className="color">
              Accent
              <input
                type="color"
                value={post.accent}
                onChange={(e) => update({ accent: e.target.value })}
              />
            </label>
          </div>
          {!post.clean && ![3, 4].includes(post.size) && (
            <label className="framing">
              Image position
              <input
                type="range"
                min={-18}
                max={23}
                value={Math.round(100 * (post.framing || 0))}
                onChange={(e) => update({ framing: Number(e.target.value) / 100 })}
              />
            </label>
          )}
          {!post.clean && (
            <div className="copyFields">
              {editFields.map(([k, label, max]) => (
                <Field
                  key={k}
                  name={k}
                  label={label}
                  max={max}
                  value={post.copy[k] || ''}
                  onChange={(x) =>
                    update({
                      copy: { ...post.copy, [k]: x },
                      ...(k === 'headline' ? { name: x || 'Poster' } : {}),
                    })
                  }
                />
              ))}
            </div>
          )}
          <small>
            Check spelling, prices and claims before publishing. You can edit the copy without generating
            another image.
          </small>
        </div>
        <div className="bar">
          <div className="download">
            <Select value={format} onChange={choose} label="File format">
              {['PNG', 'JPG', 'PDF'].map((k) => (
                <option key={k}>{k}</option>
              ))}
            </Select>
            <button disabled={saving} className="primary" onClick={() => download(format)}>
              <Download size={17} />
              {saving ? 'Preparing…' : 'Download'}
            </button>
          </div>
          {b.sizes.length > 1 && (
            <button className="text bundle" disabled={saving} onClick={() => download('ZIP')}>
              Download all {b.sizes.length} sizes as ZIP
            </button>
          )}
        </div>
      </aside>
    </div>
  )
}
function Gallery({ close, choose, notify }) {
  const [rows, list] = useState(),
    [confirm, ask] = useState('')
  useEffect(() => {
    entries()
      .then((items) =>
        list(
          items
            .filter(
              ([k, v]) => typeof k === 'string' && (k.startsWith('art:') || k.startsWith('doc:')) && v,
            )
            .sort((a, b) => b[1].updated - a[1].updated),
        ),
      )
      .catch(() => list([]))
  }, [])
  return (
    <Dialog close={close} heading="My posters" className="projects">
      <p>Saved in this browser. Download a copy before clearing your site data.</p>
      {!rows ? (
        <p>Loading…</p>
      ) : rows.length ? (
        <div className="grid">
          {rows.map(([key, p]) => (
            <div key={key} className="saved">
              <button
                onClick={() =>
                  key.startsWith('art:')
                    ? choose(p)
                    : exportPoster(p, 'PNG', 1).catch(() =>
                        notify('Could not export this previous design.'),
                      )
                }
              >
                <Poster post={p} width={320} />
                <strong>{p.name || 'Poster'}</strong>
                <small>{key.startsWith('art:') ? 'Open poster' : 'Download earlier design'}</small>
              </button>
              <button className="icon" aria-label={'Delete ' + p.name} onClick={() => ask(key)}>
                <Trash2 size={15} />
              </button>
              {confirm === key && (
                <div className="delete">
                  <strong>Delete this poster?</strong>
                  <button className="outline" onClick={() => ask('')}>
                    Cancel
                  </button>
                  <button
                    className="text"
                    onClick={async () => {
                      await del(key)
                      list(rows.filter(([k]) => k !== key))
                      ask('')
                    }}
                  >
                    Delete poster
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="empty">
          <ImageIcon />
          <h2>No saved posters yet</h2>
          <p>Your generated posters will appear here.</p>
        </div>
      )}
    </Dialog>
  )
}
function App() {
  const [b, draft] = useState(blank),
    [tab, setTab] = useState('template'),
    [config, setConfig] = useState(initialConfig)
  const [modal, open] = useState(''),
    [post, show] = useState(null),
    [mobile, briefPage] = useState(false)
  const [status, setStatus] = useState(''),
    [toast, notify] = useState(''),
    [ready, init] = useState(false),
    [issue, error] = useState(''),
    [saveState, save] = useState('')
  const [generation, resetLibrary] = useState(0)
  const controller = useRef(null)
  const close = () => open('')
  const patch = (o) => {
    draft((a) => ({ ...a, ...o }))
    error('')
  }
  useEffect(() => {
    get('brief:2')
      .then((v) => v && draft(v))
      .catch(() => notify('Storage unavailable. Keep this tab open.'))
      .finally(() => init(true))
  }, [])
  useEffect(() => {
    if (ready)
      set('brief:2', b).catch(() => notify('Draft storage full. Download your poster before leaving.'))
  }, [b, ready])
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => notify(''), 5800)
      return () => clearTimeout(t)
    }
  }, [toast])
  const toggle = (k, n) => {
    if (
      !b[k].includes(n) &&
      k !== 'template' &&
      picks(b).filter((v) => v.k !== 'template').length >= 16
    ) {
      notify('Choose up to 16 subject and scene photos.')
      return
    }
    const next = flip(b[k], n)
    if (k === 'upload' && b[k].includes(n)) patch({ [k]: next, unused: [...(b.unused || []), n] })
    else if (k === 'upload') patch({ [k]: next, unused: (b.unused || []).filter((o) => o !== n) })
    else patch({ [k]: next })
  }
  async function retain(p) {
    save('Saving…')
    try {
      await set('art:' + p.id, p)
      save('Saved in My posters')
    } catch {
      save('Storage unavailable. Download a copy.')
    }
  }
  function update(o) {
    const p = { ...post, ...o, updated: Date.now() }
    if (o.brief) draft(o.brief)
    show(p)
    retain(p)
  }
  const start = () => {
    resetLibrary((v) => v + 1)
    draft(blank())
    show(null)
    setTab('template')
    error('')
    briefPage(false)
    close()
  }
  function edit() {
    show(null)
    briefPage(true)
  }
  async function generate() {
    if (controller.current) return
    if (!b.prompt.trim()) {
      error('Describe the ad you want before generating.')
      document.getElementById('prompt')?.focus()
      return
    }
    if (
      config.provider !== 'studio' &&
      !config.code &&
      (!config.openai || (config.provider === 'claude' && !config.claude))
    ) {
      open('config')
      return
    }
    const ctrl = new AbortController()
    controller.current = ctrl
    const timeout = setTimeout(() => ctrl.abort('timeout'), 230000)
    try {
      error('')
      setStatus('Preparing your references…')
      const data = await payload(b, config.provider)
      setStatus('Creating the scene and writing your ad…')
      const headers = { 'Content-Type': 'application/json' }
      if (config.provider !== 'studio') {
        if (config.openai) headers['X-OpenAI-Key'] = config.openai
        if (config.provider === 'claude' && config.claude) headers['X-Anthropic-Key'] = config.claude
        if (config.code) headers['X-Access-Code'] = config.code
      }
      const res = await fetch('/api/create', {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
        signal: ctrl.signal,
      })
      const value = await res.json().catch(() => ({}))
      if (!res.ok || !value.image || !value.copy)
        throw Error(value.error || 'Image generation failed. Please try again.')
      setStatus('Setting the typography…')
      await photo(value.image)
      ctrl.signal.throwIfAborted()
      const t = templates[b.template[0]],
        mode = b.styles[0] || (t ? treatment(t) : modes.includes(value.design) ? value.design : 'Modern')
      const next = {
        ...value,
        id: crypto.randomUUID(),
        updated: Date.now(),
        name: value.copy.headline,
        brief: b,
        mode,
        size: b.sizes[0],
        position: b.position,
        accent: accentFor(mode, t?.accent || value.highlight),
      }
      show(next)
      retain(next)
    } catch (e) {
      if (ctrl.signal.reason !== 'cancel') {
        const msg = ctrl.signal.aborted
          ? 'Generation timed out. Please retry.'
          : e.message === 'Failed to fetch'
            ? 'Connection lost. Your brief is still here. Try again.'
            : e.message || 'Check the reference photos and try again.'
        if (post) notify(msg)
        else {
          error(msg)
          document.getElementById('prompt')?.focus()
        }
      }
    } finally {
      clearTimeout(timeout)
      setStatus('')
      controller.current = null
    }
  }
  if (!ready) return null
  return (
    <>
      <a
        className="skip"
        href={post ? '#proof' : '#brief'}
        onClick={() => {
          if (!post) briefPage(true)
        }}
      >
        Skip to {post ? 'poster' : 'creative brief'}
      </a>
      <header>
        <div className="wordmark">
          <img src="/icon.svg" alt="" width="34" height="34" />
          PromptAds
        </div>
        <div className="nav">
          <button onClick={() => open('projects')}>
            <FolderClosed size={18} />
            My posters
          </button>
          <button className="icon" aria-label="AI settings" onClick={() => open('config')}>
            <Settings2 size={19} />
          </button>
          <button
            className="outline"
            aria-label="New poster"
            onClick={() =>
              post || JSON.stringify(b) === JSON.stringify(blank()) ? start() : open('new')
            }
          >
            <Plus size={17} />
            <span>New poster</span>
          </button>
        </div>
      </header>
      {post ? (
        <Result {...{ post, update, edit, generate, notify, saveState }} />
      ) : (
        <div className={'work ' + (mobile ? 'withBrief' : '')}>
          <Library
            key={generation}
            {...{ b, toggle, patch, tab, setTab, notify }}
            showBrief={() => briefPage(true)}
          />
          <Brief
            {...{ b, patch, toggle, open, config, generate, issue }}
            back={() => briefPage(false)}
          />
        </div>
      )}
      {modal === 'review' && <Review {...{ b, patch, toggle, close }} />}
      {modal === 'size' && <Sizes {...{ b, patch, close }} />}
      {modal === 'direction' && <Direction {...{ b, patch, close }} />}
      {modal === 'config' && <Config {...{ config, close }} change={setConfig} />}
      {modal === 'new' && (
        <Dialog heading="Start a new poster?" close={close}>
          <p>This will clear your current brief. Your saved posters will stay in My posters.</p>
          <div className="between">
            <button className="outline" onClick={close}>
              Cancel
            </button>
            <button className="primary compact" onClick={start}>
              New poster
            </button>
          </div>
        </Dialog>
      )}
      {modal === 'projects' && (
        <Gallery
          notify={notify}
          close={close}
          choose={(p) => {
            draft(p.brief)
            show(p)
            save('Saved in My posters')
            error('')
            close()
          }}
        />
      )}
      {status && (
        <Dialog
          className="loading"
          heading="Generating poster"
          close={() => controller.current?.abort('cancel')}
        >
          <LoaderCircle className="spin" size={32} />
          <p aria-live="polite">
            {status}
            <small>Detailed scenes can take a minute or more.</small>
          </p>
          <button className="outline" onClick={() => controller.current?.abort('cancel')}>
            Cancel
          </button>
        </Dialog>
      )}
      {toast && (
        <button className="toast" role="status" onClick={() => notify('')}>
          {toast}
          <X size={15} />
        </button>
      )}
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
