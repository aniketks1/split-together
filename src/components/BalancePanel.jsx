import { useMemo } from 'react'
import { getBalances, settle } from '../lib/balances'
import { money } from '../lib/expenses'
export default function BalancePanel({group}) {
  const balances=useMemo(()=>getBalances(group),[group])
  const payments=useMemo(()=>settle(balances),[balances])
  const name=id=>group.members.find(m=>m.id===id)?.name
  return <div className="space-y-6">
    <section className="panel" aria-labelledby="balances-title"><h2 id="balances-title" className="text-lg font-semibold">Everyone’s balance</h2><p className="muted mt-1 text-sm">Every share accounted for.</p>
      {!balances.length ? <p className="muted py-8 text-center text-sm">Add your group to see balances here.</p> : <ul className="mt-4 divide-y divide-[var(--line)]">{balances.map(b=><li key={b.id} className="py-4"><div className="flex items-start justify-between gap-3"><span className="min-w-0 break-words font-medium">{b.name}</span><div className="shrink-0 text-right"><span className={`font-semibold tabular-nums ${b.net>0 ? 'text-[var(--accent)]' : ''}`}>{money(Math.abs(b.net))}</span><p className="muted mt-0.5 text-xs">{b.net>0?'gets back':b.net<0?'owes':'all square'}</p></div></div><p className="muted mt-2 text-xs tabular-nums">Paid {money(b.paid)} <span aria-hidden="true">·</span> Share {money(b.share)}</p></li>)}</ul>}
    </section>
    <section className="panel !border-[var(--accent)]" aria-labelledby="settle-title"><div className="flex items-baseline justify-between gap-3"><h2 id="settle-title" className="text-lg font-semibold">Settle up</h2><span className="eyebrow">{payments.length} payments</span></div><p className="muted mt-1 text-sm">The fewest payments to get everyone even.</p>
      {!payments.length ? <div className="py-7"><p className="font-medium">{group.expenses.length ? 'You’re all square.' : 'Nothing to settle yet.'}</p><p className="muted mt-1 text-sm">{group.expenses.length ? 'Everyone has paid their fair share.' : 'Payments will appear as you add expenses.'}</p></div> : <ol className="mt-4 space-y-3">{payments.map((p,i)=><li key={`${p.from}-${p.to}`} className="rounded-xl bg-[var(--page)] p-4"><p className="break-words text-sm leading-6"><span className="muted mr-2 text-xs">{String(i+1).padStart(2,'0')}</span><strong>{name(p.from)}</strong> pays <strong>{name(p.to)}</strong></p><p className="mt-1 text-xl font-semibold tabular-nums text-[var(--accent)]">{money(p.amount)}</p></li>)}</ol>}
    </section>
  </div>
}
