import {game, messages, validName} from './core.js'
const $ = selector => document.querySelector(selector)
const frame = $('iframe'), nick = $('#nick'), play = $('#play'), retry = $('#retry')
const feedback = $('#feedback'), status = $('#status'), network = $('#network')
const local = ['127.0.0.1','localhost'].includes(location.hostname)
const emulator = local && location.search === '?emulator'
const practice = local && !emulator
let cloud, uid, player, consume, active = false, runId, ready = false, timeout
let rows = [], animation, pending
const program = fetch('sim/program.json').then(r=>r.json())
const post = data => frame.contentWindow.postMessage(data,location.origin)
function loadGame() {
  frame.inert = true
  ready = false
  play.disabled = true
  runId = crypto.randomUUID()
  clearTimeout(timeout)
  timeout = setTimeout(()=>feedback.textContent='Błąd symulatora. Odśwież stronę.',10000)
  frame.src = 'sim/index.html?run='+runId+'#'+runId
}
function stats(score,lives,ms) {
  $('#points').textContent = String(score).padStart(4,'0')
  $('#lives').replaceChildren(...[1,2,3].map(i=>{
    const heart = document.createElement('i')
    if (i>lives) heart.className = 'lost'
    return heart
  }))
  $('#lives').setAttribute('aria-label','Pozostałe szanse: '+lives)
  $('#time').textContent = (ms/1000).toFixed(2).replace('.',',')+' s'
}
function render() {
  $('#empty').hidden = rows.length > 0
  $('ol').replaceChildren(...rows.map((entry,i)=>{
    const li = document.createElement('li')
    if (uid === entry.id) li.className='me'
    for (const [tag,value] of [['b',i+1],['span',entry.nickname],['strong',entry.score]]) {
      const element = document.createElement(tag)
      element.textContent = value
      li.append(element)
    }
    return li
  }))
}
function failure() {
  network.className = ''
  network.textContent = 'Ranking niedostępny'
  $('#empty').textContent = 'Sprawdź połączenie i odśwież stronę.'
}
async function init() {
  if (practice) {
    network.textContent = 'Trening lokalny'
    $('#empty').innerHTML = '<div class="pixel"></div><h2>Tryb treningowy</h2>Wyniki zostają w tej karcie. Globalny ranking działa po publikacji w Firebase.'
    return
  }
  const {connect} = await import('./cloud.js')
  cloud = await connect(emulator,(data,cached)=>{
    rows = data
    network.className = cached?'':'online'
    network.textContent = cached?'Łączenie…':emulator?'Emulator Firestore':'Na żywo'
    render()
  },failure)
}
function button(id) {
  if (active) post({type:'eventbus',id,eventid:3,value:0})
}
function key(k) {
  if (['a','A','ArrowLeft'].includes(k)) button(1)
  if (['b','B','ArrowRight'].includes(k)) button(2)
}
window.addEventListener('keydown',e=>{
  if (!active || e.repeat) return
  if (['ArrowLeft','ArrowRight'].includes(e.key)) e.preventDefault()
  key(e.key)
})
for (const el of document.querySelectorAll('[data-key]'))
  el.onclick = ()=>button(Number(el.dataset.key))
$('#help').onclick = ()=>$('dialog').showModal()
$('#close').onclick = ()=>$('dialog').close()
async function save() {
  retry.hidden = true
  play.disabled = true
  status.textContent = 'Sprawdzam rekord…'
  const {id,name,score} = pending
  try {
    const {improved,best} = await cloud.save(id,name,score)
    status.textContent = improved ? 'Nowy rekord! Zapisano '+best+' pkt.' : 'Rekord bez zmian • '+best+' pkt'
    pending = null
  } catch {
    status.textContent = 'Nie zapisano wyniku. Ponów przed następną grą.'
    retry.hidden = false
  } finally { play.disabled = false }
}
retry.onclick = save
function finish(score) {
  frame.inert = true
  active = false
  feedback.textContent = 'Koniec gry • '+score+' pkt'
  play.textContent = 'Zagraj ponownie'
  nick.disabled = $('#help').disabled = false
  if (practice) {
    if (!rows.length || rows[0].score < score) rows = [{nickname:player,score,id:'local'}]
    render()
    status.textContent = 'Rekord w tej karcie • '+rows[0].score+' pkt'
    play.disabled = false
  } else {
    pending = {id:uid,name:player,score}
    save()
  }
}
function begin() {
  frame.inert = false
  consume = game()
  active = true
  pending = null
  retry.hidden = true
  feedback.textContent = 'Uwaga…'
  status.textContent = 'Graj przyciskami A i B lub strzałkami na klawiaturze.'
  play.textContent = 'Gra trwa'
  stats(0,3,1600)
  animation?.cancel()
  button(1)
}
let restarting = false
window.addEventListener('message',async event=>{
  if (event.origin !== location.origin || event.source !== frame.contentWindow) return
  const m = event.data
  if (m?.type === 'ready' && m.frameid === runId) {
    post({...await program,id:runId,type:'run'})
    return
  }
  if (m?.type === 'key') key(m.key)
  for (const line of messages(event,frame.contentWindow,location.origin,runId)) {
    if (line === 'READY' && !ready) {
      ready = true
      clearTimeout(timeout)
      if (restarting) begin()
      else {
        feedback.textContent = 'Wybierz A dla ← lub B dla →'
        play.disabled = false
      }
      continue
    }
    if (!active) continue
    const state = consume(line)
    if (!state) continue
    const {phase,score,lives} = state
    const ms = Math.max(420,1600-score*40)
    stats(score,lives,ms)
    if (phase === 'done') finish(score)
    else if (phase === 'playing') {
      feedback.textContent = 'W którą stronę?'
      animation?.cancel()
      animation = $('#bar').animate([{width:'100%'},{width:'0%'}],{duration:ms,fill:'forwards'})
    } else {
      animation?.pause()
      feedback.textContent = line === 'HIT'?'+1 pkt':line === 'MISS'?'Zły kierunek':'Czas minął'
    }
  }
})
const connected = init().catch(failure)
$('form').onsubmit = async e=>{
  e.preventDefault()
  if (active || play.disabled) return
  const name = nick.value.trim()
  if (!validName(name)) {
    status.textContent = 'Użyj 3–20 liter, cyfr, myślników lub znaków _.'
    nick.focus()
    return
  }
  play.disabled = nick.disabled = $('#help').disabled = true
  status.textContent = 'Przygotowanie gry…'
  try {
    await connected
    if (!practice) uid = await cloud.login()
    player = name
    render()
    if (restarting) loadGame()
    else begin()
    restarting = true
  } catch {
    status.textContent = 'Logowanie nie powiodło się. Sprawdź połączenie i konfigurację Firebase.'
    play.disabled = nick.disabled = $('#help').disabled = false
  }
}
stats(0,3,1600)
loadGame()
