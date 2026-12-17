import { useEffect, useState } from 'react'
import { COMPANY } from '../config.js'
import { tx } from '../util.js'
import Pic, { imgSrc } from './Pic.jsx'

export default function ProductModal({ p, t, lang, onClose }) {
  useEffect(() => {
    const k = e => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [onClose])

  const [sel, setSel] = useState(0)
  const [pi, setPi] = useState(0)
  const pics = p.variants[sel]?.imgs
  const main = pics?.length ? pics[Math.min(pi, pics.length - 1)] : (p.image || p.drawing)
  const pickable = p.variants.some(v => v.imgs?.length)
  const hasNeck = p.variants.some(v => v.neck)
  const flat = p.variants.some(v => typeof v.d === 'string')
  const hasMass = p.variants.some(v => v.mass)
  const hasFill = p.variants.some(v => v.fill)
  const v = p.variants[sel]
  const link = (() => { try { const u = new URL(location.href); u.search = ''; u.hash = ''; u.searchParams.set('p', p.id); return u.toString() } catch { return '' } })()
  const waText = [
    t.waHello,
    `${t.cat[p.cat]}: ${tx(p.name, lang)}${p.code ? ` (${t.code} ${p.code})` : ''}`,
    v && (v.ml || v.neck) ? [v.ml && `${v.ml} ${t.ml}`, v.neck].filter(Boolean).join(', ') : '',
    link,
  ].filter(Boolean).join('\n')
  const wa = `https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(waText)}`

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label={t.close}>×</button>
        <div className="modal-img">
          {p.tier && <span className={`badge ${p.tier}`}>{t.tier[p.tier]}</span>}
          <div className="mainpic"><Pic key={main} file={main} alt={tx(p.name, lang)} shape={p.shape} /></div>
          {pics?.length > 1 && (
            <div className="thumbs">
              {pics.map((f, i) => (
                <button key={f} className={i === Math.min(pi, pics.length - 1) ? 'on' : ''} onClick={() => setPi(i)} aria-label={`${i + 1}`}>
                  <img src={imgSrc(f)} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="modal-body">
          <span className="cat">{t.cat[p.cat]}</span>
          <h2>{tx(p.name, lang)}</h2>
          {p.code && <p className="code">{t.code}: <b>{p.code}</b></p>}

          {p.desc && <p className="mdesc">{tx(p.desc, lang)}</p>}
          {p.specs && p.specs.map((s, i) => (
            <p className="row" key={i}><span>{tx(s.l, lang)}</span><b>{tx(s.v, lang)}</b></p>
          ))}

          {p.variants.length > 0 && <table className="spec">
            <thead>
              <tr>
                <th>{t.volume}</th>{hasNeck && <th>{t.neck}</th>}<th>{t.height}</th><th>{flat ? t.dims : t.diameter}</th>
                {hasMass && <th>{t.mass}</th>}{hasFill && <th>{t.fill}</th>}
              </tr>
            </thead>
            <tbody>
              {p.variants.map((v, i) => (
                <tr key={i} className={pickable ? (i === sel ? 'pick sel' : 'pick') : undefined} onClick={pickable ? () => { setSel(i); setPi(0) } : undefined}>
                  <td><b>{v.ml ?? '—'}</b></td>{hasNeck && <td>{v.neck || '—'}</td>}<td>{v.h ?? '—'}</td><td>{v.d ?? '—'}</td>
                  {hasMass && <td>{v.mass ?? '—'}</td>}{hasFill && <td>{v.fill ?? '—'}</td>}
                </tr>
              ))}
            </tbody>
          </table>}

          {p.finish && !hasNeck && <p className="row"><span>{t.finish}</span><b>{p.finish}</b></p>}
          {p.colors?.length > 0 && (
            <p className="row"><span>{t.colors}</span>
              <span className="swatches">{p.colors.map((c, i) => <i key={i} style={{ background: c }} />)}</span>
            </p>
          )}
          {p.image && p.drawing && (
            <div className="drawing"><span>{t.drawing}</span><img src={imgSrc(p.drawing)} alt="" /></div>
          )}
          <a className="btn wa" href={wa} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 19.5l1.3-3.6A8 8 0 1 1 8.4 19z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><path d="M9 10h6M9 13h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            {t.waQuote}
          </a>
        </div>
      </div>
    </div>
  )
}
