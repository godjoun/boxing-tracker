// Check a resumed shortcut too. A newly activated worker may be serving the same
// build on first install. Only reload an idle home screen for a different build.
if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker
  const loaded = document.querySelector('script[src*="friends-"]')?.getAttribute('src')
  let updated = false, refreshing = false
  function refreshHome() {
    if (!updated || refreshing || document.hidden || !navigator.onLine) return
    if (!document.querySelector('#app .page[data-view="home"]') || location.search || location.hash) return
    if (document.querySelector('dialog[open],body.saving,form,input:focus,textarea:focus,[contenteditable=true]')) return
    refreshing = true
    location.reload()
  }
  const checkVersion = () => sw.controller?.postMessage('punch-era:version')
  sw.addEventListener?.('message', event => {
    if (!loaded || event.source !== sw.controller || event.data?.type !== 'punch-era:version') return
    updated = !!event.data.script && loaded !== event.data.script
    refreshHome()
  })
  sw.addEventListener?.('controllerchange', checkVersion)
  sw.register('./sw.js', {scope:'./', updateViaCache:'none'}).then(registration => {
    if (!registration) return
    let checking = false, lastCheck = 0
    function check() {
      if (document.hidden || !navigator.onLine) return
      checkVersion()
      if (checking || Date.now() - lastCheck < 5000) return
      checking = true
      lastCheck = Date.now()
      registration.update().catch(() => {}).finally(() => { checking = false })
    }
    document.addEventListener('visibilitychange', check)
    window.addEventListener('pageshow', check)
    window.addEventListener('online', check)
    // An editor, invitation, or open record defers refresh until a safe return.
    const app = document.getElementById('app')
    if (app) new MutationObserver(refreshHome).observe(app, {childList:true})
    check()
  }).catch(() => {})
}

(function(){
"use strict";
var parts=Object.create(null);
parts["crests.js"]=(function(){
function crestGraphic(kind) {
  const extension=extraCrest(kind); if(extension)return extension;
  const bone = '#fffaf1', red = '#ff3440', ink = '#101115';
  const cut = (d, fill = bone) => '<path fill="' + fill + '" d="' + d + '"/>';
  const mirror = svg => svg + '<g transform="translate(100 0) scale(-1 1)">' + svg + '</g>';
  let symbol;
  switch (kind) {
    case 'tiger':
      symbol = mirror(
        cut('M19 35L16 20L31 24L24 29L21 28L22 32Z') +
        cut('M50 18L36 22L28 28L39 28L23 35L19 43L29 42L16 51L21 62L31 57L24 67L39 78L44 70L34 68L41 60L47 57L46 47L50 42Z') +
        cut('M25 35L42 40L45 48L36 45L33 41Z', ink) +
        cut('M26 49L37 48L42 51L34 52Z', ink) +
        cut('M33 32L45 29L43 35Z', ink)
      ) + cut('M45 17H55L50 36ZM42 61L50 57L58 61L50 68Z', red) +
      cut('M43 77L47 73H53L57 77L50 83Z');
      break;
    case 'wing':
      symbol = mirror(cut('M10 34H34L42 42H16ZM19 46H38L43 54H25ZM28 58H40L44 66H35Z')) +
        cut('M50 29L59 38L54 60L50 73L46 60L41 38Z', red);
      break;
    case 'wave':
      symbol = '<circle cx="72" cy="32" r="11" fill="' + red + '"/>' +
        cut('M10 56C24 55 25 22 50 22L42 29Q52 26 60 34L51 35Q57 39 57 45Q48 37 43 45C34 61 65 66 88 47C82 64 55 76 39 63Q26 52 39 37Q28 43 26 57L23 53L15 62Z') +
        cut('M22 65L29 61Q44 79 76 67Q44 88 22 65Z', red);
      break;
    case 'bolt':
    default:
      symbol = cut('M51 15H60L38 40H28ZM59 61L81 44L46 85H37Z') +
        cut('M68 13L54 39H80L31 87L45 55H20Z', red);
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" focusable="false"><circle cx="50" cy="50" r="50" fill="' + ink + '"/>' + symbol + '</svg>';
}
function extraCrest(kind) {
  const bone = '#fffaf1', red = '#ff3440', ink = '#101115';
  const cut = (d, fill = bone) => '<path fill="' + fill + '" d="' + d + '"/>';
  const mirror = svg => svg + '<g transform="translate(100 0) scale(-1 1)">' + svg + '</g>';
  let symbol;
  switch (kind) {
    case 'wolf':
      symbol = mirror(
        cut('M19 16L39 28L46 26L50 31L50 53L43 42L30 36L24 26L27 39L42 51L39 57L40 70L28 60L31 70L15 54L21 54L15 48L21 38Z') +
        cut('M29 42L40 47L36 50L31 48Z', red) +
        cut('M22 49L35 55L37 62Z', ink)
      ) + cut('M50 44L56 55L58 72L50 80L42 72L44 55Z') +
        cut('M44 68L50 66L56 68L50 74Z', ink) +
        cut('M40 76L50 83L60 76L50 89Z', red);
      break;
    case 'falcon':
      symbol = cut('M12 39L29 26Q38 19 52 20Q71 20 76 39L65 43L48 35L54 42L44 42L56 52L66 50L52 57L62 58L26 80L36 62L12 69L33 49L14 52L34 35Z') +
        cut('M12 57L22 56L12 62ZM33 82L53 69L45 79Z', red) +
        cut('M54 29Q66 29 68 35Z', ink) +
        cut('M55 41L67 46L59 48Z', red) +
        cut('M72 42Q92 43 84 64Q81 55 64 55L75 49L69 48Z', red);
      break;
    case 'mountain':
      symbol = '<circle cx="70" cy="30" r="11" fill="' + red + '"/>' +
        cut('M9 66L31 35L36 43L20 66ZM25 66L49 21L66 52L56 48L49 36L41 52L51 47L39 66ZM60 66L73 44L91 66L76 59L73 54L68 66Z') +
        cut('M45 66L53 52L62 54L55 66ZM24 71H76L50 81Z', red);
      break;
    default:
      return null;
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" focusable="false"><circle cx="50" cy="50" r="50" fill="' + ink + '"/>' + symbol + '</svg>';
}

return {crestGraphic}
})();
parts["ui.js"]=(function(){
const {crestGraphic}=parts["crests.js"];
const paths={
 prev:'M15 5L8 12l7 7',next:'M9 5l7 7-7 7',fold:'M5 9l7 7 7-7',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6m0-10v.3',
 find:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
 archive:'M3 4h18v4H3zm1 4v12h16V8m-10 4h4',
 book:'M6 3h13v18H6q-2 0-2-2V5q0-2 2-2Zm-2 14h15M9 7h6M9 11h4',
 ring:'M3 6v13m18-13v13M3 7l9 3 9-3M3 11l9 3 9-3M3 15l9 3 9-3m-9-5v11M4 6l8-3 8 3',

 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 friends:'M15 20v-2q0-4-6.5-4T2 18v2M12 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 4a3.5 3.5 0 0 1 0 7m1 3q5 0 5 5v1',
 inbox:'M2 12 5 4h14l3 8v7q0 1-1 1H3q-1 0-1-1Zm0 0h6l1.5 3h5L16 12h6',
 teams:'M12 2 3 5v6q1 8 9 11 8-3 9-11V5ZM8 11l3 3 5-6',
 plus:'M4 12h16M12 4v16',
 invite:'M18 21v-2q0-5-8-5t-8 5v2M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M17 10h6m-3-3v6',
 sync:'M20 9a8.5 8.5 0 0 0-15-3L3 9m0-6v6h6m-5 6a8.5 8.5 0 0 0 15 3l2-3m0 6v-6h-6',
 calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-12 5h2',
 close:'M5 5l14 14M19 5 5 19',
 records:'M4 5v5h5m-5 0a8.5 8.5 0 1 1 .5 6M12 7v5l3 2',
 copy:'M9 9h12v12H9zM15 6V3H3v12h3',
 share:'M9 9l6-3m-6 8 6 4M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 check:'M4 12l5 5L20 6',
 user:'M20 21q0-7-8-7t-8 7M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 cam:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 pin:'M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0'}
const icon=(k,w=21)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const btn=(cmd,label,cl='btn',id='')=>`<button type="button" class="${cl}" data-cmd="${cmd}" data-id="${esc(id)}">${label}</button>`
const iconBtn=(cmd,k,label,id='')=>`<button type="button" class="iconbtn" aria-label="${label}" data-cmd="${cmd}" data-id="${esc(id)}">${icon(k)}</button>`
const avatar=(m,cl='')=>`<span class="avatar ${cl}">${m?.photo?`<img src="${esc(m.photo)}" alt="">`:m?.nick?esc(Array.from(m.nick)[0]):icon('user',26)}</span>`
const crest=(id,cl='')=>`<span class="avatar crest ${cl}">${crestGraphic(['tiger','wing','wave','bolt','wolf','falcon','mountain'][parseInt(id.slice(0,6),16)%7])}</span>`
const wordmark='<span class="brand"><img src="./icon.svg" alt="">PUNCH ERA</span>'
const date=t=>new Intl.DateTimeFormat('ko-KR',{month:'numeric',day:'numeric',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Seoul'}).format(t)
const kst=t=>new Date(t+9*3600000).toISOString().slice(0,16)
const input=(name,label,value='',max=12,hint='')=>`<label class="field">${label}<input type="text" name="${name}" value="${esc(value)}" placeholder="${esc(hint)}" required maxlength="${max}" autocomplete="off"></label>`
const tick=(name,label)=>`<label class="tick"><input type="checkbox" required name="${name}"><span>${label}</span></label>`
const terms=tick('safe','서로 동의한 가벼운 스파링만 체육관 지도자 입회하에 진행해요. 언제든 중단할 수 있어요.')
const submit=title=>`<p role="alert" class="error" hidden></p><button class="btn red wide" type="submit">${title}</button>`
const sub=(title,action='')=>`<div class="row sub"><h2>${title}</h2>${action}</div>`
const empty=(symbol,title,text,action='')=>`<div class="empty">${icon(symbol,30)}<strong>${title}</strong><p>${text}</p>${action}</div>`
const resultText=m=>m.result==='done'?`${m.rounds}라운드 완료`:m.result==='stop'?`중단 · ${m.completed}/${m.rounds}R 완료`:'미진행'
const muted=t=>`<p class="muted">${t}</p>`

return {icon,esc,btn,iconBtn,avatar,crest,wordmark,date,kst,input,tick,terms,submit,sub,empty,resultText,muted}
})();
parts["desk.js"]=(function(){
// One source of truth for where a match belongs. All dates are Korea time.
const {kst}=parts["ui.js"];
const dayKey=t=>kst(t).slice(0,10)
const monthKey=t=>dayKey(t).slice(0,7)
const midnight=key=>Date.parse(key+'T00:00:00+09:00')
const day=86400000
const weekday=t=>new Date(t+9*3600000).getUTCDay()
const dayName=t=>'일월화수목금토'[weekday(t)]
const shortDate=t=>{
 const [,m,d]=dayKey(t).split('-')
 return Number(m)+'월 '+Number(d)+'일 '+dayName(t)+'요일'
}
const monthName=key=>key.slice(0,4)+'년 '+Number(key.slice(5))+'월'
const weekStart=t=>midnight(dayKey(t))-((weekday(t)+6)%7)*day
function monthShift(key,n){
 const [y,m]=key.split('-').map(Number)
 return monthKey(Date.UTC(y,m-1+n,1))
}
function isMine(m,me,at){
 return !m.watch&&(m.stage==='accepted'?m.when<=at:
   ['pending','reported','disputed'].includes(m.stage)&&m.turn===me)
}
function organize(matches,me,at){
 const schedule=[],answer=[],sent=[],cancelled=[],records=[]
 let nextTime=midnight(dayKey(at))+day
 for(const m of matches){
   if(m.stage==='final'){records.push(m);continue}
   if(m.stage==='cancelled'){if(!m.watch)cancelled.push(m);continue}
   if(m.stage==='accepted'){
     schedule.push(m)
     if(m.when>at)nextTime=Math.min(nextTime,m.when)
     else if(!m.watch)answer.push(m)
     continue
   }
   if(m.watch)continue
   if(m.stage==='pending'&&m.when+3600000>=at)nextTime=Math.min(nextTime,m.when+3600001)
   if(isMine(m,me,at))answer.push(m)
   else sent.push(m)
 }
 schedule.sort((a,b)=>a.when-b.when)
 answer.sort((a,b)=>Number(b.stage==='pending')-Number(a.stage==='pending')||a.when-b.when)
 sent.sort((a,b)=>a.when-b.when)
 cancelled.sort((a,b)=>b.updated-a.updated)
 records.sort((a,b)=>b.when-a.when||b.finished-a.finished)
 return {schedule,answer,sent,cancelled,records,nextTime}
}
function grouped(list,key){
 const groups=new Map()
 for(const m of list){
   const k=key(m)
   if(!groups.has(k))groups.set(k,[])
   groups.get(k).push(m)
 }
 return [...groups]
}

return {dayKey,monthKey,midnight,day,weekday,dayName,shortDate,monthName,weekStart,monthShift,isMine,organize,grouped}
})();
parts["home.js"]=(function(){
const {avatar,btn,crest,esc,icon,kst,sub}=parts["ui.js"];
const {day,dayKey,shortDate}=parts["desk.js"];

const whenText=(time,at)=>{
 const date=dayKey(time)===dayKey(at)?'오늘':dayKey(time)===dayKey(at+day)?'내일':shortDate(time)
 return date+' '+kst(time).slice(11)
}
function summary(m,at){
 const venue=!m.watch&&m.venue?' · '+esc(m.venue):''
 return '<span class="peWhen">'+whenText(m.when,at)+' · '+m.rounds+'R'+venue+'</span>'
}
const personal=team=>team?'팀 스파링':'개인 스파링'
function prompt(m,at){
 if(m.stage==='accepted')return ['결과 입력 대기','결과 입력']
 if(m.stage==='disputed')return ['결과 수정 요청','다시 입력']
 if(m.stage==='reported')return ['도착한 결과','결과 확인']
 if(at>m.when+3600000)return ['지난 신청','시간 조정']
 return [m.counter?'시간 변경 제안':'받은 신청','신청 보기']
}
function homeAgenda({desk,at,peers,opponent}){
 const next=desk.schedule.find(m=>m.when>at)
 const task=desk.answer[0]
 const focus=task||next||desk.sent[0]
 if(!focus){
   const start=peers.length>0
   return '<div class="peStart">'+
    '<div><h2>'+(start?'다음 스파링':'첫 스파링')+'</h2><p>'+(start?'함께할 친구를 골라보세요.':'친구 한 명을 초대해 보세요.')+'</p></div>'+
    btn(start?'friends':'invite',icon(start?'ring':'invite',19)+(start?'스파링 신청':'친구 초대'),'btn red')+'</div>'
 }
 const isTeam=focus.kind==='team'
 const [label,action]=task?prompt(task,at):next?[next.watch?'팀 일정':'다음 스파링','일정 보기']:
   [focus.stage==='reported'?'결과 확인 대기':focus.stage==='disputed'?'결과 수정 대기':'답장 대기','상세 보기']
 const other=opponent(focus)
 const count=desk.answer.length
 const more=count>1?btn('toAnswer','내 차례 '+count+'건','peMore'):''
 const info='<div class="peFlag"><h2>'+label+'</h2>'+more+'</div>'
 const face=isTeam?crest(other.id):avatar(other)
 const lead='<div class="peLead">'+face+'<div><strong>'+esc(other.nick)+'</strong>'+
 '<span>'+(focus.watch?'팀 교류':personal(isTeam))+'</span></div>'+btn('detail',action,'btn red',focus.id)+'</div>'
 const details=btn('detail',icon('clock',17)+summary(focus,at),'peMeta',focus.id)
 const following=task&&next?btn('detail','<span>'+(next.watch?'팀 일정':'다음 약속')+'</span><b>'+esc(opponent(next).nick)+'</b><time>'+whenText(next.when,at)+'</time>','peNext',next.id):''
 return '<section class="peAgenda">'+info+lead+details+following+'</section>'
}
function homeCover({owner,team,era}){
 const art=owner.photo?'<img class="peHeadshot" alt="" src="'+esc(owner.photo)+'">':'<img class="peBag" alt="" src="./heavy-bag-9cbf319f731a.webp">'
 const metric=(count,title)=>'<span><strong>'+count+'</strong><span>'+title+'</span></span>'
 const totals=metric(era.events.length,'개인 스파링')+metric(era.rounds,'완료 라운드')+metric(era.people.length,'함께한 친구')
 const album='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="1.3"/><path d="m3 17 5-4 3 3 5-6 5 5"/></svg>'
 return '<section class="peCorner">'+art+'<div class="peIdentity">'+
  '<div class="peAffiliation">'+(team?icon('teams',16):'<i aria-hidden="true"></i>')+'<span>'+esc(team?.name||'개인')+'</span></div>'+
  '<h1'+([...owner.nick].length>5?' data-long':'')+'>'+esc(owner.nick)+'</h1>'+btn('album',album+'추억 앨범','peAlbum')+'</div>'+
  (era.events.length?btn('historyPart',totals,'peTotals','story'):'')+'</section>'
}
function homeFriends(peers){
 if(!peers.length)return ''
 return sub('스파링 친구',btn('friends','모두 보기','quiet'))+
  '<div class="pePeers">'+peers.slice(0,4).map(p=>btn('person',avatar(p)+'<span>'+esc(p.nick)+'</span>','pePeer',p.id)).join('')+
  btn('invite','<i>'+icon('invite',22)+'</i><span>초대</span>','pePeer peInvite')+'</div>'
}

return {homeAgenda,homeCover,homeFriends}
})();
parts["contacts.js"]=(function(){
const {esc}=parts["ui.js"];

const consonants='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
const letter=c=>{
 const index=c.codePointAt(0)-0xac00
 if(index>=0&&index<11172)return consonants[Math.floor(index/588)]
 const jamo=c.codePointAt(0)-0x1100
 if(jamo>=0&&jamo<19)return consonants[jamo]
 return c
}
const normalize=value=>String(value??'').normalize('NFC').toLowerCase().replace(/\s+/gu,'')
function initial(v){
 const first=letter([...normalize(v)][0]||'#')
 if(consonants.includes(first))return first
 return /[a-z]/.test(first)?first.toUpperCase():'#'
}
function matchesText(value,term){
 const v=normalize(value),q=normalize(term)
 if(!q||v.includes(q))return true
 const needle=[...q].map(c=>c.codePointAt(0)>=0x1100&&c.codePointAt(0)<0x1113?letter(c):c)
 if(!needle.some(c=>consonants.includes(c)))return false
 const text=[...v]
 return text.some((_,i)=>needle.every((c,j)=>text[i+j]&&(c===text[i+j]||consonants.includes(c)&&c===letter(text[i+j]))))
}

// No contacts permission or link lookup. The caller supplies only members visible in this room.
// row is the app's trusted renderer for a member, including the appropriate blocked state.
const order=consonants+'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'
const collator=new Intl.Collator('ko',{numeric:true,sensitivity:'base'})
function renderContacts({friends,query,teamOf,row,blocked=[]}){
 const hidden=new Set(blocked),q=normalize(query),buckets=new Map()
 const denied=[]
 for(const m of friends){
  if(q&&!matchesText(m.nick,q)&&!matchesText(teamOf(m)?.name,q))continue
  if(hidden.has(m.id)){denied.push(m);continue}
  const ch=initial(m.nick)
  if(!buckets.has(ch))buckets.set(ch,[])
  buckets.get(ch).push(m)
 }
 if(!buckets.size&&!denied.length)return ''
 const groups=[...buckets].sort(([a],[b])=>order.indexOf(a)-order.indexOf(b))
 const count=groups.reduce((n,[,list])=>n+list.length,0)
 const lines=list=>list.sort((a,b)=>collator.compare(a.nick,b.nick)).map(m=>row(m)).join('')
 const summary='<div class="contactTotal" role="status">'+(q?'검색 결과':'모임 친구')+' <b>'+(q?count+denied.length:count)+'명</b></div>'
 const jumps=groups.length>1?'<div role="group" aria-label="초성 바로가기" class="contactNav">'+groups.map(([letter],i)=>
  '<button type="button" data-contact-jump="'+i+'" aria-label="'+esc(letter)+' 친구로 이동">'+esc(letter)+'</button>').join('')+'</div>':''
 const sections=groups.map(([letter,list],i)=>
  '<section class="contactGroup" data-contact-section="'+i+'" tabindex="-1" aria-label="'+esc(letter)+' 친구"><h3>'+esc(letter)+'</h3>'+lines(list)+'</section>').join('')
 const blockedSection=denied.length?'<section class="contactGroup"><h3>차단한 친구 '+denied.length+'명</h3>'+lines(denied)+'</section>':''
 if(friends.length<=5&&!q){
   const visible=groups.flatMap(([,list])=>list)
   return '<div class="contactIndex shortList">'+(visible.length?'<section class="contactGroup" aria-label="모임 친구">'+lines(visible)+'</section>':'')+blockedSection+'</div>'
 }
 return '<div class="contactIndex">'+summary+jumps+sections+blockedSection+'</div>'
}

// Search and sync replace the result list. Delegate once to preserve activation by keyboard and touch.
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const jump=e.target.closest?.('button[data-contact-jump]')
 const root=jump?.closest('.contactIndex')
 if(!root)return
 const destination=root.querySelectorAll('[data-contact-section]')[Number(jump.dataset.contactJump)]
 if(!destination)return
 const header=root.closest('main')?.querySelector('.top')
 const nav=root.querySelector('.contactNav')
 const fixed=(nav?parseFloat(getComputedStyle(nav).top)||0:0)+[header,nav].reduce((px,el)=>el&&getComputedStyle(el).position==='sticky'?px+el.offsetHeight:px,0)
 root.querySelectorAll('[data-contact-jump][aria-current]').forEach(b=>b.removeAttribute('aria-current'))
 jump.setAttribute('aria-current','true')
 destination.focus({preventScroll:true})
 window.scrollBy(0,destination.getBoundingClientRect().top-fixed-7)
})

return {renderContacts}
})();
parts["inviteqr.js"]=(function(){
// The invitation stays on this device. No third-party QR service is contacted.
// Render horizontal runs with four white modules on each edge for quiet zones.
function inviteQR(url){
 if(typeof url!=='string'||!url||url.length>512)return ''
 try{
  const parsed=new URL(url)
  if(!['https:','http:'].includes(parsed.protocol)||parsed.username||parsed.password)return ''
  const target=parsed.href
  if(target.length>512||/[^ -~]/.test(target))return ''
  const qr=new QRCode(0,QRErrorCorrectLevel.M)
  qr.addData(target)
  qr.make()
  const count=qr.getModuleCount(),size=count+8
  let path=''
  for(let row=0;row<count;row++){
   let col=0
   while(col<count){
    if(!qr.isDark(row,col)){col++;continue}
    const start=col
    while(col<count&&qr.isDark(row,col))col++
    path+='M'+(start+4)+' '+(row+4)+'h'+(col-start)+'v1H'+(start+4)+'z'
   }
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" class="inviteQR" viewBox="0 0 '+size+' '+size+'" width="244" height="244" role="img" aria-label="친구 초대 QR 코드" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path fill="#000" d="'+path+'"/></svg>'
 }catch{return ''}
}

/*
 * QRCode for JavaScript, Copyright (c) 2009 Kazuhiko Arase.
 * From qrcode-terminal 0.12.0, vendor/QRCode only. Ported from CommonJS
 * to an ES module, without the Flash renderer. No terminal code is included.
 *
 * MIT License
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */

var QRMode = {
    MODE_NUMBER :       1 << 0,
    MODE_ALPHA_NUM :    1 << 1,
    MODE_8BIT_BYTE :    1 << 2,
    MODE_KANJI :        1 << 3
};

var QRMaskPattern = {
	PATTERN000 : 0,
	PATTERN001 : 1,
	PATTERN010 : 2,
	PATTERN011 : 3,
	PATTERN100 : 4,
	PATTERN101 : 5,
	PATTERN110 : 6,
	PATTERN111 : 7
};

var QRErrorCorrectLevel = {
	L : 1,
	M : 0,
	Q : 3,
	H : 2
};

function QRBitBuffer() {
	this.buffer = [];
	this.length = 0;
}

QRBitBuffer.prototype = {

	get : function(index) {
		var bufIndex = Math.floor(index / 8);
		return ( (this.buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
	},

	put : function(num, length) {
		for (var i = 0; i < length; i++) {
			this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
		}
	},

	getLengthInBits : function() {
		return this.length;
	},

	putBit : function(bit) {

		var bufIndex = Math.floor(this.length / 8);
		if (this.buffer.length <= bufIndex) {
			this.buffer.push(0);
		}

		if (bit) {
			this.buffer[bufIndex] |= (0x80 >>> (this.length % 8) );
		}

		this.length++;
	}
};

function QR8bitByte(data) {
	this.mode = QRMode.MODE_8BIT_BYTE;
	this.data = data;
}

QR8bitByte.prototype = {

	getLength : function() {
		return this.data.length;
	},

	write : function(buffer) {
		for (var i = 0; i < this.data.length; i++) {
			// not JIS ...
			buffer.put(this.data.charCodeAt(i), 8);
		}
	}
};

var QRMath = {

	glog : function(n) {

		if (n < 1) {
			throw new Error("glog(" + n + ")");
		}

		return QRMath.LOG_TABLE[n];
	},

	gexp : function(n) {

		while (n < 0) {
			n += 255;
		}

		while (n >= 256) {
			n -= 255;
		}

		return QRMath.EXP_TABLE[n];
	},

	EXP_TABLE : new Array(256),

	LOG_TABLE : new Array(256)

};

for (var i = 0; i < 8; i++) {
	QRMath.EXP_TABLE[i] = 1 << i;
}
for (var i = 8; i < 256; i++) {
	QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4]
		^ QRMath.EXP_TABLE[i - 5]
		^ QRMath.EXP_TABLE[i - 6]
		^ QRMath.EXP_TABLE[i - 8];
}
for (var i = 0; i < 255; i++) {
	QRMath.LOG_TABLE[QRMath.EXP_TABLE[i] ] = i;
}

function QRPolynomial(num, shift) {
	if (num.length === undefined) {
		throw new Error(num.length + "/" + shift);
	}

	var offset = 0;

	while (offset < num.length && num[offset] === 0) {
		offset++;
	}

	this.num = new Array(num.length - offset + shift);
	for (var i = 0; i < num.length - offset; i++) {
		this.num[i] = num[i + offset];
	}
}

QRPolynomial.prototype = {

	get : function(index) {
		return this.num[index];
	},

	getLength : function() {
		return this.num.length;
	},

	multiply : function(e) {

		var num = new Array(this.getLength() + e.getLength() - 1);

		for (var i = 0; i < this.getLength(); i++) {
			for (var j = 0; j < e.getLength(); j++) {
				num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i) ) + QRMath.glog(e.get(j) ) );
			}
		}

		return new QRPolynomial(num, 0);
	},

	mod : function(e) {

		if (this.getLength() - e.getLength() < 0) {
			return this;
		}

		var ratio = QRMath.glog(this.get(0) ) - QRMath.glog(e.get(0) );

		var num = new Array(this.getLength() );

		for (var i = 0; i < this.getLength(); i++) {
			num[i] = this.get(i);
		}

		for (var x = 0; x < e.getLength(); x++) {
			num[x] ^= QRMath.gexp(QRMath.glog(e.get(x) ) + ratio);
		}

		// recursive call
		return new QRPolynomial(num, 0).mod(e);
	}
};

function QRRSBlock(totalCount, dataCount) {
	this.totalCount = totalCount;
	this.dataCount  = dataCount;
}

QRRSBlock.RS_BLOCK_TABLE = [

	// L
	// M
	// Q
	// H

	// 1
	[1, 26, 19],
	[1, 26, 16],
	[1, 26, 13],
	[1, 26, 9],

	// 2
	[1, 44, 34],
	[1, 44, 28],
	[1, 44, 22],
	[1, 44, 16],

	// 3
	[1, 70, 55],
	[1, 70, 44],
	[2, 35, 17],
	[2, 35, 13],

	// 4
	[1, 100, 80],
	[2, 50, 32],
	[2, 50, 24],
	[4, 25, 9],

	// 5
	[1, 134, 108],
	[2, 67, 43],
	[2, 33, 15, 2, 34, 16],
	[2, 33, 11, 2, 34, 12],

	// 6
	[2, 86, 68],
	[4, 43, 27],
	[4, 43, 19],
	[4, 43, 15],

	// 7
	[2, 98, 78],
	[4, 49, 31],
	[2, 32, 14, 4, 33, 15],
	[4, 39, 13, 1, 40, 14],

	// 8
	[2, 121, 97],
	[2, 60, 38, 2, 61, 39],
	[4, 40, 18, 2, 41, 19],
	[4, 40, 14, 2, 41, 15],

	// 9
	[2, 146, 116],
	[3, 58, 36, 2, 59, 37],
	[4, 36, 16, 4, 37, 17],
	[4, 36, 12, 4, 37, 13],

	// 10
	[2, 86, 68, 2, 87, 69],
	[4, 69, 43, 1, 70, 44],
	[6, 43, 19, 2, 44, 20],
	[6, 43, 15, 2, 44, 16],

	// 11
	[4, 101, 81],
	[1, 80, 50, 4, 81, 51],
	[4, 50, 22, 4, 51, 23],
	[3, 36, 12, 8, 37, 13],

	// 12
	[2, 116, 92, 2, 117, 93],
	[6, 58, 36, 2, 59, 37],
	[4, 46, 20, 6, 47, 21],
	[7, 42, 14, 4, 43, 15],

	// 13
	[4, 133, 107],
	[8, 59, 37, 1, 60, 38],
	[8, 44, 20, 4, 45, 21],
	[12, 33, 11, 4, 34, 12],

	// 14
	[3, 145, 115, 1, 146, 116],
	[4, 64, 40, 5, 65, 41],
	[11, 36, 16, 5, 37, 17],
	[11, 36, 12, 5, 37, 13],

	// 15
	[5, 109, 87, 1, 110, 88],
	[5, 65, 41, 5, 66, 42],
	[5, 54, 24, 7, 55, 25],
	[11, 36, 12],

	// 16
	[5, 122, 98, 1, 123, 99],
	[7, 73, 45, 3, 74, 46],
	[15, 43, 19, 2, 44, 20],
	[3, 45, 15, 13, 46, 16],

	// 17
	[1, 135, 107, 5, 136, 108],
	[10, 74, 46, 1, 75, 47],
	[1, 50, 22, 15, 51, 23],
	[2, 42, 14, 17, 43, 15],

	// 18
	[5, 150, 120, 1, 151, 121],
	[9, 69, 43, 4, 70, 44],
	[17, 50, 22, 1, 51, 23],
	[2, 42, 14, 19, 43, 15],

	// 19
	[3, 141, 113, 4, 142, 114],
	[3, 70, 44, 11, 71, 45],
	[17, 47, 21, 4, 48, 22],
	[9, 39, 13, 16, 40, 14],

	// 20
	[3, 135, 107, 5, 136, 108],
	[3, 67, 41, 13, 68, 42],
	[15, 54, 24, 5, 55, 25],
	[15, 43, 15, 10, 44, 16],

	// 21
	[4, 144, 116, 4, 145, 117],
	[17, 68, 42],
	[17, 50, 22, 6, 51, 23],
	[19, 46, 16, 6, 47, 17],

	// 22
	[2, 139, 111, 7, 140, 112],
	[17, 74, 46],
	[7, 54, 24, 16, 55, 25],
	[34, 37, 13],

	// 23
	[4, 151, 121, 5, 152, 122],
	[4, 75, 47, 14, 76, 48],
	[11, 54, 24, 14, 55, 25],
	[16, 45, 15, 14, 46, 16],

	// 24
	[6, 147, 117, 4, 148, 118],
	[6, 73, 45, 14, 74, 46],
	[11, 54, 24, 16, 55, 25],
	[30, 46, 16, 2, 47, 17],

	// 25
	[8, 132, 106, 4, 133, 107],
	[8, 75, 47, 13, 76, 48],
	[7, 54, 24, 22, 55, 25],
	[22, 45, 15, 13, 46, 16],

	// 26
	[10, 142, 114, 2, 143, 115],
	[19, 74, 46, 4, 75, 47],
	[28, 50, 22, 6, 51, 23],
	[33, 46, 16, 4, 47, 17],

	// 27
	[8, 152, 122, 4, 153, 123],
	[22, 73, 45, 3, 74, 46],
	[8, 53, 23, 26, 54, 24],
	[12, 45, 15, 28, 46, 16],

	// 28
	[3, 147, 117, 10, 148, 118],
	[3, 73, 45, 23, 74, 46],
	[4, 54, 24, 31, 55, 25],
	[11, 45, 15, 31, 46, 16],

	// 29
	[7, 146, 116, 7, 147, 117],
	[21, 73, 45, 7, 74, 46],
	[1, 53, 23, 37, 54, 24],
	[19, 45, 15, 26, 46, 16],

	// 30
	[5, 145, 115, 10, 146, 116],
	[19, 75, 47, 10, 76, 48],
	[15, 54, 24, 25, 55, 25],
	[23, 45, 15, 25, 46, 16],

	// 31
	[13, 145, 115, 3, 146, 116],
	[2, 74, 46, 29, 75, 47],
	[42, 54, 24, 1, 55, 25],
	[23, 45, 15, 28, 46, 16],

	// 32
	[17, 145, 115],
	[10, 74, 46, 23, 75, 47],
	[10, 54, 24, 35, 55, 25],
	[19, 45, 15, 35, 46, 16],

	// 33
	[17, 145, 115, 1, 146, 116],
	[14, 74, 46, 21, 75, 47],
	[29, 54, 24, 19, 55, 25],
	[11, 45, 15, 46, 46, 16],

	// 34
	[13, 145, 115, 6, 146, 116],
	[14, 74, 46, 23, 75, 47],
	[44, 54, 24, 7, 55, 25],
	[59, 46, 16, 1, 47, 17],

	// 35
	[12, 151, 121, 7, 152, 122],
	[12, 75, 47, 26, 76, 48],
	[39, 54, 24, 14, 55, 25],
	[22, 45, 15, 41, 46, 16],

	// 36
	[6, 151, 121, 14, 152, 122],
	[6, 75, 47, 34, 76, 48],
	[46, 54, 24, 10, 55, 25],
	[2, 45, 15, 64, 46, 16],

	// 37
	[17, 152, 122, 4, 153, 123],
	[29, 74, 46, 14, 75, 47],
	[49, 54, 24, 10, 55, 25],
	[24, 45, 15, 46, 46, 16],

	// 38
	[4, 152, 122, 18, 153, 123],
	[13, 74, 46, 32, 75, 47],
	[48, 54, 24, 14, 55, 25],
	[42, 45, 15, 32, 46, 16],

	// 39
	[20, 147, 117, 4, 148, 118],
	[40, 75, 47, 7, 76, 48],
	[43, 54, 24, 22, 55, 25],
	[10, 45, 15, 67, 46, 16],

	// 40
	[19, 148, 118, 6, 149, 119],
	[18, 75, 47, 31, 76, 48],
	[34, 54, 24, 34, 55, 25],
	[20, 45, 15, 61, 46, 16]
];

QRRSBlock.getRSBlocks = function(typeNumber, errorCorrectLevel) {

	var rsBlock = QRRSBlock.getRsBlockTable(typeNumber, errorCorrectLevel);

	if (rsBlock === undefined) {
		throw new Error("bad rs block @ typeNumber:" + typeNumber + "/errorCorrectLevel:" + errorCorrectLevel);
	}

	var length = rsBlock.length / 3;

	var list = [];

	for (var i = 0; i < length; i++) {

		var count = rsBlock[i * 3 + 0];
		var totalCount = rsBlock[i * 3 + 1];
		var dataCount  = rsBlock[i * 3 + 2];

		for (var j = 0; j < count; j++) {
			list.push(new QRRSBlock(totalCount, dataCount) );
		}
	}

	return list;
};

QRRSBlock.getRsBlockTable = function(typeNumber, errorCorrectLevel) {

	switch(errorCorrectLevel) {
	case QRErrorCorrectLevel.L :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
	case QRErrorCorrectLevel.M :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
	case QRErrorCorrectLevel.Q :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
	case QRErrorCorrectLevel.H :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
	default :
		return undefined;
	}
};

var QRUtil = {

    PATTERN_POSITION_TABLE : [
        [],
        [6, 18],
        [6, 22],
        [6, 26],
        [6, 30],
        [6, 34],
        [6, 22, 38],
        [6, 24, 42],
        [6, 26, 46],
        [6, 28, 50],
        [6, 30, 54],
        [6, 32, 58],
        [6, 34, 62],
        [6, 26, 46, 66],
        [6, 26, 48, 70],
        [6, 26, 50, 74],
        [6, 30, 54, 78],
        [6, 30, 56, 82],
        [6, 30, 58, 86],
        [6, 34, 62, 90],
        [6, 28, 50, 72, 94],
        [6, 26, 50, 74, 98],
        [6, 30, 54, 78, 102],
        [6, 28, 54, 80, 106],
        [6, 32, 58, 84, 110],
        [6, 30, 58, 86, 114],
        [6, 34, 62, 90, 118],
        [6, 26, 50, 74, 98, 122],
        [6, 30, 54, 78, 102, 126],
        [6, 26, 52, 78, 104, 130],
        [6, 30, 56, 82, 108, 134],
        [6, 34, 60, 86, 112, 138],
        [6, 30, 58, 86, 114, 142],
        [6, 34, 62, 90, 118, 146],
        [6, 30, 54, 78, 102, 126, 150],
        [6, 24, 50, 76, 102, 128, 154],
        [6, 28, 54, 80, 106, 132, 158],
        [6, 32, 58, 84, 110, 136, 162],
        [6, 26, 54, 82, 110, 138, 166],
        [6, 30, 58, 86, 114, 142, 170]
    ],

    G15 : (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0),
    G18 : (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0),
    G15_MASK : (1 << 14) | (1 << 12) | (1 << 10)    | (1 << 4) | (1 << 1),

    getBCHTypeInfo : function(data) {
        var d = data << 10;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) >= 0) {
            d ^= (QRUtil.G15 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) ) );
        }
        return ( (data << 10) | d) ^ QRUtil.G15_MASK;
    },

    getBCHTypeNumber : function(data) {
        var d = data << 12;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) >= 0) {
            d ^= (QRUtil.G18 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) ) );
        }
        return (data << 12) | d;
    },

    getBCHDigit : function(data) {

        var digit = 0;

        while (data !== 0) {
            digit++;
            data >>>= 1;
        }

        return digit;
    },

    getPatternPosition : function(typeNumber) {
        return QRUtil.PATTERN_POSITION_TABLE[typeNumber - 1];
    },

    getMask : function(maskPattern, i, j) {

        switch (maskPattern) {

        case QRMaskPattern.PATTERN000 : return (i + j) % 2 === 0;
        case QRMaskPattern.PATTERN001 : return i % 2 === 0;
        case QRMaskPattern.PATTERN010 : return j % 3 === 0;
        case QRMaskPattern.PATTERN011 : return (i + j) % 3 === 0;
        case QRMaskPattern.PATTERN100 : return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 === 0;
        case QRMaskPattern.PATTERN101 : return (i * j) % 2 + (i * j) % 3 === 0;
        case QRMaskPattern.PATTERN110 : return ( (i * j) % 2 + (i * j) % 3) % 2 === 0;
        case QRMaskPattern.PATTERN111 : return ( (i * j) % 3 + (i + j) % 2) % 2 === 0;

        default :
            throw new Error("bad maskPattern:" + maskPattern);
        }
    },

    getErrorCorrectPolynomial : function(errorCorrectLength) {

        var a = new QRPolynomial([1], 0);

        for (var i = 0; i < errorCorrectLength; i++) {
            a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0) );
        }

        return a;
    },

    getLengthInBits : function(mode, type) {

        if (1 <= type && type < 10) {

            // 1 - 9

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 10;
            case QRMode.MODE_ALPHA_NUM  : return 9;
            case QRMode.MODE_8BIT_BYTE  : return 8;
            case QRMode.MODE_KANJI      : return 8;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 27) {

            // 10 - 26

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 12;
            case QRMode.MODE_ALPHA_NUM  : return 11;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 10;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 41) {

            // 27 - 40

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 14;
            case QRMode.MODE_ALPHA_NUM  : return 13;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 12;
            default :
                throw new Error("mode:" + mode);
            }

        } else {
            throw new Error("type:" + type);
        }
    },

    getLostPoint : function(qrCode) {

        var moduleCount = qrCode.getModuleCount();
        var lostPoint = 0;
        var row = 0;
        var col = 0;


        // LEVEL1

        for (row = 0; row < moduleCount; row++) {

            for (col = 0; col < moduleCount; col++) {

                var sameCount = 0;
                var dark = qrCode.isDark(row, col);

                for (var r = -1; r <= 1; r++) {

                    if (row + r < 0 || moduleCount <= row + r) {
                        continue;
                    }

                    for (var c = -1; c <= 1; c++) {

                        if (col + c < 0 || moduleCount <= col + c) {
                            continue;
                        }

                        if (r === 0 && c === 0) {
                            continue;
                        }

                        if (dark === qrCode.isDark(row + r, col + c) ) {
                            sameCount++;
                        }
                    }
                }

                if (sameCount > 5) {
                    lostPoint += (3 + sameCount - 5);
                }
            }
        }

        // LEVEL2

        for (row = 0; row < moduleCount - 1; row++) {
            for (col = 0; col < moduleCount - 1; col++) {
                var count = 0;
                if (qrCode.isDark(row,     col    ) ) count++;
                if (qrCode.isDark(row + 1, col    ) ) count++;
                if (qrCode.isDark(row,     col + 1) ) count++;
                if (qrCode.isDark(row + 1, col + 1) ) count++;
                if (count === 0 || count === 4) {
                    lostPoint += 3;
                }
            }
        }

        // LEVEL3

        for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount - 6; col++) {
                if (qrCode.isDark(row, col) &&
                        !qrCode.isDark(row, col + 1) &&
                         qrCode.isDark(row, col + 2) &&
                         qrCode.isDark(row, col + 3) &&
                         qrCode.isDark(row, col + 4) &&
                        !qrCode.isDark(row, col + 5) &&
                         qrCode.isDark(row, col + 6) ) {
                    lostPoint += 40;
                }
            }
        }

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount - 6; row++) {
                if (qrCode.isDark(row, col) &&
                        !qrCode.isDark(row + 1, col) &&
                         qrCode.isDark(row + 2, col) &&
                         qrCode.isDark(row + 3, col) &&
                         qrCode.isDark(row + 4, col) &&
                        !qrCode.isDark(row + 5, col) &&
                         qrCode.isDark(row + 6, col) ) {
                    lostPoint += 40;
                }
            }
        }

        // LEVEL4

        var darkCount = 0;

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount; row++) {
                if (qrCode.isDark(row, col) ) {
                    darkCount++;
                }
            }
        }

        var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
        lostPoint += ratio * 10;

        return lostPoint;
    }

};

//---------------------------------------------------------------------
// QRCode for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//   http://www.opensource.org/licenses/mit-license.php
//
// The word "QR Code" is registered trademark of
// DENSO WAVE INCORPORATED
//   http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------
// Modified to work in node for this project (and some refactoring)
//---------------------------------------------------------------------







function QRCode(typeNumber, errorCorrectLevel) {
	this.typeNumber = typeNumber;
	this.errorCorrectLevel = errorCorrectLevel;
	this.modules = null;
	this.moduleCount = 0;
	this.dataCache = null;
	this.dataList = [];
}

QRCode.prototype = {

	addData : function(data) {
		var newData = new QR8bitByte(data);
		this.dataList.push(newData);
		this.dataCache = null;
	},

	isDark : function(row, col) {
		if (row < 0 || this.moduleCount <= row || col < 0 || this.moduleCount <= col) {
			throw new Error(row + "," + col);
		}
		return this.modules[row][col];
	},

	getModuleCount : function() {
		return this.moduleCount;
	},

	make : function() {
		// Calculate automatically typeNumber if provided is < 1
		if (this.typeNumber < 1 ){
			var typeNumber = 1;
			for (typeNumber = 1; typeNumber < 40; typeNumber++) {
				var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, this.errorCorrectLevel);

				var buffer = new QRBitBuffer();
				var totalDataCount = 0;
				for (var i = 0; i < rsBlocks.length; i++) {
					totalDataCount += rsBlocks[i].dataCount;
				}

				for (var x = 0; x < this.dataList.length; x++) {
					var data = this.dataList[x];
					buffer.put(data.mode, 4);
					buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
					data.write(buffer);
				}
				if (buffer.getLengthInBits() <= totalDataCount * 8)
					break;
			}
			this.typeNumber = typeNumber;
		}
		this.makeImpl(false, this.getBestMaskPattern() );
	},

	makeImpl : function(test, maskPattern) {

		this.moduleCount = this.typeNumber * 4 + 17;
		this.modules = new Array(this.moduleCount);

		for (var row = 0; row < this.moduleCount; row++) {

			this.modules[row] = new Array(this.moduleCount);

			for (var col = 0; col < this.moduleCount; col++) {
				this.modules[row][col] = null;//(col + row) % 3;
			}
		}

		this.setupPositionProbePattern(0, 0);
		this.setupPositionProbePattern(this.moduleCount - 7, 0);
		this.setupPositionProbePattern(0, this.moduleCount - 7);
		this.setupPositionAdjustPattern();
		this.setupTimingPattern();
		this.setupTypeInfo(test, maskPattern);

		if (this.typeNumber >= 7) {
			this.setupTypeNumber(test);
		}

		if (this.dataCache === null) {
			this.dataCache = QRCode.createData(this.typeNumber, this.errorCorrectLevel, this.dataList);
		}

		this.mapData(this.dataCache, maskPattern);
	},

	setupPositionProbePattern : function(row, col)  {

		for (var r = -1; r <= 7; r++) {

			if (row + r <= -1 || this.moduleCount <= row + r) continue;

			for (var c = -1; c <= 7; c++) {

				if (col + c <= -1 || this.moduleCount <= col + c) continue;

				if ( (0 <= r && r <= 6 && (c === 0 || c === 6) ) ||
                     (0 <= c && c <= 6 && (r === 0 || r === 6) ) ||
                     (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
					this.modules[row + r][col + c] = true;
				} else {
					this.modules[row + r][col + c] = false;
				}
			}
		}
	},

	getBestMaskPattern : function() {

		var minLostPoint = 0;
		var pattern = 0;

		for (var i = 0; i < 8; i++) {

			this.makeImpl(true, i);

			var lostPoint = QRUtil.getLostPoint(this);

			if (i === 0 || minLostPoint >  lostPoint) {
				minLostPoint = lostPoint;
				pattern = i;
			}
		}

		return pattern;
	},

	setupTimingPattern : function() {

		for (var r = 8; r < this.moduleCount - 8; r++) {
			if (this.modules[r][6] !== null) {
				continue;
			}
			this.modules[r][6] = (r % 2 === 0);
		}

		for (var c = 8; c < this.moduleCount - 8; c++) {
			if (this.modules[6][c] !== null) {
				continue;
			}
			this.modules[6][c] = (c % 2 === 0);
		}
	},

	setupPositionAdjustPattern : function() {

		var pos = QRUtil.getPatternPosition(this.typeNumber);

		for (var i = 0; i < pos.length; i++) {

			for (var j = 0; j < pos.length; j++) {

				var row = pos[i];
				var col = pos[j];

				if (this.modules[row][col] !== null) {
					continue;
				}

				for (var r = -2; r <= 2; r++) {

					for (var c = -2; c <= 2; c++) {

						if (Math.abs(r) === 2 ||
                            Math.abs(c) === 2 ||
                            (r === 0 && c === 0) ) {
							this.modules[row + r][col + c] = true;
						} else {
							this.modules[row + r][col + c] = false;
						}
					}
				}
			}
		}
	},

	setupTypeNumber : function(test) {

		var bits = QRUtil.getBCHTypeNumber(this.typeNumber);
        var mod;

		for (var i = 0; i < 18; i++) {
			mod = (!test && ( (bits >> i) & 1) === 1);
			this.modules[Math.floor(i / 3)][i % 3 + this.moduleCount - 8 - 3] = mod;
		}

		for (var x = 0; x < 18; x++) {
			mod = (!test && ( (bits >> x) & 1) === 1);
			this.modules[x % 3 + this.moduleCount - 8 - 3][Math.floor(x / 3)] = mod;
		}
	},

	setupTypeInfo : function(test, maskPattern) {

		var data = (this.errorCorrectLevel << 3) | maskPattern;
		var bits = QRUtil.getBCHTypeInfo(data);
        var mod;

		// vertical
		for (var v = 0; v < 15; v++) {

			mod = (!test && ( (bits >> v) & 1) === 1);

			if (v < 6) {
				this.modules[v][8] = mod;
			} else if (v < 8) {
				this.modules[v + 1][8] = mod;
			} else {
				this.modules[this.moduleCount - 15 + v][8] = mod;
			}
		}

		// horizontal
		for (var h = 0; h < 15; h++) {

			mod = (!test && ( (bits >> h) & 1) === 1);

			if (h < 8) {
				this.modules[8][this.moduleCount - h - 1] = mod;
			} else if (h < 9) {
				this.modules[8][15 - h - 1 + 1] = mod;
			} else {
				this.modules[8][15 - h - 1] = mod;
			}
		}

		// fixed module
		this.modules[this.moduleCount - 8][8] = (!test);

	},

	mapData : function(data, maskPattern) {

		var inc = -1;
		var row = this.moduleCount - 1;
		var bitIndex = 7;
		var byteIndex = 0;

		for (var col = this.moduleCount - 1; col > 0; col -= 2) {

			if (col === 6) col--;

			while (true) {

				for (var c = 0; c < 2; c++) {

					if (this.modules[row][col - c] === null) {

						var dark = false;

						if (byteIndex < data.length) {
							dark = ( ( (data[byteIndex] >>> bitIndex) & 1) === 1);
						}

						var mask = QRUtil.getMask(maskPattern, row, col - c);

						if (mask) {
							dark = !dark;
						}

						this.modules[row][col - c] = dark;
						bitIndex--;

						if (bitIndex === -1) {
							byteIndex++;
							bitIndex = 7;
						}
					}
				}

				row += inc;

				if (row < 0 || this.moduleCount <= row) {
					row -= inc;
					inc = -inc;
					break;
				}
			}
		}

	}

};

QRCode.PAD0 = 0xEC;
QRCode.PAD1 = 0x11;

QRCode.createData = function(typeNumber, errorCorrectLevel, dataList) {

	var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);

	var buffer = new QRBitBuffer();

	for (var i = 0; i < dataList.length; i++) {
		var data = dataList[i];
		buffer.put(data.mode, 4);
		buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
		data.write(buffer);
	}

	// calc num max data.
	var totalDataCount = 0;
	for (var x = 0; x < rsBlocks.length; x++) {
		totalDataCount += rsBlocks[x].dataCount;
	}

	if (buffer.getLengthInBits() > totalDataCount * 8) {
		throw new Error("code length overflow. (" +
            buffer.getLengthInBits() +
            ">" +
            totalDataCount * 8 +
            ")");
	}

	// end code
	if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
		buffer.put(0, 4);
	}

	// padding
	while (buffer.getLengthInBits() % 8 !== 0) {
		buffer.putBit(false);
	}

	// padding
	while (true) {

		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD0, 8);

		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD1, 8);
	}

	return QRCode.createBytes(buffer, rsBlocks);
};

QRCode.createBytes = function(buffer, rsBlocks) {

	var offset = 0;

	var maxDcCount = 0;
	var maxEcCount = 0;

	var dcdata = new Array(rsBlocks.length);
	var ecdata = new Array(rsBlocks.length);

	for (var r = 0; r < rsBlocks.length; r++) {

		var dcCount = rsBlocks[r].dataCount;
		var ecCount = rsBlocks[r].totalCount - dcCount;

		maxDcCount = Math.max(maxDcCount, dcCount);
		maxEcCount = Math.max(maxEcCount, ecCount);

		dcdata[r] = new Array(dcCount);

		for (var i = 0; i < dcdata[r].length; i++) {
			dcdata[r][i] = 0xff & buffer.buffer[i + offset];
		}
		offset += dcCount;

		var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
		var rawPoly = new QRPolynomial(dcdata[r], rsPoly.getLength() - 1);

		var modPoly = rawPoly.mod(rsPoly);
		ecdata[r] = new Array(rsPoly.getLength() - 1);
		for (var x = 0; x < ecdata[r].length; x++) {
            var modIndex = x + modPoly.getLength() - ecdata[r].length;
			ecdata[r][x] = (modIndex >= 0)? modPoly.get(modIndex) : 0;
		}

	}

	var totalCodeCount = 0;
	for (var y = 0; y < rsBlocks.length; y++) {
		totalCodeCount += rsBlocks[y].totalCount;
	}

	var data = new Array(totalCodeCount);
	var index = 0;

	for (var z = 0; z < maxDcCount; z++) {
		for (var s = 0; s < rsBlocks.length; s++) {
			if (z < dcdata[s].length) {
				data[index++] = dcdata[s][z];
			}
		}
	}

	for (var xx = 0; xx < maxEcCount; xx++) {
		for (var t = 0; t < rsBlocks.length; t++) {
			if (xx < ecdata[t].length) {
				data[index++] = ecdata[t][xx];
			}
		}
	}

	return data;

};

return {inviteQR}
})();
parts["era.js"]=(function(){
const {day, grouped, monthKey}=parts["desk.js"];

// Calendar distance in Korea, including a midnight crossed in less than 24h.
const koreanDay=ms=>Math.floor((ms+9*3600000)/day)
const elapsedDays=(a,b)=>koreanDay(b)-koreanDay(a)

function summary(events){
 const first=events[0]??null, last=events[events.length-1]??null
 const rounds=events.reduce((sum,m)=>sum+m.completed,0)
 return {events,first,last,rounds,days:first?elapsedDays(first.when,last.when):0}
}

function played(m,me,at){
 if(m.watch||m.stage!=='final'||!m.from||!m.to||m.from===m.to)return false
 if(m.from!==me&&m.to!==me)return false
 if(!Number.isSafeInteger(m.when)||m.when<0||m.when>at||m.when>8640000000000000-9*3600000)return false
 if(m.finished!=null&&(!Number.isSafeInteger(m.finished)||m.finished<m.when||m.finished>at))return false
 if(!Number.isSafeInteger(m.completed)||m.completed<=0||!Number.isSafeInteger(m.rounds))return false
 return m.result==='done'?m.completed===m.rounds:m.result==='stop'&&m.completed<m.rounds
}

function eraFor(matches,me,at=Date.now()){
 // Choose one version per ID before filtering, so a newer cancellation wins.
 const latest=new Map()
 for(const m of matches){
   if(!m?.id)continue
   const prior=latest.get(m.id)
   if(!prior||(m.updated??m.finished??0)>=(prior.updated??prior.finished??0))latest.set(m.id,m)
 }
 const valid=[...latest.values()].filter(m=>played(m,me,at)).sort((a,b)=>a.when-b.when)
 const events=valid.filter(m=>m.kind==='solo'&&!m.homeTeam&&!m.awayTeam)
 const teams=valid.filter(m=>m.kind==='team')
 const people=grouped(events,m=>m.from===me?m.to:m.from)
   .map(([id,items])=>({id,...summary(items)}))
   .sort((a,b)=>b.last.when-a.last.when)
 const months=[...new Set(events.map(m=>monthKey(m.when)))].reverse()
 return {...summary(events),people,teams,months}
}

return {elapsedDays,eraFor}
})();
parts["story.js"]=(function(){
const {avatar,btn,esc,icon,empty}=parts["ui.js"];
const {dayKey,monthKey,grouped}=parts["desk.js"];
const {elapsedDays}=parts["era.js"];

const stamp=t=>dayKey(t).split('-').join('.')
const md=t=>dayKey(t).slice(5).replace('-','.')
const season=t=>['겨울','봄','여름','가을'][Math.floor((Number(monthKey(t).slice(5))%12)/3)]
const nth=n=>['','첫','두 번째','세 번째','네 번째','다섯 번째','여섯 번째','일곱 번째','여덟 번째','아홉 번째','열 번째'][n]||n+'번째'
const withName=name=>{
 const cp=[...name].pop()?.codePointAt(0)
 return esc(name)+(cp>=44032&&cp<=55203?(cp-44032)%28?'과':'와':' 님과')
}
const together=p=>withName(p.nick)
const since=(p,m)=>elapsedDays(p.first.when,m.when)
const pinIcon='<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" fill="none" stroke-width="2" stroke-linejoin="round"><path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/></svg>'
const status=m=>m.result==='stop'?m.completed+'/'+m.rounds+'R 중단':m.completed+'R 완료'
function makeStory(era,me,member,pinned,pending,book){
 const owner=member(me)
 const other=m=>m.from===me?m.to:m.from
 const lookup=new Map(era.people.map(p=>[p.id,p]))
 const peer=m=>member(other(m))||{id:other(m),nick:(m.from===me?m.away:m.home)||'친구'}
 const indices=new Map()
 for(const p of era.people)p.events.forEach((m,i)=>indices.set(m,i+1))
 const num=m=>indices.get(m)
 const prior=m=>lookup.get(other(m)).events[num(m)-2]
 const title=m=>together(peer(m))+' '+nth(num(m))+(num(m)===1?' 스파링 기록':' 스파링')
 const pin=era.events.find(x=>x.id===pinned)
 const highlight=pin||era.last
 const homeMoment=()=>highlight?btn('detail',
   '<span>'+(pin?pinIcon+'대표 장면':'개인 기록')+'</span><b>'+title(highlight)+'</b><time>'+md(highlight.when)+'</time>',
   'peMoment',highlight.id):''
 function stats(p){
   const data=[[p.people.length,'함께한 친구'],[p.events.length,'개인 스파링'],[p.rounds,'마친 라운드']]
   return '<dl class="eraStats">'+data.map(([n,label])=>'<div><dt>'+label+'</dt><dd>'+n+'</dd></div>').join('')+'</dl>'
 }
 function cover(){
   if(!highlight&&pending)return '<section class="firstScene"><div class="kicker"><i></i>MY ERA</div><h2>첫 스파링 결과 확인</h2><p>'+esc(peer(pending).nick)+' 님이 보낸 스파링 결과가 있어요. 두 사람이 확인하면 첫 기록이 남아요.</p>'+btn('detail','결과 확인하기','btn red',pending.id)+'</section>'
   if(!highlight)return empty('book','아직 첫 장이 비어 있어요','두 사람이 결과를 확인하면 함께 마친 개인 스파링이 여기에 쌓여요.',btn('friends','친구 보기','btn dark'))
 }
 const sectionHead=(text,action='')=>'<div class="row storySection"><h2>'+text+'</h2>'+action+'</div>'
 function yearline(items){
   return '<div class="eraLine">'+items.map(({m,heading,subtitle,tag})=>{
     const mark=m===pin?'<span class="eraSaved">'+pinIcon+'홈</span>':''
     return btn('detail',`<span class="eraWhen"><time>${stamp(m.when)}</time>${tag?'<em>'+tag+'</em>':''}${mark}</span>
       <b>${heading}</b><small>${subtitle}</small>`,'storyNode',m.id)
   }).join('')+'</div>'
 }
 function milestones(){
   const moments=new Map()
   function add(m,heading,tag=''){
     if(!m||moments.has(m.id))return
     const place=esc(m.venue)
     const subtitle=(place?place+' · ':'')+status(m)
     moments.set(m.id,{m,heading,tag,subtitle})
   }
   if(era.first)add(era.first,together(peer(era.first))+' 시작한 나의 기록','첫 개인 기록')
   const ft=era.teams[0]
   if(ft)add(ft,esc(ft.home)+' · '+esc(ft.away),'첫 팀 교류')
   if(era.last)add(era.last,title(era.last),'최근 개인 기록')
   if(pin)add(pin,title(pin))
   const reunion=era.events.find(m=>num(m)===2&&since(lookup.get(other(m)),m)>0)
   if(reunion)add(reunion,title(reunion),'첫 재회')
   // One representative scene per remaining month. Prefer a different kind of memory each time.
   const usedMonths=new Set([...moments.values()].map(x=>monthKey(x.m.when)))
   let lastType=''
   for(const [key,items] of grouped(era.events,m=>monthKey(m.when))){
     if(usedMonths.has(key))continue
     const gap=m=>prior(m)?elapsedDays(prior(m).when,m.when):0
     const reunion=items.reduce((a,b)=>gap(b)>gap(a)?b:a)
     const returning=items.find(m=>num(m)>2&&m.venue&&m.venue===lookup.get(other(m)).first.venue)
     const newPartner=items.find(m=>num(m)===1)
     const nextSeason=items.find(m=>prior(m)&&season(prior(m).when)!==season(m.when))
     const candidates=[
       [returning,'첫 기록을 남긴 체육관에서 다시','place'],
       [nextSeason,season(items[0].when)+'에 다시 만난 친구','season'],
       [gap(reunion)>0&&reunion,gap(reunion)+'일 만의 재회','gap'],
       [newPartner,'새로 함께한 친구','friend']
     ].filter(([m])=>m)
     const choice=candidates.find(c=>c[2]!==lastType)||candidates[0]
     const [m,tag,type]=choice||[items[0],'이달의 기록','month']
     add(m,title(m),tag)
     lastType=type
   }
   return [...moments.values()].sort((a,b)=>a.m.when-b.m.when)
 }
 function story(reverse){
   const moments=milestones()
   const order=btn('flipStory',icon('records',16)+(reverse?'최근순':'오래된순'),'eraSort')
   return (era.first?stats(era):moments.length?'':cover())+
    (moments.length?sectionHead('기억할 순간',moments.length>1?order:'')+yearline(reverse?moments.reverse():moments):'')+
    btn('history','전체 기록 보기','btn soft wide')
 }
 function people(list){
   if(!list.length)return empty('friends','함께한 친구가 없어요','두 사람이 확인한 개인 스파링을 친구별로 모아 볼 수 있어요.')
   return '<div class="pairList">'+list.map(p=>{
     const o=peer(p.last)
     const dates=p.events.length===1?stamp(p.first.when):stamp(p.first.when)+' – '+(dayKey(p.first.when).slice(0,4)===dayKey(p.last.when).slice(0,4)?md(p.last.when):stamp(p.last.when))
     return btn('pairStory',avatar(o)+'<span class="grow"><b>'+esc(o.nick)+'</b><small>'+dates+'</small></span><span class="pairCount">'+p.events.length+'회</span>','line pairItem',p.id)
   }).join('')+'</div>'
 }
 function pair(p,reverse){
   const o=peer(p.last)
   const times=p.events.length
   const first=stamp(p.first.when),last=stamp(p.last.when)
   const range=first+(p.days?' — '+last:'')
   const intro=times===1?'첫 스파링':p.days?'첫 기록부터 최근까지 '+p.days+'일':'같은 날 함께한 기록'
   const stops=p.events.filter(m=>m.result==='stop').length
   const banner=`<section class="duoPoster">
      <div class="kicker"><i></i>OUR STORY</div>
      <div class="duoFace">${avatar(owner)}<span>&amp;</span>${avatar(o)}</div>
      <h2>${esc(book.myName)} · ${esc(o.nick)}</h2>
      <time>${range}</time>
    </section>`
   const seen=new Set()
   const entries=p.events.map((m,i)=>{
     const n=i+1,prev=p.events[i-1]
     const tag=i===0?'첫 기록':n===times?'최근 기록':nth(n)+' 만남'
     const gap=i?elapsedDays(prev.when,m.when):0
     let heading=nth(n)+' 스파링'
     const venue=esc(m.venue)
     if(!i)heading='함께한 '+m.completed+'라운드, 이야기의 시작'
     else if(m.result==='stop')heading=m.completed+'라운드에서 마친 날'
     else if(gap>=30)heading=gap+'일 만에 다시 만난 날'
     else if(venue&&seen.has(m.venue)&&prev.venue!==m.venue)heading=venue+'에서 다시'
     else if(i===1&&gap)heading=gap+'일 만에 다시 만난 날'
     else if(season(prev.when)!==season(m.when))heading='함께 맞은 '+season(m.when)+', '+m.completed+'라운드'
     else if(venue&&!seen.has(m.venue))heading=venue+'에서 남긴 첫 기록'
     else heading=(gap?gap+'일 뒤, ':'같은 날, ')+m.completed+'라운드'
     seen.add(m.venue)
     const subtitle=venue&&!heading.startsWith(venue)?venue+' · '+status(m):status(m)
     return {m,tag,heading,subtitle}
   })
   const order=times>1?btn('flipPair',icon('records',16)+(reverse?'최근순':'오래된순'),'eraSort'):''
   return banner+'<div class="pairSummary"><strong>'+intro+'</strong><span>함께한 스파링 '+times+'회 · '+p.rounds+'라운드</span><small>완료 '+(times-stops)+'회 · 중단 '+stops+'회</small></div>'+
     sectionHead('우리의 기록',order)+yearline(reverse?entries.reverse():entries)
 }
 function result(m,canLink){
   const p=lookup.get(other(m))
   if(!p||!p.events.includes(m))return ''
   const n=num(m)
   const detail=n===1?'두 사람이 함께 남긴 첫 기록':since(p,m)?'첫 기록으로부터 '+since(p,m)+'일':'같은 날의 기록'
   return `<div class="eraResult"><small>${detail}</small><strong>${title(m)}</strong>`+
    btn('pinStory',pinIcon+(pin===m?'홈 대표 장면 해제':'홈 대표 장면으로 선택'),'pinAction'+(pin===m?' chosen':''),m.id)+'</div>'+
    (canLink?btn('pairStory',together(peer(m))+'의 이야기 보기','btn dark wide',p.id):'')
 }
 return {homeMoment,homeMomentId:highlight?.id,get momentCount(){return milestones().length},story,cover,people,pair,result,lookup,stats}
}


return {together,makeStory}
})();
parts["endpoint.js"]=(function(){
const API_BASE=location.origin==='https://godjoun.github.io'?'https://punch-era-friends.sinjoun16.chatgpt.site':''

return {API_BASE}
})();
parts["turn-card.js"]=(function(){
// A single progress value controls both sides, the printed edge and the shadow.
// Keep native button activation (including keyboard and assistive tech) for taps.
function bindTurn(turn,flip,initial,commit){
 const rotor=turn.querySelector('.passRotor')
 const motion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null
 let depth=turn.clientWidth*.52
 let angle=initial?180:0,target=angle,raf=0,drag=null,swallow=false
 function paint(deg){
   angle=deg
   const bend=Math.sin(deg*Math.PI/180)
   const lift=Math.abs(bend)
   rotor.style.transform='translate3d(0,'+(-1.5*lift).toFixed(2)+'px,'+(-depth*lift).toFixed(2)+'px) rotateX('+(-4*bend).toFixed(2)+'deg) rotateY('+deg.toFixed(3)+'deg)'
   turn.style.setProperty('--edge-light',(lift*.22).toFixed(3))
   turn.style.setProperty('--glint',(50+Math.cos(deg*Math.PI/180)*68).toFixed(1)+'%')
   turn.style.setProperty('--weight',(1-.86*lift).toFixed(3))
 }
 function rest(){
   target=((target/180)%2===0)?0:180
   paint(target)
   turn.removeAttribute('data-turning')
   raf=0
 }
 function settle(next,immediate=false){
   depth=turn.clientWidth*.52
   cancelAnimationFrame(raf)
   target=next
   const start=angle,delta=next-start
   if(immediate||motion?.matches||Math.abs(delta)<.05){rest();return}
   turn.dataset.turning='true'
   const length=Math.min(690,190+Math.abs(delta)*2.66),startTime=performance.now()
   function tick(time){
     if(!turn.isConnected){raf=0;return}
     const t=Math.min(1,Math.max(0,(time-startTime)/length))
     if(t===1||motion?.matches){rest();return}
     const eased=t*t*(3-2*t)
     paint(start+delta*eased)
     raf=requestAnimationFrame(tick)
   }
   raf=requestAnimationFrame(tick)
 }
 function setSide(reverse){
   const back=Math.abs(target%360)===180
   if(reverse!==back){
     commit(reverse)
     const face=reverse?180:0
     const step=face-angle
     settle(Math.abs(step)<=180?face:face+Math.round(-step/360)*360)
   }
 }
 function toggle(){if(!turn.disabled&&!drag)setSide(Math.abs(target%360)!==180)}
 function cancel(){
   if(!drag)return
   const moving=drag.moving
   drag=null
   if(moving){swallow=true;settle(target)}
 }
 turn.addEventListener('click',e=>{
   if(e.detail&&swallow){swallow=false;e.preventDefault();return}
   toggle()
 })
 flip.addEventListener('click',()=>{if(!turn.disabled)toggle()})
 turn.addEventListener('pointerdown',e=>{
   if(!e.isPrimary){cancel();swallow=true;return}
   if(turn.disabled||e.button!==0||drag)return
   swallow=false
   depth=turn.clientWidth*.52
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,width:turn.clientWidth,startTime:e.timeStamp,moving:false}
   try{turn.setPointerCapture(e.pointerId)}catch{}
 })
 turn.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!drag.moving){
     if(Math.max(Math.abs(dx),Math.abs(dy))<8)return
     if(Math.abs(dx)<Math.abs(dy)*1.2){drag=null;swallow=true;return}
     drag.moving=true;swallow=true
     cancelAnimationFrame(raf);raf=0
     drag.origin=angle
     turn.dataset.turning='true'
   }
   if(!motion?.matches)paint(drag.origin+Math.max(-1,Math.min(1,dx/(drag.width*.8)))*180)
 })
 function finish(e){
   if(!drag||drag.id!==e.pointerId)return
   const d=drag
   drag=null
   const dx=e.clientX-d.x,dy=e.clientY-d.y
   const decisive=Math.abs(dx)>Math.abs(dy)*1.15&&(Math.abs(dx)>d.width*.22||(Math.abs(dx)>26&&e.timeStamp-d.startTime<260))
   if(!d.moving&&!decisive){if(Math.abs(dy)>10)swallow=true;return}
   swallow=true
   if(decisive){
     const wasBack=Math.abs(target%360)===180
     commit(!wasBack)
     const end=target+Math.sign(dx)*180
     // If a turn was already in flight, take the nearest equivalent face.
     settle(end+Math.round((angle-end)/360)*360)
   }else settle(target)
 }
 turn.addEventListener('pointerup',finish)
 for(const kind of ['pointercancel','lostpointercapture'])turn.addEventListener(kind,e=>{
   if(drag&&drag.id===e.pointerId)cancel()
 })
 rest()
 return {front:()=>setSide(false),reset:()=>{drag=null;swallow=false;settle(0,true)}}
}

return {bindTurn}
})();
parts["cardcompat.js"]=(function(){
// Scope dialog fallback to a single element, leaving native implementations alone.
function prepareDialog(d){
 if(typeof d.showModal==='function')return d
 let saved,blocked=[]
 const escape=e=>{
   if(e.key!=='Escape'||!d.open||d.getAttribute('aria-hidden')==='true')return
   e.preventDefault();e.stopImmediatePropagation()
   if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close()
 }
 Object.defineProperty(d,'open',{get:()=>d.hasAttribute('open')})
 d.showModal=()=>{
   saved=document.activeElement
   blocked=Array.from(document.querySelectorAll('main,dialog[open]')).filter(el=>el!==d&&!el.hasAttribute('aria-hidden'))
   for(const el of blocked)el.setAttribute('aria-hidden','true')
   d.classList.add('peBasic');d.setAttribute('role','dialog')
   d.setAttribute('aria-modal','true');d.setAttribute('open','')
   d.tabIndex=-1;d.focus()
   document.addEventListener('keydown',escape,true)
 }
 d.close=()=>{
   if(!d.open)return
   document.removeEventListener('keydown',escape,true)
   d.removeAttribute('open')
   for(const el of blocked)el.removeAttribute('aria-hidden')
   if(saved&&saved.isConnected)saved.focus({preventScroll:true})
   d.dispatchEvent(new Event('close'))
 }
 return d
}
function putNode(target,node){
 target.textContent=''
 target.appendChild(node)
}

return {prepareDialog,putNode}
})();
parts["cardmedia.js"]=(function(){
// Set a finite limit even if a webview never completes a resource request.
function readyImage(img) {
 return new Promise((resolve,reject)=>{
   let done=false
   function finish(ok){
     if(done)return
     done=true
     clearTimeout(timer)
     img.removeEventListener('load',success)
     img.removeEventListener('error',fail)
     if(ok&&img.naturalWidth>0)resolve(img)
     else reject(Error('사진을 불러오지 못했어요.'))
   }
   const success=()=>finish(true),fail=()=>finish(false)
   const timer=setTimeout(fail,6500)
   img.addEventListener('load',success)
   img.addEventListener('error',fail)
   if(img.complete)finish(true)
 })
}
function loadPhoto(src){
 const img=new Image()
 img.src=src
 return readyImage(img)
}
async function readyFont(face){
 if(!document.fonts||typeof document.fonts.load!=='function')return
 let timer
 try{
   await Promise.race([document.fonts.load(face),new Promise(resolve=>{timer=setTimeout(resolve,1200)})])
 }catch{}finally{clearTimeout(timer)}
}

async function readPhoto(file){
 if(!file||!/^image\/(png|jpeg|webp|avif|heic|heif)$/i.test(file.type))throw Error('JPG, PNG 또는 WebP 사진을 선택해 주세요.')
 if(file.size>22*1024*1024)throw Error('22MB 이하의 사진을 선택해 주세요.')
 const url=URL.createObjectURL(file)
 try{
   const pic=await loadPhoto(url)
   if(!pic.width||!pic.height||pic.width*pic.height>64000000)throw Error()
   const k=Math.min(1,1280/Math.max(pic.width,pic.height))
   const c=document.createElement('canvas')
   c.width=Math.max(1,Math.round(pic.width*k));c.height=Math.max(1,Math.round(pic.height*k))
   const ctx=c.getContext('2d')
   ctx.fillStyle='#131313';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(pic,0,0,c.width,c.height)
   const result=c.toDataURL('image/jpeg',.84)
   c.width=c.height=1
   if(result.length<48)throw Error()
   return result
 }catch{throw Error('사진을 열 수 없어요. 다른 JPG나 PNG로 다시 시도해 주세요.')}
 finally{URL.revokeObjectURL(url)}
}

return {readyImage,loadPhoto,readyFont,readPhoto}
})();
parts["cardstore.js"]=(function(){
// Card changes and notes belong to the current browser's room member only.
// These keys are separate from the room, session and training app keys.
function key(book,part){
 if(!book?.roomId||!book?.user?.id)throw Error('참여한 모임에서 다시 열어 주세요.')
 return 'pe.boxer-card.v1.'+JSON.stringify([book.roomId,book.user.id,part])
}
function readLocal(book,part,empty){
 try{
  const raw=localStorage.getItem(key(book,part))
  return raw===null?empty:JSON.parse(raw)
 }catch{return empty}
}
function saveLocal(book,part,value,prior){
 const k=key(book,part)
 try{
   const raw=localStorage.getItem(k)
   if(raw!==null&&JSON.stringify(JSON.parse(raw))!==JSON.stringify(prior))throw new Error('stale')
   if(raw===null&&Object.keys(prior).length)throw new Error('stale')
   localStorage.setItem(k,JSON.stringify(value))
 }catch(error){
   if(error.message==='stale')throw Error('다른 창에서 기록이 바뀌었어요. 창을 닫고 다시 열어 주세요.')
   throw Error('기기에 저장하지 못했어요. 브라우저의 저장 공간과 권한을 확인해 주세요.')
 }
}
const isPhoto=s=>typeof s==='string'&&s.length<2800000&&/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/]+=*$/.test(s)

return {readLocal,saveLocal,isPhoto}
})();
parts["ledger.js"]=(function(){
const {prepareDialog}=parts["cardcompat.js"];
const {btn:appBtn,esc,icon}=parts["ui.js"];
const {dayKey}=parts["desk.js"];

const {readLocal,saveLocal}=parts["cardstore.js"];
const btn=(...args)=>appBtn(...args).replace('data-cmd=', 'data-card-action=')
const types={diary:'일기',career:'경력',award:'수상'}
const limit=44
const split=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ko',{granularity:'grapheme'}):null
const count=s=>Array.from(split?split.segment(s):s.normalize('NFC')).length
function entries(book){
 const rows=readLocal(book,'journal',[])
 if(!Array.isArray(rows))return []
 return rows.filter(r=>r&&typeof r.id==='string'&&/^note[a-zA-Z0-9-]+$/.test(r.id)&&
   ['diary','career','award'].includes(r.type)&&typeof r.text==='string'&&
   typeof r.visible==='boolean'&&typeof r.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)
 ).sort((a,b)=>b.date.localeCompare(a.date))
}
function row(entry){
 const meta='<small><b>'+types[entry.type]+'</b> · '+entry.date.split('-').join('.')+' · '+(entry.visible?'명패에 표시':'나만 보기')+'</small>'
 return btn('cardLog','<span>'+meta+esc(entry.text)+'</span>'+icon('next',17),'ledgerRow',entry.id)
}

function entryList(book){
 const all=entries(book)
 const rows=all.length?all.slice(0,3).map(row).join(''):'<small>일기와 직접 입력한 경력, 수상을 여기에 모아볼 수 있어요.</small>'
 const rest=all.length>3?'<details><summary>이전 기록 '+(all.length-3)+'개</summary>'+all.slice(3).map(row).join('')+'</details>':''
 return '<section class="ledger"><div class="row"><h2>경력과 일기</h2>'+btn('cardLog',icon('plus',17)+'기록 추가','quiet')+'</div>'+rows+rest+'</section>'
}

function openEntry(book,id,after){
 const prior=readLocal(book,'journal',[])
 const all=entries(book)
 const old=all.find(item=>item.id===id)
 if(id&&!old)return
 const today=dayKey(Date.now())
 const dlg=prepareDialog(document.createElement('dialog'))
 dlg.className='ledgerDialog'
 dlg.setAttribute('aria-labelledby','ledgerTitle')
 const choices=Object.entries(types).map(([key,name])=>
   '<label><input type="radio" name="ledgerType" value="'+key+'" '+(key===(old?.type||'diary')?'checked':'')+'><span>'+name+'</span></label>').join('')
 dlg.innerHTML='<div class="row"><h2 id="ledgerTitle">'+(old?'기록 편집':'기록 추가')+'</h2><button class="iconbtn" aria-label="닫기" data-exit>'+icon('close')+'</button></div>'+
   '<div data-fields><div class="ledgerTypes" role="radiogroup" aria-label="기록 종류">'+choices+'</div>'+
   '<label class="field">날짜<input type="date" min="0001-01-01" max="'+today+'" required value="'+(old?.date||today)+'"></label>'+
   '<label class="field">내용<textarea rows="2" required aria-describedby="ledgerCount" autocomplete="off">'+esc(old?.text)+'</textarea></label>'+
   '<small id="ledgerCount"></small>'+
   '<label class="tick"><input type="checkbox" '+(old?.visible?'checked':'')+'>친구에게 보여줄 명패에 표시</label>'+
   '<small>선택한 기록 중 최근 3개까지 뒷면에 보여요. 긴 글은 줄여서 표시해요. 이 기기에서만 관리해요. 이미 공유한 명패에는 변경 내용이 반영되지 않아요.</small>'+
   '<p class="error" role="alert" hidden></p><button class="btn dark wide" data-save>저장</button>'+
   (old?'<button class="quiet danger wide" data-delete>기록 삭제</button>':'')+'</div>'+
   '<div data-verify hidden><h3 id="ledgerQuestion">이 기록을 삭제할까요?</h3><p>'+esc(old?.text)+'</p><div class="row"><button class="btn soft" data-cancel>취소</button><button class="btn red" data-confirm>삭제</button></div></div>'
 document.body.append(dlg)
 const $=selector=>dlg.querySelector(selector)
 const note=$('textarea'),date=$('[type=date]'),error=$('.error')
 function meter(){
   const n=count(note.value)
   $('#ledgerCount').textContent=n+' / '+limit+'자'
   $('#ledgerCount').classList.toggle('danger',n>limit)
 }
 meter()
 note.oninput=()=>{meter();error.hidden=true}
 date.oninput=()=>{error.hidden=true}
 const commit=next=>{
   try{saveLocal(book,'journal',next,prior)}
   catch(e){
     $('[data-fields]').hidden=false
     $('[data-verify]').hidden=true
     dlg.setAttribute('aria-labelledby','ledgerTitle')
     return warn(note,e.message)
   }
   dlg.close()
   after()
 }
 const warn=(el,message)=>{
   error.textContent=message;error.hidden=false
   el.focus()
 }
 const rest=all.filter(item=>item!==old)
 $('[data-save]').onclick=()=>{
   const text=note.value.trim().replace(/[\r\n\u2028\u2029]+/g,' ')
   if(!date.checkValidity()||!/^\d{4}-\d{2}-\d{2}$/.test(date.value)||date.value>dayKey(Date.now()))return warn(date,'오늘까지의 날짜를 선택해 주세요.')
   if(!text)return warn(note,'내용을 입력해 주세요.')
   if(count(note.value)>limit)return warn(note,'44자 이내로 적어 주세요.')
   commit([{id:old?.id||'note'+Date.now().toString(36)+'-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36),type:$('input[type=radio]:checked').value,date:date.value,text,visible:$('[type=checkbox]').checked},...rest])
 }
 if(old){
   const verify=active=>{
     $('[data-fields]').hidden=active
     $('[data-verify]').hidden=!active
     dlg.setAttribute('aria-labelledby',active?'ledgerQuestion':'ledgerTitle')
     $(active?'[data-cancel]':'[data-delete]').focus()
   }
   $('[data-delete]').onclick=()=>verify(true)
   $('[data-cancel]').onclick=()=>verify(false)
   $('[data-confirm]').onclick=()=>commit(rest)
   dlg.oncancel=e=>{if(!$('[data-verify]').hidden){e.preventDefault();verify(false)}}
 }
 $('[data-exit]').onclick=()=>dlg.close()
 dlg.addEventListener('close',()=>dlg.remove(),{once:true})
 dlg.showModal()
}

return {entries,entryList,openEntry}
})();
parts["pass-art.js"]=(function(){
const {loadPhoto,readyFont}=parts["cardmedia.js"];
const {dayKey:stamp}=parts["desk.js"];
const {readLocal,isPhoto}=parts["cardstore.js"];
const {crestGraphic}=parts["crests.js"];
const {entries}=parts["ledger.js"];
const editions={ringside:'링사이드',film:'필름',seal:'낙관',poster:'포스터',photo:'사진만'}
const finishes={
 corner:{title:'레드 코너',a:'#ff2836',b:'#ff692e',dark:'#3b141a'},
 metal:{title:'실버',a:'#ffffff',b:'#94a4b9',dark:'#2a333f'},
 night:{title:'블루',a:'#7db4ff',b:'#7554f9',dark:'#161e47'}
}
const clamp=(n,min,max,def)=>Number.isFinite(n)?Math.min(max,Math.max(min,n)):def
function look(b,raw=readLocal(b,'appearance',{})){
 const profile=isPhoto(b.user.photo)?b.user.photo:''
 const photo=raw?.custom===true&&isPhoto(raw.face)
 const name=typeof raw?.name==='string'&&raw.name.trim()?raw.name.trim().slice(0,32):b.myName||b.user.nick
 const savedTheme=Object.keys(finishes).includes(raw?.theme)
 const theme=savedTheme?raw.theme:'corner'
 const legacy=photo&&savedTheme&&raw.frontStyle==null
 const frontStyle=legacy?'poster':Object.keys(editions).includes(raw?.frontStyle)?raw.frontStyle:'photo'
 const crop=clamp(raw?.crop,0,100,50)
 // The former single slider chose its axis using the decoded image's aspect ratio.
 const fallback=crop===50?50:null
 return {face:photo?raw.face:profile,custom:photo,name,theme,frontStyle,crop,
  panX:clamp(raw?.panX,0,100,fallback),panY:clamp(raw?.panY,0,100,fallback),
  zoom:clamp(raw?.zoom,100,190,100),bw:typeof raw?.bw==='boolean'?raw.bw:legacy}
}
// Shared by the crop controls, both card previews and the published image.
function cropGeometry(width,height,o={}){
 if(!(Number.isFinite(width)&&Number.isFinite(height)&&width>0&&height>0))throw Error('사진 크기를 확인해 주세요.')
 const scale=Math.max(1080/width,1380/height)*clamp(o.zoom,100,190,100)/100
 const w=Math.max(1080,width*scale),h=Math.max(1380,height*scale)
 const overflowX=w-1080,overflowY=h-1380
 const vertical=1080*height>=1380*width,crop=clamp(o.crop,0,100,50)
 const panX=clamp(o.panX,0,100,vertical?50:crop)
 const panY=clamp(o.panY,0,100,vertical?crop:50)
 return {x:-overflowX*panX/100,y:-overflowY*panY/100,w,h,panX,panY,overflowX,overflowY}
}
const sans='"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif'
const ring='Ring,"Arial Narrow",sans-serif'
const WHITE='#fafaf8'
function gradient(g,x,y,w,h,...colors){
 const grad=g.createLinearGradient(x,y,x+w,y+h)
 colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));return grad
}
function label(g,str,x,y,sz,w,ink=WHITE,align='left',font=sans,weight='800'){
 g.save()
 g.fillStyle=ink;g.textAlign=align;g.textBaseline='middle'
 g.font=weight+' '+sz+'px '+font
 g.fillText(str,x,y,w);g.restore()
}
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function stripe(g,x,y,w,h,c){
 g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w-h*.44,y+h);g.lineTo(x-h*.44,y+h);g.closePath()
 g.fillStyle=c;g.fill()
}
function logo(g,c){
 for (const [x,w] of [[0,17],[23,8]])stripe(g,86+x,80,w,51,c)
 label(g,'PUNCH ERA',121,107,56,365,WHITE,'left',ring,'italic 700')
}
const cache=new Map()
let lastPersonal
async function load(src){
 if(cache.has(src))return cache.get(src)
 const prior=lastPersonal?.deref()
 if(prior?.src===src)return prior
 const i=await loadPhoto(src)
 if(src.startsWith('data:image/svg+xml'))cache.set(src,i)
 else if(typeof WeakRef==='function')lastPersonal=new WeakRef(i)
 return i
}
async function crest(team){
 if(!team)return null
 const kind=['tiger','wing','wave','bolt','wolf','falcon','mountain'][parseInt(team.id.slice(0,6),16)%7]
 return await load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(crestGraphic(kind).replace('width="100%" height="100%"','width="240" height="240"')))
}
function mainPhoto(g,photo,o,crop){
 if(!photo){
  const t=finishes[o.theme]
  rect(g,0,0,1080,1380,gradient(g,40,60,500,1000,t.dark,'#0a0b10','#17171b','#07070a'))
  for(let i=0;i<9;i++)stripe(g,200+i*128,0,20,1380,'#ffffff05')
  const hue=gradient(g,210,320,530,410,t.a,t.b)
  label(g,'PE',510,532,560,780,hue,'center',ring,'italic 700')
  label(g,'B O X I N G    C L U B',536,778,42,682,WHITE,'center',ring,'700')
  return
 }
 g.drawImage(photo,crop.x,crop.y,crop.w,crop.h)
 if(o.bw&&o.face){
   const pixels=g.getImageData(0,0,1080,1380),p=pixels.data
   for(let i=0;i<p.length;i+=4)p[i]=p[i+1]=p[i+2]=p[i]*.299+p[i+1]*.587+p[i+2]*.114
   g.putImageData(pixels,0,0)
 }
}
function rim(g){
 g.strokeStyle='rgba(255,255,255,.42)';g.lineWidth=2
 g.beginPath();if(g.roundRect)g.roundRect(26,26,1028,1328,41);else g.rect(26,26,1028,1328);g.stroke()
}
const degrees=n=>Math.PI*n/180
function foil(g,x,y,theme){
 g.save()
 g.translate(x,y)
 const fill=gradient(g,-56,-50,120,95,theme.b,WHITE,theme.a,theme.b)
 for(let i=0;i<28;i++){
  g.rotate(degrees(360/28));g.beginPath();g.ellipse(0,24,17,39,0,0,Math.PI*2);g.strokeStyle=fill;g.lineWidth=1.9;g.stroke()
 }
 g.beginPath();g.arc(0,0,34,0,Math.PI*2);g.fillStyle='#121216';g.fill()
 label(g,'PE',-1,1,34,48,fill,'center',ring,'italic 700')
 g.restore()
}
function cardCanvas(){
 const c=document.createElement('canvas');c.width=1080;c.height=1380;c.setAttribute('aria-hidden','true');return c
}
const code=()=>'PE  /  CLUB'
// Edge graphics stay inside the exported canvas. The central portrait area is clear.
function mark(g,x,y,size,color){
 g.save()
 g.translate(x,y);g.scale(size/34,size/34);g.fillStyle=color
 if(typeof Path2D==='function')g.fill(new Path2D('M7 3H34L29 10H11L4 26H0L7 10H3ZM12 12H28L24 18H15L11 26H6ZM16 20H23L19 26H13Z'))
 else label(g,'PE',0,14,28,34,color,'left',ring,'italic 700')
 g.restore()
}
function typeName(g,o,x,y,width,sz,align='left'){
 const latin=/^[A-Za-z0-9 ._'-]+$/.test(o.name)
 const face=latin?ring:sans,weight=latin?'italic 700':'900'
 const txt=o.name||'—'
 g.save()
 g.font=weight+' '+sz+'px '+face
 const factor=Math.min(1,width/Math.max(1,g.measureText(txt).width))
 // Shrink long names substantially before applying canvas' horizontal fit.
 const size=Math.round(sz*Math.max(.47,factor))
 label(g,txt,x,y,size,width,WHITE,align,face,weight);g.restore()
}
function screen(g,x,y,direction,color){
 g.save()
 g.translate(x,y);g.scale(direction,1);g.fillStyle=color
 for(let row=0;row<32;row++)for(let col=0;col<14;col++){
  const t=1-col/14-row/32
  if(t<.08)continue
  g.beginPath();g.arc(15*col+row%2*7.5,-15*row,t*6,0,2*Math.PI);g.fill()
 }
 g.restore()
}
function edition(g,book,o){
 const f=finishes[o.theme],tone=gradient(g,62,1040,880,315,f.a,f.b)
 const ink=o.theme==='corner'?'#ec1631':o.theme==='night'?'#86a9ff':'#edeee9'
 rect(g,0,0,1080,322,gradient(g,0,0,0,322,'#02040b9c','#07090d00'))
 rect(g,0,830,1080,550,gradient(g,0,830,0,535,'#04060900','#07090d87','#07080efa'))
 if(o.frontStyle==='film'){
  // The dark borders and sprockets evoke a contact sheet.
  rect(g,0,0,1080,113,'#101012');rect(g,0,1135,1080,245,'#101012')
  for(const x of [0,1028]){
   rect(g,x,0,52,1380,'#101012')
   for(let i=0;i<22;i++)rect(g,x+14,127+46*i,24,15,'#525355')
  }
  mark(g,71,35,58,ink)
  label(g,'PUNCH ERA',145,62,44,280,WHITE,'left',ring,'italic 700')
  label(g,'F R A M E   /   3 5 M M',1005,60,30,502,ink,'right',mono,'600')
  rect(g,52,1128,976,7,tone)
  typeName(g,o,72,1240,761,142)
  for(let i=0;i<3;i++)stripe(g,915+36*i,1197,19,86,ink)
 }else if(o.frontStyle==='seal'){
  // A two-character fist seal, without ranks or invented athlete credentials.
  g.save();g.translate(73,68);g.rotate(-.052)
  rect(g,0,0,117,220,ink);g.strokeStyle='#151417';g.lineWidth=4
  g.strokeRect(8,8,101,204)
  label(g,'拳',58,61,83,86,'#121214','center','serif','900')
  label(g,'印',58,154,82,86,'#121214','center','serif','900')
  g.restore()
  mark(g,927,76,88,WHITE)
  g.save();g.translate(540,1260)
  for(let i=0;i<9;i++){
   const ext=i*27
   stripe(g,-204-ext,6+i*3,411+ext*2,3+i%3,ink)
  }
  g.restore()
  typeName(g,o,540,1128,936,176,'center')
  label(g,'P U N C H    E R A',540,1318,36,420,WHITE,'center',ring,'700')
 }else{
  mark(g,65,60,100,ink)
  label(g,'PUNCH ERA',182,105,72,330,WHITE,'left',ring,'italic 700')
  for(let i=0;i<3;i++)stripe(g,933+33*i,69,17,67,ink)
  // Split angled ropes and halftone at the edges, clear down the middle.
  screen(g,1080,1295,-1,'#ffffff3c');screen(g,0,1380,1,'#ffffff30')
  g.save();g.translate(0,1360);g.rotate(-.09)
  rect(g,-12,-5,1140,165,ink)
  rect(g,-12,-26,1140,8,ink);rect(g,-12,-43,1140,4,ink)
  g.restore()
  rect(g,71,984,79,12,tone)
  label(g,book.team?.name||'B O X E R',171,990,46,660,WHITE,'left',book.team?sans:ring,'700')
  typeName(g,o,62,1147,899,195)
  g.save();g.translate(1006,950);g.rotate(-Math.PI/2)
  label(g,'R I N G S I D E',0,0,36,332,WHITE,'left',ring,'700')
  rect(g,257,-2,124,4,ink);g.restore()
 }
}
function front(book,o,photo,badge,crop){
 const c=cardCanvas(),g=c.getContext('2d')
 mainPhoto(g,photo,o,crop)
 if(photo&&o.frontStyle==='photo')return c
 if(photo&&o.frontStyle!=='poster'){edition(g,book,o);return c}
 const f=finishes[o.theme],metal=o.theme==='metal',night=o.theme==='night'
 rect(g,0,0,1080,1380,gradient(g,0,0,0,1380,'#030408c7','#0b0b0c05','#0000','#02030429','#060609eb','#050507'))
 if(night)rect(g,0,0,1080,1380,gradient(g,0,1350,550,-750,'#331b90bf','#11206446','#11206400'))
 const accent=gradient(g,80,900,790,420,f.a,f.b)
 if(metal){
  g.strokeStyle=gradient(g,0,0,1020,1380,'#fff9','#73808b99','#fff3','#fff')
  g.lineWidth=28;g.strokeRect(0,0,1080,1380)
  for(let i=0;i<7;i++)stripe(g,990+i*21,685,5,455,'#ffffff5f')
 }else{
  for(let i=0;i<7;i++)stripe(g,1050+i*23,570,3,647,'#fff3')
  stripe(g,1100,night?800:760,60,630,accent)
  stripe(g,1180,night?800:760,180,630,gradient(g,1040,840,0,540,f.b,f.a))
 }
 logo(g,f.a)
 if(badge){
  g.drawImage(badge,875,60,145,145);g.beginPath();g.arc(947.5,132.5,73,0,Math.PI*2)
  g.strokeStyle='#fffa';g.lineWidth=2;g.stroke()
 }else foil(g,941,132,f)
 const left=74
 rect(g,left,896,103,12,accent)
 label(g,book.team?.name||'개인',left,962,49,730,WHITE,'left',sans,'600')
 label(g,o.name,65,1095,168,825)
 rect(g,73,1200,metal?928:781,2,'#ffffff80')
 label(g,'B O X E R    C A R D',76,1270,38,410,WHITE,'left',ring,'700')
 label(g,code(book),metal?991:825,1270,40,315,WHITE,'right',ring,'700')
 rim(g);return c
}
const category={career:'경력',award:'수상',diary:'일기'}
function facts(book,shown){
 const {era}=book
 const all=entries(book).filter(v=>!shown||v.visible===true)
 const notes=all.slice(0,3).map(v=>({...v,label:category[v.type],source:'직접 작성'}))
 if(shown)return notes
 const add=(m,label,text)=>{if(m&&notes.length<3)notes.push({label,text,date:stamp(m.when),source:'기록'})}
 add(era.first,'개인','첫 개인 스파링')
 add(era.teams[0],'팀','첫 팀 교류')
 if(era.last!==era.first)add(era.last,'최근','최근 개인 스파링')
 return notes.sort((a,b)=>b.date.split('-').join('.').localeCompare(a.date.split('-').join('.')))
}
// The label is one black ink plate across all front finishes, including exported PNGs.
const inkWhite='#ffffff',mono='ui-monospace,"SFMono-Regular",Menlo,Consolas,"Liberation Mono",monospace'
function stitches(g,y){
 g.save()
 g.setLineDash([15,11])
 g.strokeStyle='#858585';g.lineWidth=3
 g.beginPath();g.moveTo(70,y);g.lineTo(1010,y);g.stroke();g.restore()
}
function garmentHeader(g){
 // Reuse the PE mark in white and draw three boxing pictograms at the scale of care symbols.
 if(typeof Path2D!=='function'){label(g,'PUNCH ERA',76,134,82,400,inkWhite,'left',ring,'italic 700');return}
 g.save();g.translate(74,96);g.scale(2.56,2.56);g.fillStyle=inkWhite
 g.fill(new Path2D('M7 3H34L29 10H11L4 26H0L7 10H3ZM12 12H28L24 18H15L11 26H6ZM16 20H23L19 26H13Z'));g.restore()
 label(g,'PUNCH ERA',174,134,82,372,inkWhite,'left',ring,'italic 700')
 const pictos=[
  'M9 19L7 16Q3 14 3 10V8Q3 6 5 6H7M7 10V5Q7 2 10 2H17Q21 2 21 6V11Q21 15 18 18M8 18H19V22H8Z M7 9Q12 9 12 13',
  'M2 9L12 4L22 9V17L12 22L2 17Z M2 9L12 14L22 9 M2 13L12 18L22 13 M2 6V10M22 6V10M12 11V22M12 2V4',
  'M2 19H22M4 16V14A8 8 0 0 1 20 14V16Z M12 6V3M10 3H14M8 13Q8 11 10 10'
 ]
 g.save();g.strokeStyle=inkWhite;g.lineCap='round';g.lineJoin='round';g.lineWidth=1.55
 pictos.forEach((path,i)=>{
   g.save();g.translate(704+111*i,90);g.scale(3.55,3.55);g.stroke(new Path2D(path));g.restore()
 })
 g.restore()
}
// A fixed, non-scannable textile mark. No account ID, record or URL in the bars.
function printBars(g){
 let x=76
 const stroke=[3,2,6,1,2,4,1,3,7,2,1,2,4,1,6,3,1,4,3,3,1,2,5,4,1,1,3,2,7,2,1,3,2,2,4,1,3,4,1,1,5,2,3,1,2,5,2,1,4,2,3,2,1,2,5,1,1,3,4,1,2,3,1,5,2,1,4,2,1,2,4]
 const scale=476/stroke.reduce((s,v)=>s+v,0)
 stroke.forEach((v,i)=>{
   const next=x+v*scale
   if(i%2===0)rect(g,Math.round(x),1206,Math.round(next)-Math.round(x),70,inkWhite)
   x=next
 })
}
function fitNote(g,str,w){
 g.save();g.font='600 53px '+sans
 if(g.measureText(str).width<=w){g.restore();return str}
 const units=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter('ko',{granularity:'grapheme'}).segment(str),v=>v.segment):Array.from(str)
 let s=''
 for(const unit of units){if(g.measureText(s+unit+'…').width>w)break;s+=unit}
 g.restore();return s.trimEnd()+'…'
}
function back(book,o,rows,shown){
 const c=cardCanvas(),g=c.getContext('2d')
 rect(g,0,0,1080,1380,'#000')
 stitches(g,53);garmentHeader(g)
 const right=1004,left=76
 const team=book.team?.name||'개인'
 g.save();g.font='600 49px '+sans
 const teamW=Math.min(347,g.measureText(team).width+6)
 g.restore()
 label(g,o.name||'—',70,277,106,884-teamW,inkWhite,'left',sans,'800')
 label(g,team,right,291,49,teamW,inkWhite,'right',sans,'600')
 rect(g,left,368,928,4,inkWhite)
 const {era}=book
 ;[[era.events.length,'개인 스파링'],[era.rounds,'마친 라운드'],[era.people.length,'함께한 친구']].forEach(([n,caption],i)=>{
   const center=198+342*i
   label(g,String(n),center,457,110,245,inkWhite,'center',ring,'700')
   label(g,caption,center,550,46,260,'#e5e5e5','center',sans,'500')
 })
 rect(g,left,618,928,3,'#eeeeee')
 rows.forEach((r,i)=>{
   const y=683+171*i
   const meta=[r.label,r.source,r.visible===false?'나만 보기':''].filter(Boolean).join(' · ')
   label(g,meta,left,y,43,592,'#cecece','left',sans,'500')
   label(g,r.date.split('-').join('.'),right,y,44,297,'#e0e0e0','right',mono,'500')
   label(g,fitNote(g,r.text,926),left,y+69,53,926,inkWhite,'left',sans,'600')
 })
 if(!rows.length&&!shown)label(g,'아직 등록한 경력이 없어요',540,887,52,860,'#eeeeee','center',sans,'600')
 rect(g,left,1150,928,3,'#eeeeee')
 printBars(g)
 label(g,code(book),right,1242,53,398,inkWhite,'right',mono,'600')
 stitches(g,1327)
 return c
}
async function artwork(book,o=look(book),shown=false){
 const clean=o.face&&o.frontStyle==='photo'
 const [photo,badge]=await Promise.all([o.face?load(o.face):null,o.face&&o.frontStyle!=='poster'?null:crest(book.team).catch(()=>null),readyFont('italic 700 50px Ring'),readyFont('700 50px Ring')])
 const crop=photo?cropGeometry(photo.width,photo.height,o):null
 const list=facts(book,shown)
 const names=o.name+' · '+(book.team?.name||'개인')
 const stats='개인 스파링 '+book.era.events.length+'회, 마친 라운드 '+book.era.rounds+'개, 함께한 친구 '+book.era.people.length+'명'
 return {crop,faces:[front(book,o,photo,badge,crop),back(book,o,list,shown)],labels:[clean?'명패 앞면 사진':names,[names,stats,...list.map(l=>l.date+' '+l.label+' '+l.source+(l.visible===false?' 나만 보기':'')+' '+l.text)].join(' · ')]}
}

return {editions,finishes,look,cropGeometry,facts,artwork}
})();
parts["cardlink.js"]=(function(){
const {API_BASE}=parts["endpoint.js"];
const {prepareDialog}=parts["cardcompat.js"];

async function jpeg(face){
 const canvas=document.createElement('canvas')
 canvas.width=756;canvas.height=966
 const ctx=canvas.getContext('2d',{alpha:false})
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(face,0,0,756,966)
 for(const q of [.91,.83,.72,.60,.49]){
   const b=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',q))
   if(b?.type==='image/jpeg'&&b.size<=320*1024)return b
 }
 throw Error('사진을 줄일 수 없어요. 다른 사진으로 시도해 주세요.')
}
async function call(book,action,faces,valid){
 const headers={'X-PE-Device':JSON.parse(localStorage.getItem('pe.friends.v1.key')),'X-PE-Room':book.roomId,'X-Card-Action':action}
 let body
 if(faces){
   const bytes=await Promise.all(faces.map(jpeg))
   headers['X-Front-Bytes']=String(bytes[0].size)
   if(!valid())throw Object.assign(Error('명패 정보가 변경됐어요. 앞뒷면을 다시 확인하세요.'),{stale:true})
   body=new Blob(bytes,{type:'application/octet-stream'})
 }
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000)
 try{
   const response=await fetch(API_BASE+'/api/card',{method:'POST',headers,body,credentials:'omit',cache:'no-store',signal:controller.signal})
   const info=await response.json()
   if(!response.ok||!(info.path===''||/^\/c\/[0-9a-f]{64}$/.test(info.path)))throw Error()
   return info.path?(API_BASE||location.origin)+info.path:''
 }finally{clearTimeout(timer)}
}
async function show(book,faces,stillCurrent){
 const dlg=prepareDialog(document.createElement('dialog'))
 dlg.className='linkPanel'
 dlg.setAttribute('aria-label','명패 링크 관리')
 dlg.innerHTML='<div class="row"><h2>명패 공유</h2><button type="button" class="quiet" data-exit>닫기</button></div><p role="status"></p><div data-links></div>'
 const msg=dlg.querySelector('p'),box=dlg.querySelector('[data-links]')
 document.body.appendChild(dlg)
 dlg.addEventListener('close',()=>dlg.remove(),{once:true})
 dlg.querySelector('[data-exit]').onclick=()=>dlg.close()
 dlg.showModal()
 const button=(label,style,action)=>{
   const b=document.createElement('button');b.type='button';b.className=style+' wide';b.textContent=label;b.onclick=action;box.append(b)
 }
 async function update(action){
   box.textContent=''
   msg.textContent=action==='publish'?'명패 링크를 만드는 중이에요…':action==='revoke'?'공유를 중지하는 중이에요…':'링크를 확인하고 있어요…'
   try{
     const link=await call(book,action,action==='publish'?faces:null,()=>dlg.open&&stillCurrent())
     if(!dlg.open)return
     if(action==='current'&&faces){
       if(!link)return update('publish')
       msg.textContent='새 링크를 만들면 지금 공유 중인 링크가 닫혀요. 지금 명패로 교체할까요?'
       button('새 링크 만들기','btn red',()=>update('publish'))
       button('기존 링크 유지','quiet',()=>{faces=null;update('current')})
       return
     }
     if(!link){msg.textContent=action==='revoke'?'공유를 중지했어요. 이미 저장한 사진과 메신저 미리보기는 남을 수 있어요.':'공유 중인 명패가 없어요.';return}
     msg.textContent='링크를 가진 사람은 누구나 로그인 없이 명패 양면을 볼 수 있어요. 수정한 내용은 새 링크를 만들 때 반영돼요.'
     const input=document.createElement('input')
     input.readOnly=true;input.value=link;input.setAttribute('aria-label','공유 링크');input.onclick=()=>input.select();box.append(input)
     const copy=async()=>{try{await navigator.clipboard.writeText(link);msg.textContent='복사했어요. 카톡 대화방에 붙여 넣으세요.'}catch{input.focus();input.select();msg.textContent='주소를 길게 눌러 복사하세요.'}}
     if(navigator.share)button('친구에게 보내기','btn red',async()=>{try{await navigator.share({title:'PUNCH ERA · 내 명패',url:link})}catch(err){if(err.name!=='AbortError')await copy()}})
     button('링크 복사','btn dark',copy)
     button('공유 중지','quiet danger',()=>{box.textContent='';msg.textContent='이 링크를 닫을까요? 친구도 더 이상 열 수 없어요.';button('공유 중지하기','btn red',()=>update('revoke'));button('취소','quiet',()=>{faces=null;update('current')})})
   }catch(e){
     if(e.stale){faces=null;msg.textContent=e.message;return}
     faces=null;msg.textContent='처리 결과를 확인하지 못했어요. 연결 후 공유 상태를 다시 확인해 주세요.'
     button('공유 상태 확인','btn dark',()=>update('current'))
   }
 }
 await update('current')
}
const publishCard=(book,front,back,valid)=>show(book,[front,back],valid)
const manageCard=book=>show(book,null)

return {publishCard,manageCard}
})();
parts["realcard.js"]=(function(){
const {bindTurn}=parts["turn-card.js"];
const {prepareDialog,putNode}=parts["cardcompat.js"];
const {btn:appBtn,icon,esc,wordmark,tick,input}=parts["ui.js"];
const {readPhoto}=parts["cardmedia.js"];
const {artwork,look,finishes,editions}=parts["pass-art.js"];
const {entryList,openEntry}=parts["ledger.js"];

const {readLocal,saveLocal,isPhoto}=parts["cardstore.js"];
const {publishCard}=parts["cardlink.js"];

const btn=(...args)=>appBtn(...args).replace('data-cmd=', 'data-card-action=')
const turn='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8V4q0-2 2-2h8q2 0 2 2v4M6 17v3q0 2 2 2h8q2 0 2-2v-3M18 10c7 1 6 5-6 5S-1 11 5 10M13 12l3 3-3 3"/></svg>'
const paper='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 22l5-1L22 7l-5-5L3 16zM14 5l5 5M14 21h7"/></svg>'
function deck(){
 return '<div class="passDeck"><button type="button" class="passTurn" aria-label="명패 준비 중" disabled><span class="passRotor" aria-hidden="true"><span class="passSpine left"></span><span class="passSpine right"></span><span class="passSide"><span class="passPlaceholder">PUNCH ERA</span></span><span class="passSide passBack"><span>명패 준비 중</span></span></span></button>'+
 '<button type="button" class="passFlip">'+turn+'<span>뒷면 보기</span></button></div>'
}
function picks(o){
 return '<div class="passStyles" role="group" aria-label="카드 디자인">'+Object.entries(finishes).map(([key,f])=>'<button type="button" data-finish="'+key+'" aria-pressed="'+(o.theme===key)+'"><i style="background:linear-gradient(125deg,'+f.a+','+f.b+')"></i>'+f.title+'</button>').join('')+'</div>'
}
const picture='<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m3 17 5-4 3 3 5-6 5 6"/></svg>'
const camera=icon('cam',21)
const takeInputs=()=>'<input data-photo-src="camera" type="file" aria-label="카메라로 촬영" accept="image/*" capture="user" hidden><input data-photo-src="album" type="file" aria-label="사진 보관함" accept="image/*" hidden>'
const pickButtons=()=>'<div class="photoChoices"><button type="button" class="btn dark" data-pick="camera">'+camera+'사진 찍기</button><button type="button" class="btn soft" data-pick="album">'+picture+'앨범에서 선택</button></div>'
const addPhoto=src=>({face:src,custom:true,crop:50,panX:50,panY:50,zoom:100,frontStyle:'ringside',bw:false})
function bindPhotos(root,accept,busy,fail){
 root.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>root.querySelector('[data-photo-src="'+btn.dataset.pick+'"]').click())
 for(const input of root.querySelectorAll('[data-photo-src]'))input.onchange=async()=>{
   const file=input.files?.[0]
   if(!file)return
   input.value=''
   busy(true)
   try{
     const value=await readPhoto(file)
     if(!root.isConnected)return
     if(!isPhoto(value))throw Error('더 작은 사진을 선택해 주세요.')
     await accept(value)
   }catch(e){fail(e.message||'사진을 다시 골라 주세요.')}
   finally{busy(false)}
 }
}
function firstCard(){
 const mobile=location.origin==='https://punch-era-friends.sinjoun16.chatgpt.site'
 return '<div class="firstPass"><header>'+wordmark+'<span id="partner" hidden></span><small id="ready" role="status">연결 확인 중</small></header>'+
 '<h1>내 사진으로 명패 만들기</h1><p>앞면엔 사진 한 장, 뒷면엔 내 이름과 복싱 기록이 담겨요.</p>'+
 (mobile?'<a class="existingPass" href="https://godjoun.github.io/boxing-tracker/?view=card" referrerpolicy="no-referrer">이미 명패가 있다면 기존 앱에서 열기 ↗</a>':'')+
 '<form data-form="start" data-card-start autocomplete="off">'+
 '<div class="startPhoto"><div class="photoAim">'+picture+'<b>명패 앞면</b></div><img hidden alt="선택한 사진"></div>'+
 takeInputs()+pickButtons()+'<small class="photoHelp" role="status">링크를 만들기 전까지 사진은 이 기기에만 남아요.</small>'+
 input('nick','닉네임','',12,'명패에 넣을 이름')+
 tick('adult','만 19세 이상이며, 체육관에서 지도자와 함께하는 교류에만 참여할게요.')+
 '<p class="error" role="alert" hidden></p><button type="submit" class="btn red wide" disabled>내 명패 만들기</button>'+
 '<small>이 브라우저에 내 모임이 새로 생겨요. 친구 모임에 가입하거나 명패를 자동으로 보내지 않아요.</small></form>'+
 '<a class="quiet" href="./">홈으로</a></div>'
}
function bindFirstCard(root){
 const form=root.querySelector('form'),pic=form.querySelector('img'),msg=form.querySelector('[role=status]'),error=form.querySelector('.error')
 bindPhotos(form,photo=>{
   form.cardImage=photo;pic.src=photo;pic.hidden=false;form.querySelector('.photoAim').hidden=true
   msg.textContent='명패를 만든 뒤 사진 위치와 크기를 조절할 수 있어요.'
 },loading=>{
   if(loading){form.dataset.reading='yes';error.hidden=true;msg.textContent='사진을 준비하고 있어요…'}
   else delete form.dataset.reading
   form.querySelectorAll('[data-pick]').forEach(b=>b.disabled=loading)
   form.querySelector('[type=submit]').disabled=loading||!form.cardImage
 },text=>{error.hidden=false;error.textContent=text;msg.textContent='다른 사진을 선택해 주세요.'})
}
function applyFirstPhoto(book,src){
 if(!isPhoto(src))throw Error('사진을 다시 선택해 주세요.')
 saveLocal(book,'appearance',addPhoto(src),{})
}
function cardPage(book){
 const hasPhoto=!!look(book).face
 const controls=hasPhoto?'<div class="passActions">'+btn('editCard',paper+'명패 꾸미기','btn dark')+btn('showPass',icon('share',19)+'공유·내보내기','btn soft')+'</div>':
 '<div class="photoStart"><h2>내 사진을 앞면에 담아보세요</h2>'+takeInputs()+pickButtons()+'<p class="error" role="alert" hidden></p>'+btn('showPass','공유·내보내기','quiet')+'</div>'
 return '<div data-card-panel><div class="row pgtitle"><h1>내 명패</h1>'+(hasPhoto?btn('editCard',camera+'사진 변경','quiet','photo'):btn('editCard',paper+'명패 꾸미기','quiet'))+'</div>'+
 '<section class="passZone">'+(hasPhoto?deck()+controls:controls+deck())+
 '<div class="passNote"><small data-pass-saved role="status">이 기기에만 저장되는 명패예요.</small>'+appBtn('manageCard','공유 관리','quiet')+'</div></section>'+entryList(book)+'</div>'
}
const mounted=new WeakSet()
function mountCard(book,onChange){
 const panel=document.querySelector('[data-card-panel]')
 if(!panel||mounted.has(panel))return
 mounted.add(panel)
 const card=mountPass(panel,book)
 const initial=panel.querySelector('.photoStart')
 if(initial)bindPhotos(initial,src=>customize(book,onChange,src),loading=>{
   if(loading)initial.querySelector('.error').hidden=true
   panel.querySelectorAll('[data-pick],[data-card-action]').forEach(b=>b.disabled=loading)
 },reason=>{const err=initial.querySelector('.error');err.hidden=false;err.textContent=reason})
 panel.addEventListener('click',e=>{
   const action=e.target.closest('[data-card-action]')
   if(!action||!panel.contains(action))return
   const key=action.dataset.cardAction,id=action.dataset.id
   if(key==='editCard')customize(book,onChange,'',id==='photo')
   if(key==='showPass')showPass(book)
   if(key==='cardLog')openEntry(book,id,onChange)
 })
 return card.ready
}
function mountPass(root,book,o=look(book),shown=false,initial=false){
 const box=root.querySelector('.passDeck')
 if(!box)return
 const turn=box.querySelector('.passTurn'),flip=box.querySelector('.passFlip'),sides=box.querySelectorAll('.passSide')
 let reverse=initial,version=0,art
 function sync(){
   turn.dataset.reversed=reverse?'yes':'no'
   turn.setAttribute('aria-pressed',String(reverse))
   const label=reverse?'앞면 보기':'뒷면 보기'
   if(art)turn.setAttribute('aria-label',art.labels[Number(reverse)]+' · '+label)
   flip.querySelector('span').textContent=label
   box.dispatchEvent(new CustomEvent('turned',{detail:reverse}))
 }
 const motion=bindTurn(turn,flip,initial,back=>{if(art){reverse=back;sync()}})
 flip.addEventListener('click',()=>{if(!art&&!flip.disabled)update()})
 async function update(){
   const id=++version
   if(!art){flip.disabled=true;flip.querySelector('span').textContent='명패 준비 중'}
   try{
     const next=await artwork(book,{...o},shown)
     if(!box.isConnected||id!==version)return
     art=next
     sides.forEach((side,i)=>putNode(side,next.faces[i]))
     turn.disabled=false;flip.disabled=false;sync()
     box.dispatchEvent(new CustomEvent('artready',{detail:next}))
     return next
   }catch{
     if(id!==version)return
     art=null;turn.disabled=true;reverse=false;motion.reset();sync()
     turn.setAttribute('aria-label','사진을 열 수 없어요.')
     sides[0].innerHTML='<span class="passPlaceholder"><span>사진을 열 수 없어요.</span></span>'
     sides[1].textContent=''
     flip.disabled=false
     flip.querySelector('span').textContent='다시 불러오기'
   }
 }
 const ready=update()
 return {update,ready,front(){motion.front()},get reverse(){return reverse}}
}
function modal(title,cls,body){
 const dlg=prepareDialog(document.createElement('dialog'))
 dlg.className='passModal '+cls
 dlg.setAttribute('aria-label',title)
 dlg.innerHTML='<div class="passBar"><h2>'+title+'</h2><button class="iconbtn" aria-label="닫기">'+icon('close',24)+'</button></div>'+body
 document.body.append(dlg)
 dlg.querySelector('.passBar button').onclick=()=>dlg.close()
 dlg.addEventListener('close',()=>dlg.remove(),{once:true})
 dlg.showModal()
 return dlg
}
async function showPass(book){
 // A user may have made a note private in another tab during preview.
 const readVersion=()=>JSON.stringify([readLocal(book,'appearance',{}),readLocal(book,'journal',[])])
 const initialVersion=readVersion()
 let obsolete=false
 const d=modal('공유·내보내기','passShow',deck()+'<div class="passSave"><small>링크를 가진 사람은 사진과 이름, 팀, 훈련 집계와 공개 기록을 볼 수 있어요. 비공개 일기는 제외돼요.</small><div class="passSend"><a aria-disabled="true">앞면 다운로드</a><button type="button" class="btn red" data-publish disabled>공유 링크 만들기</button></div><span role="status"></span></div>')
 const card=mountPass(d,book,look(book),true,false)
 const save=d.querySelector('a'),msg=d.querySelector('[role=status]'),urls=[]
 // Webviews may ignore the download attribute. Leave the same redacted PNG
 // available for a long press, but only after a deliberate export.
 const image=document.createElement('img')
 image.className='passLongPress'
 image.hidden=true
 d.querySelector('.passSave').append(image)
 const clearImage=()=>{image.hidden=true;image.removeAttribute('src')}
 function sync(){
  const back=card.reverse,index=Number(back)
  save.textContent=(back?'뒷면':'앞면')+' 다운로드'
  save.download='PUNCH-ERA-card-'+(back?'back':'front')+'.png'
  if(!obsolete&&image.hidden)msg.textContent=''
  if(!obsolete&&urls[index]){save.href=urls[index];save.removeAttribute('aria-disabled')}
  else {save.removeAttribute('href');save.setAttribute('aria-disabled','true')}
 }
 sync()
 d.querySelector('.passDeck').addEventListener('turned',()=>{clearImage();sync()})
 d.addEventListener('close',()=>setTimeout(()=>urls.forEach(url=>URL.revokeObjectURL(url)),30000),{once:true})
 let exported=null
 const publish=d.querySelector('[data-publish]')
 function unchanged(){
  if(!obsolete&&initialVersion===readVersion())return true
  obsolete=true;clearImage()
  msg.textContent='명패가 변경됐어요. 닫고 다시 확인해 주세요.'
  publish.disabled=true
  save.removeAttribute('href')
  save.setAttribute('aria-disabled','true')
  return false
 }
 publish.onclick=async()=>{
  if(!exported||publish.disabled||!d.open||!unchanged())return
  publish.disabled=true
  try{
   // Only the separate public render can supply these canvases.
   d.close()
   await publishCard(book,exported.faces[0],exported.faces[1],()=>initialVersion===readVersion())
  }catch{
   window.alert('링크를 만들지 못했어요. 잠시 후 다시 시도해 주세요.')
  }
 }
 function exportFaces(art){
  if(!art||!d.open||exported===art||!unchanged())return
  exported=art
  publish.disabled=false
  art.faces.forEach((canvas,i)=>canvas.toBlob(blob=>{
   if(!d.open||obsolete)return
   if(!blob){msg.textContent='이미지를 준비하지 못했어요.';return}
   urls[i]=URL.createObjectURL(blob);sync()
  },'image/png'))
 }
 const watch=()=>unchanged()
 window.addEventListener('storage',watch)
 d.addEventListener('close',()=>window.removeEventListener('storage',watch),{once:true})
 save.onclick=e=>{
  if(!unchanged()){e.preventDefault();return}
  if(!save.hasAttribute('href'))return
  image.alt=(card.reverse?'뒷면':'앞면')+' PNG'
  image.src=urls[Number(card.reverse)];image.hidden=false
  msg.textContent='다운로드가 안 되면 아래 사진을 길게 누르세요.'
 }
 d.querySelector('.passDeck').addEventListener('artready',e=>exportFaces(e.detail))
 exportFaces(await card.ready)
}
function panes(o){
 const symbols={
  ringside:'<path d="M4 26L28 21V27L4 29Z" fill="currentColor"/><path d="M6 19h10m4-14h6M4 23l24-5"/>',
  film:'<path d="M4 8h24M4 23h24M8 4v4m6-4v4m5-4v4m5-4v4M8 23v4m6-4v4m5-4v4m5-4v4"/>',
  seal:'<path d="M10 6h12v20H10ZM13 10h6m-6 4h6m-6 4h6m-6 4h6M16 9v14"/>',
  poster:'<path d="M4 8h13m-13 4h7m15 3-6 12M4 21h10m-10 4h7"/><circle cx="24" cy="9" r="3"/>',
  photo:'<rect x="4" y="5" width="24" height="22" rx="4"/><circle cx="12" cy="12" r="2"/><path d="m5 23 6-5 4 3 6-6 7 6"/>'
 }
 return '<div class="photoModes" aria-label="앞면 스타일" role="group">'+Object.entries(editions).map(([key,text])=>'<button type="button" data-mode="'+key+'" aria-pressed="'+(key===o.frontStyle)+'"><svg viewBox="0 0 32 32" width="29" height="29" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8" stroke-linejoin="round">'+symbols[key]+'</svg>'+text+'</button>').join('')+'</div>'
}
function customize(book,after,selected='',pickNow=false){
 const prior=readLocal(book,'appearance',{})
 const o=look(book,prior)
 function replacePhoto(src){
   const {frontStyle,bw,face}=o
   Object.assign(o,addPhoto(src))
   if(face){o.frontStyle=frontStyle;o.bw=bw}
 }
 if(selected)replacePhoto(selected)
 const d=modal('명패 꾸미기','passEditor',
 '<div class="passStage">'+deck()+'</div>'+
 '<div class="passAdjust" role="group" aria-label="편집 항목"><button type="button" data-pane="design">디자인</button><button type="button" data-pane="photo">사진과 구도</button></div>'+
 '<div class="passEditScroll">'+
 '<section data-area="design">'+panes(o)+picks(o)+
 '<label class="field">명패 이름<input data-pass-name type="text" maxlength="16" value="'+esc(o.name)+'" autocomplete="off"></label>'+
 '<small data-pass-info></small></section>'+
 '<section data-area="photo" hidden>'+takeInputs()+pickButtons()+
 '<div class="cropControls"><label>확대<input type="range" min="100" max="190" data-zoom></label>'+
 '<label>좌우<input type="range" min="0" max="100" data-pan="panX"></label>'+
 '<label>상하<input type="range" min="0" max="100" data-pan="panY"></label>'+
 '<div class="row"><label><input type="checkbox" data-bw> 흑백</label><button type="button" class="quiet" data-reset>원래 구도로</button></div></div>'+
 '<button type="button" class="quiet wide" data-original>'+(isPhoto(book.user.photo)?'프로필 사진으로 복원':'명패 사진 빼기')+'</button></section></div>'+
 '<div class="passApply"><p role="alert" hidden class="error"></p>'+
 '<div data-leave hidden><button class="btn soft" data-continue>계속 편집</button><button class="btn dark" data-discard>변경 취소</button></div>'+
 '<button type="button" class="btn red wide" data-apply>앱에 저장</button><small>이 기기에만 저장돼요. 기존 공유 링크는 그대로예요.</small></div>')
 const $=s=>d.querySelector(s)
 const name=$('[data-pass-name]'),err=$('.error'),zoom=$('[data-zoom]'),bw=$('[data-bw]')
 const pan=[...d.querySelectorAll('[data-pan]')]
 const fail=text=>{err.textContent=text;err.hidden=false}
 let busy=false,rendering=true,good=false,raf=0,revision=0,dirty=!!selected
 function pane(id){
   for(const el of d.querySelectorAll('[data-pane]'))el.setAttribute('aria-pressed',String(el.dataset.pane===id))
   for(const area of d.querySelectorAll('[data-area]'))area.hidden=area.dataset.area!==id
   $('.passEditScroll').scrollTop=0
 }
 for(const el of d.querySelectorAll('[data-pane]'))el.onclick=()=>pane(el.dataset.pane)
 pane(pickNow?'photo':'design')
 const controls=()=>{
   $('[data-apply]').disabled=busy||rendering||!good
   for(const b of d.querySelectorAll('[data-pick],[data-original]'))b.disabled=busy
 }
 const sync=()=>{
   $('.cropControls').hidden=$('.photoModes').hidden=!o.face
   $('[data-original]').hidden=!o.custom
   $('.passStyles').hidden=!!o.face&&o.frontStyle==='photo'
   $('[data-pass-info]').textContent=!o.face?'사진과 구도에서 사진을 넣으면 앞면을 꾸밀 수 있어요.':o.frontStyle==='photo'?'사진만 선택하면 이름은 뒷면에만 표시돼요.':'이름은 명패에만 적용돼요.'
   for(const b of d.querySelectorAll('[data-finish]'))b.setAttribute('aria-pressed',String(o.theme===b.dataset.finish))
   for(const b of d.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(o.frontStyle===b.dataset.mode))
   zoom.value=o.zoom;bw.checked=o.bw
   controls()
 }
 function ready(art){
   if(!d.open)return
   good=!!art;rendering=false
   for(const el of pan){
     const key=el.dataset.pan
     const overflow=key==='panX'?'overflowX':'overflowY'
     el.parentElement.hidden=!art?.crop||art.crop[overflow]<1
     el.value=art?.crop?.[key]??50
   }
   controls()
 }
 const card=mountPass(d,book,o)
 $('.passDeck').addEventListener('artready',e=>{if(!raf)ready(e.detail)})
 card.ready.then(art=>{if(!revision)ready(art)})
 function resume(){err.hidden=true;$('[data-leave]').hidden=true}
 function paint(front=true){
   dirty=true;resume();rendering=true
   if(front)card.front()
   const id=++revision
   sync()
   cancelAnimationFrame(raf)
   raf=requestAnimationFrame(async()=>{
     raf=0
     if(!d.open)return
     const art=await card.update()
     if(id===revision)ready(art)
   })
 }
 sync()
 for(const b of d.querySelectorAll('[data-mode]'))b.onclick=()=>{o.frontStyle=b.dataset.mode;paint()}
 for(const b of d.querySelectorAll('[data-finish]'))b.onclick=()=>{o.theme=b.dataset.finish;paint()}
 for(const el of pan)el.oninput=()=>{o[el.dataset.pan]=Number(el.value);paint()}
 zoom.oninput=()=>{o.zoom=Number(zoom.value);paint()}
 bw.onchange=()=>{o.bw=bw.checked;paint()}
 $('[data-reset]').onclick=()=>{o.zoom=100;o.panX=o.panY=o.crop=50;paint()}
 name.oninput=()=>{o.name=name.value.trim();paint(false)}
 $('[data-original]').onclick=()=>{
   replacePhoto(isPhoto(book.user.photo)?book.user.photo:'')
   o.custom=false;paint()
 }
 bindPhotos(d,src=>{
   if(!d.open)return
   replacePhoto(src);paint()
   $('.passEditScroll').scrollTop=0
 },state=>{busy=state;if(state)resume();controls()},fail)
 const exit=()=>{
   if(!dirty&&!busy){d.close();return}
   fail('저장하지 않은 변경 사항이 있어요.')
   $('[data-leave]').hidden=false
   $('[data-continue]').focus()
 }
 $('.passBar button').onclick=exit
 d.addEventListener('cancel',e=>{e.preventDefault();exit()})
 $('[data-continue]').onclick=resume
 $('[data-discard]').onclick=()=>d.close()
 d.addEventListener('close',()=>cancelAnimationFrame(raf),{once:true})
 $('[data-apply]').onclick=()=>{
   if(busy||rendering||!good||!d.open)return
   resume()
   if(!o.name){pane('design');fail('명패 이름을 입력해 주세요.');name.focus();return}
   const next={...o,face:o.custom?o.face:'',name:o.name===(book.myName||book.user.nick)?'':o.name}
   try{saveLocal(book,'appearance',next,prior)}
   catch(e){return fail(e.message)}
   d.close();after()
   const note=document.querySelector('[data-card-panel] [data-pass-saved]')
   if(note){note.classList.add('passSaved');note.textContent='이 기기의 앱에 저장했어요.'}
 }
}

return {firstCard,bindFirstCard,applyFirstPhoto,cardPage,mountCard}
})();
parts["realalbum.js"]=(function(){
const {prepareDialog}=parts["cardcompat.js"];
const {readPhoto,readyImage,loadPhoto}=parts["cardmedia.js"];
const {esc,btn,icon,avatar,empty,kst,resultText}=parts["ui.js"];
const {monthName,monthKey,grouped}=parts["desk.js"];
const heart='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true"><path d="M12 21C7 17 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-5 9-10 13Z"/></svg>'
const play='<svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true"><path d="M6 4a1 1 0 0 1 2-1l13 8a1 1 0 0 1 0 2L8 21a1 1 0 0 1-2-1z"/></svg>'
const pause='<svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true"><path d="M5 4h5v16H5zm9 0h5v16h-5z"/></svg>'
const photoIcon='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M4 18l5-5 2 2 5-6 5 6"/></svg>'
// Keep album pictures out of room snapshots, profile updates and shared links.
// One transaction per change. A failed replacement keeps the old local copy.
const scope=book=>[book.roomId,book.user?.id]
const allowed=book=>scope(book).every(v=>typeof v==='string'&&v.length>0)
const stamp=t=>kst(t).slice(0,10).split('-').join('.')
const albumId=book=>JSON.stringify(scope(book))
async function local(book,method,type,id,value){
 if(!allowed(book))throw Error('모임을 먼저 확인해 주세요.')
 const key=[...scope(book),type,id]
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('punch-era-local-album',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('moments')
  req.onerror=req.onblocked=()=>reject(Error('사진 저장 공간을 열 수 없어요.'))
  req.onsuccess=()=>{
   const db=req.result
   try{
    const tx=db.transaction('moments',method==='keys'||method==='get'?'readonly':'readwrite')
    const store=tx.objectStore('moments')
    const query=method==='keys'?store.getAllKeys(IDBKeyRange.bound(scope(book),[...scope(book),[]])):
     method==='put'?store.put(value,key):method==='delete'?store.delete(key):store.get(key)
    tx.oncomplete=()=>resolve(query.result)
    tx.onabort=()=>reject(Error('저장 공간을 확인해 주세요.'))
   }catch(err){reject(err)}finally{db.close()}
  }
 })
}
function collections(book,data){
 const me=book.user?.id,blocked=new Set(book.blocked),members=new Map(book.members.map(m=>[m.id,m]))
 const seen=new Set(),all=[]
 // eraFor has already checked the latest result, dates and completed rounds.
 for(const m of [...book.era.events,...book.era.teams].sort((a,b)=>b.when-a.when)){
  if(!m.id||seen.has(m.id)||m.watch||m.stage!=='final'||m.completed<=0||![m.from,m.to].includes(me))continue
  const other=m.from===me?m.to:m.from
  if(!other||blocked.has(other))continue
  seen.add(m.id)
  const p=m.kind==='solo'?members.get(other):null
  const label=m.kind==='team'?(m.home&&m.away?m.home+' × '+m.away:'팀 스파링'):p?.nick?p.nick+' · 개인 스파링':'개인 스파링'
  all.push({m,p,label,own:data.photos.has(m.id)})
 }
 const months=grouped(all,v=>monthKey(v.m.when)).map(([k,items])=>({id:'m'+k,name:monthName(k),items}))
 const people=grouped(all.filter(v=>v.p),v=>v.p.id).map(([k,items])=>({id:'p'+k,name:items[0].p.nick+' · 스파링',items}))
 const stars=all.filter(v=>data.hearts.has(v.m.id)),mine=all.filter(v=>v.own)
 const buckets=[...months,...people,{id:'stars',name:'즐겨찾기',items:stars},{id:'mine',name:'내 사진',items:mine}]
 return {months,people,stars,mine,ids:seen,find:id=>buckets.find(b=>b.id===id)}
}
function photo(v){
 if(v.own)return '<img class="memoryImage" data-photo="'+esc(v.m.id)+'" alt="" draggable="false">'
 return v.p?'<span class="memoryPortrait">'+avatar(v.p)+'</span>':'<span class="memoryBlank">'+icon(v.m.kind==='team'?'teams':'ring',58)+'</span>'
}
async function fill(img,book){
 if(img.dataset.photo){
  const src=await local(book,'get','photo',img.dataset.photo)
  if(!/^data:image\/jpeg;base64,/.test(src))throw Error()
  img.src=src
 }
 return readyImage(img)
}
const shell=(id,label,cl='')=>'<button type="button" class="'+cl+'" data-album data-id="'+esc(id)+'">'+label+'</button>'
const cover=a=>photo(a.items.find(v=>v.own)||a.items[0])
const mini=a=>shell(a.id,cover(a)+'<span><b>'+esc(a.name)+'</b><em>'+a.items.length+'번의 스파링</em></span>','albumTile')
function content(model){
 const {months,people,stars,mine}=model
 if(!months.length)return empty('book','아직 추억이 없어요','두 사람이 결과를 확인하고 한 라운드 이상 마친 스파링을 월별로 모아 볼 수 있어요.')
 const main=months[0],other=months.slice(1)
 const quick='<div class="albumShort">'+shell('stars',heart+'즐겨찾기 <b>'+stars.length+'</b>')+shell('mine',photoIcon+'내 사진 <b>'+mine.length+'</b>')+'</div>'
 const hero=shell(main.id,cover(main)+'<span class="albumKicker"><i></i> PUNCH ERA</span><span class="albumPlay">'+play+'</span><span class="albumTitle"><b>'+esc(main.name)+'</b><span>'+main.items.length+'번의 스파링</span></span>','albumHero')
 const peopleRow=people.length?'<div class="row albumHead"><h2>함께한 친구</h2></div><div class="albumFriends">'+people.map(a=>shell(a.id,avatar(a.items[0].p)+'<span>'+esc(a.items[0].p.nick)+'</span>','albumPerson')).join('')+'</div>':''
 return hero+quick+peopleRow+(other.length?'<div class="row albumHead"><h2>지난 추억</h2></div><div class="monthTiles">'+other.map(mini).join('')+'</div>':'')+
 '<small class="albumNote">앨범 사진과 즐겨찾기는 이 기기의 현재 브라우저에만 저장돼요. 사이트 데이터를 지우면 사라져요.</small>'
}
const blank=()=>({hearts:new Set(),photos:new Set()})
// Reuse album eligibility and local room/user scope. Only load one photo, newest match first.
function albumPreview(book){
 const {ids}=collections(book,blank())
 async function mount(target){
  if(!ids.size||!target)return
  try{
   const keys=await local(book,'keys')
   const photos=new Set(keys.filter(k=>k[2]==='photo').map(k=>k[3]))
   const id=[...ids].find(id=>photos.has(id))
   if(!id||!target.isConnected)return
   const img=new Image()
   img.alt='';img.dataset.photo=id
   await fill(img,book)
   if(target.isConnected)target.prepend(img)
  }catch{/* Keep the bundled cover if storage or the image is unavailable. */}
 }
 return {count:ids.size,mount}
}
function albumPage(book){
 return '<section class="memoryHome"><div data-moments>'+content(collections(book,blank()))+'</div><small data-album-msg role="status"></small></section>'
}
function mountAlbum(book,onChange){
 const host=document.querySelector('[data-moments]')
 if(!host)return
 const note=document.querySelector('[data-album-msg]'),data=blank()
 let model=collections(book,data)
 const old=document.querySelector('dialog.memoryView[open]')
 if(old&&(old._scope!==albumId(book)||old._ids.some(id=>!model.ids.has(id)))){
  document.querySelector('dialog.memoryPoster[open]')?.close()
  old.close()
 }
 if(!model.ids.size)return
 function draw(){
  if(!host.isConnected)return
  model=collections(book,data)
  host.innerHTML=content(model)
  host.querySelectorAll('[data-photo]').forEach(img=>fill(img,book).catch(()=>{note.textContent='일부 사진을 불러오지 못했어요.'}))
 }
 const ready=local(book,'keys').then(keys=>{
  for(const [, ,type,id] of keys)if(model.ids.has(id))(type==='photo'?data.photos:data.hearts).add(id)
  draw()
 }).catch(()=>{note.textContent='사진과 즐겨찾기를 저장할 수 없어요. 브라우저의 저장 공간을 확인해 주세요.'})
 host.onclick=async e=>{
  const target=e.target.closest('[data-album]')
  if(!target)return
  const key=target.dataset.id
  await ready
  if(!host.isConnected||document.querySelector('dialog.memoryView[open]'))return
  const send=(cmd,id='')=>{
   const b=document.createElement('button')
   b.type='button';b.hidden=true;b.dataset.cmd=cmd;b.dataset.id=id
   document.body.append(b);b.click();b.remove()
  }
  openMemory(book,data,model.find(key),{
   refresh:()=>onChange?onChange():draw(),
   archive:()=>send('history'),detail:id=>send('detail',id)
  })
 }
}
const ctrl=(act,txt,html)=>'<button type="button" data-mem="'+act+'" aria-label="'+txt+'">'+html+'</button>'
function openMemory(book,data,a,{refresh,archive,detail}){
 if(!a)return
 const key=a.id,d=prepareDialog(document.createElement('dialog'))
 d._scope=albumId(book);d._ids=a.items.map(v=>v.m.id)
 d.className='memoryView';d.setAttribute('aria-label',a.name)
 const safeName=esc(a.name)
 const items=a.items.slice()
 let i=0,dirty=false,loading=false,ended=false,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches&&items.length>1
 let frame=0,elapsed=0,start=0,rev=0
 const $=sel=>d.querySelector(sel)
 const b=act=>$('[data-mem="'+act+'"]')
 d.innerHTML='<div class="memoryBar">'+ctrl('quit','추억 닫기',icon('close',24))+'<b>'+safeName+'</b>'+ctrl('star','즐겨찾기',heart)+'</div>'+
 '<div class="memoryScroll"><div class="memoryStage"><div class="memorySlide"></div><div class="memoryLegend"></div></div>'+
 '<div class="memoryTrack"><div></div></div><div class="memoryTransport">'+ctrl('prev','이전 장면',icon('prev',25))+ctrl('toggle','재생',play)+ctrl('next','다음 장면',icon('next',25))+'<span class="memoryNumber"></span></div>'+
 '<div class="memoryFoot">'+ctrl('add','사진 넣기',icon('cam',20)+'사진 넣기')+ctrl('poster','포스터 만들기',photoIcon+'포스터 만들기')+ctrl('open','경기 기록',icon('book',19)+'경기 기록')+'</div>'+
 '<div class="memoryNotice"><small role="status"></small>'+ctrl('remove','추가한 사진 빼기','추가한 사진 빼기')+'</div><input type="file" accept="image/*" hidden></div>'
 document.body.append(d)
 d.showModal()
 const bar=$('.memoryTrack div'),stage=$('.memoryStage'),status=$('[role=status]')
 const duration=4600
 function controls(){
   b('toggle').innerHTML=ended?icon('sync',22):playing?pause:play
   b('toggle').setAttribute('aria-label',ended?'처음부터 다시 보기':playing?'일시정지':'재생')
   b('toggle').hidden=items.length<2
   b('prev').disabled=i===0
   b('next').disabled=i>=items.length-1
   $('.memoryNumber').textContent=items.length?(i+1)+' / '+items.length:''
   bar.style.width=100*(i+(ended?1:elapsed/duration))/Math.max(1,items.length)+'%'
 }
 function star(){
   const v=items[i]
   if(!v)return
   const active=data.hearts.has(v.m.id)
   b('star').setAttribute('aria-pressed',String(active))
   b('star').setAttribute('aria-label',active?'즐겨찾기 해제':'즐겨찾기에 추가')
 }
 function stop(){
   if(playing&&start)elapsed=Math.min(duration,performance.now()-start)
   cancelAnimationFrame(frame);playing=false;start=0;controls()
 }
 function run(){
   cancelAnimationFrame(frame)
   if(!d.open||!playing)return
   start=performance.now()-elapsed
   function tick(t){
     if(!playing||!d.open)return
     elapsed=Math.max(0,t-start)
     bar.style.width=100*(i+Math.min(1,elapsed/duration))/items.length+'%'
     if(elapsed>=duration){
       if(i+1<items.length){i++;show()}
       else{ended=true;stop()}
     }else frame=requestAnimationFrame(tick)
   }
   frame=requestAnimationFrame(tick)
 }
 function show(){
   cancelAnimationFrame(frame);elapsed=0;start=0;ended=false
   const n=++rev
   if(!items.length){
     playing=false;b('star').hidden=true;$('.memoryScroll').innerHTML=empty('book',key==='stars'?'즐겨찾기가 비어 있어요':'아직 추가한 사진이 없어요',key==='stars'?'앨범을 넘겨 보다가 하트를 눌러 보세요.':'스파링 기록에서 사진을 넣으면 여기에 모여요.',ctrl('return','앨범으로','앨범으로')+ctrl('archive','전체 기록 열기','전체 기록 열기'));return
   }
   const v=items[i],{m}=v
   $('.memorySlide').innerHTML=photo(v)
   $('.memoryLegend').innerHTML='<time>'+stamp(m.when)+'</time><b>'+esc(v.label)+'</b><span>'+esc(m.venue||'')+(m.venue?' · ':'')+esc(resultText(m))+'</span>'
   star();controls()
   b('remove').hidden=!v.own
   b('add').innerHTML=icon('cam',19)+(v.own?'사진 교체':'사진 넣기')
   b('add').setAttribute('aria-label',v.own?'사진 교체':'사진 넣기')
   status.textContent=v.own?'이 기기에 저장된 사진이에요.':'함께 찍은 사진은 동의를 받고 넣어 주세요.'
   const img=$('.memorySlide img')
   if(img)fill(img,book).then(()=>{if(n===rev&&playing)run()}).catch(()=>{if(n===rev){stop();status.textContent='사진을 불러오지 못했어요.'}})
   else run()
 }
 function step(dir){
  if(!items.length||loading||i+dir<0||i+dir>=items.length)return
  stop();i+=dir;show()
 }
 function toggle(){
  if(loading||items.length<=1)return
  if(playing)stop()
  else{playing=true;if(ended){i=0;show()}else{controls();run()}}
 }
 function leave(next){
  cancelAnimationFrame(frame);playing=false;++rev
  d.close()
  if(dirty)refresh()
  if(next)next()
 }
 function visibility(){if(document.hidden&&items.length)stop()}
 document.addEventListener('visibilitychange',visibility)
 d.addEventListener('cancel',e=>{e.preventDefault();leave()})
 d.addEventListener('close',()=>{cancelAnimationFrame(frame);++rev;document.removeEventListener('visibilitychange',visibility);d.remove()},{once:true})
 let touch
 stage.ontouchstart=e=>{if(items.length){touch=e.touches[0];stop()}}
 stage.ontouchend=e=>{
   if(!touch)return
   const p=e.changedTouches[0],delta=p.clientX-touch.clientX
   if(Math.abs(delta)>34&&Math.abs(p.clientY-touch.clientY)<52)step(delta<0?1:-1)
   touch=null
 }
 d.onkeydown=e=>{
   if(e.key==='ArrowLeft')step(-1)
   if(e.key==='ArrowRight')step(1)
 }
 d.onclick=async e=>{
   const cmd=e.target.closest('[data-mem]')?.dataset.mem
   if(cmd==='quit'||cmd==='return')return leave()
   if(cmd==='archive')return leave(archive)
   if(!items.length||loading)return
   const v=items[i]
   if(cmd==='prev')step(-1)
   if(cmd==='next')step(1)
   if(cmd==='toggle')toggle()
   if(cmd==='open')return leave(()=>detail(v.m.id,key))
   if(cmd==='poster'){stop();poster(book,v)}
   if(cmd==='add'){stop();$('input').click()}

   if(cmd==='star'||cmd==='remove'){
     stop()
     if(cmd==='remove'&&!confirm('이 기기의 앨범에서 사진을 뺄까요? 원본 사진은 그대로 유지돼요.'))return
     const set=cmd==='star'?data.hearts:data.photos
     const id=v.m.id,remove=set.has(id)
     loading=true
     try{
       await local(book,remove?'delete':'put',cmd==='star'?'heart':'photo',id,true)
       if(remove)set.delete(id);else set.add(id)
       dirty=true
       if(!d.open){refresh();return}
       if(cmd==='remove')v.own=false
       if(remove&&key===(cmd==='star'?'stars':'mine')){
         items.splice(i,1);i=Math.max(0,Math.min(i,items.length-1));show()
       }else if(cmd==='remove')show()
       else star()
     }catch{status.textContent='변경하지 못했어요. 기기 저장 공간을 확인해 주세요.'}
     finally{loading=false}
   }
 }
 $('input').onchange=async e=>{
   const f=e.target.files[0];if(!f)return
   e.target.value='';const v=items[i];loading=true
   status.textContent='사진을 불러오는 중이에요.'
   try{
    const src=await readPhoto(f)
    if(!d.open)return
    await local(book,'put','photo',v.m.id,src)
    data.photos.add(v.m.id);dirty=true
    v.own=true
    if(d.open)show();else refresh()
   }catch{status.textContent='저장하지 못했어요. 22MB 이하 사진과 기기 저장 공간을 확인해 주세요.'}
   finally{loading=false}
 }
 show()
 if(items.length===1){$('.memoryTransport').hidden=true;$('.memoryTrack').hidden=true}
}

// A download is explicit. Never include room, partner profile, venue, link or metadata.
async function poster(book,v){
 const d=prepareDialog(document.createElement('dialog')),m=v.m
 d.className='memoryPoster'
 d.setAttribute('aria-label','포스터 미리보기')
 d.innerHTML='<div class="row"><h2>내 포스터</h2><button type="button" aria-label="닫기">'+icon('close')+'</button></div><img hidden alt="스파링 기록 포스터"><small role="status">포스터를 만들고 있어요.</small><a hidden>이미지 다운로드</a>'
 const img=d.querySelector('img'),note=d.querySelector('small'),link=d.querySelector('a')
 d.querySelector('button').onclick=()=>d.close()
 d.addEventListener('close',()=>d.remove(),{once:true})
 document.body.append(d);d.showModal()
 const c=document.createElement('canvas')
 c.width=1080;c.height=1350
 try{
  const ctx=c.getContext('2d')
  ctx.fillStyle='#101114';ctx.fillRect(0,0,c.width,c.height)
  if(v.own){
   const src=await local(book,'get','photo',m.id)
   if(!src?.startsWith('data:image/jpeg;base64,'))throw Error()
   const image=await loadPhoto(src)
   if(!d.open)return
   const s=Math.max(c.width/image.naturalWidth,c.height/image.naturalHeight)
   const w=image.naturalWidth*s,h=image.naturalHeight*s
   ctx.drawImage(image,(c.width-w)/2,(c.height-h)/2,w,h)
  }else{
   ctx.fillStyle='#282b30';ctx.font='italic 700 480px Ring, sans-serif'
   ctx.fillText('PE',-12,713,1056)
  }
  const gradient=ctx.createLinearGradient(0,0,0,1350)
  gradient.addColorStop(0,'#000a');gradient.addColorStop(.35,'#0000');gradient.addColorStop(.8,'#000c');gradient.addColorStop(1,'#030405')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,1080,1350)
  ctx.fillStyle='#fc1938';ctx.fillRect(64,75,16,57);ctx.fillRect(64,912,952,8)
  function line(text,font,x,y,width){
   ctx.fillStyle='white';ctx.font=font;ctx.fillText(text,x,y,width)
  }
  line('PUNCH ERA','italic 700 69px Ring, sans-serif',101,130,539)
  line(stamp(m.when),'700 44px Ring, sans-serif',724,125,295)
  line(m.kind==='team'?'TEAM SPARRING':'SPARRING','italic 700 92px Ring, sans-serif',64,880,960)
  line(book.myName||book.user.nick,'900 134px sans-serif',64,1090,952)
  line(resultText(m),'700 59px sans-serif',67,1226,950)
  const url=c.toDataURL('image/jpeg',.94)
  if(!url.startsWith('data:image/jpeg;base64,'))throw Error()
  img.src=link.href=url;link.download='PUNCH-ERA-'+stamp(m.when)+'.jpg'
  img.hidden=link.hidden=false
   note.textContent='다운로드가 되지 않으면 이미지를 길게 누르세요. 다른 사람이 찍힌 사진은 동의를 받고 공유해 주세요.'
 }catch{note.textContent='포스터를 만들 수 없어요. 사진을 확인하고 다시 시도해 주세요.'}
 finally{c.width=c.height=1}
}

return {albumPreview,albumPage,mountAlbum}
})();
parts["photos.js"]=(function(){
// Only a square, re-encoded avatar leaves this editor. The selected file stays local.
function encode(canvas) {
  const out = document.createElement('canvas');
  try {
    for (const size of [224, 180, 144, 112, 88, 64]) {
      out.width = out.height = size;
      const ctx = out.getContext('2d');
      if (!ctx) break;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(canvas, 0, 0, size, size);
      for (const quality of [.86, .74, .6]) {
        const value = out.toDataURL('image/jpeg', quality);
        if (value.startsWith('data:image/jpeg;base64,') && value.length <= 12000) return value;
      }
    }
  } finally { out.width = out.height = 1; }
  throw Error('사진을 줄이지 못했어요. 다른 사진으로 다시 시도해 주세요.');
}

function editPhoto(currentDataURL, onSave) {
  if (document.querySelector('.ph-editor')) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'ph-editor';
  dialog.setAttribute('aria-labelledby','ph-heading');
  dialog.innerHTML = `
    <div class="ph-row"><h2 id="ph-heading">프로필 사진</h2>
      <button type="button" class="ph-close" aria-label="사진 편집 닫기">×</button></div>
    <p class="ph-description">저장한 사진은 이 모임 친구들에게 보여요.</p>
    <div class="ph-frame">
      <canvas class="ph-photo" width="448" height="448" tabindex="0" role="img" aria-label="사진 위치 조절. 드래그하거나 방향키를 사용하세요." hidden></canvas>
      <button type="button" class="ph-empty" aria-label="사진 선택">
        <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
          <path d="M3 7h4l2-3h6l2 3h4q1 0 1 1v11q0 1-1 1H3q-1 0-1-1V8q0-1 1-1Z"/><circle cx="12" cy="13" r="4"/>
        </svg>
      </button>
    </div>
    <div class="ph-tools" hidden>
      <label><span>확대</span><input class="ph-zoom" type="range" min="1" max="4" step=".01" value="1"></label>
      <p>사진을 끌어서 위치를 맞춰 주세요.</p>
    </div>
    <div class="ph-row">
      <input class="ph-file" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif" hidden>
      <button type="button" class="ph-pick">사진 선택</button>
      <button type="button" class="ph-remove" hidden>기본 사진으로</button>
    </div>
    <p class="ph-message" role="status" aria-live="polite"></p>
    <button type="button" class="ph-save" disabled>저장하기</button>`;
  const find = name => dialog.querySelector('.ph-' + name);
  const canvas = find('photo'), zoom = find('zoom'), save = find('save'), pick = find('pick');
  const fileInput = find('file'), close = find('close'), remove = find('remove');
  const msg = find('message'), empty = find('empty'), tools = find('tools');
  let source = null, cx = 0, cy = 0, side = 0, pointer = null;
  let busy = false, loading = false, changed = false, sequence = 0;
  function update() {
    tools.hidden = canvas.hidden = !source;
    empty.hidden = !!source;
    remove.hidden = !currentDataURL || (!source && changed);
    save.disabled = busy || loading || !changed;
    pick.disabled = remove.disabled = zoom.disabled = close.disabled = empty.disabled = busy;
    pick.textContent = source ? '다른 사진 선택' : '사진 선택';
    save.textContent = busy ? '저장 중…' : !source && changed ? '기본 사진으로 저장' : '저장하기';
  }
  function draw(mark = true) {
    if (!source || busy) return;
    const w = source.naturalWidth, h = source.naturalHeight;
    side = Math.min(w, h) / Number(zoom.value);
    cx = Math.max(side/2, Math.min(w - side/2, cx));
    cy = Math.max(side/2, Math.min(h - side/2, cy));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#151618';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, cx-side/2, cy-side/2, side, side, 0, 0, canvas.width, canvas.height);
    if (mark) changed = true;
    save.disabled = loading || !changed;
  }
  function load(url, isCurrent = false) {
    const id = ++sequence;
    loading = true;
    update();
    msg.textContent = '사진을 여는 중…';
    const image = new Image();
    function finish(ok) {
      clearTimeout(timeout);
      image.onload = image.onerror = null;
      if (!isCurrent) URL.revokeObjectURL(url);
      if (id !== sequence) return;
      loading = false;
      try {
        if (!ok || !image.naturalWidth || !image.naturalHeight) throw Error();
        if (image.naturalWidth * image.naturalHeight > 54000000) {
          msg.textContent = '해상도를 줄인 뒤 다시 선택해 주세요.';
          return;
        }
        source = image;
        pointer = null;
        cx = source.naturalWidth / 2;
        cy = source.naturalHeight / 2;
        zoom.value = '1';
        draw(!isCurrent);
        msg.textContent = '';
      } catch {
        msg.textContent = '사진을 열 수 없어요. JPG 또는 PNG로 다시 골라 주세요.';
      } finally {
        update();
      }
    }
    const timeout = setTimeout(() => finish(false), 14000);
    image.onload = () => finish(true);
    image.onerror = () => finish(false);
    image.src = url;
  }
  pick.onclick = empty.onclick = () => fileInput.click();
  fileInput.onchange = () => {
    const file = fileInput.files[0];
    fileInput.value = '';
    if (!file) return;
    if (!file.size || file.size > 20 * 1024 * 1024) {
      msg.textContent = '20MB 이하의 사진을 골라 주세요.';
      return;
    }
    if (!/^image\/(jpeg|jpg|png|webp|heic|heif|avif)$/i.test(file.type)) {
      msg.textContent = 'JPG, PNG 등 지원되는 사진을 골라 주세요.';
      return;
    }
    load(URL.createObjectURL(file));
  };
  zoom.oninput = () => draw();
  canvas.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0 || busy) return;
    canvas.setPointerCapture(e.pointerId);
    pointer = {id:e.pointerId, x:e.clientX, y:e.clientY};
  };
  canvas.onpointermove = e => {
    if (pointer?.id !== e.pointerId || !source || busy) return;
    const unit = side / Math.max(1, canvas.getBoundingClientRect().width);
    cx -= (e.clientX - pointer.x) * unit;
    cy -= (e.clientY - pointer.y) * unit;
    pointer.x = e.clientX; pointer.y = e.clientY;
    draw();
  };
  canvas.onlostpointercapture = canvas.onpointercancel = canvas.onpointerup = () => { pointer = null; };
  canvas.onkeydown = e => {
    const delta = side * (e.shiftKey ? .1 : .025);
    switch(e.key) {
      case 'ArrowLeft': cx += delta; break;
      case 'ArrowRight': cx -= delta; break;
      case 'ArrowUp': cy += delta; break;
      case 'ArrowDown': cy -= delta; break;
      default: return;
    }
    e.preventDefault();
    draw();
  };
  remove.onclick = () => {
    loading = false;
    ++sequence;
    source = pointer = null;
    changed = true;
    msg.textContent = '저장하면 현재 사진이 삭제돼요.';
    update();
  };
  save.onclick = async () => {
    if (!changed || busy || loading) return;
    ++sequence;
    busy = true;
    msg.textContent = '';
    update();
    try {
      const saved = await onSave(source ? encode(canvas) : '');
      if (saved === false) throw Error();
      dialog.close();
    } catch {
      busy = false;
      msg.textContent = '저장하지 못했어요. 연결을 확인하고 다시 시도해 주세요.';
      update();
    }
  };
  close.onclick = () => dialog.close();
  dialog.oncancel = e => { if (busy) e.preventDefault(); };
  dialog.onclose = () => {
    ++sequence;
    source = pointer = null;
    canvas.width = canvas.height = 1;
    dialog.remove();
  };
  document.body.append(dialog);
  update();
  dialog.showModal();
  if (currentDataURL && /^data:image\/jpeg;base64,/i.test(currentDataURL)) load(currentDataURL, true);
}

return {editPhoto}
})();
parts["onboarding.js"]=(function(){
const {API_BASE}=parts["endpoint.js"];
const {wordmark,btn,esc,input,tick,submit}=parts["ui.js"];

let cancelStatus=()=>{}
function stopWelcome(){cancelStatus();cancelStatus=()=>{}}

function onboarding({joining,teamArg,last}){
 const title=joining?(teamArg?'친구 팀에 합류하기':'친구 모임에 들어가기'):'친구 모임 만들기'
 const lead=joining?(teamArg?'초대를 수락하면 친구의 팀에 합류해요.':'초대를 수락하면 친구와 스파링 약속을 잡을 수 있어요.'):'닉네임을 정하고 카톡으로 친구를 초대하세요.'
 const consent=tick('adult','만 19세 이상이며, 체육관에서 지도자와 함께하는 교류에만 참여할게요.')
 return `<section class="entry opening">
  <header>${wordmark}<aside id="partner" hidden></aside></header>
  <div class="openingText"><h1>${joining?'반가워요.<br>함께 한 라운드':'친구와 함께,<br>우리만의 링'}<em>.</em></h1></div>
 </section>
 <section class="start setup">
 <div class="row"><h2>${title}</h2>${'<small id="ready" role="status">연결 확인 중</small>'}</div>
 <p>${lead}</p>
 <form data-form="start" autocomplete="off">${input('nick','닉네임','',12,'친구에게 보일 이름')}${consent}
 ${submit(joining?'초대 수락하고 시작':'모임 만들고 친구 초대')}</form>
 ${'<p class="note">로그인 없이 이 브라우저에 연결돼요. 카톡에서 열었다면 가입 전에 계속 쓸 브라우저를 선택해 주세요. 닉네임과 등록한 사진은 모임 친구에게 보여요.</p>'}
 ${joining||last?btn('back','기존 모임으로 돌아가기','quiet wide'):''}</section>`
}

function showName(slot,name){
 slot.hidden=!name
 slot.innerHTML=name?`<span>광고 · 공식 파트너</span><b dir="auto">${esc(name)}</b>`:''
}

function mountWelcome(){
 stopWelcome()
 const slot=document.querySelector('#partner')
 const badge=document.querySelector('#ready')
 let timer,request,version=0
 const reset=()=>{
   version++
   clearTimeout(timer)
   request?.abort()
   if(slot)showName(slot,'',false)
 }
 // The server chooses the contract. The device clock cannot extend a campaign.
 async function refresh(){
   reset()
   if(!badge.isConnected||document.hidden)return
   const marker=version,started=performance.now()
   request=new AbortController()
   const controller=request,timeout=setTimeout(()=>controller.abort(),10000)
   try{
     const res=await fetch(API_BASE+'/api/ready',{cache:'no-store',credentials:'omit',signal:request.signal})
     const d=await res.json()
     if(marker!==version||!badge.isConnected)return
     if(!res.ok||!d.ok)throw Error()
     badge.textContent='연결됨'
     badge.className='ready'
     if(!slot||!Number.isFinite(d.partner?.refreshIn)||d.partner.refreshIn<=0)return
     const remaining=d.partner.refreshIn-(performance.now()-started)
     if(d.partner.name&&remaining>0)showName(slot,d.partner.name,false)
     // Hide before the expiry check. At the start boundary do not poll early.
     const delay=d.partner.name&&remaining>0?remaining:d.partner.refreshIn
     timer=setTimeout(refresh,Math.min(delay,2147483000))
   }catch{
     if(marker===version){badge.textContent='연결 확인 필요';badge.className=''}
   }finally{clearTimeout(timeout)}
 }
 const pageshow=e=>{if(e.persisted)refresh()}
 window.addEventListener('pagehide',reset)
 window.addEventListener('pageshow',pageshow)
 window.addEventListener('online',refresh)
 document.addEventListener('visibilitychange',refresh)
 cancelStatus=()=>{
   reset()
   window.removeEventListener('pagehide',reset)
   window.removeEventListener('pageshow',pageshow)
   window.removeEventListener('online',refresh)
   document.removeEventListener('visibilitychange',refresh)
 }
 refresh()
}

return {stopWelcome,onboarding,mountWelcome}
})();
parts["app.js"]=(function(){
const {homeAgenda,homeCover,homeFriends}=parts["home.js"];
const {renderContacts}=parts["contacts.js"];
const {inviteQR}=parts["inviteqr.js"];
const {makeStory}=parts["story.js"];
let story,partnerId='',reverseStory=true,reversePair=true
const {API_BASE}=parts["endpoint.js"];
const {eraFor}=parts["era.js"];
const {cardPage,mountCard,firstCard,bindFirstCard,applyFirstPhoto}=parts["realcard.js"];
const {albumPage,mountAlbum,albumPreview}=parts["realalbum.js"];
const {manageCard}=parts["cardlink.js"];
const {prepareDialog}=parts["cardcompat.js"];
const {avatar,btn,icon,iconBtn,esc,crest,wordmark,date,kst,input,tick,terms,submit,sub,empty,resultText,muted}=parts["ui.js"];
const {editPhoto}=parts["photos.js"];
const {onboarding,mountWelcome,stopWelcome}=parts["onboarding.js"];
const {dayKey,monthKey,midnight,day,weekday,dayName,shortDate,monthName,weekStart,monthShift,isMine,organize,grouped}=parts["desk.js"];
const $=s=>document.querySelector(s),app=$('#app'),sheet=prepareDialog($('#sheet')),toast=$('#toast')
const actions={},pages={},ids={home:'홈',calendar:'일정',inbox:'신청함',friends:'모임',records:'기록'}
const historySections={records:'전체 기록',album:'추억',story:'이야기',people:'친구별'}
const inHistory=k=>k==='collections'||k==='pair'||Object.hasOwn(historySections,k)
let R,me,rev=0,offset=0,lastSync=0,view='home',filter='all',historyKind='all',saving=false,syncing=false,online=true,toastTimer
let desk,roomTab='friends',calMonth='',calDate='',calKind='all',selectedMonth='',recordLimit=12,archiveLimit=10
const termsByPage={friends:'',teams:'',records:''}
let guideOpen=false,rosterOpen=false,editingSearch=false,redrawLater=false
let saved={},device,last,invLink,currentInvite,seq=0,modalType='',modalId='',feedChanged=false
const now=()=>Date.now()+offset
const member=x=>R?.members.find(a=>a.id===x),team=x=>R?.teams.find(a=>a.id===x)
const myTeam=()=>R?.teams.find(a=>a.members.includes(me))
const match=x=>R?.matches.find(a=>a.id===x)
const friend=m=>member(m.from===me?m.to:m.from)
const active=()=>R.matches.filter(m=>!['final','cancelled'].includes(m.stage))
const waiting=m=>isMine(m,me,now())
const label=m=>({pending:m.turn===me?(m.counter?'시간 변경 제안':'받은 신청'):'답장 대기',accepted:m.watch?(now()>=m.when?'결과 대기':'팀 일정'):now()>=m.when?'결과 입력':'약속 확정',reported:waiting(m)?'결과 확인':'확인 대기',disputed:waiting(m)?'결과 수정':'수정 요청 중',cancelled:'취소됨',final:'확정 기록'})[m.stage]
const category=m=>m.kind==='team'?'팀 교류':'개인 교류'
const notify=(msg)=>{if(sheet.open){let el=sheet.querySelector(".localStatus");if(!el){el=document.createElement("div");el.className="localStatus";el.role="status";sheet.querySelector(".sheetBody").append(el)}el.textContent=msg;return}clearTimeout(toastTimer);toast.textContent=msg;toast.hidden=false;toastTimer=setTimeout(()=>toast.hidden=true,3300)}
const url=new URL(location.href),roomArg=url.searchParams.get('g'),joinToken=new URLSearchParams(url.hash.slice(1)).get('i'),teamArg=url.searchParams.get('t')==='1'
const query=url.searchParams
app.classList.add('nextUI','club')
const appURL=new URL('./',location.href).pathname
let joining=Boolean(roomArg&&joinToken)
const prefix='pe.friends.v1.'
function store(k,v){localStorage.setItem(prefix+k,JSON.stringify(v))}
function get(k,f){return JSON.parse(localStorage.getItem(prefix+k)||'null')??f}
function remember(){
  saved[R.id]=member(me).nick;last=R.id;store('rooms',saved);store('last',last)
}
function clearURL(){history.replaceState({},'',appURL);joining=false}
async function net(op,data={}){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),14000)
  try{
    const resp=await fetch(API_BASE+'/api',{method:'POST',cache:'no-store',credentials:'omit',headers:{'Content-Type':'application/json','X-PE-Device':device},body:JSON.stringify({op,room:R?.id,...data}),signal:controller.signal})
    const res=await resp.json().catch(()=>null)
    if(!res||!resp.ok||(!res.room&&!res.unchanged&&!res.left))throw Object.assign(new Error(res?.error||'연결이 불안정해요. 새로고침 후 확인해 주세요.'),{status:resp.status})
    return res
  }catch(e){if(e.status)throw e;throw Error('연결을 확인한 뒤 새로고침해 주세요. 처리 여부를 먼저 확인하세요.')}
  finally{clearTimeout(timer)}
}
function adopt(data){
  offset=data.serverNow-Date.now();lastSync=Date.now();online=true
  if(!data.unchanged){R=data.room;me=data.me;rev=data.rev;remember()}
}
function dismiss(){sheet.close();sheet.innerHTML='';modalType=modalId='';if((feedChanged||redrawLater)&&R){feedChanged=false;render()}}
function panel(title,html,type='',id=''){
  modalType=type;modalId=id
  sheet.innerHTML=`<div class="sheetTop"><h2 id="sheetTitle">${esc(title)}</h2>${iconBtn('dismiss','close','닫기')}</div><div class="sheetBody">${html}<p class="error dialog-error" role="alert" hidden></p></div>`
  sheet.setAttribute('aria-labelledby','sheetTitle')
  if(!sheet.open)sheet.showModal()
  sheet.scrollTop=0
}
sheet.addEventListener('cancel',e=>{e.preventDefault();if(!saving)dismiss()})
sheet.addEventListener('click',e=>{if(e.target===sheet&&!saving){const r=sheet.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right)dismiss()}})
function showError(msg){
  const target=sheet.open?sheet.querySelector('.error'):app.querySelector('.error')
  if(target){target.textContent=msg;target.hidden=false;target.scrollIntoView({block:'nearest'})}else notify(msg)
}
async function send(op,data={},after,keep=false){
  if(saving)return
  saving=true;seq++;document.body.classList.add('saving')
  try{
    const r=await net(op,data)
    if(r.left){delete saved[R.id];store('rooms',saved);store('last',Object.keys(saved)[0]||'');location.replace(appURL);return}
    adopt(r)
    if(!keep)dismiss()
    render()
    if(after)after(r)
    return true
  }catch(e){showError(e.message);if(e.status===409)setTimeout(()=>sync(),200);return false}
  finally{saving=false;document.body.classList.remove('saving')}
}
function status(){
  const el=$('#syncState')
  if(el)el.textContent=online?'동기화 '+new Date(lastSync).toTimeString().slice(0,5):'오프라인 · 다시 연결'
}
async function sync(force=false){
  if(!R||joining||saving||syncing||document.hidden||document.querySelector("dialog[open]:not(#sheet)"))return
  syncing=true;const marker=seq
  try{
    const d=await net('state',{rev,room:R.id});if(marker!==seq)return
    const old=modalType==='match'?match(modalId):null
    adopt(d)
    const changed=!d.unchanged||!desk||now()>=desk.nextTime
    if(changed||force){
      // Do not replace a search field while composing a Korean name.
      if(editingSearch&&document.activeElement?.matches?.('[data-search]'))redrawLater=true
      else render()
      if(old&&sheet.open&&(!match(modalId)||old.version!==match(modalId)?.version||force||old.stage==='accepted'&&now()>=old.when||old.stage==='pending'&&now()>old.when+3600000))detail(old.id)
      else if(modalType==='link'&&sheet.open&&!R.invites.some(i=>i.id===currentInvite)){dismiss();notify('초대 링크가 사용되었거나 만료됐어요.')}
      else if(sheet.open)feedChanged=true
    }
    if(force)notify('최신 상태로 확인했어요.')
  }catch(e){if(marker===seq){online=false;if(force)showError(e.message)}}
  finally{syncing=false;status()}
}
function welcome(){
 app.classList.toggle('onHome',false)
 const first=view==='profileCard'&&!joining&&!last
 app.innerHTML=first?firstCard():onboarding({joining,teamArg,last})
 if(first)bindFirstCard(app)
 mountWelcome()
 window.scrollTo(0,0)
}
function gate(title,msg){
 app.innerHTML=`<div class="pad">${wordmark}${empty('teams',title,msg,btn('back','시작 화면으로','btn dark'))}</div>`
}
async function boot(){
  if(!joining){
    const page=query.get('view')
    view=page==='card'?'profileCard':page==='album'?'album':page==='records'?'collections':'home'
  }
  try{
    saved=get('rooms',{});last=get('last','');device=get('key','')
    if(!device){device=[...crypto.getRandomValues(new Uint8Array(32))].map(n=>n.toString(16).padStart(2,'0')).join('');store('key',device)}
  }catch{app.innerHTML='<div class="pad">저장 공간을 사용할 수 없어요. 일반 브라우저에서 링크를 다시 열어 주세요.</div>';return}
  if(roomArg&&!joinToken&&!saved[roomArg])return gate('초대 주소가 잘렸어요','친구가 보낸 링크 전체를 복사해서 다시 열어 주세요.')
  const target=roomArg||last
  if(!target||joining&&!saved[target])return welcome()
  try{
    const d=await net('state',{room:target});adopt(d);clearURL();render()
    if(joinToken&&teamArg&&!myTeam())panel('팀 초대','<p>지금 모임의 친구가 팀 가입을 제안했어요. 이 계정으로 참여할까요?</p>'+btn('joinKnown','팀 가입하기','btn red wide'))
    else if(joinToken)notify('이미 참여한 모임이에요.')
  }catch(e){
    if([403,404].includes(e.status)){
      delete saved[target];store('rooms',saved)
      if(target===last){last=Object.keys(saved)[0]||'';store('last',last)}
      if(joining)return welcome()
      // A card link never invites someone into the sender's room.
      if(view==='profileCard'&&!roomArg&&!joinToken){
        if(!last)return welcome()
        return gate('이전 모임을 열 수 없어요','시작 화면에서 다른 모임의 내 명패를 확인해 주세요.')
      }
      return gate('모임을 찾을 수 없어요',e.message)
    }
    app.innerHTML=`<div class="pad">${empty('sync','연결을 확인해 주세요',e.message,btn('reload','다시 연결','btn dark'))}</div>`
  }
}
// The date is transient. A normal tab change ends the partner selection flow.
let choosing=null
function go(v,context=null){
 choosing=context
 if(sheet.open)dismiss()
 view=v
 if(view==='friends'||view==='teams')roomTab=view
 editingSearch=false
 filter='all';archiveLimit=10;guideOpen=false;rosterOpen=false
 if(view==='calendar'){cursor=undefined;expanded=false;calDate='';calMonth=monthKey(now());calKind='all'}
 if(view==='records'||!inHistory(view)){historyKind='all';recordLimit=12;selectedMonth='';termsByPage.records=''}
 if(Object.hasOwn(termsByPage,v))termsByPage[v]=''
 render()
 window.scrollTo(0,0)
}
function book(){
 return {roomId:R.id,user:member(me),myName:member(me).nick,team:myTeam(),era:eraFor(R.matches,me,now()),members:R.members,records:desk.records,blocked:R.blocked}
}
pages.profileCard=()=>cardPage(book())
function pageFooter(){
 return '<div class="sync"><button data-cmd="sync">'+icon('sync',15)+' <span id="syncState"></span></button></div>'
}
function render(){
 if(!R)return
 const focus=document.activeElement
 const activeControl=focus?.matches?.('#app button:focus')?focus.dataset:null
 stopWelcome()
 redrawLater=false
 desk=organize(R.matches,me,now())
 const b=book()
 let pin=''
 try{pin=get('pin.'+R.id+'.'+me,'')}catch{}
 story=makeStory(b.era,me,member,pin,desk.answer.find(m=>m.kind==='solo'&&m.stage==='reported'&&m.completed>0),b)
 const current=view==='teams'?'friends':inHistory(view)?'records':view
 const count=desk.answer.length
 const tools=btn('profileCard','내 명패','jumpPass')+'<button class="profileBtn" aria-label="내 사진과 프로필" data-cmd="profile">'+avatar(member(me),'tiny')+'</button>'
 const header='<header class="top"><button data-cmd="home">'+wordmark+'</button><div class="tools">'+tools+'</div></header>'
 app.classList.toggle('onHome',view==='home')
 const nav=Object.entries(ids).map(([k,v])=>{
   const badge=k==='inbox'&&count?'<b aria-hidden="true">'+(count>99?'99+':count)+'</b>':''
   return '<button '+(badge?'aria-label="신청함, 내 차례 '+count+'건" ':'')+'data-cmd="'+(k==='friends'?'clubTab':k)+'" '+(current===k?'aria-current="page"':'')+'><span>'+icon(k,23)+badge+'</span>'+v+'</button>'
 }).join('')
 const preview=view==='collections'?albumPreview(b):null
 app.innerHTML=header+'<section class="page" data-view="'+view+'">'+pages[view](b,preview)+pageFooter()+'</section><nav aria-label="주요 메뉴">'+nav+'</nav>'
 if(preview)preview.mount(app.querySelector('.collectionTile[data-id=album] .collectionCover'))
 if(view==='profileCard')mountCard(book(),render)
 if(view==='album')mountAlbum(book(),render)
 if(activeControl&&['filter','historyFilter','calKind','prevMonth','nextMonth','thisMonth','pickDay','weekBack','weekNext','todayWeek','chooseDate','expandDates','roster','guide','roomTab','compare'].includes(activeControl.cmd)){
   const target=Array.from(app.querySelectorAll('button[data-cmd]')).find(b=>b.dataset.cmd===activeControl.cmd&&b.dataset.id===activeControl.id)
   target?.focus({preventScroll:true})
 }
 status()
}
function invitation(teamId=''){
 send('invite',{team:teamId||null},d=>{
   invLink=location.origin+appURL+'?g='+R.id+(teamId?'&t=1':'')+'#i='+d.token
   currentInvite=d.inviteId
   panel(teamId?'내 팀으로 초대':'친구 모임에 초대',`<div class="inviteInfo">${inviteQR(invLink)}<h3>${teamId?esc(team(teamId).name)+' 팀에 바로 가입해요':'친구도 따로 팀을 만들 수 있어요'}</h3><p>친구 한 명에게만 보내세요. 먼저 수락한 한 명이 들어오며, 링크는 24시간 뒤 만료돼요.</p></div>
   ${btn('share',icon('share')+'공유하기 · 카카오톡 선택','btn red wide')}
   ${btn('copy',icon('copy')+'초대 링크 복사','btn soft wide')}
   <input id="inviteText" aria-label="초대 링크" readonly value="${esc(invLink)}">
   ${btn('revoke','이 링크 취소하기','quiet wide',currentInvite)}`,'link')
 })
}
async function copy(){
 const el=$('#inviteText')
 try{await navigator.clipboard.writeText(invLink);notify('복사했어요. 친구 카톡에 붙여 넣어 주세요.');el.select()}
 catch{el.focus();el.select();el.setSelectionRange(0,el.value.length);if(document.execCommand('copy'))notify('링크를 복사했어요.');else showError('선택된 주소를 길게 눌러 복사해 주세요.')}
}
function openInvites(){
 const links=R.invites.filter(i=>i.expires>now())
 panel('초대 링크 관리',muted('사용했거나 만료된 링크는 사라져요. 새 친구마다 별도 링크가 필요해요.')+links.map(i=>`<div class="line"><div class="grow"><b>${i.team?'팀 초대':'모임 초대'}</b><small>${date(i.expires)} 만료</small></div>${btn('revoke','취소','smallBtn',i.id)}</div>`).join('')+(links.length?'':muted('아직 사용 가능한 링크가 없어요.'))+(view==='teams'&&myTeam()?btn('teamInvite','팀 초대 링크 만들기','btn red wide'):btn('invite','새 친구 초대','btn red wide')))
}
function profile(){
 panel('내 프로필',`<button class="photoEdit" data-cmd="photo">${avatar(member(me),'large')}<span>${icon('cam',19)}</span></button>
 <form data-form="profile">${input('nick','닉네임',member(me).nick)}${submit('이름 저장')}</form>
 ${muted('프로필은 이 모임에만 보여요. 휴대폰이나 브라우저를 바꾸거나 저장 정보를 지우면 새 초대가 필요해요.')}
 ${btn('profileCard','내 명패','setting')}
 ${btn('invites','초대 링크 관리','setting')}
 ${btn('switch','모임 전환 · 새 모임 만들기','setting')}
 ${btn('leave','이 모임 나가기','setting danger')}`,'profile')
}
function listing(){
 panel('내 모임',Object.entries(saved).map(([id,nick])=>btn('switchTo',esc(nick)+' · '+id.slice(-5).toUpperCase()+(id===R.id?'　현재 모임':''),'setting',id)).join('')+btn('newRoom','다른 모임 만들기','btn red wide'))
}
const friends=()=>R.members.filter(m=>m.id!==me)
const friendLine=o=>{
 const t=R.teams.find(a=>a.members.includes(o.id)),b=R.blocked.includes(o.id),pending=active().find(m=>!m.watch&&m.kind==='solo'&&friend(m)?.id===o.id)
 return `<div class="line"><button class="person grow" data-cmd="person" data-id="${esc(o.id)}">${avatar(o)}<span><strong>${esc(o.nick)}</strong><small>${b?'차단됨':esc(t?.name||'개인')}</small></span></button>${b?btn('unblock','차단 해제','smallBtn',o.id):pending?btn('detail',pending.stage==='accepted'?'일정 보기':pending.stage==='pending'?'신청 보기':'결과 보기','smallBtn',pending.id):btn('solo','스파링 신청','smallBtn hot',o.id)}</div>`
}
function poster(m,compact=false){
 const side=(code,name,tid)=>`<div>${tid?crest(tid,'large'):avatar(member(code),'large')}<b>${esc(name)}</b>${tid&&member(code)?'<small>'+esc(member(code).nick)+'</small>':''}</div>`
 return `<div class="fight ${compact?'mini':''}"><div class="kicker"><i></i>${m.kind==='team'?'TEAM':'FRIEND'} SPARRING</div>
 <div class="pair">${side(m.from,m.home,m.homeTeam)}<em>VS</em>${side(m.to,m.away,m.awayTeam)}</div>
 <div class="pdate">${date(m.when)} · ${m.rounds}R</div></div>`
}
const row=m=>`<button class="line match" data-cmd="detail" data-id="${m.id}">${headshot(m)}
 <span class="grow"><small>${category(m)} · ${date(m.when)}</small><b>${esc(m.home)} <em>vs</em> ${esc(m.away)}</b></span><span class="tag ${waiting(m)||m.stage==='final'?'hot':''}">${m.stage==='final'?resultText(m):label(m)}</span></button>`
const tabs=(list,fn,cur)=>'<div class="filters">'+list.map(([k,v])=>'<button type="button" data-cmd="'+fn+'" data-id="'+k+'" aria-pressed="'+(cur===k)+'" class="'+(cur===k?'selected':'')+'">'+v+'</button>').join('')+'</div>'
const kindTabs=[['all','전체'],['solo','개인'],['team','팀 교류']]
const qty=(n,unit='건')=>'<span class="qty">'+n+unit+'</span>'
const filterKind=(list,kind)=>list.filter(m=>kind==='all'||kind===m.kind)
const smallEmpty=(symbol,txt)=>'<div class="compactEmpty">'+icon(symbol,20)+'<span>'+txt+'</span></div>'
const listRows=items=>'<div class="lines">'+items.map(row).join('')+'</div>'
function weekBar(){
 const at=now(),first=weekStart(at)
 const days=Array.from({length:7},(_,i)=>{
   const d=first+i*day,key=dayKey(d),count=desk.schedule.filter(m=>dayKey(m.when)===key).length
   const today=key===dayKey(at)
   return '<button data-cmd="day" data-id="'+key+'" aria-label="'+shortDate(d)+(today?' 오늘':'')+' 확정 일정 '+count+'건" '+(today?'aria-current="date"':'')+'><span>'+dayName(d)+'</span><b>'+Number(key.slice(-2))+'</b>'+(count?'<i></i>':'')+'</button>'
 }).join('')
 return '<div class="week">'+days+'</div>'
}
pages.home=b=>{
 const peers=friends().filter(o=>!R.blocked.includes(o.id))
 const opponent=m=>{
   const home=isHome(m)
   const nick=home?m.away:m.home
   return m.kind==='team'?{id:home?m.awayTeam:m.homeTeam,nick}:{...friend(m),nick}
 }
 const main=homeAgenda({desk,at:now(),peers,opponent})
 const week='<section class="peWeek">'+sub('이번 주',btn('calendar','전체 일정','quiet'))+weekBar()+'</section>'
 const recent=desk.records.filter(m=>m.id!==story.homeMomentId).slice(0,2)
 const latest=sub('최근 기록',btn('history','전체 기록','quiet'))+
   story.homeMoment()+(recent.length?listRows(recent):desk.records.length?'':smallEmpty('records','아직 확정된 기록이 없어요.'))
 return homeCover({owner:b.user,team:b.team,era:b.era})+
   '<div class="peBody">'+main+week+homeFriends(peers)+latest+'</div>'
}
function calendarHeader(label,month){
 const prev=month?'prevMonth':'weekBack',next=month?'nextMonth':'weekNext',period=month?'달':'주'
 const toggle=btn('expandDates',icon('calendar',17)+(month?'주간':'월간'),'dateToggle')
 return '<div class="dateToolbar"><div>'+iconBtn(prev,'prev','이전 '+period)+'<b>'+label+'</b>'+iconBtn(next,'next','다음 '+period)+'</div>'+
  '<div>'+btn(month?'thisMonth':'todayWeek','오늘','todayLink')+toggle+'</div></div>'
}
function calendarGrid(){
 const start=midnight(calMonth+'-01'),end=midnight(monthShift(calMonth,1)+'-01'),today=dayKey(now())
 const counts=new Map()
 for(const m of filterKind(desk.schedule,calKind)){
   const k=dayKey(m.when);counts.set(k,(counts.get(k)||0)+1)
 }
 let cells=Array.from('월화수목금토일',s=>'<small>'+s+'</small>').join('')+'<span></span>'.repeat((weekday(start)+6)%7)
 for(let t=start;t<end;t+=day){
    const key=dayKey(t),count=counts.get(key)||0
    cells+='<button data-cmd="pickDay" data-id="'+key+'" aria-label="'+shortDate(t)+' 확정 일정 '+count+'건" aria-pressed="'+(calDate===key)+'" '+(key===today?'aria-current="date"':'')+'><b>'+Number(key.slice(-2))+'</b>'+(count?'<i></i>':'')+'</button>'
 }
 return '<div class="monthGrid">'+cells+'</div>'
}
const fold=(cmd,txt,expanded,body)=>'<div class="fold"><button type="button" data-cmd="'+cmd+'" aria-expanded="'+expanded+'">'+txt+icon('fold',18)+'</button>'+(expanded?body:'')+'</div>'
const inviteHelp=()=>fold('guide',icon('info',19)+'초대 방법',guideOpen,
  '<ol><li>친구 초대를 누르고 카카오톡으로 링크를 보내세요.</li><li>링크 하나로 한 명만 참여할 수 있고 24시간 뒤 만료돼요.</li><li>친구가 들어오면 이름 옆에서 스파링을 신청하세요.</li></ol>')
const searchField=(hint)=>'<label class="finder">'+icon('find',19)+'<input type="search" aria-label="'+hint+'" placeholder="'+hint+'" value="'+esc(termsByPage[view])+'" autocomplete="off" maxlength="48" data-search></label>'
const norm=value=>String(value||'').normalize('NFC').toLowerCase().replace(/\s+/gu,'')
function includesTerm(...values){
 const q=norm(termsByPage[view])
 return !q||values.some(v=>norm(v).includes(q))
}
const noResults=()=>smallEmpty('find','검색 결과가 없어요.')+btn('clearQuery','검색 지우기','quiet wide')
function friendResults(){
 return renderContacts({friends:friends(),query:termsByPage.friends,teamOf:o=>R.teams.find(t=>t.members.includes(o.id)),row:friendLine,blocked:R.blocked})||noResults()
}
function rivalsList(){
 const t=myTeam(),available=t?.owner===me&&Boolean(t)
 const others=R.teams.filter(r=>r!==t&&includesTerm(r.name,...r.members.map(id=>member(id)?.nick)))
 if(!others.length&&termsByPage.teams)return noResults()
 if(!others.length)return smallEmpty('teams','다른 팀이 없어요.')
 return sub('다른 팀'+qty(others.length,'팀'))+'<div class="lines">'+others.map(r=>{
   const pending=active().find(m=>m.kind==='team'&&!m.watch&&[m.homeTeam,m.awayTeam].includes(r.id))
   const action=!available?'':pending?btn('detail','상세 보기','smallBtn',pending.id):
    R.blocked.includes(r.owner)?'<small>차단됨</small>':btn('teamRequest','교류 신청','smallBtn hot',r.owner)
   return '<div class="line">'+crest(r.id)+'<div class="grow"><b>'+esc(r.name)+'</b><small>'+esc(member(r.owner)?.nick)+' · '+r.members.length+'명</small></div>'+action+'</div>'
 }).join('')+'</div>'
}
const dayLabel=t=>dayKey(t)===dayKey(now())?'오늘':dayKey(t)===dayKey(now()+day)?'내일':shortDate(t).replace('요일','')
const hhmm=t=>kst(t).slice(11)
const pane=x=>'<div class="clubPage">'+x+'</div>'
const cap=(name,subtitle,pic,action='')=>'<section class="masthead photo-'+pic+'"><div><h1>'+name+'</h1><p>'+subtitle+'</p>'+action+'</div></section>'
const switcher=(choices,cmd,key)=>'<div class="switchLine">'+tabs(choices,cmd,key)+'</div>'
function sectionHead(title,description,art,button){
 return '<section class="masthead taskHead photo-'+art+'"><div><h1>'+title+'</h1>'+button+'<p>'+description+'</p></div></section>'
}
const createMatch=()=>btn('choosePartner',icon('plus',18)+'스파링 신청','primaryMini')
function choosePartner(){
 const date=view==='calendar'?calDate:''
 if(date&&(date<dayKey(now())||date>dayKey(now()+59*day))){
   notify('오늘부터 '+shortDate(now()+59*day)+'까지 신청할 수 있어요.')
   return
 }
 go(view==='calendar'&&calKind==='team'?'teams':'friends',{from:view,date,filter,archiveLimit})
}
function returnToList(){
 if(!choosing)return
 const back=choosing
 choosing=null
 view=back.from;filter=back.filter;archiveLimit=back.archiveLimit
 editingSearch=false;rosterOpen=guideOpen=false
 render();window.scrollTo(0,0)
 app.querySelector('[data-cmd=choosePartner]')?.focus({preventScroll:true})
}
const place=m=>m.venue&&!m.watch?' · '+esc(m.venue):''
// A past participant may have changed teams. Spectators have team IDs only.
const isHome=m=>m.watch?myTeam()?.id===m.homeTeam:me===m.from
const matchName=m=>isHome(m)?m.away:m.home
const headshot=m=>m.kind==='team'?crest(isHome(m)?m.awayTeam:m.homeTeam):avatar(friend(m))
const unit=m=>m.kind==='team'?'팀':'개인'
const smartName=m=>esc(matchName(m))
const clockRow=m=>btn('detail',
 '<span class="hour">'+hhmm(m.when)+'</span><span class="scheduleLine"></span>'+
 '<span class="gig grow"><b>'+smartName(m)+'</b><small>'+unit(m)+' · '+m.rounds+'R'+place(m)+'</small></span>'+
 (m.when<=now()&&!m.watch?'<span class="pill alert">결과 입력</span>':headshot(m))+icon('next',15),'itinerary',m.id)
let expanded=false
function stepWeek(n){
 const t=(cursor??monday(now()))+n*7*day
 if(monthKey(t)<'1900-01'||monthKey(t+6*day)>'2200-12')return
 cursor=t;calDate='';calMonth=monthKey(cursor+3*day);render()
}
function oneDay(k,force=false){
 cursor=monday(midnight(k))
 calMonth=k.slice(0,7)
 calDate=!force&&calDate===k?'':k
 render()
}
function expandDates(){
 expanded=!expanded
 if(expanded)calMonth=monthKey(calDate?midnight(calDate):cursor==null||cursor===monday(now())?now():cursor+3*day)
 else cursor=monday(calDate?midnight(calDate):calMonth===monthKey(now())?now():midnight(calMonth+'-01'))
 render()
 const bar=app.querySelector('.weekShell')
 if(bar&&bar.getBoundingClientRect().top<0)bar.scrollIntoView({block:'start'})
}

const monday=t=>weekStart(t)
let cursor
function compactWeek(){
 const start=cursor??monday(now())
 const first=monthKey(start),last=monthKey(start+6*day)
 const capMonth=first===last?monthName(first):Number(first.slice(-2))+'월 – '+Number(last.slice(-2))+'월'
 const choices=Array.from({length:7},(_,i)=>{
  const d=start+i*day, key=dayKey(d),today=key===dayKey(now())
  const n=filterKind(desk.schedule,calKind).filter(m=>dayKey(m.when)===key).length
  return '<button data-cmd="chooseDate" data-id="'+key+'" aria-label="'+shortDate(d)+(today?' 오늘':'')+' 확정 일정 '+n+'건" aria-pressed="'+(key===calDate)+'" '+(today?'aria-current="date"':'')+'><span>'+(today?'오늘':dayName(d))+'</span><b>'+Number(key.slice(-2))+'</b>'+(n?'<i></i>':'')+'</button>'
 }).join('')
 return calendarHeader(capMonth,false)+'<div class="peWeek"><div class="week">'+choices+'</div></div>'
}
function plannedDays(){
 const subset=filterKind(desk.schedule,calKind)
 const items=subset.filter(m=>calDate?dayKey(m.when)===calDate:expanded?monthKey(m.when)===calMonth:cursor!=null?weekStart(m.when)===cursor:true)
 const counts=items.length
 const title=calDate?shortDate(midnight(calDate)):expanded?Number(calMonth.slice(-2))+'월 일정':cursor!=null?'주간 일정':'전체 일정'
 const limited=calDate||expanded||cursor!=null||calKind!=='all'
 const section=sub(title+qty(counts),limited?btn('resetDates',icon('sync',15)+'전체 보기','quiet dateReset'):'')
 const group=list=>grouped(list,m=>dayKey(m.when)).map(([key,rows])=>
 (calDate?'':'<h3 class="dayHeader">'+dayLabel(midnight(key))+(['오늘','내일'].includes(dayLabel(midnight(key)))?' <span>'+shortDate(midnight(key))+'</span>':'')+'</h3>')+rows.map(clockRow).join('')).join('')
 const at=now()
 const waitingList=items.filter(m=>m.when<=at).reverse()
 const upcoming=items.filter(m=>m.when>at)
 const content=items.length?group(upcoming)+(waitingList.length?'<h3 class="dayHeader past">지난 일정 · 결과 대기</h3>'+group(waitingList):''):
  empty('calendar',calDate?'이날은 확정된 일정이 없어요':'확정된 일정이 없어요',
   limited?'다른 날짜나 종류의 일정도 확인해 보세요.':'상대가 스파링 신청을 수락하면 여기에 표시돼요.',
   limited?'':desk.answer.length+desk.sent.length?btn('inbox','신청함 보기','btn soft'):'')
 return section+tabs(kindTabs,'calKind',calKind)+content
}
pages.calendar=()=>{
 const m=desk.schedule.find(m=>m.when>now())
 const title=calDate?shortDate(midnight(calDate))+' 선택 중':m?'다음 약속　'+dayLabel(m.when)+' '+hhmm(m.when):'예정된 약속이 없어요'
 const header=sectionHead('일정',title,'gym',createMatch())
 const week=expanded?calendarHeader(monthName(calMonth),true)+calendarGrid():compactWeek()
 return header+pane('<div class="weekShell">'+week+'</div>'+plannedDays())
}
function inboxLine(m){
 const mine=waiting(m)
 let action=label(m)
 if(m.stage==='pending'&&mine)action=now()>m.when+3600000?'시간 재조율':m.counter?'변경 확인':'답장하기'
 if(m.stage==='cancelled')action='취소·거절'
 if(m.stage==='disputed'&&mine)action='결과 수정'
 const info=dayLabel(m.when)+' '+hhmm(m.when)+' · '+m.rounds+'R'
 return btn('detail',headshot(m)+'<span class="grow"><b>'+smartName(m)+'</b><small>'+unit(m)+' · '+info+'</small></span>'+
   '<span class="pill '+(mine?'alert':'')+'">'+esc(action)+'</span>'+icon('next',15),'requestLine',m.id)
}
pages.inbox=()=>{
 const {answer,sent,cancelled}=desk
 const choices=[['all','진행 중'],['my','내 차례'],['sent','답장 대기'],['closed','취소·거절']]
 const segment=(label,rows,total=rows.length)=>rows.length?'<section class="requests">'+sub(label+qty(total))+rows.map(inboxLine).join('')+'</section>':''
 let lines=''
 if(filter==='closed'){
  lines=segment('취소·거절',cancelled.slice(0,archiveLimit),cancelled.length)
  if(cancelled.length>archiveLimit)lines+=btn('moreArchive','이전 내역 더 보기','quiet wide')
 }else{
  if(filter!=='sent')lines+=segment('내 차례',answer)
  if(filter!=='my')lines+=segment('상대 답장 대기',sent)
 }
 const summary=answer.length||sent.length?'내 차례 '+answer.length+'건　·　답장 대기 '+sent.length+'건':'진행 중인 신청이 없어요'
 const msg={all:'새로운 신청이 없어요',my:'지금 답할 신청이 없어요',sent:'기다리는 답장이 없어요',closed:'취소하거나 거절한 신청이 없어요'}
 const none=empty('inbox',msg[filter],filter==='all'?'수락한 약속은 일정에서 확인할 수 있어요.':'',filter==='all'?btn('calendar','일정 보기','btn soft'):btn('filter','진행 중인 신청 보기','btn soft','all'))
 return sectionHead('신청함',summary,'gloves',createMatch())+pane(switcher(choices,'filter',filter)+(lines||none))
}
function groupSwitcher(){
 const count=R.invites.filter(i=>i.expires>now()).length
 const manage=btn('invites','초대 관리'+(count?'<b>'+count+'</b>':'')+icon('next',15),'inviteManager')
 return '<div class="groupToolbar">'+switcher([['friends','친구'],['teams','팀']],'roomTab',view)+manage+'</div>'
}
function roomHero(){
 const team=myTeam(),n=friends().filter(p=>!R.blocked.includes(p.id)).length
 const action=view==='teams'?team?btn('teamInvite',icon('invite',18)+'팀 초대','primaryMini'):btn('makeTeam',icon('plus',18)+'팀 만들기','primaryMini'):btn('invite',icon('invite',18)+'친구 초대','primaryMini')
 const summary='친구 '+n+'명　·　팀 '+R.teams.length+'개'
 const back=choosing?btn('returnToList',icon('prev',18)+(choosing.from==='calendar'?'일정':'신청함')+'으로','returnList'):''
 const hint=choosing?(choosing.date?shortDate(midnight(choosing.date))+' · ':'')+(view==='teams'?'상대 팀을 선택하세요':'상대를 선택하세요'):summary
 return sectionHead(choosing?'스파링 신청':'모임',hint,view==='teams'?'team':'friends',back||action)
}
const contactsPlus=()=>{
 const pinned=book().era.people.filter(p=>member(p.id)&&!R.blocked.includes(p.id)).sort((a,b)=>b.events.length-a.events.length).slice(0,5)
 const top=pinned.length&&friends().length>5&&!termsByPage.friends&&!choosing?'<div class="topPals">'+sub('자주 만난 친구')+'<div class="pePeers">'+pinned.map(o=>btn('person',avatar(member(o.id))+'<span>'+esc(member(o.id).nick)+'</span>','pePeer',o.id)).join('')+'</div></div>':''
 return top+friendResults()
}
pages.friends=()=>{
 return roomHero()+pane(groupSwitcher()+(friends().length?
  (friends().length>5||termsByPage.friends?searchField('이름, 초성 또는 팀 검색'):'')+'<div id="matchesFound">'+contactsPlus()+'</div>':
  empty('friends','아직 친구가 없어요','친구에게 초대 링크를 보내면 함께 스파링을 신청할 수 있어요.'))+
  (choosing?btn('invite',icon('invite',19)+'친구 초대','btn soft wide'):'')+
  '<div class="secondaryTools">'+inviteHelp()+'</div>')
}
pages.teams=()=>{
 const t=myTeam(),others=R.teams.filter(x=>x!==t)
 const mine=t?'<div class="squadHead">'+crest(t.id,'large')+'<div class="grow"><small>내 팀 · '+(t.owner===me?'대표':'팀원')+'</small><h2>'+esc(t.name)+'</h2></div>'+btn('teamRecords','팀 기록'+icon('next',15),'smallBtn')+'</div>'+
  fold('roster','팀원 '+t.members.length+'명',rosterOpen,t.members.map((id,i)=>'<div class="line"><em class="num">'+String(i+1).padStart(2,'0')+'</em>'+avatar(member(id))+'<strong class="grow">'+esc(member(id)?.nick)+(id===me?' · 나':'')+(id===t.owner?' · 대표':'')+'</strong></div>').join('')):empty('teams','아직 소속 팀이 없어요','팀을 만들거나 친구가 보낸 초대로 참여하세요.')
 const role=t&&t.owner!==me?'<p class="teamRule">'+icon('info',17)+'<span>팀 교류는 대표 '+esc(member(t.owner)?.nick)+' 님이 신청할 수 있어요.</span></p>':''
 const setup=choosing&&!t?btn('makeTeam',icon('plus',18)+'팀 만들기','btn soft wide'):''
 return roomHero()+pane(groupSwitcher()+mine+role+setup+
  (others.length>5||termsByPage.teams?searchField('팀 이름 또는 팀원 검색'):'')+'<div id="matchesFound">'+rivalsList()+'</div>'+(t?btn('leaveTeam','팀 나가기','quiet wide'):''))
}

// Keep search, month and pagination while browsing the four collections.
function historySwitch(k){
 if(!Object.hasOwn(historySections,k))return
 if(k==='records'&&inHistory(view)){
  view='records';render();window.scrollTo(0,0)
 }else go(k)
}
function historyHero(){
 const records=desk.records
 let pinned=''
 try{pinned=get('pin.'+R.id+'.'+me,'')}catch{}
 const chosen=pinned&&pinned===story.homeMomentId&&records.find(m=>m.id===pinned)
 const recent=chosen||records[0]
 const action=recent?btn('detail',icon('book',17)+(chosen?'대표 장면':'최근 기록 보기'),'primaryMini',recent.id):btn('friends',icon('friends',17)+'친구 보기','primaryMini')
 const summary=records.length?'개인 '+filterKind(records,'solo').length+'건　·　팀 교류 '+filterKind(records,'team').length+'건':'두 사람이 확인한 스파링 기록'
 return cap('기록',summary,'history',action)
}
const historyPeople=b=>b.era.people.filter(p=>!b.blocked.includes(p.id))
pages.collections=(b,preview)=>{
 const people=historyPeople(b)
 const portraits=people.map(p=>member(p.id)).filter(Boolean).slice(0,3)
 const faces=portraits.length?'<span class="collectionFaces">'+portraits.map(p=>avatar(p)).join('')+'</span>':''
 const tile=(id,symbol,count,art='')=>btn('historyPart',
  '<span class="collectionCover" aria-hidden="true">'+art+icon(symbol,22)+'</span>'+
  '<span class="collectionCaption"><b>'+historySections[id]+'</b><small>'+count+'</small></span>',
  'collectionTile',id)
 return historyHero()+pane('<section class="collectionGrid" aria-label="기록 모아보기">'+
   tile('records','records',b.records.length+'건')+
   tile('album','cam',preview.count+'개')+
   tile('story','book',story.momentCount+'개')+
   tile('people','friends',people.length+'명',faces)+'</section>')
}
function historyShell(content){
 const pair=view==='pair'
 const back=btn(pair?'people':'records',icon('prev',18)+(pair?'친구별 기록':'기록 모아보기'),'collectionBack')
 return '<section class="masthead photo-history collectionHead"><div>'+back+'<h1>'+(pair?'둘의 기록':historySections[view])+'</h1></div></section>'+pane(content)
}
function recordRow(m){
 const rounds=m.result==='none'?'–':esc(m.completed)+'R'
 const status=m.result==='stop'?'중단':m.result==='none'?'미진행':'완료'
 return btn('detail','<span class="stamp"><b>'+dayKey(m.when).slice(-2)+'</b><small>'+dayName(m.when)+'요일</small></span>'+headshot(m)+
  '<span class="grow"><b>'+smartName(m)+'</b><small>'+unit(m)+place(m)+'</small></span>'+
  '<span class="outcome"><b>'+rounds+'</b><small>'+status+'</small></span>'+icon('next',15),'rLine',m.id)
}
function archive(){
 const items=filterKind(desk.records,historyKind).filter(m=>
  (!selectedMonth||monthKey(m.when)===selectedMonth)&&includesTerm(m.home,m.away,m.watch?'':m.venue))
 if(!items.length)return smallEmpty('records','조건에 맞는 기록이 없어요.')+btn('clearArchive','전체 기록 보기','quiet wide')
 const groups=grouped(items.slice(0,recordLimit),m=>monthKey(m.when)).map(([k,rows])=>
  '<section class="rGroup">'+sub(monthName(k))+rows.map(recordRow).join('')+'</section>').join('')
 return '<div class="countNote" role="status">총 '+items.length+'건</div>'+groups+(recordLimit<items.length?btn('moreRecords','이전 기록 더 보기','btn soft wide'):'')
}
pages.records=()=>{
 const months=[...new Set(desk.records.map(m=>monthKey(m.when)))]
 if(!months.length)return historyShell(empty('records','아직 기록이 없어요','두 사람이 스파링 결과를 확인하면 여기에 남아요.'))
 if(selectedMonth&&!months.includes(selectedMonth))selectedMonth=''
 const picker='<label class="period"><select aria-label="기록 월 선택" data-month><option value="">모든 달</option>'+months.map(k=>'<option value="'+k+'" '+(selectedMonth===k?'selected':'')+'>'+monthName(k)+'</option>').join('')+'</select>'+icon('fold',16)+'</label>'
 return historyShell('<div class="historyLookup">'+searchField('이름, 팀, 체육관')+picker+'</div>'+tabs(kindTabs,'historyFilter',historyKind)+'<div id="matchesFound">'+archive()+'</div>')
}
pages.album=b=>historyShell(albumPage(b))
pages.story=()=>historyShell(story.story(reverseStory))
pages.people=b=>historyShell(story.people(historyPeople(b)))
pages.pair=()=>{
 const p=story.lookup.get(partnerId)
 return historyShell(p&&!R.blocked.includes(partnerId)?story.pair(p,reversePair):muted('확인할 기록이 없어요.'))
}
actions.clearArchive=()=>go('records')

function detail(id){
 const m=match(id);if(!m)return dismiss()
 const action=(cmd,title,cl='red')=>btn(cmd,title,'btn wide '+cl,id)
 let body=poster(m,true)+`<div class="line">${icon('calendar')}<b class="grow">${date(m.when)}</b><strong>${m.rounds}R</strong></div>`
 if(!m.watch&&m.venue)body+='<div class="line">'+icon('pin')+'<b>'+esc(m.venue)+'</b></div>'
 if(m.result&&m.stage!=='cancelled')body+='<div class="verdict"><small>'+(m.stage==='final'?'양쪽 확인 완료':'확정 전')+'</small><strong>'+resultText(m)+'</strong></div>'
 if(m.stage==='final'&&!m.watch&&m.kind==='solo'&&!R.blocked.includes(friend(m)?.id))body+=story.result(m,view!=='pair')
 if(m.watch)body+=muted('팀원에게는 약속 시간과 두 사람이 확인한 결과만 표시돼요.')
 else{
   if(m.stage==='pending'&&m.turn===me&&now()>m.when+3600000)body+=muted('신청 시간이 지났어요. 새 시간을 제안할 수 있어요.')+action('counter','다른 시간 제안')+action('cancel','거절하기','quiet')
   else if(m.stage==='pending')body+=m.turn===me?`<form data-form="accept" data-id="${id}" data-version="${m.version}">${terms}${submit('약속 수락')}</form>`+action('counter','다른 시간 제안','soft')+action('cancel','거절하기','quiet'):muted('상대방의 답장을 기다리고 있어요.')+action('cancel','신청 취소','soft')
   if(m.stage==='accepted')body+=(now()>=m.when?action('report','결과 입력'):muted('예약 시간이 되면 결과를 입력할 수 있어요.'))+action('cancel','약속 취소','soft')
   if(m.stage==='reported')body+=m.turn===me?action('confirm','이 결과로 확정')+action('dispute','수정 요청','soft'):muted('상대방이 확인하면 기록에 남아요.')
   if(m.stage==='disputed')body+=m.turn===me?action('report','결과 다시 입력'):muted('상대방에게 결과 수정을 요청했어요.')
   if(['disputed','reported'].includes(m.stage))body+=action('cancel','기록 취소','quiet')
   if(m.stage==='final'&&friend(m)&&!R.blocked.includes(friend(m).id)&&!active().some(x=>!x.watch&&x.kind===m.kind&&friend(x)?.id===friend(m).id)&&(!m.homeTeam||myTeam()?.owner===me&&R.teams.some(t=>t.owner===friend(m).id)))body+=action('rematch','다시 신청하기')
   if(active().some(x=>x.id===id))body+=muted('두 사람 모두 원할 때만 진행하세요. 취소해도 불이익은 없어요.')
 }
 panel(m.stage==='final'?'경기 결과':label(m),body,'match',id)
 const ok=sheet.querySelector('[data-cmd=confirm]');if(ok)ok.dataset.ver=m.version
}

function propose(to,kind,m){
 const peer=member(to);if(!peer)return notify('친구 목록을 다시 확인해 주세요.')
 const rival=R.teams.find(t=>t.owner===to),own=myTeam()
 if(kind==='team'&&(!rival||own?.owner!==me||rival===own))return notify('현재 팀 정보를 다시 확인해 주세요.')
 const title=kind==='team'?esc(own.name)+' vs '+esc(rival.name):esc(member(me).nick)+' vs '+esc(peer.nick)
 const at=now(),latest=at+59*day
 let initial=m?Math.min(latest,Math.max(m.when,at)+3600000):at+3600000
 if(!m&&choosing?.date){
   const date=choosing.date,start=midnight(date)
   if(date<dayKey(at)||start>latest)return notify('선택한 날짜를 일정에서 다시 확인해 주세요.')
   // Keep the existing one-hour default, bounded to the selected KST day.
   const suggested=start+(initial-midnight(dayKey(initial)))
   initial=Math.min(latest,Math.max(suggested,Math.min(initial,start+day-60000)))
 }
 const time=kst(initial)
 panel(m?'다른 시간 제안':category({kind})+' 신청',`<form data-form="request" data-id="${m?.id||''}" data-version="${m?.version||''}" data-to="${to}" data-kind="${kind}">
 <h3>${title}</h3>${kind==='team'?muted('대표 두 명의 1:1 교류예요. 팀원에게는 확정 일정과 결과가 보여요.'):''}
 ${input('venue','체육관 이름',m?.venue||get('venue',''),32,'예) 중앙 복싱장')}
 <label class="field">만날 시간 · 한국 시간<input type="datetime-local" name="when" required value="${time}" min="${kst(now())}" max="${kst(now()+59*86400000)}"></label>
 ${btn('now','지금 체육관에 있어요','smallBtn')}
 <fieldset><legend>라운드</legend><div class="choices">${[1,2,3,4,5,6].map(i=>`<label><input type="radio" name="rounds" value="${i}" ${i===(m?.rounds||3)?'checked':''}><span>${i}R</span></label>`).join('')}</div></fieldset>
 ${terms}${submit(m?'시간 변경 제안 보내기':'스파링 신청 보내기')}</form>`,'form')
}
function report(id){
 const m=match(id)
 panel('교류 결과 입력',`<form data-form="report" data-id="${id}" data-version="${m.version}"><h3>${esc(m.home)} vs ${esc(m.away)}</h3>
 ${muted('두 사람이 함께 확인한 라운드만 기록해요. 승패나 점수는 매기지 않아요.')}
 <fieldset><legend>진행 결과</legend><div class="choices">${[['done','완료'],['stop','중단'],['none','미진행']].map(([k,v])=>`<label><input type="radio" name="result" value="${k}" required><span>${v}</span></label>`).join('')}</div></fieldset>
 <fieldset id="partial" hidden><legend>끝낸 라운드</legend><div class="choices">${Array.from({length:m.rounds},(_,i)=>`<label><input type="radio" name="completed" value="${i}"><span>${i}R</span></label>`).join('')}</div></fieldset>
 ${submit('상대방에게 확인 요청')}</form>`)
}
function verify(title,msg,cmd,id=''){
 panel(title,muted(msg)+btn(cmd,title,'btn red wide',id)+btn('dismiss','돌아가기','btn soft wide'))
}
function react(op,id){
 const m=match(id)
 const v=op==='confirm'?sheet.querySelector('[data-cmd="confirm"]')?.dataset.ver:undefined
 if(!m||v&&v!==m.version){detail(id);return}
 send(op,{id,version:v||m.version},()=>{if(op==='confirm'){go('records');notify('두 사람이 확인한 결과를 기록에 남겼어요.')}else notify({cancel:'취소했어요.',revoke:'초대를 취소했어요.',dispute:'수정을 요청했어요.'}[op]||'처리했어요.')})
}
Object.assign(actions,{
 choosePartner,returnToList,historyPart:historySwitch,people:()=>go('people'),pairStory:id=>{partnerId=id;go('pair')},
 flipStory:()=>{reverseStory=!reverseStory;render()},flipPair:()=>{reversePair=!reversePair;render()},
 pinStory:id=>{try{const k='pin.'+R.id+'.'+me;store(k,get(k,'')===id?'':id);dismiss();go('home')}catch{notify('이 기기에 저장할 수 없어요.')}},
 profileCard:()=>go('profileCard'),album:()=>go('album'),manageCard:()=>manageCard(book()),
 ...Object.fromEntries(Object.keys(ids).map(k=>[k,()=>go(k)])),dismiss,
 records:()=>go('collections'),
 clubTab:()=>go(roomTab),teams:()=>go('teams'),roomTab:k=>go(k,choosing),
 toAnswer:()=>{go('inbox');filter='my';render()},
 showClosed:()=>{filter='closed';render();window.scrollTo(0,0)},
 guide:()=>{guideOpen=!guideOpen;render();const b=$('[data-cmd="guide"]');b?.focus({preventScroll:true});b?.closest('.fold')?.scrollIntoView({block:'nearest'})},
 roster:()=>{rosterOpen=!rosterOpen;render()},
 day:k=>{go('calendar');oneDay(k,true)},
 pickDay:oneDay,chooseDate:oneDay,expandDates,
 prevMonth:()=>changeMonth(-1),nextMonth:()=>changeMonth(1),
 thisMonth:()=>oneDay(dayKey(now()),true),todayWeek:()=>oneDay(dayKey(now()),true),
 resetDates:()=>{calKind='all';cursor=undefined;expanded=false;calDate='';calMonth=monthKey(now());render()},
 weekBack:()=>stepWeek(-1),weekNext:()=>stepWeek(1),
 calKind:k=>{calKind=k;render()},
 clearQuery:()=>{termsByPage[view]='';render();$('[data-search]')?.focus()},
 moreRecords:()=>{recordLimit+=12;render()},moreArchive:()=>{archiveLimit+=10;render()},
 reload:()=>location.reload(),back:()=>location.replace(appURL),sync:()=>sync(true),
 invite:()=>invitation(),teamInvite:()=>invitation(myTeam().id),invites:openInvites,copy,
 share:async()=>{if(!navigator.share)return copy();try{await navigator.share({title:'PUNCH ERA',text:'우리 복싱 모임에 초대할게!',url:invLink})}catch(e){if(e.name!=='AbortError')copy()}},
 revoke:id=>send('revoke',{id},()=>notify('초대를 취소했어요.')),
 profile,switch:listing,switchTo:id=>{store('last',id);location.replace(appURL)},
 newRoom:()=>{dismiss();seq++;roomTab='friends';R=null;me=null;rev=0;view='home';welcome()},
 joinKnown:()=>send('join',{token:joinToken,room:R.id,teamInvite:true},()=>go('teams')),
 photo:()=>editPhoto(member(me).photo,async photo=>{const ok=await send('profile',{photo},null,true);if(ok)profile();return ok}),
 leave:()=>verify('모임 나가기','프로필과 사진을 삭제하고 이 브라우저의 접근을 해제해요. 상대에게 확정 기록은 남아요. 다시 들어오려면 새 초대가 필요해요.','exitRoom'),
 exitRoom:()=>send('leave'),leaveTeam:()=>verify('팀 나가기','다음 팀원에게 대표 권한이 넘어가고 마지막 멤버가 나가면 팀이 사라져요.','exitTeam'),
 exitTeam:()=>send('leaveTeam',{},()=>go('teams')),
 makeTeam:()=>panel('팀 만들기','<form data-form="team">'+input('name','팀 이름','',16,'우리 팀 이름')+muted('첫 멤버인 내가 대표로 교류를 신청해요. 모임당 한 팀에 속할 수 있어요.')+submit('팀 만들기')+'</form>'),
 person:id=>{const o=member(id);if(!o)return;const pending=active().find(m=>!m.watch&&m.kind==='solo'&&friend(m)?.id===id);panel('친구 프로필','<div class="center">'+avatar(o,'large')+'<h3>'+esc(o.nick)+'</h3></div>'+(R.blocked.includes(id)?btn('unblock','차단 해제','btn soft wide',id):(pending?btn('detail',pending.stage==='accepted'?'일정 보기':pending.stage==='pending'?'신청 보기':'결과 보기','btn red wide',pending.id):btn('solo','스파링 신청','btn red wide',id))+btn('block','이 친구의 신청 차단','quiet wide',id)))},
 block:id=>verify('신청 차단','서로 신청할 수 없게 되고 진행 중인 교류는 취소돼요. 모임에서 서로의 프로필은 계속 보여요.','doBlock',id),
 doBlock:id=>send('block',{id}),unblock:id=>send('unblock',{id}),
 filter:k=>{filter=k;archiveLimit=10;render()},detail,report,history:()=>go('records'),teamRecords:()=>{go('records');historyKind='team';render()},historyFilter:k=>{historyKind=k;recordLimit=12;render()},
 solo:id=>propose(id,'solo'),teamRequest:id=>propose(id,'team'),
 counter:id=>{const m=match(id);propose(friend(m).id,m.kind,m)},
 rematch:id=>{const m=match(id);propose(friend(m).id,m.kind)},
 now:()=>{const el=sheet.querySelector('[name="when"]');el.min=el.value=kst(now());el.dataset.now='1';notify('바로 만나는 일정으로 선택했어요.')},
 cancel:id=>verify('신청·기록 취소','취소하면 양쪽 모두 취소 상태로 표시되고, 완료 기록에 남지 않아요.','doCancel',id),
 doCancel:id=>react('cancel',id),dispute:id=>react('dispute',id),confirm:id=>react('confirm',id)
})
function changeMonth(dir){
 const month=monthShift(calMonth,dir)
 if(!/^\d{4}-\d{2}$/.test(month)||month<'1900-01'||month>'2200-12')return
 calMonth=month
 calDate=''
 render()
}
document.addEventListener('focusin',e=>{if(e.target.matches?.('[data-search]'))editingSearch=true})
document.addEventListener('focusout',e=>{
 if(!e.target.matches?.('[data-search]'))return
 editingSearch=false
 if(redrawLater)setTimeout(()=>{if(!editingSearch&&redrawLater&&!sheet.open)render()},350)
})
document.addEventListener('input',e=>{
 if(!e.target.matches?.('[data-search]'))return
 termsByPage[view]=e.target.value
 recordLimit=12
 $('#matchesFound').innerHTML=({friends:contactsPlus,teams:rivalsList,records:archive})[view]()
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-cmd]');if(!b||saving)return
 if(actions[b.dataset.cmd])actions[b.dataset.cmd](b.dataset.id)
})
document.addEventListener('change',e=>{
 if(e.target.matches?.('[data-month]')){selectedMonth=e.target.value;recordLimit=12;render();return}
 if(e.target.name==='when')delete e.target.dataset.now
 if(e.target.name==='result'){
   const partial=$('#partial');partial.hidden=e.target.value!=='stop'
   partial.querySelectorAll('input').forEach(x=>{x.required=!partial.hidden;x.disabled=partial.hidden})
 }
})
document.addEventListener('submit',e=>{
 const f=e.target,kind=f.dataset.form;if(!kind)return
 e.preventDefault();if(saving)return
 const d=Object.fromEntries(new FormData(f)),{id,version}=f.dataset
 if(kind==='start'){
   const picked=f.cardImage
   if(f.hasAttribute('data-card-start')&&(!picked||f.dataset.reading))return showError('사진을 선택하고 잠시 기다려 주세요.')
   send(joining?'join':'create',{nick:d.nick,adult:!!d.adult,teamInvite:teamArg,token:joining?joinToken:undefined,room:joining?roomArg:undefined},()=>{
     const invited=joining;clearURL()
     if(picked&&!invited){
       const b=book()
       try{applyFirstPhoto(b,picked)}catch(e){go('profileCard');notify(e.message);return}
       go('profileCard')
       return
     }
     go(teamArg&&invited?'teams':!invited&&view==='profileCard'?'profileCard':'home')
     if(!invited)setTimeout(()=>{if(R&&!sheet.open&&view==='home')invitation()},0)
     else notify('모임에 들어왔어요.')
   })
 }else if(kind==='profile')send('profile',{nick:d.nick})
 else if(kind==='team')send('team',{name:d.name},()=>go('teams',choosing))
 else if(kind==='accept')send('accept',{id,version,safe:!!d.safe},()=>{
   const m=match(id)
   if(m?.stage==='accepted'){actions.day(dayKey(m.when));notify('약속이 일정에 추가됐어요.')}
 })
 else if(kind==='request'){
   const {to,kind}=f.dataset
   const when=f.elements.when.dataset.now?now():Date.parse(d.when+'+09:00')
   send(id?'counter':'request',{to,kind,when,rounds:+d.rounds,venue:d.venue,safe:!!d.safe,id,version},()=>{
     try{store('venue',d.venue)}catch{}
     go('inbox');actions.filter('sent');notify(id?'시간 변경을 제안했어요.':'신청을 보냈어요.')
   })
 }else if(kind==='report'){
   const m=match(id)
   send('report',{id,version,result:d.result,completed:d.result==='done'?m.rounds:d.result==='stop'?Number(d.completed):0},()=>detail(id))
 }
})
{
 window.addEventListener('online',()=>sync(true))
 window.addEventListener('pageshow',()=>sync())
 document.addEventListener('visibilitychange',()=>sync())
 setInterval(()=>sync(),12000)
}
boot()

return {}
})();

})();
