// Run with Node 22 while the RoundClock dev server is running on port 5000.
// No packages, file access or database credentials are required.
// Run once at a time. Only the record created by this run may be edited or deleted.
import { randomUUID } from 'node:crypto'

const base = 'http://127.0.0.1:5000/api'
const path = '/assessments'
const marker = 'RoundClock check ' + randomUUID()
const hour = 3600000
const start = Date.now() - 2 * hour
const sample = {
  company: marker, role: 'Developer Intern', receivedAt: new Date(start).toISOString(),
  durationHours: 72, status: 'Pending'
}
let id = ''
let attempted = false
let removed = false
let passed = 0
let failed = 0
let warnings = 0

function check(ok, label) {
  console.log(ok ? 'PASS' : 'FAIL', label)
  if (ok) passed++
  else failed++
}
function warn(message) {
  console.log('REVIEW', message)
  warnings++
}
function requireValue(value, message) {
  if (!value) throw new Error(message)
}
async function call(method, route, data) {
  const reply = await fetch(base + route, {
    method, redirect: 'error', signal: AbortSignal.timeout(15000),
    ...(data ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {})
  })
  const text = await reply.text()
  let body = null
  try { if (text) body = JSON.parse(text) } catch { /* don't print response bodies */ }
  return { status: reply.status, body, empty: text.length === 0 }
}
// Support direct JSON values as well as common data, result and assessment wrappers.
function unpack(body, type) {
  const names = type === 'list' ? ['assessments','items','results','records'] :
    type === 'stats' ? ['stats','statistics','summary'] : ['assessment','item','record']
  for (let i=0; i<4 && body && typeof body === 'object' && !Array.isArray(body); i++) {
    const key = [...names, 'data', 'result'].find(k => body[k] && typeof body[k] === 'object')
    if (!key) break
    body = body[key]
  }
  return body
}
const recordId = item => item?._id ?? item?.id
const isMine = item => item?.company === marker && recordId(item) === id
const norm = value => String(value).toLowerCase().replace(/[^a-z0-9]/g,'')
const rowPath = () => path + '/' + id

async function ownedRecord() {
  const r = await call('GET', rowPath())
  const item = unpack(r.body, 'item')
  requireValue(r.status === 200 && isMine(item), 'GET by ID could not confirm the test record. No further edits allowed.')
  return item
}
async function stats() {
  const r = await call('GET', path + '/stats')
  requireValue(r.status === 200, 'GET /assessments/stats returned HTTP ' + r.status + '. Check the route before /:id.')
  const s = unpack(r.body, 'stats')
  requireValue(s && typeof s === 'object' && !Array.isArray(s), 'Expected a JSON object from /stats.')
  return s
}
function valueOf(s, name) {
  const key = Object.keys(s).find(k => [name, name+'count',name+'assessments','total'+name].includes(norm(k)))
  return key && Number.isFinite(Number(s[key])) ? Number(s[key]) : undefined
}
function compareStats(before, after, key, delta) {
  const a = valueOf(before,key), b = valueOf(after,key)
  if (a === undefined || b === undefined) {
    warn('Could not recognise the '+key+' statistic. Check its response format manually.')
  } else {
    check(b === a + delta, 'Stats / ' + key + ' changed by ' + delta)
  }
}
function checkFields(item, hours, status, urgency) {
  check(item.durationHours === hours && item.status === status, 'Stored fields / '+hours+(hours===1?' hour, ':' hours, ')+status)
  check(Date.parse(item.dueAt) === start + hours * hour, 'Correct dueAt / '+hours+(hours===1?' hour':' hours'))
  const label = item.urgency ?? item.urgencyStatus ?? item.deadlineStatus ?? item.classification
  if (label == null) warn('Check the urgency field name. Expected '+urgency+'.')
  else check(norm(label) === norm(urgency), 'Urgency / '+urgency)
}
async function change(fields) {
  await ownedRecord()
  const r = await call('PATCH',rowPath(),fields)
  requireValue(r.status === 200, 'PATCH returned HTTP '+r.status+' instead of 200.')
  return ownedRecord()
}
async function cleanup() {
  if (!id || removed) return
  await ownedRecord()
  const r = await call('DELETE',rowPath())
  check(r.status === 204 && r.empty, 'DELETE / HTTP 204 with empty body')
  const later = await call('GET',rowPath())
  removed = later.status === 404
  check(removed, 'Deleted record returns HTTP 404')
}
async function verify() {
  const health = await call('GET','/health')
  requireValue(health.status === 200 && health.body?.status === 'ok' && health.body?.database === 'connected',
    'Start the RoundClock API and confirm /api/health shows database connected.')
  check(true,'API and database are connected')
  const before = await stats()
  check(true, 'GET /assessments/stats returned a JSON object')
  const search = path + '?search=' + encodeURIComponent(marker)
  const first = await call('GET', search)
  const prior = unpack(first.body,'list')
  requireValue(first.status === 200 && Array.isArray(prior), 'Check GET /assessments and its JSON list format.')
  requireValue(!prior.some(item=>item?.company===marker), 'Test name already exists. Stopping.')
  attempted = true
  const created = await call('POST',path,sample)
  const newItem = unpack(created.body,'item')
  requireValue(newItem?.company === marker && /^[a-f0-9]{24}$/i.test(recordId(newItem) || ''),
    'POST returned HTTP '+created.status+'. Could not identify the new record. Stopping for safety.')
  id = recordId(newItem)
  check(created.status === 201,'POST / HTTP 201')
  const one = await ownedRecord()
  check(true, 'GET /assessments/:id returned the new record')
  checkFields(one,72,'Pending','Upcoming')
  const listed = await call('GET',search)
  const items = unpack(listed.body,'list')
  check(listed.status === 200 && Array.isArray(items) && items.some(isMine),'GET /assessments includes new record')
  const unmatched = await call('GET',path+'?search='+randomUUID())
  const other = unpack(unmatched.body,'list')
  check(unmatched.status===200 && Array.isArray(other) && !other.some(isMine),'Search excludes non-matches')
  compareStats(before,await stats(),'total',1)
  await ownedRecord()
  const invalid = await call('PATCH',rowPath(),{durationHours:0})
  check(invalid.status===400,'Invalid duration rejected with HTTP 400')
  check((await ownedRecord()).durationHours === 72, 'Rejected update left original duration intact')
  const soon = await change({durationHours:12, status:'In Progress'})
  checkFields(soon,12,'In Progress','Due Soon')
  const late = await change({durationHours:1})
  checkFields(late,1,'In Progress','Overdue')
  const submitted = await change({status:'Submitted'})
  checkFields(submitted,1,'Submitted','Submitted')
  compareStats(before,await stats(),'submitted',1)
  await cleanup()
  if (removed) compareStats(before,await stats(),'total',0)
}

try {
  await verify()
} catch (err) {
  check(false,err.message === 'fetch failed' ? 'Cannot reach localhost:5000. Keep npm run dev running in another terminal.' : err.message)
} finally {
  if (id && !removed) {
    try { await cleanup() } catch { warn('Could not confirm cleanup. No unverified record was deleted.') }
  }
  if (attempted && !removed) warn('Look for this temporary company in the app and remove it if present: '+marker)
  console.log('Summary: '+passed+' passed, '+failed+' failed, '+warnings+' to review.')
  if (removed) console.log('Cleanup confirmed. Test record deleted.')
  if (failed || warnings) process.exitCode = 1
}
