import { useEffect, useState } from 'react'
import BalancePanel from './components/BalancePanel'
import { money } from './lib/expenses'
import ExpenseForm from './components/ExpenseForm'
import ExpenseList from './components/ExpenseList'
import MemberPanel from './components/MemberPanel'
import { emptyGroup } from './lib/group'
import { initialTheme } from './lib/theme'

function readTheme() {
  let saved
  try { saved = localStorage.getItem('expense-theme') } catch { /* Theme remains usable without storage. */ }
  return initialTheme(saved, window.matchMedia('(prefers-color-scheme: dark)').matches)
}

export default function App() {
  const [group, setGroup] = useState(emptyGroup)
  const [theme, setTheme] = useState(readTheme)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try { localStorage.setItem('expense-theme', theme) } catch { /* Preference lasts for this session. */ }
  }, [theme])
  return <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-8">
    <header className="flex items-center justify-between border-b border-[var(--line)] py-6">
      <a href="#main" className="flex items-center gap-3 font-semibold tracking-tight"><span aria-hidden="true" className="grid size-9 place-items-center rounded-lg bg-[var(--accent)] text-xl text-[var(--page)]">÷</span> Split together</a>
      <button className="secondary" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>{theme === 'dark' ? 'Light' : 'Dark'} mode</button>
    </header>
    <main id="main" className="pt-10 sm:pt-14">
      <p className="eyebrow">The group ledger</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Good times. Fair shares.</h1>
      <p className="muted mt-3 max-w-lg text-sm leading-6">Keep shared expenses in one place, and know exactly who owes what.</p>
      <div className="mt-8 border-y border-[var(--line)] py-5"><p className="eyebrow">Total shared spending</p><p className="mt-2 text-3xl font-semibold tabular-nums">{money(group.expenses.reduce((sum,e)=>sum+e.amount,0))}</p></div>
      <MemberPanel group={group} onChange={setGroup} />
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.25fr_1fr]"><div className="space-y-6"><ExpenseForm group={group} onChange={setGroup} /><ExpenseList group={group} onChange={setGroup} /></div><BalancePanel group={group} /></div>
    </main>
    <footer className="muted mt-10 text-xs">Made for the things you share.</footer>
  </div>
}
