import React, { useState } from 'react'
import { Check, Search } from 'lucide-react'
import { asset, selectedItems, arrange, suggestions, outfit, presets, group, groups } from './scene.mjs'
import { templates } from './templates.mjs'
export function Picker({ p, kind, apply }) {
  const cast = selectedItems(p, 'character'),
    actors = kind === 'character',
    looks = kind === 'wardrobe'
  const [list, setList] = useState(() => selectedItems(p, kind))
  const [query, setQuery] = useState(''),
    [filter, setFilter] = useState('All')
  const [person, setPerson] = useState(() => cast.find((l) => l.preset < 25)?.preset ?? -1)
  const suggested = suggestions(templates[p.template], kind)
  const results = presets[kind]
    .map((name, i) => i)
    .filter((i) => {
      const terms = [
        presets[kind][i],
        actors ? presets.wardrobe[outfit(i)] : '',
        actors ? group(i) : '',
        actors ? ['Golden retriever', 'Corgi', 'Pomeranian', 'Grey cat', 'Ginger cat'][i - 25] : '',
      ]
      return (
        (filter === 'All' || filter === group(i)) &&
        terms.join(' ').toLowerCase().includes(query.toLowerCase().trim())
      )
    })
  function choose(i, checked) {
    if (looks) {
      const who = i < 3 ? (person < 0 || person >= 3 ? 0 : person) : i
      const old = cast.find((l) => l.preset === who)
      const next = { ...(old || {}), preset: who, wear: i }
      const updated = cast.map((l) => ((l.preset === person && !old) || l.preset === who ? next : l))
      if (!updated.includes(next)) updated.push(next)
      apply(arrange(p, updated))
    } else
      setList(checked ? list.filter((l) => l.preset !== i) : [...list, { preset: i, wear: outfit(i) }])
  }
  function tiles(ids) {
    return (
      <div className="preset-grid picker-grid">
        {ids.map((i) => {
          const current = list.find((l) =>
            looks ? l.actor === person && l.preset === i : l.preset === i,
          )
          const name = looks && i === 0 && person === 1 ? 'Linen shirt' : presets[kind][i]
          const label = actors ? group(i) : looks && i >= 3 ? 'With ' + presets.character[i] : ''
          return (
            <button
              key={i}
              className={current ? 'selected' : ''}
              role={looks ? 'button' : 'checkbox'}
              aria-checked={looks ? undefined : !!current}
              aria-label={name}
              onClick={() => choose(i, !!current)}
            >
              <div className={'preset ' + kind + (looks && i >= 3 ? ' paired' : '')}>
                <img loading="lazy" src={asset(kind, i, current?.wear)} alt="" />
                {(!looks || current) && (
                  <span className={'tick ' + (current ? 'on' : '')}>
                    {current && <Check size={14} strokeWidth={3} />}
                  </span>
                )}
              </div>
              <span>{name}</span>
              {label && <small>{label}</small>}
            </button>
          )
        })}
      </div>
    )
  }
  const recommended = results
    .filter((i) => suggested.includes(i))
    .sort((a, b) => suggested.indexOf(a) - suggested.indexOf(b))
  return (
    <div className="picker">
      <div className="pick-search">
        <Search size={17} />
        <input
          type="search"
          placeholder={
            actors ? 'Find a name, outfit or pet…' : looks ? 'Search wardrobe…' : 'Search props…'
          }
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      {actors && (
        <div className="categories">
          {['All', ...groups].map((g) => (
            <button key={g} className={filter === g ? 'active' : ''} onClick={() => setFilter(g)}>
              {g}
            </button>
          ))}
        </div>
      )}
      {looks && (
        <div className="wear">
          {person >= 0 && (
            <label>
              Change look for
              <select value={person} onChange={(e) => setPerson(+e.target.value)}>
                {cast
                  .filter((l) => l.preset < 25)
                  .map((l) => (
                    <option key={l.preset} value={l.preset}>
                      {presets.character[l.preset]}
                    </option>
                  ))}
              </select>
            </label>
          )}
          <small>
            Named outfits include the model shown. The first three studio outfits fit Mina, Krit and
            Zuri.
          </small>
        </div>
      )}
      <div className="pick-scroll" key={filter + query}>
        {recommended.length > 0 && (
          <>
            <h3>Suggested for {templates[p.template].name}</h3>
            {tiles(recommended)}
          </>
        )}
        {results.length > recommended.length && (
          <>
            <h3>
              {query ? 'More matches' : actors ? 'More characters' : looks ? 'More looks' : 'More props'}
            </h3>
            {tiles(results.filter((i) => !suggested.includes(i)))}
          </>
        )}
        {!results.length && <p>No matches. Try a different search.</p>}
      </div>
      {!looks && (
        <div className="pick-footer">
          <span>{list.length} selected</span>
          <button className="link" onClick={() => setList([])}>
            Clear
          </button>
          <button
            className="primary"
            onClick={() => apply(actors ? arrange(p, list) : arrange(p, cast, list))}
          >
            Apply selection
          </button>
        </div>
      )}
    </div>
  )
}
