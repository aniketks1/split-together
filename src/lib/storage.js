import { emptyGroup } from './group.js'
const key='expense-group-v1'
function validate(data) {
  if(data?.version!==1 || !Array.isArray(data.members) || !Array.isArray(data.expenses) || data.members.length>10) return false
  const ids=new Set(), names=new Set()
  for(const m of data.members) {
    if(!m || typeof m.id!=='string' || !m.id || typeof m.name!=='string' || !m.name.trim() || ids.has(m.id) || names.has(m.name.trim().toLowerCase())) return false
    ids.add(m.id); names.add(m.name.trim().toLowerCase())
  }
  const expenseIds=new Set()
  let total=0
  for(const e of data.expenses) {
    if(!e || typeof e.id!=='string' || expenseIds.has(e.id) || !e.id || typeof e.title!=='string' || !e.title.trim() || !ids.has(e.payer) || !Number.isSafeInteger(e.amount) || e.amount<=0 || !e.shares || typeof e.shares!=='object' || Array.isArray(e.shares)) return false
    expenseIds.add(e.id)
    const shares=Object.entries(e.shares)
    if(data.members.length<2 || !shares.length || shares.some(([id,value])=>!ids.has(id) || !Number.isSafeInteger(value) || value<0) || shares.reduce((sum,[,value])=>sum+value,0)!==e.amount) return false
    total+=e.amount
    if(!Number.isSafeInteger(total)) return false
  }
  return true
}
export function loadGroup(storage) {
  try {
    const raw=storage.getItem(key)
    if(raw===null) return {group:emptyGroup(),error:''}
    const data=JSON.parse(raw)
    if(!validate(data)) throw new Error('Invalid group')
    return {group:{members:data.members,expenses:data.expenses},error:''}
  } catch {
    return {group:emptyGroup(),error:'Saved group data could not be read. Start a new group or reset to continue.'}
  }
}
export function saveGroup(storage,group) {
  try {storage.setItem(key,JSON.stringify({version:1,...group})); return ''}
  catch {return 'Could not save changes in this browser. Keep this page open to retain your current group.'}
}
export function browserStorage() {
  try {return window.localStorage} catch {return null}
}
