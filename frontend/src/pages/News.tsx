import { ExternalLink } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageHeader, Panel, Seg, Skeleton, Warning } from '../components/ui'
import { usePoll } from '../hooks/usePoll'
import { FLAG, ago, fmtTime } from '../lib/format'

const TAGS: [string, string][] = [
  ['all', 'All'], ['markets', 'Markets'], ['central_banks', 'Central banks'], ['inflation', 'Inflation'], ['macro', 'Macro'],
  ['geopolitics', 'Geopolitics'], ['equities', 'Equities'], ['fixed_income', 'Fixed income'], ['fx', 'FX'], ['commodities', 'Commodities'],
  ['crypto', 'Crypto'], ['ma', 'M&A'], ['private_equity', 'Private equity'], ['banking', 'Banking & financials'],
]
const TAG_LABEL = Object.fromEntries(TAGS)

export default function News() {
  const { data, error, loading, updatedAt, refresh } = usePoll<any>('/news', 120000)
  const [tag, setTag] = useState('all')
  const [country, setCountry] = useState('all')
  const [source, setSource] = useState('all')
  const [imp, setImp] = useState<'all' | 'medium' | 'high'>('all')
  const [q, setQ] = useState('')
  const items: any[] = data?.data?.items || []
  const sources = useMemo(() => Array.from(new Set(items.map((i) => i.source))).sort(), [items])
  const filtered = items.filter((i) =>
    (tag === 'all' || i.tags.includes(tag)) && (country === 'all' || i.countries.includes(country)) && (source === 'all' || i.source === source)
    && (imp === 'all' || (imp === 'high' ? i.importance === 'high' : i.importance !== 'low'))
    && (!q || i.title.toLowerCase().includes(q.toLowerCase()) || (i.summary || '').toLowerCase().includes(q.toLowerCase())))
  if (loading && !data) return <Skeleton rows={16} />
  if (error && !data) return <Warning kind="error">{error}</Warning>
  const feeds = data?.data?.feeds || {}
  const failed = Object.entries(feeds).filter(([, v]: any) => !v.ok)
  return (
    <div className="space-y-3">
      <PageHeader title="Market news" subtitle="Headlines from public RSS feeds and official central-bank publications · links open the original article (no paywall bypass)"
        right={<button className="btn" onClick={refresh}>Refresh · {fmtTime(updatedAt, { seconds: true })}</button>} />
      <Panel title="Filters">
        <div className="space-y-2 px-3.5 pb-3">
          <div className="flex flex-wrap gap-1">
            {TAGS.map(([k, l]) => <button key={k} onClick={() => setTag(k)} className={`rounded-md border px-2 py-0.5 text-2xs ${tag === k ? 'border-accent bg-accent/10 text-accent' : 'border-line text-mute hover:text-ink'}`}>{l}</button>)}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input className="input !w-56" placeholder="Search headlines…" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="input !w-auto" value={country} onChange={(e) => setCountry(e.target.value)}>
              <option value="all">All countries</option>
              {['US', 'EU', 'FR', 'DE', 'GB', 'IT', 'ES', 'CH', 'JP', 'CN'].map((c) => <option key={c} value={c}>{FLAG[c]} {c}</option>)}
            </select>
            <select className="input !w-auto" value={source} onChange={(e) => setSource(e.target.value)}>
              <option value="all">All sources</option>
              {sources.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <Seg value={imp} options={[{ v: 'all', l: 'All' }, { v: 'medium', l: 'Medium+' }, { v: 'high', l: 'High' }]} onChange={setImp} />
            <span className="text-2xs text-faint">{filtered.length} headlines</span>
          </div>
          {failed.length > 0 && <div className="text-2xs text-faint">Unavailable feeds: {failed.map(([k]) => k).join(', ')}</div>}
        </div>
      </Panel>
      <Panel>
        <div className="divide-y divide-line/60">
          {filtered.slice(0, 250).map((n) => (
            <a key={n.id} href={n.link} target="_blank" rel="noreferrer" className="group flex gap-3 px-4 py-2.5 hover:bg-panel2">
              <div className="w-14 shrink-0 text-right">
                <div className="num text-xs text-mute">{n.ts ? new Date(n.ts * 1000).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '—'}</div>
                <div className="text-[9.5px] text-faint">{ago(n.ts)}</div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-2">
                  {n.importance === 'high' && <span className="mt-0.5 shrink-0 rounded bg-down/15 px-1 text-[9px] font-semibold text-down">HIGH</span>}
                  {n.importance === 'medium' && <span className="mt-0.5 shrink-0 rounded bg-warn/15 px-1 text-[9px] font-semibold text-warn">MED</span>}
                  <div className="text-[13px] font-medium leading-snug group-hover:text-accent">{n.title}</div>
                  <ExternalLink size={11} className="mt-1 shrink-0 text-faint opacity-0 group-hover:opacity-100" />
                </div>
                {n.summary && <div className="mt-0.5 line-clamp-2 text-xs text-mute">{n.summary}</div>}
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-2xs">
                  <span className="font-medium text-ink/80">{n.source}</span>
                  {n.tags.slice(0, 3).map((t: string) => <span key={t} className="rounded bg-panel2 px-1.5 py-px text-faint">{TAG_LABEL[t] || t}</span>)}
                  {n.countries.slice(0, 3).map((c: string) => <span key={c}>{FLAG[c]}</span>)}
                </div>
              </div>
            </a>
          ))}
          {!filtered.length && <div className="p-8 text-center text-faint">No headlines match.</div>}
        </div>
      </Panel>
      <div className="text-2xs text-faint">Asset class, country and importance are inferred automatically from headline keywords and source (calculated). Reuters discontinued public RSS feeds; Boursorama's terms prohibit automated retrieval, so neither is included.</div>
    </div>
  )
}
