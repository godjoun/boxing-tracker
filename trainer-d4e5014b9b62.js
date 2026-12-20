(()=>{
'use strict';
const {ROUTINES,LESSONS,PROGRAMS,createApp,dayKey,lookup}=Punch;
const el=id=>document.getElementById(id),main=el('main'),head=el('head'),nav=el('nav'),dlg=el('sheet');
let audio=null,audioReady=null,cueEpoch=0,selected='timer-3-180-60',page='home',loop=null,endPrompt=false,toastID=0,currentRow=null;
const day=t=>{const d=new Date(t);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000};
const dayText=t=>new Date(t).toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric'});
const dateShort=t=>new Date(t).toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short'});
const pad=n=>String(n).padStart(2,'0'),fmt=n=>Math.floor(n/60)+':'+pad(n%60),timeLabel=n=>pad(Math.floor(n/60))+':'+pad(n%60);
const timeStr=s=>(s>=60?Math.floor(s/60)+'분':'')+(s%60||!s?(s%60)+'초':'');
const genID=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const esc=txt=>String(txt??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const crestPath='M7 3H34L29 10H11L4 26H0L7 10H3ZM12 12H28L24 18H15L11 26H6ZM16 20H23L19 26H13Z';
const icons={
 speaker:'<path d="M3 9h4l5-4v14l-5-4H3zM15.7 8.3a5.4 5.4 0 0 1 0 7.4M18.7 5.3a9.6 9.6 0 0 1 0 13.4"/>',
 speakerOff:'<path d="M3 9h4l5-4v14l-5-4H3zM16.5 9l5 6m0-6-5 6"/>',
 branch:'<path d="M6 5v10a4 4 0 0 0 4 4h5M6 10h5a5 5 0 0 0 5-5"/><circle cx="6" cy="4" r="2"/><circle cx="17" cy="19" r="2"/><circle cx="16" cy="4" r="2"/>',
 home:'<path d="M3.5 10.5 12 3l8.5 7.5V20a1 1 0 0 1-1 1H15v-7H9v7H4.5a1 1 0 0 1-1-1Z"/>',
 timer:'<circle cx="12" cy="14" r="8"/><path d="M10 2h4m-2 4V2m6 6 2-2m-8 8 3-4"/>',
 chart:'<path d="M4 20v-7m7 7V4m7 16V9" stroke-width="2.8"/>',
 book:'<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 3v18m3.5-12h5m-5 4h4"/>',
 forward:'<path d="M4 12h16m-7-7 7 7-7 7"/>',back:'<path d="M5 12h15M11.5 5l-7 7 7 7"/>',
 chev:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',
 cross:'<path d="m6 6 12 12M6 18 18 6"/>',mark:'<path stroke-width="2.4" d="m5 12 4.5 4.5L19 7"/>',
 bookmark:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/>',
 play:'<path d="M7 4.3v15.4a.7.7 0 0 0 1.1.6L20 12.6a.76.76 0 0 0 0-1.2L8.1 3.7a.7.7 0 0 0-1.1.6Z" stroke="none" fill="currentColor"/>',
 pause:'<path d="M8.5 5v14m7-14v14" stroke-width="4"/>',
 bell:'<path d="M5.9 9a6.1 6.1 0 0 1 12.2 0c0 6 2.5 6 2.5 8h-17c0-2 2.3-2 2.3-8ZM10 20a2.5 2.5 0 0 0 4 0"/>',
 silent:'<path d="M4 3l17 18M8.8 4a6.1 6.1 0 0 1 9.3 5q0 2.5.5 4m-.5 4H3.6C3.6 15 6 15 6 9q0-1 .4-2M10 20a2.5 2.5 0 0 0 4 0"/>',
 setting:'<path d="M3 7h3m4 0h11M3 17h11m4 0h3"/><circle cx="8" cy="7" r="2.5"/><circle cx="16" cy="17" r="2.5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6.5v6l4 2"/>',
 pin:'<path d="M20 10c0 5.5-8 12-8 12s-8-6.5-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',
 verified:'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
 layers:'<path d="m3 7 9-4 9 4-9 4Z M3 12l9 4 9-4M3 17l9 4 9-4"/>',
 glove:'<path d="M6 14C4 12 3 8 4.5 5.5a5 5 0 0 1 4.7-2.6l4 .2c3 .1 4.7 2 4.4 5l-.6 3.2c1.5-2 3.9-1.2 3.5.8-.4 3-3 4.8-4.4 5.2H7ZM7 17.3v3.4h9v-3.4M4.7 11h5.6"/>',
};
const icon=(k,n=22)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="'+n+'" height="'+n+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>';
const brand=()=>'<span class="brand"><svg viewBox="0 0 34 29" aria-hidden="true"><path fill="currentColor" d="'+crestPath+'"/></svg>PUNCH ERA</span>';
const action=(name,txt,cls='')=>'<button type="button" data-act="'+name+'" class="btn '+cls+'">'+txt+'</button>';
const mini=(act,txt,cls='')=>'<button class="textbtn '+cls+'" data-act="'+act+'">'+txt+'</button>';
const tool=(act,ic,txt,cls='')=>'<button class="iconbtn '+cls+'" data-act="'+act+'" aria-label="'+txt+'" title="'+txt+'">'+icon(ic)+'</button>';
const para=(txt,cls='')=>'<p class="'+cls+'">'+txt+'</p>';
function toast(txt){
 const b=el('toast');b.textContent=txt;b.hidden=false;clearTimeout(toastID);toastID=setTimeout(()=>{b.hidden=true;},2700);
}
function dialog(title,html){
 dlg.innerHTML='<div class="sheetIn"><div class="sheetHead"><h2 id="sheetTitle">'+title+'</h2>'+tool('close','cross','닫기')+'</div>'+html+'</div>';
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function warn(s){
 if(!s.error)return '';
 let text=s.startRetryRoutine?'훈련을 준비하지 못했어요. 저장 공간을 확인한 뒤 다시 시도해 주세요.':s.error;
 return '<div role="alert" class="warning">'+para(text)+(s.retryable?action('retry',s.startRetryRoutine?'훈련 준비 다시 시도':'다시 저장','alt'):'')+'</div>';
}
function unlockAudio(){
 try{const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;if(!Audio)return null;if(!audio)audio=new Audio();audioReady=audio.resume().then(()=>true,()=>false);return audioReady;}catch{return null;}
}
// A struck brass bell with paired, slightly detuned partials and a short hammer sound.
let bellLevel=1,ringBus=null,ringToken=0,ringData=null;
try{const n=localStorage.getItem('punch-era:ring-level');if(['0','1','2'].includes(n))bellLevel=+n}catch{}
function bellWave(rate){
 const wave=new Float32Array(Math.ceil(rate*2.05));
 const modes=[[826,.47,2.1],[831,.20,1.5],[1257,.18,1.45],[1690,.215,1.95],[2136,.14,1.1],[2564,.064,.6],[3484,.07,.44],[4196,.042,.18]];
 let peak=0,z=53;
 for(let i=0;i<wave.length;i++){
  const t=i/rate;let y=0;
  for(const [f,a,d] of modes)y+=a*Math.sin(Math.PI*2*f*t)*Math.exp(-5*t/d);
  z=(Math.imul(z,1664525)+1013904223)>>>0;
  y+=(z/2147483648-1)*.12*Math.exp(-220*t);
  wave[i]=y*Math.min(1,t/.0016)*Math.min(1,(wave.length-i)/(.085*rate));
  peak=Math.max(peak,Math.abs(wave[i]));
 }
 for(let i=0;i<wave.length;i++)wave[i]*=.88/peak;
 return wave;
}
const strikeTimes=type=>type==='complete'?[0,.39,.78]:type==='rest'?[0,.43]:[0];
function quietBell(){
 ringToken++;
 if(!audio||!ringBus)return;
 const now=audio.currentTime;
 ringBus.gain.cancelScheduledValues(now);ringBus.gain.setTargetAtTime(0,now,.008);ringBus=null;
}
function play(type){
 if(!audio||audio.state!=='running')return;
 if(type==='tap'||type==='firstTap'){
  const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();
  o.frequency.value=type==='tap'?430:880;g.gain.setValueAtTime(.0001,t);
  g.gain.exponentialRampToValueAtTime(.064,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.12);
  o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.13);return;
 }
 quietBell();
 if(!ringData){
  const wave=bellWave(audio.sampleRate);
  ringData=audio.createBuffer(1,wave.length,audio.sampleRate);
  ringData.getChannelData(0).set(wave);
 }
 const now=audio.currentTime+.009,bus=audio.createGain();ringBus=bus;
 bus.gain.value=[.32,.64,.9][bellLevel];bus.connect(audio.destination);
 const strikes=strikeTimes(type);
 strikes.forEach((delay,i)=>{
  const o=audio.createBufferSource(),g=audio.createGain();o.buffer=ringData;
  const t=now+delay;
  o.playbackRate.value=(type==='rest'?.89:1)*(i===1?1.008:1);
  g.gain.setValueAtTime(1,t);
  if(i<strikes.length-1)g.gain.setTargetAtTime(.045,t+.22,.04);
  o.connect(g).connect(bus);o.start(t);
 });
}
function ringControls(full=true){
 const choices=[['start','시작','1회'],['rest','휴식','2회'],['complete','완료','3회']];
 return '<div class="bellPrefs"><div class="ringTitle"><b>링 벨</b><span>미리 듣기</span></div><div class="ringTests">'+choices.map(([id,k,t])=>'<button data-act="tryBell" data-kind="'+id+'" aria-label="'+k+' 벨 '+t+' 미리 듣기">'+icon('play',14)+k+' <span>'+t+'</span></button>').join('')+'</div>'+
 (full?'<div class="ringLevels"><b>벨 음량</b>'+['작게','보통','크게'].map((k,i)=>'<button data-act="ringLevel" data-i="'+i+'" aria-pressed="'+(i===bellLevel)+'">'+k+'</button>').join('')+'</div>':'')+
 '<p class="ringStatus" role="status">미리 듣기는 알림이 꺼져 있어도 소리가 나요.</p></div>';
}
function previewRing(btn){
 const panel=btn.closest('.bellPrefs')||btn.closest('.workoutInfo');
 let status=panel.querySelector('.ringStatus');
 if(!status){status=document.createElement('p');status.setAttribute('role','status');status.className='ringStatus';btn.closest('.toneRow').after(status)}
 let stored=true;
 if(btn.dataset.act==='ringLevel'){
  bellLevel=Number(btn.dataset.i);
  try{localStorage.setItem('punch-era:ring-level',String(bellLevel))}catch{stored=false}
  panel.querySelectorAll('[data-act="ringLevel"]').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));
 }
 quietBell();const token=ringToken;
 const kind=btn.dataset.kind||'start';
 const preview=()=>{
  if(ringToken!==token||!btn.isConnected||!dlg.open)return;
  if(audio?.state!=='running'){status.textContent='소리를 재생할 수 없어요. 기기에서 브라우저로 열어 보세요.';return}
  try{play(kind);status.textContent=(stored?'':'이번 화면에만 적용돼요. ')+({start:'시작 벨 1회',rest:'휴식 벨 2회',complete:'완료 벨 3회'})[kind]+' · 소리가 작으면 기기 음량을 확인하세요.'}
  catch{status.textContent='소리를 재생할 수 없어요. 기기에서 다시 시도하세요.'}
 };
 const ready=unlockAudio();if(ready)ready.then(preview);else preview();
}
const RECORD_PREFIX='punch-era-training-v1:record:';
const storage={
 getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),
 // Each finished workout survives a stale write to the active-state/settings snapshot.
 putRecord:r=>localStorage.setItem(RECORD_PREFIX+encodeURIComponent(r.id)+':'+r.result+':'+r.done,JSON.stringify(r)),
 readRecords:()=>{
  const rows=[];
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i);
   if(k?.startsWith(RECORD_PREFIX)){const raw=localStorage.getItem(k);if(raw!==null)rows.push(JSON.parse(raw));}
  }
  return rows.sort((a,b)=>String(a?.id).localeCompare(String(b?.id))||String(a?.result).localeCompare(String(b?.result))||Number(a?.done)-Number(b?.done));
 }
};
const app=createApp({storage,cue:queuedCue});
let pausingTap=false;
function queuedCue(kind){
 if(campIndex(app.snapshot().state.active)>=0||kind==='complete'&&campFrame)return;
 if(kind==='start'){
  const a=app.snapshot().state.active;
  if(a&&lookup(a.routine)?.moves&&(coachFrame?.id===a.id?coachFrame.prefer:plans.voices?.[a.routine]!==false)&&ringSpeech.ready()){quietBell();return}
 }
 if(pausingTap&&kind!=='complete')return;
 const token=++cueEpoch,before=app.clock();
 if(document.visibilityState!=='visible'||before.error)return;
 if(audio?.state==='running'){play(kind);return;}
 audioReady?.then(ready=>{
  if(!ready||token!==cueEpoch||document.visibilityState!=='visible')return;
  const now=app.clock();
  if(!now.error&&now.tone&&before.running===now.running&&before.phase===now.phase&&before.done===now.done)play(kind);
 });
}

// Photo cards are a separate local feature. No photo is written to the training log.
Object.assign(icons,{
 camera:'<path d="M4 7h3l1.8-3h6.4L17 7h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"/><circle cx="12" cy="13" r="4"/>',
 photo:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m3 16 5-5 5 5 3-3 5 5"/><circle cx="15.6" cy="8.1" r="1.6"/>',
 share:'<path d="M12 15V2m-5 5 5-5 5 5M7 10H4v11h16V10h-3"/>',
 saveimage:'<path d="M12 3v12m5-5-5 5-5-5M4 16v4h16v-4"/>',
 remove:'<path d="M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7"/>',
 reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 .5 5"/>',
 fit:'<path d="M4 8V4h4M16 4h4v4m0 8v4h-4M8 20H4v-4"/>'
});
let studio=null;
const photoTypes='image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif';
const isAccepted=f=>f&&(/^(image\/(png|jpeg|jpg|webp|heic|heif|avif))$/i.test(f.type)||(!f.type&&/\.(jpe?g|png|webp|avif|heif|heic)$/i.test(f.name)));
function releaseURL(u){if(u&&u.startsWith('blob:'))URL.revokeObjectURL(u)}
function releaseRaster(img){if(img?.close)img.close();else if(img?.tagName==='CANVAS'){img.height=img.width=1}}
function clearStudio(){
 if(!studio)return;
 const prev=studio;studio=null;
 releaseURL(prev.url);releaseRaster(prev.picture);
 prev.output=prev.picture=null;
}
const simple=(act,svg,label)=>'<button class="pact" data-act="'+act+'">'+icon(svg,20)+label+'</button>';
function cameraControls(){
 return '<div class="sourcebar">'+simple('shoot','camera','사진 찍기')+'<span></span>'+simple('pickphoto','photo','앨범')+'</div>';
}
function openStudio(r,kept=null){
 if(!r&&!kept){
  dialog('사진 기록','<div class="pickSheet">'+cameraControls()+'</div>'+para('사진은 이 기기에서만 처리해요. 훈련 횟수에는 더하지 않아요.','hint space')+
   '<div class="space">'+action('previewcard','공유 카드 미리보기','alt')+'</div>',false);return;
 }
 startStudio(r,kept);
}
function startStudio(record,kept,file){
 const focus=document.activeElement;
 studio={r:record,kept:kept||null,file0:file||null,from:page,scroll:window.scrollY||0,origin:focus?.dataset?.act,
  tall:!!kept?.tall,printDate:false,picture:null,url:null,output:null,contain:false,revision:0,loading:false,working:false,keptKey:kept?.key||null};
 render('studio');
}
function backStudio(){
 if(!studio||studio.working)return;
 const {from,scroll,origin}=studio;
 render(from);
 if(scroll)window.scrollTo(0,scroll);
 if(origin&&/^[a-z0-9-]+$/.test(origin))main.querySelector('button[data-act="'+origin+'"]')?.focus({preventScroll:true});
}
function studioPage(){
 const s=studio;
 const title=s.kept?'보관한 카드':s.r?.demo?'공유 카드 체험':s.r?'훈련 카드':'사진 기록';
 return '<section class="studio"><header class="sthead"><button data-act="backpic" aria-label="닫기" class="iconbtn">'+icon('cross',23)+'</button><h1>'+title+'</h1>'+
 (s.kept?'<button class="iconbtn" aria-label="이 카드 지우기" data-act="deletepic">'+icon('remove',21)+'</button>':s.r?.demo?'<span></span>':'<button class="archive" id="pinPic" data-act="pin" disabled>'+icon('bookmark',19)+'보관</button>')+'</header>'+
 '<div class="stbody"><div class="photoFrame"><img hidden id="picture" alt="공유할 이미지 미리보기"><div class="ghost" id="waiting" role="status">카드를 만드는 중</div></div>'+
 '<div class="stpanel">'+(s.r?.plan?'<div class="cardType" role="group" aria-label="공유할 카드"><button data-act="myCard" aria-pressed="true">내 기록</button><button data-act="planCard" aria-pressed="false">같이 할 루틴</button></div>':'')+
 (s.kept?'':'<div id="photoTools">'+cameraControls()+'<div class="edits" id="edits" hidden><button class="pact" id="fit" data-act="fit">'+icon('fit',17)+'전체 보기</button>'+(s.r?simple('restoreArt','reset','기본 그림'):'')+'</div></div>')+
 (s.r&&!s.kept?'<div class="posterOptions" role="group" aria-label="카드 크기와 날짜">'+
  '<button data-act="squarepic" aria-pressed="true">게시물 4:5</button><button data-act="tallpic" aria-pressed="false">스토리 9:16</button>'+
  (s.r.demo?'':'<button data-act="datepic" aria-pressed="false">날짜 넣기</button>')+'</div>':'')+
 '<p id="picNote" aria-live="polite" role="status" class="picNote"></p>'+
 '<div class="stactions" id="stactions"><button data-act="exportpic" class="btn main" disabled id="picSave">'+icon('saveimage',21)+'이미지 저장</button>'+
 '<button class="btn main" hidden id="picShare" data-act="sendpic" disabled>'+icon('share',21)+'공유</button></div>'+
 '<div class="picHelp" id="picHelp" hidden>이미지를 길게 눌러서도 저장할 수 있어요.</div></div></div></section>';
}
function tellPhoto(txt,err=false){
 const note=el('picNote');if(!note)return;
 note.textContent=txt;note.classList.toggle('photoError',err);
}
function nativeAllowed(file,api=window.navigator){
 try{return !!(file&&api&&typeof api.share==='function'&&typeof api.canShare==='function'&&api.canShare({files:[file]}))}
 catch{return false}
}
function pngFile(blob){
 try{return new File([blob],'PUNCH-ERA.'+(blob.type==='image/png'?'png':'jpg'),{type:blob.type})}
 catch{return null}
}
function syncControls(){
 const s=studio;if(!s)return;
 const ready=!!s.output&&!s.working&&!s.loading;
 const can=s.output&&nativeAllowed(s.sharedFile);
 const saver=el('picSave'),send=el('picShare');
 saver.disabled=!ready;send.disabled=!ready;send.hidden=!can;
 saver.className=can?'btn main alt':'btn main';el('stactions').classList.toggle('split',!!can);
 const edit=el('edits');if(edit)edit.hidden=!s.picture;
 const fit=el('fit');if(fit)fit.innerHTML=icon('fit',17)+(s.contain?'채우기':'전체 보기');
 const pin=el('pinPic');
 if(pin){const saved=s.asPlan?s.savedPlan:s.keptKey;pin.disabled=!!saved||!ready;pin.innerHTML=saved?icon('mark',19)+'보관됨':icon('bookmark',19)+'보관'}
 if(s.r?.plan){
  el('photoTools').hidden=!!s.asPlan;
  main.querySelectorAll('.cardType button').forEach(b=>{b.disabled=s.loading||s.working;b.setAttribute('aria-pressed',String((b.dataset.act==='planCard')===!!s.asPlan))});
 }
 main.querySelectorAll('button[data-act="fit"], button[data-act="restoreArt"], .sourcebar button').forEach(b=>b.disabled=s.loading||s.working);
 const formats=main.querySelector('.posterOptions');
 if(formats){
  formats.hidden=!!s.asPlan;
  formats.querySelectorAll('button').forEach(b=>{
   b.disabled=s.loading||s.working||!!s.asPlan;
   b.setAttribute('aria-pressed',String(b.dataset.act==='datepic'?s.printDate:b.dataset.act==='tallpic'?s.tall:!s.tall));
  });
 }
 main.querySelector('.photoFrame')?.classList.toggle('storyFrame',!!s.tall&&!s.asPlan);
 const close=main.querySelector('[data-act="backpic"]');if(close)close.disabled=s.working;
}
function noteFor(s){
 if(s.asPlan)return '루틴만 담았어요. 개인 사진과 날짜는 빠져요.';
 if(s.kept)return '이 브라우저에 보관된 카드예요.';
 if(s.r?.demo)return '미리보기 전용이에요. 훈련 내역에 남지 않아요.';
 if(s.picture)return '공유 전 사진 속 얼굴과 배경을 확인하세요.';
 return '사진 없이도 공유할 수 있어요. 위치와 이름은 넣지 않아요.';
}
function handleAsset(blob,s,rev){
 if(studio!==s||s.revision!==rev)return;
 const url=URL.createObjectURL(blob);
 const preview=el('picture');const old=s.url;
 s.output=blob;s.url=url;s.sharedFile=pngFile(blob);s.loading=false;
 preview.src=url;preview.hidden=false;el('waiting').hidden=true;
 preview.alt=s.r?(s.r.demo?'예시 카드 ':s.r.full?'훈련 완료 카드 ':'부분 훈련 카드 ')+(s.r.rounds?s.r.rounds+'라운드, 운동 ':'로드워크 ')+timeStr(s.r.secs):s.kept?'보관한 사진 카드':'선택한 사진으로 만든 카드';
 if(s.r&&!s.asPlan)preview.alt+=' · '+(s.tall?'스토리 9 대 16':'게시물 4 대 5')+(s.printDate?' · '+dateShort(s.r.at):'');
 if(s.asPlan)preview.alt='같이 할 루틴 · '+planDescription(s.r.plan);
 releaseURL(old);
 tellPhoto(noteFor(s));syncControls();
}
function photoProblem(s,rev,message){
 if(studio!==s||s.revision!==rev)return;
 s.loading=false;
 if(!s.output){el('waiting').textContent='다른 사진을 골라 주세요.'}
 tellPhoto(message,true);syncControls();
}
function mountStudio(){
 const s=studio;
 if(s.kept){handleAsset(s.kept.blob,s,0);return}
 const initial=s.file0;s.file0=null;
 if(initial)importPhoto(initial);else buildCard();
}
function requestFile(act){
 const input=el(act==='shoot'?'take':'album');
 input.value='';input.click();
}
function fromPicker(input){
 const file=input.files&&input.files[0];input.value='';
 if(!file)return;
 if(dlg.open)dlg.close();
 if(!studio)startStudio(null,null,file);
 else if(!studio.kept&&!studio.asPlan)importPhoto(file);
}
const fileMessage='사진을 열 수 없어요. JPEG나 PNG 사진으로 다시 골라 주세요.';
async function importPhoto(file){
 const s=studio;if(!s||s.working||s.kept)return;
 const rev=++s.revision;
 if(!isAccepted(file)||!file.size){photoProblem(s,rev,fileMessage);return}
 if(file.size>32*1024*1024){photoProblem(s,rev,'32MB 이하 사진을 선택해 주세요.');return}
 s.loading=true;tellPhoto('사진을 준비하는 중이에요.');syncControls();
 let next=null;
 try{
  next=await raster(file);
  if(studio!==s||s.revision!==rev){releaseRaster(next);return}
  await buildCard(next,false);
 }catch{releaseRaster(next);photoProblem(s,rev,fileMessage)}
}
function imageAt(src){
 return new Promise((ok,no)=>{
  const im=new Image();
  im.onload=()=>ok(im);im.onerror=()=>no(Error('decode'));im.src=src;
 });
}
async function raster(file){
 const url=URL.createObjectURL(file);
 try{
  const pic=await imageAt(url);
  const w=pic.naturalWidth,h=pic.naturalHeight;
  if(!w||!h||w*h>65000000)throw Error('dimensions');
  const k=Math.min(1,2160/Math.max(w,h));
  const a=document.createElement('canvas');a.width=Math.max(1,Math.round(w*k));a.height=Math.max(1,Math.round(h*k));
  const ctx=a.getContext('2d',{alpha:false});
  ctx.fillStyle='#121110';ctx.fillRect(0,0,a.width,a.height);
  ctx.drawImage(pic,0,0,a.width,a.height);
  return a;
 }finally{releaseURL(url)}
}
let artCache;
function coverBox(iw,ih,w,h,showAll=false,anchor=.5){
 const k=(showAll?Math.min:Math.max)(w/iw,h/ih);
 const dw=iw*k,dh=ih*k;
 return [(w-dw)*anchor,(h-dh)*.5,dw,dh];
}
function drawWord(ctx,word,x,y,font,color='#ffffff',spacing=0){
 ctx.fillStyle=color;ctx.font=font;
 if(!spacing){ctx.fillText(word,x,y);return}
 for(const ch of word){ctx.fillText(ch,x,y);x+=ctx.measureText(ch).width+spacing}
}
function drawMark(ctx,x,y){
 ctx.save();ctx.translate(x,y);ctx.scale(2.3,2.3);
 ctx.fillStyle='#619cff';ctx.fill(new Path2D(crestPath));ctx.restore();
 drawWord(ctx,'PUNCH ERA',x+94,y+56,'italic 700 70px Ring,sans-serif');
}
function compose(pic,r,all,tall=false,printDate=false){
 const height=tall?1920:1350,offset=(height-1350)/2;
 const c=document.createElement('canvas');c.width=1080;c.height=height;
 const g=c.getContext('2d',{alpha:false});
 g.fillStyle='#0a111b';g.fillRect(0,0,1080,height);
 const manual=!!pic?.getContext;
 if(pic){
  const box=coverBox(pic.naturalWidth||pic.width,pic.naturalHeight||pic.height,1080,all?(r?810:1060)+offset:height,all,manual?.5:.73);
  if(all)box[1]+=126;
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.drawImage(pic,...box);
 }else{
  g.fillStyle='#e4a545';g.beginPath();g.arc(702,448,298,0,Math.PI*2);g.fill();
  drawWord(g,'PE',285,719,'italic 700 642px Ring,sans-serif','#0b1521');
 }
 g.translate(0,offset);
 const sh=g.createLinearGradient(0,0,0,1350);
 sh.addColorStop(0,'rgba(4,12,21,.88)');sh.addColorStop(.18,'rgba(4,12,21,.0)');
 sh.addColorStop(r?.47:.77,'rgba(4,12,21,0)');sh.addColorStop(r?.74:.88,r?'rgba(4,12,21,.82)':'rgba(4,12,21,.48)');sh.addColorStop(1,'rgba(4,12,21,.98)');
 g.fillStyle=sh;g.fillRect(0,-offset,1080,height);drawMark(g,56,40);
 const kr='Naru,"Apple SD Gothic Neo","Noto Sans CJK KR",sans-serif',ink='#ffffff',gold='#619cff';
 if(r){
  g.fillStyle='#92baff';g.fillRect(64,854,42,5);
  drawWord(g,r.demo?'PREVIEW':!r.rounds?'ROADWORK':r.full?'FINAL BELL':'ROUND LOG',128,873,'700 41px Ring,sans-serif','#b8d2ff',4);
  g.font='700 53px '+kr;g.fillStyle=ink;
  g.fillText(r.demo?'훈련 예시':r.name+(r.full?'  ·  완료':'  ·  일부 완료'),62,965,950);
  if(!r.rounds){
   g.font='700 '+(r.secs>=3600?148:179)+'px Ring,sans-serif';g.fillStyle=ink;g.fillText(runTime(r.secs),61,1158,950);
   drawWord(g,'ACTIVE TIME',65,1204,'700 32px Ring,sans-serif',ink,4);
  }else{
  const d=runTime(r.secs),line='700 '+(d.length>5?135:179)+'px Ring,sans-serif';
  drawWord(g,r.rounds+'R',61,1158,line,ink);
  g.font=line;let x=1016-g.measureText(d).width;
  drawWord(g,d,x,1158,line,ink);
  drawWord(g,'ROUNDS',65,1204,'700 32px Ring,sans-serif',ink,4);
  drawWord(g,'WORK TIME',x+4,1204,'700 32px Ring,sans-serif',ink,4);
  }
 }
 g.fillStyle='rgba(237,243,248,.5)';g.fillRect(63,1241,954,2);
 drawWord(g,'PUNCH ERA   /   BOXING',64,1301,'italic 700 44px Ring,sans-serif',ink,2);
 if(r&&!r.demo&&printDate){const d=dayKey(new Date(r.at)).replaceAll('-','.');g.font='700 40px Ring,sans-serif';g.textAlign='right';g.fillStyle=ink;g.fillText(d,1015,1300);}
 else{g.fillStyle=gold;for(let i=0;i<3;i++){const x=923+i*29;g.beginPath();g.moveTo(x,1300);g.lineTo(x+14,1263);g.lineTo(x+33,1263);g.lineTo(x+19,1300);g.fill()}}
 return c;
}
function planDescription(plan){
 return plan.name+' · '+plan.rounds+'라운드 · 라운드당 '+durationText(plan.work)+(plan.rounds===1?'':plan.rest?' · 사이마다 '+durationText(plan.rest)+' 휴식':' · 휴식 없음')+' · 총 '+durationText(plan.total)+(plan.moves.length?' · '+(plan.long||plan.moves).join(', '):'');
}
function composePlan(plan,art){
 // The plan renderer is deliberately given only public routine parameters and built-in art.
 const c=document.createElement('canvas');c.width=1080;c.height=1350;
 const g=c.getContext('2d',{alpha:false}),kr='Naru,"Apple SD Gothic Neo","Noto Sans CJK KR",sans-serif';
 const white='#fff',ink='#101b2f',blue='#1656d5';
 const txt=(str,x,y,px,color=ink)=>drawWord(g,str,x,y,'700 '+px+'px '+kr,color);
 g.fillStyle=white;g.fillRect(0,0,1080,1350);
 g.save();g.beginPath();g.rect(0,0,1080,510);g.clip();
 g.fillStyle='#0d1729';g.fillRect(0,0,1080,510);
 if(art)g.drawImage(art,...coverBox(art.naturalWidth,art.naturalHeight,1080,510,false,.75));
 const shade=g.createLinearGradient(0,0,1080,0);
 shade.addColorStop(0,'rgba(5,13,29,.98)');shade.addColorStop(.52,'rgba(6,14,30,.80)');shade.addColorStop(1,'rgba(10,16,30,.18)');
 g.fillStyle=shade;g.fillRect(0,0,1080,510);drawMark(g,60,47);
 txt(plan.total<=300&&plan.total%60===0?durationText(plan.total)+'만 같이 할래?':'같이 한 번 해볼래?',60,304,66,white);
 txt(plan.name,60,438,82,white);g.restore();
 const div=(y)=>{g.fillStyle='#d4dfea';g.fillRect(60,y,960,3)};
 const stats=[['라운드',plan.rounds+'R'],['운동',timeLabel(plan.work)],['휴식',plan.rounds===1||!plan.rest?'없음':timeLabel(plan.rest)]];
 stats.forEach(([k,v],i)=>{const x=61+i*332;txt(k,x,604,39,'#40516a');txt(v,x,700,v==='없음'?66:75,ink)});
 div(760);
 const rows=plan.long?Array.from({length:Math.ceil(plan.long.length/3)},(_,i)=>plan.long.slice(i*3,i*3+3).join(' / ')):plan.moves.length?plan.moves:[durationText(plan.work)+'씩 '+plan.rounds+'라운드',
  plan.rounds>1&&plan.rest?'라운드 사이 '+durationText(plan.rest)+' 쉬기':plan.rounds===1?'한 라운드로 마무리':'쉬지 않고 이어가기'];
 const n=rows.length,step=n===4?90:108;
 rows.forEach((line,i)=>{const y=958-(n-1)*step/2+i*step+18;
  drawWord(g,plan.moves.length?'R'+(i+1):pad(i+1),62,y,'italic 700 59px Ring,sans-serif',blue);
  g.font='700 51px '+kr;g.fillStyle=ink;
  if(plan.long){g.fillStyle='#fff';g.fillRect(52,y-56,129,74);g.fillStyle=blue;g.font='700 39px Ring';g.fillText('R'+(i*3+1)+'–'+Math.min((i+1)*3,plan.rounds),62,y);g.font='700 48px '+kr;g.fillStyle=ink;}
  g.fillText(line,188,y,825);
 });
 g.fillStyle=blue;g.fillRect(0,1166,1080,184);
 txt('총 '+durationText(plan.total),60,1280,55,white);
 g.textAlign='right';txt(plan.rest&&plan.rounds>1?'마지막 휴식 제외':'휴식 없음',1016,1274,37,white);
 return c;
}
function encodeCanvas(c){
 return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('encode')),'image/jpeg',.92));
}
async function buildCard(next=studio?.picture,all=studio?.contain||false,planMode=false,tall=!!studio?.tall,printDate=!!studio?.printDate){
 const s=studio;if(!s)return;
 const rev=++s.revision;s.loading=true;syncControls();
 let card=null;
 try{
  let pic=planMode?null:next;
  if(!pic){
   if(!artCache){
    const css=getComputedStyle(document.documentElement).getPropertyValue('--night').trim();
    const src=css.slice(4,-1).replace(/^['"]|['"]$/g,'');
    artCache=imageAt(src).catch(()=>null);
   }
   pic=await artCache;
  }
  if(document.fonts?.load)await Promise.allSettled([document.fonts.load('italic 700 48px Ring'),document.fonts.load('700 48px Ring'),document.fonts.load('700 42px Naru','훈련완료')]);
  if(studio!==s||rev!==s.revision){if(next!==s.picture)releaseRaster(next);return}
  card=planMode?composePlan(s.r.plan,pic):compose(pic,s.r,all,tall,printDate);const output=await encodeCanvas(card);
  if(studio!==s||rev!==s.revision){if(next!==s.picture)releaseRaster(next);return}
  const prev=s.picture;
  if(!planMode&&(next!==s.picture||all!==s.contain||tall!==s.tall||printDate!==s.printDate))s.keptKey=null;
  s.tall=tall;s.printDate=printDate;
  s.picture=next;s.contain=all;s.asPlan=planMode;
  handleAsset(output,s,rev);
  if(prev!==next)releaseRaster(prev);
 }catch{
  if(next!==s.picture)releaseRaster(next);
  photoProblem(s,rev,'카드를 만들지 못했어요. 기존 훈련 기록은 그대로예요.');
 }finally{releaseRaster(card)}
}
async function sendCard(){
 const s=studio;if(!s||s.loading||s.working||!s.output)return;
 if(!nativeAllowed(s.sharedFile)){syncControls();tellPhoto('이 브라우저에서는 이미지를 저장한 뒤 공유해 주세요.');return}
 s.working=true;syncControls();
 try{
  await navigator.share({files:[s.sharedFile]});
  if(s===studio)tellPhoto('공유 화면을 닫았어요.');
 }catch(e){if(studio===s)tellPhoto(e?.name==='AbortError'?'공유를 취소했어요.':'공유를 열 수 없어요. 이미지를 저장해 주세요.',e?.name!=='AbortError')}
 finally{if(studio===s){s.working=false;syncControls()}}
}
function savePhoto(){
 const s=studio;if(!s||!s.output||s.working||s.loading)return;
 const dl=document.createElement('a');
 dl.href=URL.createObjectURL(s.output);dl.download=s.sharedFile?.name||'PUNCH-ERA.jpg';
 try{
  document.body.appendChild(dl);dl.click();
  tellPhoto('저장 창이 뜨지 않으면 카드를 길게 눌러 보세요.');
 }catch{tellPhoto('카드를 길게 눌러 이미지를 저장하세요.')}
 finally{dl.remove();const u=dl.href;setTimeout(()=>releaseURL(u),60000)}
}
// Only the finished card is kept, on explicit request. Training stats never depend on it.
const PICSTORE='punch-era-dawn-cards-v1';
let galleryURLs=[],galleryRev=0,galleryRows=[],galleryMax=6;
function transact(op,readonly=true){
 return new Promise((ok,no)=>{
  if(!window.indexedDB){no(Error('unavailable'));return}
  const req=indexedDB.open(PICSTORE,1);
  req.onupgradeneeded=()=>{const base=req.result;if(!base.objectStoreNames.contains('cards'))base.createObjectStore('cards',{keyPath:'key'})};
  req.onerror=()=>no(req.error);req.onblocked=()=>no(Error('blocked'));
  req.onsuccess=()=>{
   const base=req.result;
   try{
    const txn=base.transaction('cards',readonly?'readonly':'readwrite');
    const r=op(txn.objectStore('cards'));
    txn.oncomplete=()=>{base.close();ok(r.result)};
    txn.onabort=txn.onerror=()=>{base.close();no(txn.error||Error('storage'))};
   }catch(e){base.close();no(e)}
  };
 });
}
async function pinCard(){
 const s=studio;if(!s||s.kept||(s.asPlan?s.savedPlan:s.keptKey)||s.r?.demo||!s.output||s.loading||s.working)return;
 s.working=true;syncControls();
 const key=genID();
 try{
  await transact(b=>b.add({key,at:Date.now(),blob:s.output,tall:!!s.tall&&!s.asPlan}),false);
  if(studio!==s)return;
  if(s.asPlan)s.savedPlan=key;else s.keptKey=key;
  tellPhoto('사진첩에 보관했어요. 이 브라우저에서만 볼 수 있어요.');
 }catch{if(studio===s)tellPhoto('이 브라우저에 보관하지 못했어요. 이미지 저장은 가능해요.',true)}
 finally{if(studio===s){s.working=false;syncControls()}}
}
function clearGallery(){
 galleryRev++;
 for(const u of galleryURLs)releaseURL(u);
 galleryURLs=[];galleryRows=[];galleryMax=6;
}
async function readGallery(){
 const rev=++galleryRev;
 const holder=el('gallery');if(!holder)return;
 try{
  const items=await transact(c=>c.getAll());
  if(page!=='gallery'||rev!==galleryRev||el('gallery')!==holder)return;
  galleryRows=items.filter(entry=>entry.blob instanceof Blob&&/^image\/(jpeg|png)$/.test(entry.blob.type)&&/^[a-z0-9-]+$/.test(entry.key)).sort((a,b)=>b.at-a.at);
  renderPhotos();
 }catch{
  if(page==='gallery'&&rev===galleryRev)holder.innerHTML=para('이 브라우저에서 사진 보관함을 열 수 없어요.','hint');
 }
}
function renderPhotos(){
 const box=el('gallery');if(!box)return;
 if(!galleryRows.length){box.innerHTML=para('보관한 사진 카드가 없어요.','hint');return}
 let markup='<div class="pics">';
 galleryRows.slice(0,galleryMax).forEach((entry,i)=>{
  if(!galleryURLs[i])galleryURLs[i]=URL.createObjectURL(entry.blob);
  markup+='<button class="savedPic" data-act="memory-'+entry.key+'" aria-label="'+esc(dayText(entry.at))+'에 보관한 사진 '+(i+1)+'"><img alt="" loading="lazy" src="'+esc(galleryURLs[i])+'"></button>';
 });
 box.innerHTML=markup+'</div>'+(galleryRows.length>galleryMax?action('morePics','사진 더 보기','alt slim space1'):'');
}
function openKept(key){
 const kept=galleryRows.find(p=>p.key===key);
 if(kept)openStudio(null,kept);
}
async function removePic(){
 const s=studio;if(!s?.kept||s.working)return;
 s.working=true;syncControls();
 try{
  await transact(b=>b.delete(s.kept.key),false);
  if(s===studio){s.working=false;backStudio();toast('이 기기의 카드 한 장을 지웠어요.')}
 }catch{if(s===studio){s.working=false;tellPhoto('카드를 지우지 못했어요.',true);syncControls()}}
}
function studioPress(k){
 const s=studio;if(!s)return false;
 if(k==='close'){dlg.close();return true}
 if(s.working)return true;
 switch(k){
  case 'squarepic':case 'tallpic':case 'datepic':{
   if(s.loading||s.kept||!s.r||s.asPlan)break;
   const date=k==='datepic'&&!s.r.demo;
   const vertical=date?s.tall:k==='tallpic';
   if(date||vertical!==s.tall)buildCard(s.picture,s.contain,false,vertical,date?!s.printDate:s.printDate);
   break;
  }
  case 'myCard':case 'planCard':{
   const plan=k==='planCard';
   if(!s.loading&&s.r?.plan&&!!s.asPlan!==plan)buildCard(s.picture,s.contain,plan);
   break;
  }
  case 'backpic':backStudio();break;
  case 'fit':if(!s.loading&&s.picture)buildCard(s.picture,!s.contain);break;
  case 'restoreArt':if(!s.loading&&s.r)buildCard(null,false);break;
  case 'pin':pinCard();break;
  case 'deletepic':if(s.kept)dialog('이 카드 한 장을 지울까요?',para('이 기기에서 보관한 카드만 지워요. 훈련 기록과 원본 사진은 그대로예요.')+'<div class="space2">'+action('close','취소','alt')+'</div><div class="space1">'+action('removePic','카드 지우기','out')+'</div>',false);break;
  case 'removePic':dlg.close();removePic();break;
  case 'sendpic':sendCard();break;
  case 'exportpic':savePhoto();break;
  default:return false;
 }
 return true;
}

Object.assign(icons,{
 video:'<rect x="2.5" y="5.5" width="13.5" height="13" rx="3"/><path d="M16 10l5.5-3v10L16 14z"/>',
 footage:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 9h18M8 3l3 6m3-6 3 6"/><path d="m10 12 5 3-5 3z" fill="currentColor" stroke-width="1"/>',
 minus:'<path d="M5 12h14"/>',
 edit:'<path d="M13 5 4.2 13.8 3 20l6.1-1.3 8.8-8.8M13 5l2-2a2 2 0 0 1 2.8 0l2.1 2.1a2 2 0 0 1 0 2.8l-2 2L13 5ZM13 20h8"/>',
 replay:'<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6"/><path d="m10 8 6 4-6 4z" stroke-width="1.2" fill="currentColor"/>',
 prev:'<path d="M5 5v14m14-1-10-6 10-6z"/>', next:'<path d="M19 5v14M5 6l10 6-10 6z"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
 bars:'<path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-8v6"/>',
 cycle:'<path d="M4 11V9a3 3 0 0 1 3-3h12l-3-3m0 6 3-3M20 13v2a3 3 0 0 1-3 3H5l3 3m0-6-3 3"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>'
});
const routines=Object.values(ROUTINES);
const total=r=>r.work*r.rounds+r.rest*(r.rounds-1);
const full=r=>r.result==='full';
const seconds=r=>lookup(r.routine).stopwatch?r.elapsed:r.done*lookup(r.routine).work;
function planData(id){
 const r=lookup(id);if(!r)return null;
 return {name:r.name,rounds:r.rounds,work:r.work,rest:r.rest,total:total(r),moves:r.moves?[]:id.startsWith('timer-')?[]:r.focus.slice(0,4),...(r.moves?{custom:true}:r.focus.length>4&&!id.startsWith('timer-')?{long:r.focus.slice()}:{} )};
}
const shareData=r=>({rounds:r.done,secs:seconds(r),full:full(r),name:lookup(r.routine).name,at:r.date,demo:!!r.demo,plan:full(r)&&!r.demo&&!lookup(r.routine).stopwatch&&!lookup(r.routine).moves?planData(r.routine):null});
const demoRecord=()=>({demo:true,id:'preview',date:new Date().toISOString(),result:'full',routine:'rhythm',done:3});
const tally=rows=>({done:rows.filter(full).length,rounds:rows.reduce((a,r)=>a+r.done,0),seconds:rows.reduce((a,r)=>a+seconds(r),0)});
function weekStats(rows,now=new Date()){
 const start=day(now)-((now.getDay()+6)%7),days=Array.from({length:7},(_,i)=>[start+i,0]);
 const entries=rows.filter(x=>{const d=day(x.date)-start;if(d<0||d>=7)return false;days[d][1]+=seconds(x);return true});
 return {days,...tally(entries)};
}
const tabs=[['home','home','홈'],['video','video','영상 분석'],['record','chart','운동 기록'],['gallery','photo','사진첩']];
const timerKey='punch-era:timer-pref:v1';
const planKey='punch-era:my-routines:v1';
const {getPlanID,validMove,validCombo}=Punch;
const baseOf=r=>r.base||(r.id.startsWith('timer-')?'timer':r.id);
const normRest=t=>t.rounds>1?t.rest:0;
const roadKey=k=>k==='road'||LESSONS[k]?.parent==='road';
const asId=t=>roadKey(t.base)?'run:'+t.base:getPlanID(t.base,t.rounds,t.work,normRest(t),t.moves);
const types=[['all','전체'],['basics','기본기'],['skills','기술'],['fitness','체력'],['outdoor','야외'],['mine','내 콤보']];
const groupOf=r=>r.group||({rhythm:'basics',light:'basics',stamina:'fitness'}[r.id]);
const startPlan=()=>({choices:{},combos:[],preps:{}});
function loadPlans(){
 try{
  const s=localStorage.getItem(planKey);if(s===null)return startPlan();
  const v=JSON.parse(s);
  if(!v||!Array.isArray(v.combos)||!v.choices||typeof v.choices!=='object'||Array.isArray(v.choices)||!v.combos.every(x=>lookup(x)?.base==='combo')||
   !Object.entries(v.choices).every(([k,id])=>{const r=lookup(id);return !!r&&baseOf(r)===k&&k!=='combo'}))throw Error('invalid');
  if(v.preps!==undefined&&(!v.preps||typeof v.preps!=='object'||Array.isArray(v.preps)||Object.values(v.preps).some(t=>![0,5,10,15].includes(t))))throw Error('bad preparation');
  return {...v,preps:v.preps||{}};
 }catch{return {...startPlan(),locked:true}}
}
let plans=loadPlans(),category='all',draft=null,oldCombo=null,homeY=0;
function savePlans(v){
 if(plans.locked)return false;
 try{
  const now=loadPlans();
  if(now.locked||JSON.stringify(now)!==JSON.stringify(plans))return false;
  localStorage.setItem(planKey,JSON.stringify(v));plans=v;return true;
 }catch{return false}
}
function comboClash(r){
 return r.base==='combo'&&r.id!==oldCombo&&plans.combos.includes(r.id);
}
function saveChoice(r){
 if(comboClash(r))return false;
 const base=baseOf(r),next={choices:{...plans.choices},combos:plans.combos.slice(),preps:{...plans.preps},beats:{...plans.beats},voices:{...plans.voices}};
 if(oldCombo&&r.id!==oldCombo){delete next.preps[oldCombo];delete next.beats[oldCombo];delete next.voices[oldCombo]}
 if(base==='combo')next.voices[r.id]=!!draft.voice;
 if(base==='combo')next.beats[r.id]=[800,1200,2000].includes(draft.beat)?draft.beat:2000;
 next.preps[base==='combo'?r.id:base]=draft.prep;
 if(base==='combo'){
  if(oldCombo&&!next.combos.includes(oldCombo))return false;
  next.combos=next.combos.filter(i=>i!==oldCombo&&i!==r.id);
  next.combos.unshift(r.id);
 }else next.choices[base]=r.id;
 return savePlans(next);
}
function preferred(key){return lookup(roadKey(key)?'run:'+key:(plans.choices[key]||key))}
function restoreTimer(){
 try{const p=localStorage.getItem(timerKey);if(lookup(p)){const k=baseOf(lookup(p));selected=roadKey(k)?'run:'+k:p}}catch{}
}
function setHero(id){
 selected=id;
 try{localStorage.setItem(timerKey,id);return true}catch{return false}
}
const durationText=n=>n>=60?Math.floor(n/60)+'분'+(n%60?' '+n%60+'초':''):n+'초';
const clockLabel=r=>r.rounds+'라운드 · 운동 '+durationText(r.work)+(r.rounds>1?' · 휴식 '+(r.rest?durationText(r.rest):'없음'):'');
const thumb=r=>{
 const k=r.parent||baseOf(r),pic=r.photo||({light:'light',rhythm:'rhythm',stamina:'stamina',hook:'hook',park:'park',jab:'light',foot:'rhythm',guard:'park',cross:'hook',slip:'park',mix:'light',press:'hook',defend:'rhythm',pace:'stamina'})[k];
 return '<span aria-hidden="true" class="thumb '+(pic||'plain')+'">'+(pic?'':icon(({timer:'timer',road:'road',skip:'rope',combo:'glove',body:'pulse'})[k]||'timer',26))+'</span>';
};
const lim={rounds:[1,12,1],work:[30,300,15],rest:[0,120,15],prep:[0,15,5]};
function prepFor(r){return plans.preps[r.base==='combo'?r.id:baseOf(r)]||0}
let prepSeconds=0;
const getSheetTitle=k=>k==='timer'?'타이머 설정':k==='combo'?'내 콤보':PROGRAMS[k].name;
// 한 번에 한 가지 내용만 보인다. 탭을 바꿀 때 시간과 스크롤을 그대로 둔다.
const courseFor=k=>Object.values(LESSONS).filter(t=>t.parent===k);
const completedSet=s=>new Set(s.state.history.filter(full).map(t=>baseOf(lookup(t.routine))));
const courseHistory=[];
const courseLinks={light:['hook','foot','defend'],hook:['light','cross','mix'],guard:['foot','light'],jab:['rhythm','cross'],foot:['rhythm','slip'],rhythm:['cross','light'],cross:['hook','defend'],slip:['defend','hook'],defend:['press','mix'],press:['mix'],mix:['hook','pace'],park:['road','skip'],road:['park'],skip:['park'],body:['stamina'],stamina:['pace'],pace:['six'],six:['mix']};
let selectedPane='',paneScroll={},comboReturn=null;
const rowLength=r=>r.stopwatch?'자유 시간':'<span class="normalCount">'+r.rounds+'라운드</span><span class="shortCount">'+r.rounds+'R</span> · '+durationText(total(r));
function branchPage(r){
 const root=baseOf(r),all=courseFor(root),done=completedSet(app.snapshot());
 const count=all.filter(t=>done.has(t.id)).length;
 const groups=[...new Set(all.map(x=>x.section))],paired=groups.length>1;
 const groupList=groups.map(group=>{
  const items=all.filter(x=>x.section===group);
  const list=items.map(t=>{
   const x=preferred(t.id),ok=done.has(t.id);
   return '<button class="courseChoice'+(ok?' hasRun':'')+'" data-act="lesson" data-id="'+t.id+'">'+
    (!paired?'<i class="orderId" aria-hidden="true">'+pad(all.indexOf(t)+1)+'</i>':'')+
    '<span><b>'+t.name+'</b><small>'+rowLength(x)+'</small></span>'+
    (ok?'<span class="clearStatus">'+icon('verified',19)+'<span class="sr">완료</span></span>':icon('chev',17))+'</button>';
  }).join('');
  return '<section class="'+(paired?'duo':'singleCourse')+'">'+(paired?'<h4>'+group+'</h4>':'')+'<div>'+list+'</div></section>';
 }).join('');
 const more=courseLinks[root].map(k=>'<button data-act="related" data-id="'+k+'">'+PROGRAMS[k].name+icon('chev',15)+'</button>').join('');
 return '<div class="pathIntro"><h3>세부 훈련</h3><span aria-label="전체 '+all.length+'개 중 '+count+'개 완료">'+(count?'완료 <b>'+count+'</b> / '+all.length:'전체 '+all.length+'개')+'</span></div>'+groupList+
  '<section class="alsoTrain"><h3>관련 루틴</h3><div>'+more+'</div></section>';
}
function manualPanel(r){
 const names=baseOf(r)==='hook'?['몸통 회전','앞손 훅','원투와 훅','가드 복귀']:['준비','연습','마무리'];
 return '<ol class="guideSteps">'+r.tips.map((t,i)=>'<li><span class="orderId">'+pad(i+1)+'</span><div><h3>'+names[i]+'</h3><p>'+esc(t)+'</p></div></li>').join('')+'</ol>'+
 ((r.parent||baseOf(r))==='hook'?'<p class="guideNote">'+icon('info',18)+'<span>처음에는 거울 앞에서 작고 느리게 연습하세요. 불편하면 멈추세요.</span></p>':'');
}
function roundRows(r){
 return '<ol class="focusRows">'+r.focus.map((v,i)=>'<li><span class="orderId">'+pad(i+1)+'</span><strong>'+esc(v)+'</strong><time>'+timeLabel(r.work)+'</time></li>').join('')+'</ol>';
}
const stepsMarkup=moves=>moves.map(m=>'<b>'+esc(m)+'</b>').join(icon('forward',15));
function lessonOutline(r){
 return (r.desc.includes(' → ')?'':'<p class="goalText">'+esc(r.desc)+'</p>')+'<div id="sessionRounds"></div>'+(r.steps.length?'<section class="practiceMix"><h3>추천 콤비네이션</h3><div class="stepWords">'+stepsMarkup(r.steps)+'</div><button data-act="takeCombo">'+icon('plus',18)+'내 콤보로 만들기</button></section>':'');
}
// Progress is derived from completed base routines. Lessons, paused sessions and preview-only settings do not earn credit.
const introWeeks=[
 ['기본 자세와 잽','guard','jab','foot'],
 ['스트레이트 조합','cross','hook','pace'],
 ['디펜스와 컨디션','slip','body','defend'],
 ['실전 감각 마무리','press','six','mix']
];
const introOrder=introWeeks.flatMap(w=>w.slice(1));
function introStatus(s){
 const complete=new Set(),partial=new Set();
 for(const row of s.state.history){
  const r=lookup(row.routine);
  if(!r||r.parent||!introOrder.includes(baseOf(r)))continue;
  if(full(row))complete.add(baseOf(r));
  else if(row.result==='partial')partial.add(baseOf(r));
 }
 for(const k of complete)partial.delete(k);
 return {complete,partial,next:introOrder.find(k=>!complete.has(k))};
}
function introAfter(r,s){
 if(!introOrder.includes(baseOf(r)))return '';
 const {complete,next}=introStatus(s);
 const detail=next?'다음 · '+ROUTINES[next].name:'12개 훈련을 모두 마쳤어요';
 return '<button data-act="introMonth" class="continueBranch"><span>기술별 입문 · '+complete.size+' / 12</span><b>'+detail+'</b>'+icon('chev',17)+'</button>';
}
function introTile(s){
 const {complete,next}=introStatus(s);
 const sub=next?'다음 · '+ROUTINES[next].name:'12개 훈련을 모두 마쳤어요';
 return '<button type="button" class="introTile" data-act="introMonth" '+(s.state.active||s.running||s.error?'disabled':'')+'>'+
  '<span class="introThumb">'+icon('book',22)+'</span><span class="introTitle"><b>기술별 입문 과정</b><small>'+sub+'</small></span>'+
  '<span class="introCount">'+complete.size+' / 12</span>'+icon('chev',18)+'</button>';
}
function introMonth(s,returnID){
 const {complete,partial,next}=introStatus(s);
 const target=next||introOrder[0],n=complete.size,starts=!!(n||partial.size);
 const focus=next?(starts?'이어서 보기':'첫 훈련 보기'):'다시 연습하기';
 const summary='<div class="introSummary"><div><b>'+(next?'훈련 진행률':'입문 과정 완료')+'</b><span>'+n+' / 12</span></div>'+
  '<div class="introMeter" aria-hidden="true">'+introOrder.map(k=>'<i class="'+(complete.has(k)?'isDone':'')+'"></i>').join('')+'</div>'+
  '<p>일주일에 3개씩, 원하는 날에 연습하세요. 각 루틴의 기본 훈련을 끝내면 완료로 표시돼요.</p></div>';
 const list=introWeeks.map(([title,...keys],w)=>'<section class="introWeek"><h3><span>'+(w+1)+'주차</span> '+title+'</h3>'+
  keys.map((k,i)=>{
   const r=preferred(k),ok=complete.has(k),part=partial.has(k);
   const right=ok?'<span class="introDone">'+icon('verified',18)+'완료</span>':part?'<span class="introSome">일부 완료</span>':k===next?'<span class="introNext">다음</span>':'';
   return '<button type="button" class="introRow" data-act="introPick" data-id="'+k+'"><span class="introNum">'+pad(w*3+i+1)+'</span>'+
    '<span class="introTitle"><b>'+esc(r.name)+'</b><small>'+r.rounds+'라운드 · '+durationText(total(r))+'</small></span>'+right+icon('chev',16)+'</button>';
  }).join('')+'</section>').join('');
 const foot='<div class="planFoot">'+(partial.has(next)?'<p>일부 완료한 훈련은 첫 라운드부터 다시 시작해요.</p>':'')+
  '<button class="btn" type="button" data-act="introPick" data-id="'+target+'">'+focus+' · '+ROUTINES[target].name+'</button></div>';
 dialog('기술별 입문 과정','<div class="planBody introBody">'+summary+list+'</div>'+foot);
 const title=el('sheetTitle');title.tabIndex=-1;title.focus({preventScroll:true});
 if(introOrder.includes(returnID)){
  const row=dlg.querySelector('.introRow[data-id="'+returnID+'"]');
  row?.focus({preventScroll:true});row?.scrollIntoView({block:'nearest'});
 }
}
function introAction(k,id){
 if(k!=='introMonth'&&k!=='introPick')return false;
 app.refreshStored();
 const s=app.snapshot();
 if(s.state.active||s.running||s.error){render('home');return true}
 if(k==='introMonth')introMonth(s,id);
 else if(introOrder.includes(id))setUp(preferred(id).id,false,{tab:'guide',intro:true});
 return true;
}

function getPanels(r){
 if(r.challenge)return [['rounds','라운드 미션'],['timing','훈련 설정']];
 if(r.parent)return [['rounds','훈련 순서'],['guide','매뉴얼'],['timing','훈련 설정']];
 if(r.moves)return [['speed','동작·음성·속도'],['timing','훈련 설정']];
 if(PROGRAMS[baseOf(r)])return [['path','커리큘럼'],['guide','매뉴얼'],['timing','훈련 설정']];
 return [['timing','훈련 설정']];
}
function setPanel(name,focus=false){
 const block=el('panel-'+name),body=dlg.querySelector('.planBody');
 if(!block||!body)return;
 if(selectedPane)paneScroll[selectedPane]=body.scrollTop;
 selectedPane=name;
 dlg.querySelectorAll('[data-pane]').forEach(btn=>{
  const current=name===btn.dataset.pane;
  btn.setAttribute('aria-selected',String(current));btn.tabIndex=current?0:-1;
 });
 body.querySelectorAll('.trainingPane').forEach(p=>p.hidden=p!==block);
 body.scrollTop=paneScroll[name]||0;
 if(focus)el('tab-'+name)?.focus({preventScroll:true});
}
function tabsFor(items,start){
 if(items.length===1)return '';
 return '<div class="trainingTabs" role="tablist" aria-label="훈련 상세">'+items.map(([id,name])=>'<button type="button" id="tab-'+id+'" data-act="switchPane" data-pane="'+id+'" role="tab" aria-controls="panel-'+id+'" aria-selected="'+(id===start)+'" tabindex="'+(id===start?0:-1)+'">'+name+'</button>').join('')+'</div>';
}
function buildPanelTabs(items,content,start){
 return items.map(([id])=>'<section class="trainingPane" id="panel-'+id+'" '+(items.length>1?'role="tabpanel" tabindex="0" aria-labelledby="tab-'+id+'"':'')+(id===start?'':' hidden')+'>'+content[id]+'</section>').join('');
}
function returnState(id){
 return {state:{...draft},scroll:{...paneScroll,[selectedPane]:dlg.querySelector('.planBody').scrollTop},id,pane:selectedPane};
}
function restoreTraining(entry){
 if(!entry)return;
 setUp(asId(entry.state),false,{back:entry,tab:entry.pane});
 const body=dlg.querySelector('.planBody');
 const b=entry.id==='takeCombo'?body.querySelector('[data-act="takeCombo"]'):body.querySelector('[data-id="'+entry.id+'"]');
 b?.focus({preventScroll:true});
}
function goUp(){
 const entry=courseHistory.pop();
 if(entry){restoreTraining(entry);return}
 const r=LESSONS[draft.base];
 if(r){
  setUp(preferred(r.parent).id);
  const b=dlg.querySelector('[data-id="'+r.id+'"]');
  b?.focus({preventScroll:true});b?.scrollIntoView({block:'nearest'});
 }
}
function onTabKeys(e){
 const tab=e.target.closest('[data-pane]');if(!tab)return;
 const tabs=[...tab.parentElement.querySelectorAll('[data-pane]')],i=tabs.indexOf(tab);
 const keys={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1};
 if(!Object.hasOwn(keys,e.key))return;
 e.preventDefault();setPanel(tabs[keys[e.key]].dataset.pane,true);
}
dlg.addEventListener('keydown',onTabKeys);
function courseAction(k,b){
 const id=b.dataset.id;
 if(introAction(k,id))return true;
 if(k==='switchPane'){setPanel(b.dataset.pane,true);return true}
 if(k==='backTree'){goUp();return true}
 if(k==='takeCombo'){
  const r=lookup(asId(draft));if(!r?.steps?.length)return true;
  comboReturn={entry:returnState('takeCombo'),stack:courseHistory.slice()};
  editCombo({...draft,rest:normRest(draft),moves:r.steps.slice()},null,true);return true;
 }
 if(k==='exitMix'){
  const prev=comboReturn;if(!prev)return true;
  comboReturn=null;courseHistory.splice(0,courseHistory.length,...prev.stack);
  restoreTraining(prev.entry);return true;
 }
 if(k==='lesson'||k==='related'||k==='goLesson'||k==='goTree'){
  const obj=PROGRAMS[id];if(!obj)return true;
  const nested=k==='lesson'||k==='related';
  if(nested){
   const cycle=courseHistory.findIndex(x=>x.state.base===id);
   if(cycle>=0){const prev=courseHistory[cycle];courseHistory.splice(cycle);restoreTraining(prev);return true}
   courseHistory.push(returnState(id));
  }
  setUp(preferred(id).id,false,{nested});return true;
 }
 if(k==='comboSample'){
  const moves=comboSamples[Number(b.dataset.i)]?.[1];
  if(moves)setUp(getPlanID('combo',2,60,15,moves));return true;
 }
 if(k==='beat'&&draft?.base==='combo'){
  draft.beat=Number(b.dataset.n);paintAudio();dlg.querySelectorAll('[data-act="beat"]').forEach(x=>x.setAttribute('aria-pressed',x===b));return true;
 }
 return false;
}
function nextLesson(row,s){
 const r=lookup(row.routine);if(!r||s.error||s.state.active)return '';
 if(!r.parent)return page==='result'&&full(row)?(introAfter(r,s)||(r.challenge?nfAfter(s):'')):'';
 const list=courseFor(r.parent),i=list.findIndex(t=>t.id===baseOf(r)),done=completedSet(s);
 const t=full(row)?[...list.slice(i+1),...list.slice(0,i)].find(x=>!done.has(x.id)):list[i];
 return '<button data-act="'+(t?'goLesson':'goTree')+'" data-id="'+(t?t.id:r.parent)+'" class="continueBranch"><span>'+(t?full(row)?'다음 과정':'다시 연습하기':'모든 과정 완료')+'</span><b>'+(t?t.name:PROGRAMS[r.parent].name+' 커리큘럼')+'</b>'+icon('chev',17)+'</button>';
}
const comboSamples=[
 ['기본 원투',['잽','크로스','가드']],['원투와 리드 훅',['잽','크로스','리드 훅','가드']],['체크 훅과 이동',['잽','체크 훅','스텝 아웃']],['회피와 복귀',['잽','크로스','슬립','가드']],['리어 훅 연결',['잽','리어 훅','리드 훅','가드']]
];
// Adapted from the recovered fighterCombos catalogue. Drills are practice examples only.
const ccStyles=[{"id":"mayweather","name":"플로이드 메이웨더","style":"디펜스 · 카운터","items":[["슬립과 리드 훅",["잽","잽","슬립","리드 훅"]],["패리와 롤",["패리","롤","크로스"]],["바디 후 헤드",["바디 잽","바디 크로스","리드 훅"]]]},{"id":"pacquiao","name":"매니 파퀴아오","style":"스피드 · 앵글","items":[["더블 잽 · 크로스",["잽","잽","크로스"]],["잽과 리드 훅",["잽","리드 훅","크로스","리드 훅"]],["피벗 탈출",["크로스","리드 훅","피벗"]]]},{"id":"tyson","name":"마이크 타이슨","style":"피크어부 · 파워","items":[["바디 · 헤드 훅",["왼손 바디 훅","리드 훅","리어 어퍼컷"]],["피크어부 진입",["더킹","리드 훅","리어 훅"]],["파워 피니시",["잽","파워 크로스","파워 훅"]]]},{"id":"canelo","name":"카넬로 알바레스","style":"바디 · 미들","items":[["바디 크로스 연결",["잽","바디 크로스","리드 훅"]],["스텝 아웃과 리드 훅",["스텝 아웃","리드 훅","크로스"]],["바디 연타와 크로스",["가벼운 바디","왼손 바디 훅","크로스"]]]},{"id":"inoue","name":"이노우에 나오야","style":"클린 · 밸런스","items":[["잽에서 오버핸드 훅까지",["잽","잽","크로스","왼손 바디 훅","오버핸드 훅"]],["원투 · 훅",["잽","크로스","리드 훅"]],["바디 오프닝",["바디 잽","크로스","리드 어퍼컷"]],["슬립 카운터",["슬립","크로스","리드 훅"]]]},{"id":"loma","name":"바실리 로마첸코","style":"풋워크 · 앵글","items":[["스텝 아웃 1-2",["잽","크로스","스텝 아웃","리드 훅"]],["피벗 연속",["잽","피벗","크로스","리드 훅"]],["롤 후 바디",["롤","왼손 바디 훅","크로스"]]]}];
const ccFavorites='punch-era:style-stars:v1';
let ccIndex=0,ccSavedId=null;
function ccLoadStars(){
 try{
  const raw=localStorage.getItem(ccFavorites),a=raw===null?[]:JSON.parse(raw);
  if(Array.isArray(a)&&a.every(k=>ccStyles.some(row=>row.id===k)))return [...new Set(a)];
 }catch{}
 return null;
}
function ccStyleSheet(n,focus=''){
 const favorites=ccLoadStars(),rows=ccStyles.map((r,i)=>({r,i,fav:!!favorites?.includes(r.id)})).sort((a,b)=>Number(b.fav)-Number(a.fav));
 ccIndex=ccStyles[n]?n:rows[0].i;
 const chosen=ccStyles[ccIndex],pinned=!!favorites?.includes(chosen.id);
 const tabs=rows.map(({r,i,fav})=>'<button data-act="ccSelect" data-i="'+i+'" aria-pressed="'+(ccIndex===i)+'">'+(fav?icon('bookmark',14):'')+r.name+'</button>').join('');
 const items=chosen.items.map(([title,steps],i)=>'<button class="twig" data-act="ccStyle" data-i="'+i+'"><span class="bud">'+icon('play',14)+'</span><span><b>'+title+'</b><small>'+steps.join(' → ')+'</small></span>'+icon('chev',18)+'</button>').join('');
 dialog('선수 스타일','<div class="planBody ccStyles">'+para('선수의 스타일에서 따온 연습용 콤보예요. 동작과 속도는 자유롭게 바꿀 수 있어요.','hint')+
 '<div class="ccNames" role="group" aria-label="선수 선택">'+tabs+'</div>'+
 '<div class="ccBar"><strong>'+chosen.style+'</strong><button data-act="ccStar" aria-label="'+chosen.name+' 즐겨찾기" aria-pressed="'+pinned+'">'+icon('bookmark',17)+(pinned?'즐겨찾기 해제':'즐겨찾기')+'</button></div>'+
 '<p id="ccWarn" role="status">'+(favorites?'':'즐겨찾기를 읽지 못했어요.')+'</p><div class="sampleList">'+items+'</div></div>');
 if(focus)dlg.querySelector(focus)?.focus({preventScroll:true});
}
function ccAfterSave(r,persisted){
 ccSavedId=r.id;
 dialog('내 콤보에 저장했어요','<div class="ccSummary"><strong>'+esc(r.moves.join(' → '))+'</strong><p>'+clockLabel(r)+'</p><p>동작 간격 '+beatFor(r.id)/1000+'초'+(prepFor(r)?' · 준비 '+prepFor(r)+'초':'')+'</p></div>'+
 para(persisted?'나중에 홈이나 내 콤보에서 시작할 수 있어요.':'홈에는 이번에만 보여요. 내 콤보에서 다시 열 수 있어요.','hint')+
 '<div class="sheetBtns ccDecision"><button class="btn alt" data-act="ccLater">나중에 하기</button><button class="btn" data-act="ccNow">지금 연습하기</button></div>'+mini('cxJustSaved',icon('share',17)+'콤보 공유','blue centerAct cxKeep'));
 el('sheetTitle').tabIndex=-1;el('sheetTitle').focus({preventScroll:true});
}
function ccActions(k,b,i){
 if(k==='ccChoose'){ccStyleSheet();return true}
 if(k==='ccSelect'){ccStyleSheet(i,'[data-act="ccSelect"][aria-pressed="true"]');return true}
 if(k==='ccStar'){
  const id=ccStyles[ccIndex].id,stars=ccLoadStars();
  try{
   if(!stars)throw Error();
   const next=stars.includes(id)?stars.filter(x=>x!==id):[...stars,id];
   localStorage.setItem(ccFavorites,JSON.stringify(next));
   ccStyleSheet(ccIndex,'[data-act="ccStar"]');
  }catch{el('ccWarn').textContent='즐겨찾기를 저장하지 못했어요. 저장 공간을 확인하세요.'}
  return true;
 }
 if(k==='ccStyle'){
  const chain=ccStyles[ccIndex]?.items[i]?.[1];
  if(chain)setUp(getPlanID('combo',2,60,15,chain));
  return true;
 }
 if(k==='ccLater'||k==='ccNow'){
  const id=ccSavedId;ccSavedId=null;
  if(!id||!dlg.open||!dlg.querySelector('[data-act="ccNow"]'))return true;
  app.refreshStored();const s=app.snapshot();
  if(s.error||s.state.active||s.running){render('home');return true}
  const now=loadPlans();
  if(now.locked){dlg.close();toast('저장된 콤보를 확인할 수 없어요.');return true}
  const changed=!now.combos.includes(id)||JSON.stringify(now)!==JSON.stringify(plans);
  if(changed){
   plans=now;restoreTimer();render('library');
   toast('다른 창에서 설정이 바뀌었어요. 목록을 다시 확인하세요.');return true;
  }
  if(k==='ccLater'){dlg.close();focusButton('comboOpen')}
  else launchPlan(id);
  return true;
 }
 return ccEdit(k,i);
}

function samplesList(){
 return '<div class="sampleList">'+top('따라 할 콤보','<span>2라운드</span>')+comboSamples.map(([title,moves],i)=>'<button class="twig" data-act="comboSample" data-i="'+i+'"><span class="bud">'+icon('play',15)+'</span><span><b>'+title+'</b><small>'+moves.join(' → ')+'</small></span>'+icon('chev',18)+'</button>').join('')+'</div>';
}
function rhythmSelect(){
 return '<div class="paces"><strong>따라 하기 속도</strong><div>'+[[2000,'천천히'],[1200,'보통'],[800,'빠르게']].map(([n,w])=>'<button data-act="beat" data-n="'+n+'" aria-pressed="'+(draft.beat===n)+'">'+w+'<small>'+n/1000+'초</small></button>').join('')+'</div><p>한 동작씩 따라 하고 마지막에 한 박자 쉬어요.</p></div>';
}
function beatFor(id){const n=plans.beats?.[id];return [800,1200,2000].includes(n)?n:2000}
function stepFor(r,remaining,beat){
 const idx=Math.floor(Math.max(0,r.work*1000-remaining)/beat)%(r.moves.length+1);
 return {idx,current:r.moves[idx]||'자세 정리',next:r.moves[idx+1]||(idx===r.moves.length?r.moves[0]:'자세 정리')};
}
let follow=null;
function chainMarkup(r,a){
 follow={r,beat:cxLiveBeat(r,a),last:-1};
 return '<div class="follow"><div class="ticks" aria-hidden="true">'+r.moves.map(()=>'<i></i>').join('')+'</div><small id="moveIndex"></small><strong id="moveNow"></strong><span id="moveNext"></span></div>';
}
function updateCue(clk){
 if(!follow||!el('moveNow')||clk.phase==='rest')return;
 const {r,beat,last}=follow,{idx,current,next}=stepFor(r,clk.remainingMs,beat);
 if(last===idx)return;
 follow.last=idx;
 el('moveIndex').textContent=idx===r.moves.length?'한 박자 쉬기':'동작 '+(idx+1)+' / '+r.moves.length;
 el('moveNow').textContent=current;el('moveNow').classList.toggle('longMove',current.length>6);
 el('moveNext').textContent='다음 · '+next;
 main.querySelectorAll('.ticks i').forEach((x,i)=>x.className=idx===i?'on':idx>i?'past':'');
 
}
function setUp(id,fromCombo=false,opt={}){
 let r=lookup(id);if(!r||app.snapshot().state.active)return;
 if(roadKey(baseOf(r)))r=preferred(baseOf(r));
 if(!opt.nested&&!opt.back)courseHistory.length=0;
 if(!fromCombo)comboReturn=null;
 oldCombo=fromCombo?comboOrigin:r.base==='combo'&&plans.combos.includes(id)?id:null;
 draft=opt.back?.state?{...opt.back.state}:{base:baseOf(r),rounds:r.rounds,work:r.work,rest:r.rounds===1?30:r.rest,
  prep:fromCombo?(comboSetup.prep??prepFor(r)):prepFor(r),moves:r.moves?.slice(),tone:(fromCombo?comboSetup.tone:null)??app.snapshot().state.tone,
  voice:(fromCombo?comboSetup.voice:undefined)??plans.voices?.[id]??true,
  beat:(fromCombo?comboSetup.beat:undefined)??beatFor(id)};
 if(fromCombo&&comboSetup.remix)draft.remix=true;
 if(r.stopwatch)gpsDraft=false;
 const combo=draft.base==='combo',simple=draft.base==='timer',root=!combo&&!simple&&!r.parent&&!r.challenge;
 const rows=[['rounds','라운드 수'],['work','운동 시간'],['rest','휴식 시간'],['prep','시작 준비']].filter(([k])=>!r.challenge||k!=='rounds').map(([k,t])=>'<div class="adjust"><b>'+t+'</b>'+tool('down-'+k,'minus',t+' 줄이기')+'<output aria-label="'+t+'" id="val-'+k+'"></output>'+tool('up-'+k,'plus',t+' 늘리기')+'</div>').join('');
 const presets=simple?'<div class="fastModes" role="group" aria-label="타이머 프리셋">'+[3,6,9,12,0].map(n=>'<button data-act="quickClock" data-n="'+n+'" aria-label="'+(n?n+'라운드 프리셋':'인터벌 프리셋')+'">'+(n?n+'R':'인터벌')+'</button>').join('')+'</div><p id="fastTiming" class="hint" aria-live="polite"></p>':'';
 const timing=presets+'<div class="configTitle"><strong>'+(root?'기본 훈련 설정':simple?'시간과 라운드':'라운드 설정')+'</strong>'+mini('resetPlan','기본값','blue')+'</div>'+
 '<div class="config">'+rows+'</div><div class="toneRow"><button id="sheetTone" data-act="sheetTone" aria-pressed="'+draft.tone+'"></button><small>준비 시간은 별도</small></div>'+
 (root?'<details class="defaultRounds"><summary>기본 훈련 순서'+icon('down',18)+'</summary><div id="focusPreview"></div></details>':'');
 const items=getPanels(r),first=items.some(([k])=>k===opt.tab)?opt.tab:items[0][0];
 const content={timing:r.stopwatch?roadSettings():timing.replace('<small>준비 시간은 별도</small>','<button class="sampleBell" data-act="tryBell" data-kind="start">'+icon('play',14)+'벨 듣기</button>')+'<p class="hint prepHint">총시간에서 시작 준비 시간은 제외해요.</p>'};
 if(root)content.path=branchPage(r);
 if(r.challenge)content.rounds='<div id="sessionRounds"></div>'+para('라운드마다 화면에 표시된 동작을 반복하세요. 준비 시간과 휴식은 운동 기록에서 빠져요.','hint space1');
 else if(!simple&&!combo)content.guide=manualPanel(r);
 if(r.parent)content.rounds=r.stopwatch?roadOrder(r):lessonOutline(r);
 if(combo)content.speed=audioForm()+'<div class="configTitle"><strong>동작 순서</strong>'+mini('reedit','동작 수정','blue')+'</div><div class="stepWords ownSteps">'+stepsMarkup(r.moves)+'</div>'+rhythmSelect();
 if(opt.intro)draft.intro=true;
 const last=courseHistory.at(-1)?.state.base||r.parent;
 const up=comboReturn?tool('exitMix','back','이전 훈련으로 돌아가기'):last?tool('backTree','back',PROGRAMS[last].name+' 커리큘럼으로 돌아가기'):draft.intro?'<button class="iconbtn" data-act="introMonth" data-id="'+draft.base+'" aria-label="기술별 입문 과정으로 돌아가기">'+icon('back',22)+'</button>':'';
 const sub=combo?'한 동작씩 보고 따라 하기':simple?'':r.parent?PROGRAMS[r.parent].name+' · '+(courseFor(r.parent).findIndex(x=>x.id===draft.base)+1)+'번째 과정':r.desc;
 const title=draft.remix?'새 콤보':getSheetTitle(draft.base);
 const heading='<div class="workTitle">'+up+(!up&&!simple?thumb(r):'')+
  '<div><h2 id="sheetTitle" tabindex="-1">'+title+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>'+tool('close','cross','닫기')+'</div>';
 const foot='<div class="planFoot">'+(r.stopwatch?gpsChoice():'')+'<p id="planError" role="alert"></p><div class="sum"><span id="sessionLabel"></span><b id="totalTime" aria-live="polite"></b></div>'+
 '<div class="sheetBtns">'+action('laterPlan',draft.remix?'새로 저장':combo?'콤보 저장':'저장만 하기','alt')+action('beginPlan',icon('play',17)+(draft.remix?'저장 후 시작':combo?'따라 하기':r.stopwatch?'로드워크 시작':root?'기본 훈련 시작':'운동 시작'))+'</div></div>';
 dlg.innerHTML='<div class="sheetIn workoutInfo'+(simple?' timerSetup':'')+'">'+heading+tabsFor(items,first)+'<div class="planBody">'+buildPanelTabs(items,content,first)+'</div>'+foot+'</div>';
 selectedPane='';paneScroll={...opt.back?.scroll};
 if(!dlg.open)dlg.showModal();
 updateTimer();setPanel(first);dlg.scrollTop=0;
 if(combo){ringSpeech.refresh();paintAudio()}
 el('sheetTitle').focus({preventScroll:true});
}
function updateTimer(){
 const r=lookup(asId(draft));if(!r)return;
 if(r.base==='combo'&&!comboClash(r)&&draft.remix&&el('planError')?.textContent.startsWith('같은 콤보가 있어요.'))el('planError').textContent='';
 if(r.base==='combo'&&!comboClash(r)&&el('planError')?.querySelector('[data-act="openSavedCombo"]'))el('planError').textContent='';
 if(!r.stopwatch)for(const k of Object.keys(lim)){
  if(r.challenge&&k==='rounds')continue;
  const out=el('val-'+k),skip=k==='rest'&&r.rounds===1;
  out.value=k==='rounds'?r.rounds:k==='prep'?(draft.prep?draft.prep+'초':'없음'):skip||!r[k]?'없음':timeLabel(r[k]);
  dlg.querySelector('[data-act="down-'+k+'"]').disabled=skip||draft[k]<=lim[k][0];
  dlg.querySelector('[data-act="up-'+k+'"]').disabled=skip||draft[k]>=lim[k][1];
 }
 if(draft.base==='timer'&&el('fastTiming')){
  let title='직접 설정';
  for(const btn of dlg.querySelectorAll('[data-act="quickClock"]')){
   const n=Number(btn.dataset.n),match=n?r.rounds===n&&r.work===180&&r.rest===30:r.rounds===12&&r.work===30&&r.rest===15;
   btn.setAttribute('aria-pressed',String(match));
   if(match)title=n?'경기식':'인터벌';
  }
  el('fastTiming').textContent=title+' · '+clockLabel(r);
 }
 const priv=el('sheetTone');priv.setAttribute('aria-pressed',String(draft.tone));
 priv.innerHTML=icon(draft.tone?'bell':'silent',18)+'공통 알림음 '+(draft.tone?'켜짐':'꺼짐');
 if(r.stopwatch){
  el('totalTime').textContent='00:00';
  el('sessionLabel').textContent='스톱워치 · 직접 종료';
  return;
 }
 el('totalTime').textContent=durationText(total(r));
 el('sessionLabel').textContent=r.challenge&&r.name.endsWith(r.rounds+'라운드')?r.name:(draft.base==='timer'?'타이머':r.name)+' · '+r.rounds+'라운드';
 const outline=el('sessionRounds');
 if(outline){
  outline.innerHTML='<div class="pathIntro"><h3>'+r.rounds+'라운드</h3><span>운동 '+durationText(r.work)+(r.rounds>1?' · 휴식 '+(r.rest?durationText(r.rest):'없음'):'')+'</span></div>'+roundRows(r);
 }
 const wrap=el('focusPreview');
 if(wrap)wrap.innerHTML=roundRows(r);
}
function launchPlan(id,wantGps=false,shared=null){
 if(!lookup(id)||app.snapshot().state.active)return;
 cueEpoch++;selected=id;
 if(lookup(id).stopwatch&&app.snapshot().state.tone)unlockAudio();
 if(dlg.open)dlg.close();
 if(!app.start(id,shared)){render('home');focusButton('retry');return}
 if(lookup(id).stopwatch){
  if(wantGps)gpsWanted=app.snapshot().state.active.id;
  render('train');return
 }
 ringSpeech.refresh();ringSpeech.retry();
 if(app.snapshot().state.tone)unlockAudio();
 prepSeconds=shared?.prep??prepFor(lookup(id));if(prepSeconds>0){beginPrep();return}
 app.useTimer(document.visibilityState==='visible');render('train');
}
function commitPlan(start){
 if(draft?.remix&&(app.refreshStored()||app.snapshot().state.active)){render('home');toast('운동 상태가 바뀌었어요. 홈에서 확인하세요.');return}
 const s=app.snapshot();if(!draft||s.state.active||s.error)return;
 const r=lookup(asId(draft));if(!r)return;
 if(!saveChoice(r)){
  if(comboClash(r)){
   if(draft.remix){el('planError').textContent='같은 콤보가 있어요. 동작이나 라운드 수, 운동·휴식 시간을 바꾸면 따로 저장할 수 있어요.';return}
   el('planError').innerHTML='동작과 라운드 설정이 같은 콤보가 있어요. 기존 콤보는 그대로예요.'+
    '<span style="display:flex;gap:18px">'+mini('reedit','동작 수정','blue')+mini('openSavedCombo','저장된 콤보 열기','blue')+'</span>';
   return;
  }
  el('planError').textContent='설정을 저장하지 못했어요. 다른 창에서 수정했거나 저장 공간이 부족해요. 기존 기록은 그대로예요.';return;
 }
 if(r.base==='combo')oldCombo=r.id;
 const persisted=setHero(r.id);
 
 if(draft.tone!==s.state.tone){
  if(draft.tone)unlockAudio();else quietBell();
  pausingTap=true;try{if(!app.setTone()){render('home');return}}finally{pausingTap=false}
 }
 if(start){launchPlan(r.id,r.stopwatch&&gpsDraft);return}
 if(r.base==='combo'){category='mine';render('library');if(page==='library')ccAfterSave(r,persisted);return}
 else render('home');
 toast(!persisted?'설정을 저장했어요. 홈 선택은 이번에만 적용돼요.':r.base==='combo'?'내 콤보에 저장했어요.':'저장했어요. 홈에서 시작할 수 있어요.');
}
const top=(t,more='')=>'<div class="topline"><h2>'+t+'</h2>'+more+'</div>';
function itemRow(t,small=false){
 const r=preferred(t.id),touched=!r.stopwatch&&(r.id!==t.id||prepFor(r)>0);
 const count=courseFor(t.id).length;
 const details=r.stopwatch?'스톱워치 · 자유 시간':r.rounds+'<span class="fullUnit">라운드</span><span class="shortUnit">R</span> · '+durationText(total(r));
 const flag=small?'':'<span class="itemMeta">'+count+'개 과정</span>';
 return '<button class="trainingRow" data-act="seeRoutine" data-key="'+t.id+'">'+thumb(r)+'<span class="rowText"><b>'+r.name+'</b><small>'+details+(touched&&!small?' · 내 설정':'')+(small?'<span class="homeMeta"> · '+count+'개 과정</span>':'')+'</small></span>'+flag+icon('chev',18)+'</button>';
}
function groupedBook(){
 return (category==='all'?introTile(app.snapshot()):'')+types.slice(1,-1).filter(([key])=>category==='all'||category===key).map(([key,name])=>{
  const list=routines.filter(r=>groupOf(r)===key);
  return '<section class="shelf"><h2>'+name+'<span>'+list.length+'개</span></h2><div class="bookGrid">'+list.map(t=>itemRow(t)).join('')+'</div></section>';
 }).join('');
}
function libraryView(){
 const show=category==='mine';
 const custom=plans.combos.map((id,i)=>{const r=lookup(id);
 return '<div class="savedCombo cxRow"><button class="trainingRow" data-act="comboOpen" data-i="'+i+'">'+thumb(r)+'<span class="rowText"><b>'+esc(r.moves.join(' → '))+'</b><small>'+clockLabel(r)+'</small></span>'+icon('chev',17)+'</button>'+'<div class="cxTools"><button class="cxShare" data-act="cxShare" data-i="'+i+'" aria-label="'+(i+1)+'번 콤보 공유">'+icon('share',17)+'공유</button>'+tool('comboErase-'+i,'remove',(i+1)+'번 콤보 삭제')+'</div></div>'}).join('');
 return '<section class="standard bookPage"><div class="bookTitle">'+tool('backBook','back','홈으로 돌아가기')+'<h1 tabindex="-1">'+(show?'내 콤보':'훈련 루틴')+'</h1>'+mini('myPlans',show?icon('layers',20)+'전체 루틴':icon('glove',21)+'내 콤보','blue')+'</div>'+
 (!show?'<div class="kinds" role="group" aria-label="훈련 종류">'+types.slice(0,-1).map(([k,n])=>'<button data-act="filter" data-id="'+k+'" aria-pressed="'+(category===k)+'">'+n+'</button>').join('')+'</div>'+groupedBook():
 '<div class="myShelf">'+cxShelf()+top('저장한 콤보','<span>'+plans.combos.length+'개</span>')+
  (custom||'<p class="noneSaved">친구가 보낸 콤보를 불러오거나 직접 만들어 보세요.</p>')+
  '<button class="ccOpen" data-act="ccChoose">'+icon('layers',21)+'<b>선수 스타일</b><small>6명 · 19개 콤보</small>'+icon('chev',18)+'</button>'+samplesList()+'</div>')+'</section>';
}
function openBook(tab='all'){
 if(page==='home')homeY=window.scrollY;
 category=tab;render('library');
}
let comboMoves=[],comboOrigin=null,comboSetup=null;
const movePalette=['잽','크로스','앞손 훅','뒷손 훅','어퍼컷','가드','슬립','롤','스텝','피벗','회피','스텝 아웃','리드 훅','리어 훅','체크 훅','롱 훅','쇼트 훅','더블 훅','바디 훅','셔블 훅','사이드 스텝'];
const moveTypes=[
 ['기본 펀치',[0,1,4]],
 ['훅',[12,13,16,15,14,17,18,19]],
 ['방어',[5,6,7,10]],
 ['스텝',[8,9,11,20]]
];
function editCombo(r=null,id=null,keepSource=false){
 if(!keepSource)comboReturn=null;
 ccPick=-1;ccUndo=[];
 comboOrigin=id;comboMoves=r?.moves?.slice()||[];comboSetup={...(r||{rounds:3,work:120,rest:30})};
 comboSetup.tone??=app.clock().tone;comboSetup.voice??=plans.voices?.[id]??true;
 ringSpeech.refresh();
 const types=moveTypes.map(([label],i)=>'<button data-act="moveType" data-i="'+i+'" aria-pressed="'+(i===0)+'">'+label+'</button>').join('');
 const groups=moveTypes.map(([name,ids],i)=>'<div class="moveGrid" data-group="'+i+'" aria-label="'+name+'" role="group" '+(i?'hidden':'')+'>'+ids.map(k=>'<button data-act="addMove" data-i="'+k+'">'+movePalette[k]+(k===12?'<small>앞손</small>':k===13?'<small>뒷손</small>':'')+'</button>').join('')+'</div>').join('');
 const back=comboReturn?'<button class="returnMix" data-act="exitMix">'+icon('back',18)+PROGRAMS[comboReturn.entry.state.base].name+' 돌아가기</button>':'';
 dialog(r?.remix?'내 스타일로 편집':id?'콤보 수정':'콤보 만들기','<div class="planBody composer">'+back+(r?.remix?para('받은 콤보는 그대로 두고 새 콤보로 저장해요.','cxHelp'):'')+editorSpeech()+'<div class="comboTop"><span id="moveCount"></span>'+mini('ccUndo','되돌리기','blue')+mini('clearMoves','비우기','blue')+'</div><div id="comboSeq" aria-live="polite"></div><div id="ccOps" role="group" aria-label="선택한 동작 편집" hidden>'+mini('ccBefore',icon('back',15)+'앞으로','blue')+mini('ccAfter','뒤로'+icon('forward',15),'blue')+mini('ccDelete','빼기','danger')+mini('ccDone','완료','blue')+'</div><p class="hint" id="ccHint" role="status"></p><div class="moveType" role="group" aria-label="동작 종류">'+types+'</div>'+groups+'<details class="freeMove"><summary>기타 · 직접 입력 '+icon('down',17)+'</summary><div class="freeRow"><input id="freeText" placeholder="동작 이름" aria-label="동작 직접 입력" maxlength="14" autocomplete="off">'+mini('addFree','추가','blue')+'</div></details><p id="planError" role="alert"></p></div><div class="planFoot">'+action('comboSetup','음성·속도 확인'+icon('chev',18))+'</div>');
 drawCombo();el('sheetTitle').tabIndex=-1;el('sheetTitle').focus({preventScroll:true});
}
let ccPick=-1,ccUndo=[];
function ccSnapshot(){
 ccUndo.push({moves:comboMoves.slice(),pick:ccPick});
 if(ccUndo.length>48)ccUndo.shift();
}
function ccAdd(n){
 if(!validMove(n)||ccPick<0&&comboMoves.length>=8)return;
 ccSnapshot();
 if(ccPick>=0)comboMoves[ccPick]=n;
 else comboMoves.push(n);
 ccPick=-1;drawCombo();if(comboSetup.tone&&comboSetup.voice)editorSay(n);
}
function ccEdit(k,i){
 if(k==='ccUndo'){
  const prev=ccUndo.pop();if(!prev)return true;
  comboMoves=prev.moves;ccPick=prev.pick;
 }else if(k==='ccPick'){
  if(!comboMoves[i])return true;
  ccPick=ccPick===i?-1:i;
 }else if(k==='ccDone')ccPick=-1;
 else if(k==='ccDelete'&&ccPick>=0){
  ccSnapshot();comboMoves.splice(ccPick,1);ccPick=-1;
 }else if((k==='ccBefore'||k==='ccAfter')&&ccPick>=0){
  const to=ccPick+(k==='ccBefore'?-1:1);
  if(!comboMoves[to])return true;
  ccSnapshot();
  [comboMoves[to],comboMoves[ccPick]]=[comboMoves[ccPick],comboMoves[to]];ccPick=to;
 }else return false;
 drawCombo();
 if(k==='ccPick')dlg.querySelector('[data-act="ccPick"][data-i="'+i+'"]')?.focus({preventScroll:true});
 return true;
}
function drawCombo(){
 const picked=ccPick>=0,full=comboMoves.length>=8&&!picked;
 el('moveCount').textContent='동작 '+comboMoves.length+' / 8';
 el('comboSeq').innerHTML=comboMoves.length?comboMoves.map((n,i)=>'<button data-act="ccPick" data-i="'+i+'" aria-pressed="'+(i===ccPick)+'" aria-label="'+(i+1)+'번 '+esc(n)+' 편집">'+esc(n)+'</button>').join('<i>→</i>'):'<span>아래에서 동작 선택</span>';
 el('ccOps').hidden=!picked;
 el('ccHint').textContent=picked?(ccPick+1)+'번 동작을 바꾸려면 아래에서 새 동작을 고르세요.':comboMoves.length?'동작을 누르면 순서를 옮기거나 바꿀 수 있어요.':'최대 8개까지 연결할 수 있어요.';
 const ctl=a=>dlg.querySelector('[data-act="'+a+'"]');
 ctl('ccUndo').disabled=!ccUndo.length;
 ctl('ccBefore').disabled=ccPick<=0;
 ctl('ccAfter').disabled=ccPick===comboMoves.length-1;
 ctl('clearMoves').disabled=!comboMoves.length;
 ctl('comboSetup').disabled=!comboMoves.length;
 ctl('addFree').textContent=picked?'교체':'추가';
 el('freeText').disabled=full&&!el('freeText').value;
 dlg.querySelectorAll('[data-act="addMove"],[data-act="addFree"]').forEach(b=>b.disabled=full);
 el('planError').textContent='';
}
function comboAction(k,b){
 const i=Number(b.dataset.i);
 if(k.startsWith('cc'))return ccActions(k,b,i);
 if(k==='moveType'){
  dlg.querySelectorAll('[data-act="moveType"]').forEach(x=>x.setAttribute('aria-pressed',String(b===x)));
  dlg.querySelectorAll('.moveGrid').forEach(x=>x.hidden=Number(x.dataset.group)!==i);return true;
 }
 if(k==='newCombo'){editCombo();return true}
 if(k==='openSavedCombo'){
  const saved=lookup(asId(draft));
  if(saved&&comboClash(saved))setUp(saved.id);
  return true;
 }
 if(k==='comboOpen'){const r=lookup(plans.combos[i]);if(r)setUp(r.id);return true}
 if(k==='reedit'){editCombo({...lookup(asId(draft)),prep:draft.prep,tone:draft.tone,beat:draft.beat,voice:draft.voice,remix:draft.remix},oldCombo,true);return true}
 if(k==='clearMoves'){ccSnapshot();ccPick=-1;comboMoves=[];drawCombo();return true}
 if(k==='addMove'){ccAdd(movePalette[i]);return true}
 if(k==='addFree'){
  const input=el('freeText'),word=input.value.trim();
  if(!validMove(word)){el('planError').textContent='한글·영문·숫자로 동작을 입력하세요. 최대 14자예요.';input.focus();return true}
  if(comboMoves.length<8||ccPick>=0){input.value='';ccAdd(word)}return true;
 }
 if(k==='comboSetup'){
  if(!validCombo(comboMoves))return true;
  if(el('freeText').value.trim()){el('planError').textContent='입력한 동작을 추가하거나 지워 주세요.';return true}
  setUp(getPlanID('combo',comboSetup.rounds,comboSetup.work,comboSetup.rest,comboMoves),true);return true
 }
 if(k.startsWith('comboErase-')){
  const pos=Number(k.slice(11)),r=lookup(plans.combos[pos]);if(!r)return true;
  dialog('콤보를 지울까요?',para(esc(r.moves.join(' → ')),'intro')+para('이전 운동 기록은 남아요.','muted')+'<div class="sheetBtns space">'+action('close','취소','alt')+action('confirmCombo-'+pos,'삭제','out')+'</div>');return true
 }
 if(k.startsWith('confirmCombo-')){
  const pos=Number(k.slice(13)),id=plans.combos[pos];if(!id)return true;
  const preps={...plans.preps},beats={...plans.beats};delete preps[id];delete beats[id];
  const voices={...plans.voices};delete voices[id];
  if(!savePlans({...plans,preps,beats,voices,combos:plans.combos.filter(x=>x!==id)})){dialog('삭제하지 못했어요.',para('저장 상태를 확인하고 다시 시도하세요.','hint'));return true}
  if(id===selected)setHero(plans.choices.timer||'timer-3-180-60');
  render('library');return true
 }
 return false;
}

function prefs(){
 dialog('설정','<div class="settings"><details class="peInstall"><summary>홈 화면에 추가</summary><div class="peWeb"><img src="./phone.png" width="164" height="164" alt="PUNCH ERA 모바일 접속 QR 코드"><p>휴대폰 카메라로 스캔하세요.</p></div><p><b>iPhone</b><br>Safari에서 공유 → 홈 화면에 추가 → 웹 앱으로 열기 → 추가</p><p><b>Android</b><br>Chrome 메뉴에서 홈 화면에 추가 또는 설치를 선택하세요.</p><p>운동 기록은 기기에 저장돼요. 설치 후에는 홈 화면 아이콘으로 열어 훈련하세요.</p></details>'+bell(app.snapshot(),true)+ringControls()+coachSettings()+
  '<div class="pref"><b>기록과 사진</b><p>운동 기록과 보관한 사진 카드는 이 브라우저에 저장돼요. 파일을 옮기거나 브라우저 데이터를 지우면 사라질 수 있어요.</p></div>'+
  mini('arcOpen',icon('saveimage',18)+'기록 백업'+icon('chev',16),'arcOpen blue')+
  '<div class="pref"><b>영상 분석</b><p>영상은 기기에서만 열어요. 저장한 복기에는 코너 위치, 영상 확인값, 시간, 판정, 대화가 남아요. 원본은 사진 앱에서 관리하세요.</p></div></div>'+action('close','확인'));
}
// Workout history only. This screen never imports into the live store.
const arcLimit=8*1024*1024,arcCount=30000;
function arcPayload(rows){
 return {app:'punch-era-history',version:1,data:{logs:rows.map(row=>{
  const rt=lookup(row.routine);
  return {date:dayKey(new Date(row.date)),type:rt.moves?'내 콤보':rt.name,rounds:row.done,seconds:seconds(row),result:row.result};
 })}};
}
function arcDay(s){
 if(typeof s!=='string'||!/^\d{4}-\d\d-\d\d(?:T\d\d:\d\d:\d\d(?:\.\d{1,9})?(?:Z|[+-]\d\d:\d\d)?)?$/.test(s)||!Number.isFinite(Date.parse(s)))return false;
 return new Date(s.slice(0,10)+'T00:00:00Z').toISOString().slice(0,10)===s.slice(0,10);
}
function arcTotals(payload){
 const old=payload?.app==='boxing-tracker',logs=payload?.data?.logs;
 if(!(old||payload?.app==='punch-era-history')||payload.version!==1||!Array.isArray(logs)||logs.length>arcCount)throw Error('schema');
 const sums={old,count:logs.length,rounds:0,secs:0,timed:0,rounded:0};
 const number=v=>{
  if(old&&typeof v==='string'&&/^\d{1,10}(?:\.\d+)?$/.test(v))v=Number(v);
  if(!Number.isFinite(v)||v<0)throw Error('number');
  return v;
 };
 for(const item of logs){
  if(!arcDay(item?.date))throw Error('date');
  const rounds=old?(item.rounds??item.totalRounds??item.completedRounds??item.round):item.rounds;
  const time=old?(item.minutes??item.duration):item.seconds;
  if(!old&&(!['full','partial'].includes(item.result)||typeof item.type!=='string'||!item.type.trim()||item.type.length>128||
    !Number.isSafeInteger(time)||time<=0||!Number.isSafeInteger(rounds)))throw Error('log');
  if(rounds!=null){
   const n=number(rounds);
   if(!Number.isSafeInteger(n)||n>1000000)throw Error('rounds');
   sums.rounds+=n;sums.rounded++;
  }
  if(time!=null){
   const t=Math.round(number(time)*(old?60:1));
   if(!Number.isSafeInteger(t)||!Number.isSafeInteger(t+sums.secs))throw Error('time');
   sums.secs+=t;sums.timed++;
  }
  if(rounds==null&&time==null&&(typeof item.type!=='string'||!item.type.trim()))throw Error('missing');
 }
 return sums;
}
function arcShow(){
 const s=app.snapshot(),rows=s.state.history;
 const n=rows.length,disabled=s.error||!n||n>arcCount;
 dialog('기록 백업','<div class="arcBox"><section><h3>이 기기의 운동 기록 · '+n+'건</h3>'+
  para('날짜, 훈련명, 라운드, 운동 시간, 완료 여부를 저장해요. 프로필과 사진, 영상, 콤보 동작은 제외해요.','muted')+
  '<button class="btn" data-act="arcDownload" '+(disabled?'disabled':'')+'>'+icon('saveimage',18)+'기록 파일 저장</button>'+
  '<p id="arcSaveStatus" role="status">'+(s.error?'기록을 확인할 수 없어 저장을 중단했어요.':!n?'운동을 마치면 저장할 수 있어요.':n>arcCount?'기록이 3만 건을 넘었어요.':'')+'</p></section>'+
  '<section><h3>백업 미리보기</h3>'+
  para('구버전과 새 버전의 JSON 파일에서 합계만 확인해요. 기록을 복원하거나 현재 기록에 합치지 않아요.','muted')+
  '<input id="arcInput" type="file" accept=".json,application/json" hidden>'+
  action('arcChoose',icon('book',18)+'기록 파일 열기','alt')+
  '<p id="arcReadStatus" role="status"></p><div id="arcTotals" aria-live="polite"></div>'+
  para('이 기기에서만 열어요. 최대 8MB, 3만 건까지 지원해요.','arcFine')+'</section>'+
  mini('arcBack',icon('back',17)+'설정으로 돌아가기','centerAct blue')+'</div>');
 const input=el('arcInput');
 input.onchange=()=>{const file=input.files?.[0];input.value='';if(file)arcPreview(file)};
 const title=el('sheetTitle');title.tabIndex=-1;title.focus({preventScroll:true});
}
async function arcPreview(file){
 const note=el('arcReadStatus'),panel=el('arcTotals'),token=Symbol();
 if(!note||!panel)return;
 panel.job=token;panel.textContent='';note.textContent='기록을 확인하고 있어요.';
 if(!file||!Number.isSafeInteger(file.size)||file.size<=0||file.size>arcLimit||!/.+\.json$/i.test(file.name)){
  note.textContent='내용이 있는 8MB 이하의 JSON 파일을 선택해 주세요.';return;
 }
 try{
  const text=await file.text();
  if(!dlg.open||!panel.isConnected||panel.job!==token)return;
  const s=arcTotals(JSON.parse(text.replace(/^\uFEFF/,'')));
  const format=(value,known)=>known===0&&s.count?'정보 없음':value+(known<s.count?' ('+known+'건)':'');
  const row=(key,val)=>'<div><dt>'+key+'</dt><dd>'+val+'</dd></div>';
  const h=Math.floor(s.secs/3600),m=Math.floor(s.secs%3600/60),sec=s.secs%60;
  const label=(h?h+'시간 ':'')+(m?m+'분 ':'')+((!h&&!m)||sec?sec+'초':'');
  panel.innerHTML='<h4>'+(s.old?'구버전':'새 버전')+' · 파일 합계</h4><dl>'+
   row('운동 기록',s.count+'건')+row('라운드',format(s.rounds+'R',s.rounded))+row('운동 시간',format(label.trim(),s.timed))+'</dl>'+
   (s.timed<s.count||s.rounded<s.count?para('값이 있는 기록만 항목별로 더했어요.','arcFine'):'');
  note.textContent='';panel.scrollIntoView({block:'nearest'});
 }catch{
  if(dlg.open&&panel.isConnected&&panel.job===token)note.textContent='기록을 읽을 수 없어요. PUNCH ERA에서 저장한 운동 기록 JSON인지 확인해 주세요.';
 }
}
function arcSave(){
 const note=el('arcSaveStatus');if(!note)return;
 const s=app.snapshot();
 if(s.error||!s.state.history.length||s.state.history.length>arcCount){note.textContent='운동 기록을 먼저 확인하세요.';return}
 let url,link;
 try{
  const payload=arcPayload(s.state.history);arcTotals(payload);
  const file=new Blob([JSON.stringify(payload)],{type:'application/json'});
  if(file.size>arcLimit){note.textContent='파일이 8MB를 넘어 저장할 수 없어요.';return}
  link=document.createElement('a');url=URL.createObjectURL(file);
  link.href=url;link.download='PUNCH-ERA-history-'+dayKey(new Date())+'.json';
  document.body.append(link);link.click();
  note.textContent='다운로드를 요청했어요. 파일 앱이나 다운로드 폴더에서 확인하세요.';
 }catch{note.textContent='파일을 만들 수 없어요. 브라우저에서 다시 시도해 주세요.'}
 finally{link?.remove();if(url)setTimeout(()=>URL.revokeObjectURL(url),30000)}
}
function arcAction(k){
 switch(k){
  case 'arcOpen':arcShow();return true;
  case 'arcChoose':el('arcInput')?.click();return true;
  case 'arcDownload':arcSave();return true;
  case 'arcBack':prefs();dlg.querySelector('[data-act="arcOpen"]')?.focus();return true;
 }
 return false;
}

function shortcutVideo(){
 return '<button class="videoJump" data-act="video"><span class="videoIcon">'+icon('video',25)+'</span><span><b>스파링 · 영상 분석</b><small>두 사람의 판정 비교와 개인 복기</small></span>'+icon('chev',20)+'</button>';
}
Object.assign(icons,{
 road:'<path d="M7 3 3 21M17 3l4 18M12 3v3m0 4v4m0 4v3"/>',
 rope:'<path d="m3 4 3 4m15-4-3 4M6 8c-5 18 17 18 12 0M2 5l3 4m17-4-3 4"/>',
 pulse:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
 sliders:'<path d="M3 6h3m4 0h11M3 18h11m4 0h3"/><circle cx="8" cy="6" r="2.25"/><circle cx="16" cy="18" r="2.25"/>',
 aim:'<path d="M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3"/><circle cx="12" cy="12" r="4"/>'
});
let clockTimeout=null,preparing=false,prepDue=0,prepJob,coverURL='',coverRev=0;
function localClock(d){return pad(d.getHours())+':'+pad(d.getMinutes())}
function localDate(d){return (d.getMonth()+1)+'월 '+d.getDate()+'일 ('+'일월화수목금토'[d.getDay()]+')'}
function liveClock(){const d=new Date();return '<time class="localClock" aria-label="현재 날짜와 시간"><span>'+localDate(d)+'</span><b>'+localClock(d)+'</b></time>'}
function tickMinute(){
 clearTimeout(clockTimeout);
 const clock=main.querySelector('.localClock');if(!clock)return;
 const now=new Date();clock.dateTime=now.toISOString();
 if(page==='home')syncRecap(now);
 clock.querySelector('span').textContent=localDate(now);clock.querySelector('b').textContent=localClock(now);
 clockTimeout=setTimeout(tickMinute,60020-now.getTime()%60000);
}
// Keep the v18 background JPEG intact. Framing and its revision change in the same transaction.
let savedCover=null,coverVersion='',coverEdit=null,coverBoot,coverBusy=false,coverObserver;
function framePosition(p){
 const n=(v,max,floor,base)=>Number.isFinite(v)?Math.min(max,Math.max(floor,Math.round(v))):base;
 return {x:n(p?.x,100,0,50),y:n(p?.y,100,0,42),zoom:n(p?.zoom,250,100,100)};
}
function frameFit(c,w,h){
 const k=Math.max(w/c.w,h/c.h)*c.pos.zoom/100;
 return {width:k*c.w,height:k*c.h,dx:Math.max(0,k*c.w-w),dy:Math.max(0,k*c.h-h)};
}
function frameMove(pos,fit,mx,my){
 return framePosition({zoom:pos.zoom,x:fit.dx<.5?pos.x:pos.x-mx*100/fit.dx,y:fit.dy<.5?pos.y:pos.y-my*100/fit.dy});
}
function heroStore(mode,payload,expected){
 return new Promise((ok,no)=>{
  const open=indexedDB.open('punch-era:cover:v1',1);
  let blocked=false;
  open.onupgradeneeded=()=>open.result.createObjectStore('home');
  open.onerror=open.onblocked=()=>{blocked=true;no(Error('blocked'))};
  open.onsuccess=()=>{
   const db=open.result;
   if(blocked){db.close();return}
   try{
    const trans=db.transaction('home',mode==='get'?'readonly':'readwrite'),s=trans.objectStore('home');
    let result,error;
    trans.oncomplete=()=>{db.close();ok(result)};
    trans.onabort=()=>{db.close();no(error||Error('store'))};
    const read=s.get('background'),meta=s.get('framing');
    meta.onsuccess=()=>{
     const blob=read.result,rev=meta.result?.rev||(blob?'legacy':'');
     if(mode==='get'){result={blob,rev,pos:framePosition(meta.result?.pos)};return}
     if(expected!==rev){error=Error('conflict');trans.abort();return}
     try{
      result=genID();
      if(mode==='clear')s.delete('background');
      else if(mode==='put')s.put(payload.blob,'background');
      else if(mode!=='frame'||!blob)throw Error('store');
      s.put({rev:result,pos:framePosition(payload?.pos)},'framing');
     }catch(e){error=e;trans.abort()}
    };
   }catch(err){db.close();no(err)}
  };
 });
}
function paintCover(node,c,url,w,h){
 if(!node)return;
 if(!c||!url){
  for(const prop of ['--cover','background-size','background-position'])node.style.removeProperty(prop);
  return;
 }
 const fit=frameFit(c,w,h);
 node.style.setProperty('--cover','url("'+url+'")');
 node.style.backgroundSize='auto, '+fit.width+'px '+fit.height+'px';
 node.style.backgroundPosition='center, '+c.pos.x+'% '+c.pos.y+'%';
}
function mountCover(){
 coverObserver?.disconnect();
 const hero=page==='home'?main.querySelector('.workout'):null;
 if(!hero)return;
 const paint=()=>paintCover(hero,savedCover,coverURL,hero.clientWidth,hero.clientHeight);
 paint();
 if(savedCover&&typeof ResizeObserver==='function'){coverObserver=new ResizeObserver(paint);coverObserver.observe(hero)}
}
function applyCover(c,rev){
 const prev=coverURL;
 coverURL=c?URL.createObjectURL(c.blob):'';
 savedCover=c;coverVersion=rev;
 mountCover();releaseURL(prev);
}
async function restoreCover(){
 const rev=coverRev;
 let url='';
 try{
  const data=await heroStore('get');
  if(data.blob instanceof Blob&&data.blob.type==='image/jpeg'){
   url=URL.createObjectURL(data.blob);
   const pic=await imageAt(url);
   if(rev===coverRev&&pic.naturalWidth&&pic.naturalHeight)applyCover({...data,w:pic.naturalWidth,h:pic.naturalHeight},data.rev);
  }else if(rev===coverRev)applyCover(null,data.rev);
 }catch{/* The default artwork remains available even when local storage is disabled. */}
 finally{releaseURL(url)}
}
function clearCoverEdit(){
 const c=coverEdit;coverEdit=null;
 c?.observer?.disconnect();
 if(c)releaseURL(c.url);
}
dlg.addEventListener('close',()=>{if(!dlg.open)clearCoverEdit()});
function coverDialog(){
 if(coverBusy)return;
 clearCoverEdit();
 dialog('홈 사진','<div class="coverMini" aria-hidden="true"></div>'+
  (savedCover?action('frameHero',icon('sliders',18)+'사진 위치 조절','space1'):'')+
  '<div class="coverActions">'+action('selectHero',icon('photo',19)+'앨범에서 선택',savedCover?'alt':'')+action('shootHero',icon('camera',19)+'촬영','alt')+'</div>'+
  (savedCover?mini('resetHero','기본 사진으로 복원','centerAct blue'):'')+
  para('홈에서만 보여요. 이 브라우저에 보관하고 운동 기록과 공유 카드에는 넣지 않아요.','hint space1')+
  '<p id="frameError" role="alert"></p>');
 if(savedCover){
  const preview=dlg.querySelector('.coverMini'),hero=main.querySelector('.workout');
  preview.style.aspectRatio=hero.clientWidth+'/'+hero.clientHeight;
  preview.style.maxHeight='32dvh';preview.style.width='auto';preview.style.maxWidth='100%';preview.style.margin='auto';
  preview.style.backgroundImage='url("'+coverURL+'")';
  preview.style.backgroundPosition=savedCover.pos.x+'% '+savedCover.pos.y+'%';
  preview.style.backgroundSize=frameFit(savedCover,preview.clientWidth,preview.clientHeight).width+'px auto';
 }
}
async function changeCover(file){
 if(!file||coverBusy||page!=='home')return;
 if(!isAccepted(file)||!file.size||file.size>32*1024*1024){
  const msg='32MB 이하의 사진을 선택해 주세요.';
  if(dlg.open&&el('frameError'))el('frameError').textContent=msg;else toast(msg);
  return;
 }
 await coverBoot;
 if(page!=='home'||coverBusy)return;
 const id=++coverRev;let pic=null,c=null;
 dialog('홈 사진','<p id="frameLoad" class="hint" role="status">미리보기를 준비하고 있어요.</p>');
 const loading=el('frameLoad');
 const current=()=>id===coverRev&&dlg.open&&page==='home'&&el('frameLoad')===loading;
 try{
  pic=await raster(file);if(!current())return;
  const scale=Math.min(1,1600/Math.max(pic.width,pic.height));
  c=document.createElement('canvas');c.width=Math.max(1,Math.round(pic.width*scale));c.height=Math.max(1,Math.round(pic.height*scale));
  c.getContext('2d',{alpha:false}).drawImage(pic,0,0,c.width,c.height);
  const blob=await encodeCanvas(c);if(!current())return;
  editCover({blob,w:c.width,h:c.height,pos:framePosition({zoom:115})});
 }catch{if(current()){coverDialog();el('frameError').textContent='사진을 열지 못했어요. JPG나 PNG로 다시 골라 주세요.'}}
 finally{releaseRaster(pic);releaseRaster(c)}
}
function updateCoverEdit(){
 const c=coverEdit;if(!c||!dlg.open||!c.stage.isConnected)return;
 const {stage,copy,hero,pos}=c;
 const w=hero.clientWidth,h=hero.clientHeight;
 if(!w||!h)return;
 const scale=Math.min(stage.parentElement.clientWidth/w,Math.max(132,(window.visualViewport?.height||innerHeight)*.37)/h,1);
 stage.style.width=w*scale+'px';stage.style.height=h*scale+'px';
 copy.style.width=w+'px';copy.style.height=h+'px';copy.style.transform='scale('+scale+')';
 paintCover(copy,c,c.url,w,h);
 const fit=frameFit(c,w*scale,h*scale);
 const limits={x:fit.dx<.5,y:fit.dy<.5,zoom:false};
 for(const key of ['x','y','zoom']){
  const input=el('frame-'+key);
  input.disabled=c.saving||limits[key];input.value=pos[key];
  const val=limits[key]?'고정':pos[key]+'%';
  el('frameValue-'+key).textContent=val;
  input.setAttribute('aria-valuetext',val);
 }
 el('home-photo-drag-hint').textContent=limits.x||limits.y?'확대하면 양방향으로 움직일 수 있어요.':'사진을 끌어서 위치를 맞춰 보세요.';
}
function editCover(data){
 const hero=main.querySelector('.workout');if(!hero||coverBusy)return;
 clearCoverEdit();
 const controls=[['zoom','확대'],['x','가로 위치'],['y','세로 위치']].map(([key,label])=>
  '<div class="frameSlider"><label for="frame-'+key+'">'+label+'</label><input type="range" id="frame-'+key+'" min="'+(key==='zoom'?100:0)+'" max="'+(key==='zoom'?250:100)+'" step="1"><span aria-hidden="true" id="frameValue-'+key+'"></span></div>').join('');
 dialog('사진 위치 조절','<div class="framePanel"><div class="frameOuter"><div id="heroFrame" role="img" aria-label="드래그로 사진 위치 조절" aria-describedby="home-photo-drag-hint"></div></div>'+
  '<div class="frameCaption"><p id="home-photo-drag-hint"></p><button data-act="frameDefault" aria-label="기본 위치로" class="textbtn blue">초기화</button></div>'+
  controls+'<p id="frameError" role="alert"></p>'+
  '<div class="sheetBtns">'+action('close','취소','alt')+action('frameApply','적용')+'</div></div>');
 const stage=el('heroFrame'),copy=hero.cloneNode(true);
 const c=coverEdit={...data,pos:framePosition(data.pos),saved:data===savedCover,expected:coverVersion,url:URL.createObjectURL(data.blob),stage,copy,hero,saving:false};
 copy.removeAttribute('id');copy.setAttribute('aria-hidden','true');copy.setAttribute('inert','');
 copy.querySelectorAll('[id],[data-act],button').forEach(el=>{el.removeAttribute('id');el.removeAttribute('data-act');el.tabIndex=-1});
 stage.append(copy);
 for(const key of ['x','y','zoom'])el('frame-'+key).addEventListener('input',e=>{
  if(c!==coverEdit||c.saving)return;
  c.pos=framePosition({...c.pos,[key]:Number(e.target.value)});updateCoverEdit();
 });
 let drag;
 stage.onpointerdown=e=>{
  if(c.saving||drag||e.button!==0)return;
  const rect=stage.getBoundingClientRect();
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,pos:c.pos,fit:frameFit(c,rect.width,rect.height)};
  stage.setPointerCapture(e.pointerId);stage.classList.add('moving');
 };
 stage.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||c.saving||c!==coverEdit)return;
  c.pos=frameMove(drag.pos,drag.fit,e.clientX-drag.x,e.clientY-drag.y);
  updateCoverEdit();
 };
 stage.onpointerup=stage.onlostpointercapture=stage.onpointercancel=e=>{
  if(e.pointerId===drag?.id){drag=null;stage.classList.remove('moving')}
 };
 if(typeof ResizeObserver==='function'){
  c.observer=new ResizeObserver(()=>{if(coverEdit===c)updateCoverEdit()});
  c.observer.observe(hero);c.observer.observe(stage.parentElement);
 }
 updateCoverEdit();
 el('sheetTitle').tabIndex=-1;el('sheetTitle').focus({preventScroll:true});
}
async function commitCover(clear=false){
 const c=coverEdit;
 if(coverBusy||!dlg.open||(!clear&&!c)||!el('frameError'))return;
 const out=el('frameError'),expected=clear?coverVersion:c.expected;
 coverBusy=true;
 if(c){c.saving=true;updateCoverEdit()}
 out.textContent='저장 중…';
 const buttons=[...dlg.querySelectorAll('button[data-act]')];
 buttons.forEach(b=>b.disabled=true);
 try{
  const rev=await heroStore(clear?'clear':c.saved?'frame':'put',c,expected);
  ++coverRev;
  applyCover(clear?null:{blob:c.blob,pos:c.pos,w:c.w,h:c.h},rev);
  if(out.isConnected&&dlg.open)dlg.close();
  if(c===coverEdit)clearCoverEdit();
  toast(clear?'기본 사진으로 바꿨어요.':'홈 사진을 저장했어요.');
 }catch(e){
  if(e.message==='conflict'){
   if(out.isConnected&&dlg.open)dlg.close();
   if(c===coverEdit)clearCoverEdit();
   await restoreCover();
   toast('다른 창의 홈 사진을 유지했어요. 다시 열어 주세요.');
  }else{
   buttons.forEach(b=>b.disabled=false);
   if(c){c.saving=false;updateCoverEdit()}
   const msg='저장하지 못했어요. 기존 사진은 그대로예요.';
   if(dlg.open&&out.isConnected)out.textContent=msg;else toast(msg);
  }
 }finally{coverBusy=false}
}

for(const id of ['heroCamera','heroGallery'])el(id).addEventListener('change',e=>{
 const f=e.target.files?.[0];e.target.value='';if(f)changeCover(f);
});
// NEXT FIGHT is a pointer to a workout, independent of the timer and of experience levels.
const nfOrder=Object.keys(Punch.CHALLENGES);
const nfKey='punch-era:next-fight:v1';
function nfProgress(s){
 const last=new Map();
 for(const row of s.state.history){
  if(!full(row))continue;
  const r=lookup(row.routine);
  if(!r?.challenge)continue;
  const key=baseOf(r);
  last.delete(key);last.set(key,row.id);
 }
 const done=new Set(last.keys());
 // A completed circuit rotates the least recently practised plan to the front.
 const first=nfOrder.find(id=>!done.has(id));
 let next=first||last.keys().next().value,chosen=false;
 try{
  const saved=JSON.parse(localStorage.getItem(nfKey));
  if(saved&&nfOrder.includes(saved.id)&&(last.get(saved.id)??null)===saved.since){
   next=saved.id;chosen=true;
  }
 }catch{}
 return {done,last,next,chosen};
}
function nfCard(s){
 if(s.state.active||s.running||s.error||!nfOrder.length)return '';
 const {next,done,chosen}=nfProgress(s),r=preferred(next);
 const label=chosen?'선택한 도전':done.size===nfOrder.length?'다시 도전':'다음 도전';
 return '<div class="nfCard"><button class="nfOpen" data-act="nfOpen" data-id="'+next+'">'+
  '<span class="nfCopy"><small>'+icon('target',16)+label+' · '+durationText(total(r))+'</small><strong>'+esc(r.name)+icon('chev',16)+'</strong><span>'+esc(r.desc)+'</span></span></button>'+
  '<button class="nfSwap" data-act="nfSwap" aria-label="다음 도전 바꾸기">'+icon('cycle',16)+'바꾸기</button></div>';
}
function nfAfter(s){
 const {next,done}=nfProgress(s);
 if(!next||s.running)return '';
 const r=preferred(next);
 return '<button data-act="nfOpen" data-id="'+next+'" class="continueBranch nfAfter"><span>'+(done.has(next)?'다시 도전':'다음 도전')+'</span><b>'+esc(r.name)+' · '+durationText(total(r))+'</b>'+icon('chev',17)+'</button>';
}
function nfList(s){
 const {done,next}=nfProgress(s);
 const rows=nfOrder.map((id,i)=>{
  const r=preferred(id),current=id===next;
  return '<button class="nfItem" data-act="nfPick" data-id="'+id+'" aria-pressed="'+current+'">'+
   '<span class="nfNo">'+pad(i+1)+'</span><span class="nfMain"><b>'+esc(r.name)+'</b><small>'+(r.name.endsWith(r.rounds+'라운드')?'총 ':r.rounds+'라운드 · ')+durationText(total(r))+'</small></span>'+
   (done.has(id)?'<span class="nfDone">완료</span>':'')+
   '<span class="nfCheck">'+(current?icon('mark',15)+'<span class="sr">지금 선택</span>':'')+'</span></button>';
 }).join('');
 dialog('다음 도전 바꾸기','<div class="nfList">'+
  '<div class="nfTop"><b>NEXT FIGHT</b><span>'+done.size+' / '+nfOrder.length+'개 완료</span></div>'+
  '<p class="hint">원하는 도전을 고르세요. 홈에서 열어 시간을 조정할 수 있어요.</p>'+
  '<div class="nfItems">'+rows+'</div><p id="nfWarn" role="alert"></p></div>');
}
function nfAction(k,b){
 if(!['nfSwap','nfPick','nfOpen'].includes(k))return false;
 app.refreshStored();
 const s=app.snapshot();
 if(s.state.active||s.error||s.running){
  render('home');return true;
 }
 if(k==='nfSwap'){nfList(s);return true}
 const id=b.dataset.id;
 if(!nfOrder.includes(id))return true;
 if(k==='nfOpen'){
  const r=preferred(id);
  if(r?.challenge)setUp(r.id);
  return true;
 }
 const {last}=nfProgress(s);
 try{
  localStorage.setItem(nfKey,JSON.stringify({id,since:last.get(id)??null}));
 }catch{
  const out=el('nfWarn');
  if(out){out.textContent='도전을 저장하지 못했어요. 저장 공간을 확인해 주세요.';out.scrollIntoView({block:'nearest'})}
  return true;
 }
 render('home',true);focusButton('nfOpen');
 toast('다음 도전 · '+Punch.CHALLENGES[id].name);
 return true;
}

// Read only the saved session rows. The start button always belongs to the plan the user picked.
function daySessions(history,t){
 const rows=[];
 for(let idx=history.length-1;idx>=0;idx--){
  const row=history[idx];
  if(day(row.date)===t)rows.push({row,idx});
 }
 return rows;
}
function homeRecap(s,r,t=day(Date.now())){
 const rows=daySessions(s.state.history,t),last=rows[0]?.row;
 const active=s.state.active,back=last&&last.routine===r.id;
 const caption=active?'이어서 하기':!back?'운동 시작':full(last)?'한 번 더 시작':'처음부터 시작';
 const shortcut=rows.length&&!s.error&&!active?
  '<button data-act="todayRecap" class="todayRecap" aria-label="오늘 기록 '+rows.length+'건 보기">'+icon('verified',17)+'오늘 기록 '+rows.length+'건'+icon('chev',14)+'</button>':'';
 return {caption,shortcut};
}
function homeSuggestion(s,r){
 // Respect the selected challenge and existing choices. A completed course has a single next action.
 const last=s.state.history.at(-1);
 if(!last||last.routine!==r.id||s.state.active||s.running||s.error||nfProgress(s).chosen)return nfCard(s);
 if(!full(last)||!introOrder.includes(baseOf(r)))return nfCard(s);
 const {complete,next}=introStatus(s);
 if(!next)return nfCard(s);
 const plan=preferred(next);
 return '<div class="nfCard continueIntro"><button class="nfOpen" data-act="introPick" data-id="'+next+'">'+
 '<span class="nfCopy"><small>'+icon('book',16)+'기술별 입문 · '+complete.size+' / 12 완료</small><strong>'+esc(plan.name)+icon('chev',16)+'</strong><span>다음 훈련 · '+plan.rounds+'R · '+durationText(total(plan))+'</span></span></button>'+
 '<button class="nfSwap" data-act="nfSwap" aria-label="다른 도전 고르기">다른 도전</button></div>';
}
function syncRecap(now){
 const slot=el('todaySaved');
 if(!slot||slot.dataset.day===String(day(now)))return;
 const s=app.snapshot(),r=lookup(s.state.active?.routine||selected),view=homeRecap(s,r,day(now));
 slot.dataset.day=String(day(now));slot.innerHTML=view.shortcut;
 if(el('campSlot')&&!s.state.active&&!s.error)el('campSlot').innerHTML=campCard(s);
 const memory=el('peMemory');if(memory)memory.innerHTML=storyStrip(s);
 const primary=main.querySelector('[data-act="prepare"]');
 if(primary)primary.innerHTML=icon('play',20)+view.caption;
}
let recapOrigin=null;
function recapSheet(s,t,source,focusID){
 const entries=daySessions(s.state.history,t);
 if(!entries.length){if(dlg.open)dlg.close();toast('이 날짜에 저장한 운동이 없어요.');return}
 const count=tally(entries.map(x=>x.row)),partial=entries.length-count.done;
 const sameDay=day(Date.now())===t;
 const info='완료 '+count.done+'회'+(partial?' · 일부 완료 '+partial+'회':'');
 const rows=entries.map(({row:r,idx})=>{
  const rt=lookup(r.routine),time=localClock(new Date(r.date)),part=full(r)?'완료':'일부 완료';
  const line=time+(rt.stopwatch?' · 자유 시간':' · '+r.done+'R')+' · '+part;
  return '<button class="recapRow" data-act="recapOpen" data-idx="'+idx+'" data-day="'+t+'" data-source="'+source+'"><span><b>'+esc(rt.name)+'</b><small>'+line+'</small></span><strong>'+durationText(seconds(r))+'</strong>'+icon('chev',16)+'</button>';
 }).join('');
 dialog(sameDay?'오늘의 기록':dateShort(entries[0].row.date)+' 기록',
 '<div class="recapSummary"><p>'+dayText(entries[0].row.date)+'</p><strong>'+durationText(count.seconds)+'</strong><p>'+info+(count.rounds?' · '+count.rounds+'R':'')+'</p></div>'+
 '<div class="recapList">'+rows+'</div><p class="hint recapHint">휴식과 일시정지를 뺀 시간이에요. 일부 완료한 훈련은 마친 라운드만 더해요.</p>'+
 (source==='week'?mini('backToWeek',icon('back',17)+'주간 리포트로 돌아가기','centerAct blue'):''));
 const active=entries.find(x=>x.row.id===focusID);
 const title=el('sheetTitle');title.tabIndex=-1;
 const target=active&&dlg.querySelector('[data-act="recapOpen"][data-idx="'+active.idx+'"]');
 (target||title).focus({preventScroll:true});if(target)target.scrollIntoView({block:'nearest'});
}
function recapAction(k,b,s){
 if(k==='storyLast'&&page==='home'){
  if(app.refreshStored()){render('home',true);return true}
  const row=s.state.history[Number(b.dataset.idx)];
  if(row&&!row.demo){currentRow=row;recapOrigin={source:'story',id:row.id,t:day(row.date)};render('detail')}
  return true;
 }
 if(k==='todayRecap'&&page==='home'){
  const t=day(Date.now()),entries=daySessions(s.state.history,t);
  if(entries.length===1){
   currentRow=entries[0].row;recapOrigin={source:'single',id:currentRow.id,t};render('detail');
  }else if(entries.length)recapSheet(s,t,'home');
  else render('home',true);
  return true;
 }
 if(k==='recapDay'&&page==='record'){recapSheet(s,+b.dataset.day,'week');return true}
 if(k==='backToWeek'){eraWeekly(s.state.history,eraOffset);return true}
 if(k==='recapOpen'){
  const item=s.state.history[Number(b.dataset.idx)],t=Number(b.dataset.day);
  if(item&&day(item.date)===t){
   recapOrigin={t,source:b.dataset.source,id:item.id};
   currentRow=item;render('detail');
  }
  return true;
 }
 if(k==='recapBack'&&page==='detail'&&recapOrigin){
  const {t,source,id}=recapOrigin;
  if(source==='story'){render('home');focusButton('storyLast');return}
  if(source==='single'){render('home');focusButton('todayRecap');return true}
  render(source==='home'?'home':'record');recapSheet(app.snapshot(),t,source,id);return true;
 }
 return false;
}

// The home view is derived from the same saved sessions and profile as My Corner.
function storyTime(n){
 if(n<3600)return durationText(n);
 const m=Math.floor(n%3600/60);
 return Math.floor(n/3600)+'시간'+(m?' '+m+'분':'');
}
function storyHead(s){
 const h=s.state.history.filter(r=>!r.demo),p=eraPerson(),name=p?.name?.trim()||'',known=!s.initialReadFailed;
 const first=h[0],stats=tally(h),days=new Set(h.map(r=>day(r.date))).size;
 const label=first?'SINCE  '+dayKey(new Date(first.date)).replaceAll('-','.'):known?'MY ERA':'PUNCH ERA';
 const link=known?'<button class="peProfile" data-act="eraProfile" aria-label="나의 복싱 이야기 · 내 프로필과 발자취 보기"><span>'+(name?'나의 복싱 이야기':label)+'</span>'+icon('chev',17)+'</button>':'';
 const edit=p?'<button class="peEdit" data-act="eraEdit" data-home="1" aria-label="링네임과 주특기 편집">'+icon('edit',15)+esc(p.style?'주특기 · '+p.style:name?'주특기 설정':'링네임 · 주특기 설정')+'</button>':'';
 const stat=(num,key)=>'<span><strong>'+num+'</strong><small>'+key+'</small></span>';
 const totalTime=storyTime(stats.seconds);
 const totals=known&&first?'<button class="peStats" data-act="eraProfile" aria-label="나의 발자취 · 운동한 날 '+days+'일 · 마친 라운드 '+stats.rounds+'회 · 운동 시간 '+durationText(stats.seconds)+'">'+
  stat(days+'일','운동한 날')+stat(stats.rounds+'R','마친 라운드')+stat(totalTime,'운동 시간')+'</button>':'';
 return '<section class="workout pePortrait" aria-label="나의 복싱 이야기">'+
 '<div class="peStamp">'+liveClock()+tool('changeHero','camera','홈 사진 변경')+'</div>'+
 '<div class="peIdentity">'+link+'<h1 tabindex="-1" dir="auto" class="'+(name?'peNamed '+(Array.from(name).length>=8?'peLong':''):'')+'">'+esc(name||'나의 복싱 이야기')+'</h1>'+
 '<div class="peTags">'+edit+(first&&name?'<small>'+label+'</small>':'')+'</div></div>'+totals+'</section>';
}
function storyStrip(s){
 if(s.initialReadFailed)return '';
 const h=s.state.history;
 let i=h.length-1;
 while(i>=0&&h[i].demo)i--;
 if(i<0){
  if(s.state.active||s.error)return '';
  return '';
 }
 const last=h[i],rt=lookup(last.routine),pair=last.relay?.role==='next'?gxPair(s.state,last.relay.key):null;
 const latest=campIndex(last)>=0?campName(last.camp.step):pair?.completed?.id===last.id?'잽에서 이어진 '+gxName(pair.key,'ko'):rt.moves?shortCombo(rt.moves):rt.name;
 const info=[rt.stopwatch?'':last.done+'R',durationText(seconds(last)),full(last)?'':'일부 완료'].filter(Boolean).join(' · ');
 const stamp=day(last.date)===day(Date.now())?'오늘':dateShort(last.date);
 return '<button class="peLast" data-act="storyLast" data-idx="'+i+'">'+thumb(rt)+'<span><small>최근 훈련 · '+stamp+'</small><b>'+esc(latest)+'</b></span><span class="peResult">'+esc(info)+'</span>'+icon('chev',17)+'</button>';
}
function storyPlan(s,r,name,sub,edit,recap){
 const a=s.state.active;
 const time=r.stopwatch?(a?runTime(s.elapsed):''):timeLabel(a?s.left:total(r));
 const tag=a?(r.stopwatch?'운동 시간':'남은 시간'):'총 시간';
 return '<section class="peSession" aria-label="내 훈련"><div class="peLine"><h2>'+esc(name)+'</h2>'+edit+'</div>'+
 '<div class="pePlan">'+(time?'<b aria-label="'+tag+' '+time+'">'+time+'</b>':'')+'<span>'+esc(sub)+'</span></div>'+
 (s.error?'':action(a?'continue':'prepare',icon('play',20)+recap.caption,'begin'))+'</section>';
}

function home(s){
 const a=s.state.active,r=lookup(a?.routine||selected);
 const name=r.moves?shortCombo(r.moves):r.name;
 const recap=homeRecap(s,r);
 const sub=r.stopwatch?(a?'스톱워치 · 일시정지':'스톱워치 · 종료할 때까지 측정'):a?(a.phase==='rest'?'휴식 중':(a.done+1)+' / '+r.rounds+'라운드')+' · 일시정지':clockLabel(r);
 const edit=a||s.error?'':mini('editTimer',icon('sliders',17)+'훈련 설정','gear');
 const hero=storyHead(s);
 const plan=storyPlan(s,r,campIndex(a)>=0?campLabel(a.camp.step)+' · '+campName(a.camp.step):name,sub,edit,recap);
 const picker=top('훈련 루틴',mini('allPlans','전체 보기'+icon('chev',16),'blue'))+
  homeSuggestion(s,r)+'<div class="routines">'+['light','hook','park'].map(id=>itemRow(PROGRAMS[id],true)).join('')+'</div>'+
  '<div class="moreLinks">'+mini('openRoad',icon('road',19)+'로드워크','blue')+mini('myPlans',icon('glove',19)+'내 콤보'+(plans.combos.length?' '+plans.combos.length:''),'blue')+mini('useSimple',icon('timer',18)+'자유 타이머','blue')+'</div>';
 const paused=r.stopwatch?top('진행 상황')+'<div class="pauseBlock">'+para('멈춘 시간은 제외해요. 계속 달리거나 여기까지 저장하세요.','muted')+(s.error?'':action('endRun','종료하고 저장','alt'))+'</div>':top('진행 상황')+'<div class="pauseBlock"><p>'+a?.done+' / '+r.rounds+'라운드 완료</p>'+para('앞서 하던 운동을 이어가거나 여기까지 기록할 수 있어요.','muted')+(s.error?'':action('finish',a?.done?'여기까지 기록':'운동 종료','alt'))+'</div>';
 const story='<div id="peMemory">'+storyStrip(s)+'</div>';
 const title='<div class="peToday"><h2>'+(a?'진행 중인 훈련':'오늘의 훈련')+'</h2><div id="todaySaved" data-day="'+day(Date.now())+'">'+recap.shortcut+'</div></div>';
 const extra=a||s.error?'':'<div id="campSlot">'+campCard(s)+'</div>';
 const middle=s.error?warn(s):a?shortcutVideo()+gxDoor(s):trainingJumps();
 return '<section class="dash peDash"><div class="startArea">'+hero+title+extra+plan+(!s.error?story:'')+middle+'</div><div class="program">'+(a?paused:s.error?top('훈련 루틴')+para('저장 상태를 확인한 뒤 이용할 수 있어요.','muted'):picker)+'</div></section>';
}
function shortCombo(moves){return moves.slice(0,2).join(' · ')+(moves.length>2?' 외 '+(moves.length-2)+'개':'')}
function stopPrep(){clearInterval(prepJob);preparing=false}
function beginPrep(){
 stopPrep();preparing=true;prepDue=performance.now()+prepSeconds*1000;
 render('train');prepJob=setInterval(()=>{
  if(document.visibilityState!=='visible'||page!=='train'){stopPrep();render('train');return}
  const remaining=Math.ceil((prepDue-performance.now())/1000);
  if(remaining<=0){stopPrep();app.useTimer();render('train');return}
  if(el('time')&&el('time').textContent!==timeLabel(remaining))el('time').textContent=timeLabel(remaining);
 },100);
}
// A rest begins after the completed-round count advances.
function roundPreview(r,done){
 const label=done?'다음 '+(done+1)+'R'+(r.moves?' 첫 동작':''):r.moves?'첫 동작':'1R';
 const text=baseOf(r)==='timer'?'운동 '+durationText(r.work):r.moves?r.moves[0]:r.focus[done];
 return {label,text};
}
function previewLine(r,done){
 const {label,text}=roundPreview(r,done);
 return '<p class="cueWords roundPreview"><span>'+label+'</span> <b>'+esc(text)+'</b></p>';
}
function preparation(s){
 const r=lookup(s.state.active.routine);
 return '<section class="timerPage"><div class="timerHead">'+icon('timer',22)+'<b>'+(s.state.active.comboBeat?'받은 콤보':r.name)+'</b></div>'+liveClock()+'<div class="midClock"><div class="phasePill">준비</div><h1 class="roundNo" tabindex="-1">잠시 후 시작해요</h1><div id="time" role="timer">'+timeLabel(prepSeconds)+'</div>'+previewLine(r,0)+'</div><div class="timerActions">'+action('skipPrep','바로 시작','hold')+mini('stopPrep','일시정지','stopBtn')+'</div></section>';
}
function mainAction(k,b,s){
 if(nfAction(k,b))return true;
 if(k==='skipPrep'&&preparing){stopPrep();app.useTimer(document.visibilityState==='visible');render('train');return true}
 if(k==='stopPrep'&&preparing){stopPrep();render('train');return true}
 if(k==='changeHero'){coverDialog();return true}
 if(k==='frameHero'){if(savedCover)editCover(savedCover);return true}
 if(k==='frameDefault'){if(coverEdit&&!coverEdit.saving){coverEdit.pos=framePosition();updateCoverEdit()}return true}
 if(k==='frameApply'){commitCover();return true}
 if(k==='frameReset'){commitCover(true);return true}
 if(k==='selectHero'||k==='shootHero'){el(k==='selectHero'?'heroGallery':'heroCamera').click();return true}
 if(k==='resetHero'){
  dialog('기본 사진으로 바꿀까요?',para('이 브라우저에 저장해 둔 홈 사진과 위치 설정이 지워져요. 기기 앨범과 공유 카드에는 영향이 없어요.','hint')+
   '<div class="sheetBtns space">'+action('close','취소','alt')+action('frameReset','기본 사진 적용')+'</div><p id="frameError" role="alert"></p>');return true
 }
 if(k==='backBook'){render('home');window.scrollTo(0,homeY);return true}
 if(s.state.active||s.error)return false;
 if(courseAction(k,b))return true;
 if(k==='editTimer'){const r=lookup(selected);if(r?.coach)openCorner(r);else setUp(selected,false,{tab:r?.moves?'speed':'timing'});return true}
 if(k==='seeRoutine'){setUp(preferred(b.dataset.key)?.id||b.dataset.key);return true}
 if(k==='openRoad'){setUp('run:road');return true}
 if(k==='useSimple'){setUp(plans.choices.timer||'timer-3-180-60');return true}
 if(k==='allPlans'){openBook();return true}
 if(k==='myPlans'){if(page==='library'&&category==='mine'){openBook('all')}else openBook('mine');return true}
 if(k==='filter'){category=b.dataset.id;render('library',true);main.querySelector('[data-id="'+category+'"]')?.focus({preventScroll:true});return true}
 if(k==='beginPlan'||k==='laterPlan'){commitPlan(k==='beginPlan');return true}
 if(k==='sheetTone'&&draft){draft.tone=!draft.tone;updateTimer();paintAudio();return true}
 if(k==='quickClock'&&draft?.base==='timer'){
  const n=Number(b.dataset.n);if(![3,6,9,12,0].includes(n))return true;
  Object.assign(draft,{rounds:n||12,work:n?180:30,rest:n?30:15});updateTimer();return true;
 }
 if(k==='resetPlan'&&draft){
  const r=PROGRAMS[draft.base]||{rounds:3,work:draft.base==='combo'?120:180,rest:draft.base==='combo'?30:60};
  Object.assign(draft,{rounds:r.rounds,work:r.work,rest:r.rounds===1?30:r.rest,prep:0,beat:2000});dlg.querySelectorAll('[data-act="beat"]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.n==='2000'));updateTimer();paintAudio();return true;
 }
 const m=/^(up|down)-(rounds|work|rest|prep)$/.exec(k);
 if(m&&draft){const [,dir,f]=m;if(f==='rounds'&&PROGRAMS[draft.base]?.challenge)return true;const [a,z,q]=lim[f];draft[f]=Math.min(z,Math.max(a,draft[f]+(dir==='up'?q:-q)));updateTimer();return true}
 return comboAction(k,b);
}

function historyItem(r,idx){
 const rt=lookup(r.routine),when=new Date(r.date);
 return '<button class="trainingRow" data-act="detail" data-idx="'+idx+'">'+thumb(rt)+'<span class="rowText"><b>'+(campIndex(r)>=0?pad(r.camp.step+1)+' · '+campName(r.camp.step):rt.name)+'</b><small>'+dateShort(r.date)+' · '+pad(when.getHours())+':'+pad(when.getMinutes())+'</small></span><span class="rowRight"><b>'+durationText(seconds(r))+'</b><small>'+(rt.stopwatch?(gpsRead(r)?.meters?gpsKM(gpsRead(r).meters):'자유 시간'):r.done+'R · '+(full(r)?'완료':'일부 완료'))+'</small></span>'+icon('chev',16)+'</button>';
}
const eraPrefix='punch-era:my-era:v1:',eraGoals=[9,12,15,21],eraFeels=['컨디션 좋음','보통','피곤함','몸 무거움','근육통'],eraStyles=['잽','풋워크','콤비네이션','디펜스','바디','리듬'];
const eraGet=k=>{try{return localStorage.getItem(eraPrefix+k)}catch{return null}};
function eraSet(k,v){
 try{if(v===null)localStorage.removeItem(eraPrefix+k);else localStorage.setItem(eraPrefix+k,v);return true}
 catch{const n=el('eraAlert');if(n)n.textContent='저장할 수 없어요. 기기 저장 공간과 설정을 확인해 주세요.';return false}
}
function eraPerson(){
 try{
  const raw=localStorage.getItem(eraPrefix+'profile');
  if(raw===null)return {name:'',style:''};
  const x=JSON.parse(raw);
  if(typeof x.name==='string'&&x.name.length<=24&&(!x.style||eraStyles.includes(x.style)))return {name:x.name,style:x.style||''};
 }catch{}
 return null;
}
const eraAlert='<p id="eraAlert" role="alert"></p>';
const eraFeeling=r=>{const v=eraGet('feel:'+r.id);return eraFeels.includes(v)?v:''};
const eraGoal=()=>{const n=Number(eraGet('goal'));return eraGoals.includes(n)?n:12};
const eraBar=(n,d)=>'<span class="eraBar" aria-hidden="true"><i style="width:'+Math.min(100,n/Math.max(1,d)*100)+'%"></i></span>';
function eraProgress(n){
 const g=eraGoal();
 return '<button data-act="eraGoal" class="eraGoal"><span><span>주간 목표'+icon('setting',16)+'</span><b>'+(n>=g?'달성 · ':'')+n+' / '+g+'R</b></span>'+eraBar(n,g)+'</button>';
}
function eraFeelRow(r){
 const f=eraFeeling(r);
 return '<button class="eraFeel" data-act="eraMood"><span>컨디션</span><b>'+(f==='컨디션 좋음'?'좋음':f||'선택 사항')+icon('chev',16)+'</b></button>';
}
const eraOptions=(act,items,sel)=>'<div class="eraChoices">'+items.map((item,i)=>'<button data-act="'+act+'" data-idx="'+i+'" aria-pressed="'+(item===sel)+'">'+item+'</button>').join('')+'</div>';
function eraWeekData(h,offset=0,today=new Date()){
 const at=new Date(today);at.setHours(12,0,0,0);at.setDate(at.getDate()+offset*7);
 const w=weekStats(h,at),from=w.days[0][0],week=h.filter(r=>day(r.date)>=from&&day(r.date)<from+7);
 const types=new Map(),feels=new Map();
 for(const r of week){
  const name=lookup(r.routine).name,f=eraFeeling(r);
  types.set(name,(types.get(name)||0)+seconds(r));
  if(f)feels.set(f,(feels.get(f)||0)+1);
 }
 return {...w,week,types:[...types].sort((a,b)=>b[1]-a[1]),feels:[...feels],active:w.days.filter(d=>d[1]>0).length};
}
let eraOffset=0;
function eraWeekly(h,offset){
 eraOffset=Math.min(0,offset);
 const w=eraWeekData(h,eraOffset),from=w.days[0][0];
 const label=t=>{const d=new Date(t*86400000);return (d.getUTCMonth()+1)+'.'+pad(d.getUTCDate())};
 const yr=new Date(from*86400000).getUTCFullYear();
 const prev=h.some(r=>day(r.date)<from);
 const ctrl=(ok,k,ic,l)=>ok?tool(k,ic,l):'<span class="eraSpace" aria-hidden="true"></span>';
 let html='<div class="eraRange">'+ctrl(prev,'eraPrev','back','이전 주')+'<b>'+yr+'년 '+label(from)+' – '+label(from+6)+'</b>'+ctrl(eraOffset<0,'eraNext','forward','다음 주')+'</div>';
 if(w.week.length){
  html+='<div class="eraSummary"><strong>'+durationText(w.seconds)+'</strong><span>'+w.active+'일 운동 · '+w.rounds+'R</span></div>'+para('완료 '+w.done+'회 · 일부 완료 '+(w.week.length-w.done)+'회','hint')+
   '<h3 class="eraSub">훈련별 운동 시간</h3>'+w.types.map(([n,t])=>'<div class="eraShare"><div><b>'+esc(n)+'</b><span>'+durationText(t)+'</span></div>'+eraBar(t,w.seconds)+'</div>').join('')+
   '<h3 class="eraSub">운동한 날</h3>'+w.days.flatMap(([d,t],i)=>t?['<button class="eraPair recapDay" data-act="recapDay" data-day="'+d+'"><span>'+label(d)+' ('+'월화수목금토일'[i]+')</span><b>'+durationText(t)+icon('chev',16)+'</b></button>']:[]).join('')+
   (w.feels.length?'<h3 class="eraSub">기록한 컨디션</h3>'+w.feels.map(([f,n])=>'<div class="eraPair"><span>'+f+'</span><b>'+n+'회</b></div>').join(''):'')+para('휴식과 일시정지는 제외해요. 일부 완료한 훈련은 마친 라운드만 계산해요.','hint eraNote');
 }else html+='<div class="eraEmpty">'+icon('chart',23)+'<p>이 주에 남긴 운동이 없어요.</p></div>';
 if(eraOffset)html+=action('eraWeek','이번 주로 돌아가기','alt');
 dialog('주간 리포트',html);
}
function eraPath(rows,marks,key,unit){
 let total=0,j=0,idx=-1;
 for(let i=0;i<rows.length;i++){
  total+=key==='rounds'?rows[i].done:1;
  while(j<marks.length&&total>=marks[j]){idx=i;j++}
 }
 const target=marks[j];
 return '<div class="eraStone">'+(idx>=0?'<button data-act="detail" data-idx="'+idx+'" class="eraStory">'+icon('verified',19)+'<span><b>'+marks[j-1]+unit+' 달성</b><small>'+dayText(rows[idx].date)+'</small></span>'+icon('chev',17)+'</button>':'')+
  (target?'<div class="eraPair"><span>다음 기록 · '+target+unit+'</span><b>'+total+' / '+target+'</b></div>'+eraBar(total,target):'<div class="eraPair"><span>누적 기록</span><b>'+total+unit+'</b></div>')+'</div>';
}
function eraProfile(h){
 const p=eraPerson(),c=tally(h);
 dialog('나의 복싱 이야기','<div class="eraIdentity"><small>MY ERA</small><strong>'+esc(p?.name||'복서')+'</strong><span>'+esc([p?.style,h.length?dayText(h[0].date)+' 시작':'첫 훈련을 기다리고 있어요'].filter(Boolean).join(' · '))+'</span></div>'+
 (p?mini('eraEdit','링네임 · 주특기 편집'+icon('chev',16),'blue eraEdit'):para('프로필을 읽지 못했어요. 기기 저장 설정을 확인해 주세요.','hint'))+
 '<div class="eraSummary"><strong>'+new Set(h.map(r=>day(r.date))).size+'일 운동</strong><span>'+durationText(c.seconds)+'</span></div>'+
 '<h3 class="eraSub">나의 발자취</h3>'+eraPath(h,[3,10,25,50,100,250,500],'rounds','라운드')+eraPath(h,[1,10,25,50,100],'sessions','회 운동')+
 para('일부 완료도 운동 1회로 세고 마친 라운드만 더해요. 로드워크는 횟수와 시간에만 포함돼요.','hint eraNote'));
}
function eraAction(k,b,s){
 const h=s.state.history,r=currentRow||s.recent,i=Number(b.dataset.idx);
 if(k==='eraWeek')return eraWeekly(h,0);
 if(k==='eraPrev'||k==='eraNext')return eraWeekly(h,eraOffset+(k==='eraPrev'?-1:1));
 if(k==='eraProfile')return eraProfile(h);
 if(k==='eraGoal')return dialog('주간 목표',para('이번 주에 마친 라운드부터 반영해요. 매주 월요일에 새로 시작해요.','muted')+eraOptions('eraTarget',eraGoals.map(g=>g+'라운드'),eraGoal()+'라운드')+para('내 운동량을 확인하는 개인 목표예요. 실력이나 승패에 영향을 주지 않아요.','hint')+eraAlert);
 if(k==='eraTarget'&&eraGoals[i]&&eraSet('goal',String(eraGoals[i]))){render('record',true);toast('주간 목표를 바꿨어요.');return}
 if(k==='eraMood'&&r){
  const f=eraFeeling(r);
  return dialog('운동 후 컨디션',para('원할 때만 남겨요. 공유 카드에는 표시되지 않아요.','muted')+eraOptions('eraFeel',eraFeels,f)+(f?mini('eraClear','컨디션 지우기','danger'):'')+eraAlert);
 }
 if(r&&(k==='eraClear'||k==='eraFeel'&&eraFeels[i])){
  if(eraSet('feel:'+r.id,k==='eraClear'?null:eraFeels[i]))render(page,true);return;
 }
 if(k==='eraEdit'){
  const p=eraPerson();if(!p)return;
  return dialog('내 프로필 편집','<label class="eraName">링네임<input id="eraName" autocomplete="off" maxlength="24" placeholder="복서" value="'+esc(p.name)+'"></label>'+para('2~12자 · 비워두면 복서로 표시해요.','hint')+'<h3 class="eraSub">주특기</h3>'+eraOptions('eraStyle',eraStyles,p.style)+para('둘 다 선택 사항이에요. 이 브라우저에만 저장해요.','hint eraNote')+eraAlert+action('eraSave','저장').replace('<button ',b.dataset.home?'<button data-home="1" ':'<button '));
 }
 if(k==='eraStyle'){
  const on=b.getAttribute('aria-pressed')!=='true';
  for(const btn of dlg.querySelectorAll('[data-act="eraStyle"]'))btn.setAttribute('aria-pressed',String(on&&btn===b));return;
 }
 if(k==='eraSave'&&el('eraName')){
  const name=el('eraName').value.trim().normalize('NFC'),n=Array.from(name).length;
  if(n&&(n<2||n>12)){el('eraAlert').textContent='링네임을 2~12자로 입력해 주세요.';el('eraName').focus();return}
  const chosen=dlg.querySelector('[data-act="eraStyle"][aria-pressed="true"]');
  if(eraSet('profile',JSON.stringify({name,style:chosen?eraStyles[+chosen.dataset.idx]:''}))){
   if(page==='home'){render('home',true);if(b.dataset.home){focusButton('eraEdit');return}}
   eraProfile(h);
  }
 }
}

function weekPanel(log){
 const w=weekStats(log),today=day(Date.now());
 return '<div class="week">'+top('이번 주',mini('eraWeek','주간 리포트'+icon('chev',16),'blue'))+'<div class="days">'+w.days.map(([t,secs],i)=>'<div class="'+(t===today?'now ':'')+(secs?'trained':'')+'"><span>'+'월화수목금토일'[i]+'</span><b>'+new Date(t*86400000).getUTCDate()+'</b><i></i><span class="sr">'+durationText(secs)+'</span></div>').join('')+'</div>'+statline([['완료한 운동',w.done+'<em>회</em>'],['마친 라운드',w.rounds+'<em>R</em>'],['운동 시간',runTime(w.seconds)]],'three')+eraProgress(w.rounds)+'</div>';
}
function records(s){
 const h=s.state.history.slice().reverse(),c=tally(h);
 const itemList=h.length?h.map((r,i)=>historyItem(r,h.length-i-1)).join(''):'<div class="nothing">'+icon('chart',28)+'<h3>아직 운동 기록이 없어요</h3>'+para('마친 라운드는 여기에 자동으로 남아요.','muted')+action('home',s.state.active?'이어갈 운동 보기':'운동 고르기','alt')+'</div>';
 return '<section class="standard eraRecord"><div class="dayHeading"><h1 tabindex="-1">운동 기록</h1>'+mini('eraProfile',icon('glove',19)+'내 프로필','blue')+'</div>'+warn(s)+'<div class="pair"><div>'+weekPanel(h)+
  '<div class="totals">'+top('누적 운동')+'<p>완료 '+c.done+'회 <i>·</i> '+c.rounds+'라운드 <i>·</i> '+durationText(c.seconds)+'</p>'+para('휴식과 일시정지를 제외해요. 로드워크는 완료 횟수와 운동 시간에만 더해요.','hint')+'</div></div><div class="rightSide">'+top('전체 내역','<span>'+h.length+'건</span>')+itemList+'</div></div></section>';
}
function finishMilestone(s,r){
 const date=new Date(r.date),t=day(date),start=t-(date.getDay()+6)%7;
 const days=new Set([t]);
 for(const row of s.state.history){
  const d=day(row.date);
  if(d>=start&&d<=t)days.add(d);
 }
 const week=Array.from('월화수목금토일',(n,i)=>'<span class="'+(start+i===t?'thisDay':days.has(start+i)?'activeDay':'')+'">'+n+'</span>').join('');
 return '<div class="finishWeek"><span>이번 주 운동한 날 <b>'+days.size+'일</b></span><div aria-hidden="true">'+week+'</div></div>';
}
function priorRoundLine(history,row,plan){
 // Compare completed rounds only, with the same plan ID (moves, work and rest).
 if(!plan||plan.stopwatch||plan.parent==='road'||(plan.base||plan.id)==='road')return '';
 const ok=x=>x&&typeof x.id==='string'&&x.id&&x.routine===row.routine&&Number.isInteger(x.done)&&x.done>0&&
  (x.result==='full'?x.done===plan.rounds:x.result==='partial'&&x.done<plan.rounds);
 if(!ok(row))return '';
 const at=Date.parse(row.date);
 let previous=null,latest=-Infinity;
 for(const x of history){
  if(!ok(x)||x.id===row.id)continue;
  const t=Date.parse(x.date);
  if(t<at&&t>latest){previous=x;latest=t}
 }
 if(!previous)return '';
 const a=previous.done,b=row.done;
 const summary=a===b?'지난번과 같은 <b>'+b+'R</b>':'지난번 '+a+'R → 이번 <b>'+b+'R</b>';
 return '<div class="priorRounds"><span>같은 훈련</span><span aria-hidden="true">'+summary+'</span><span class="sr">지난번 '+a+'라운드, 이번 '+b+'라운드</span></div>';
}
function result(s){
 const r=currentRow||s.recent,rt=lookup(r.routine),detail=page==='detail',ok=full(r),up=detail?(recapOrigin?'recapBack':'record'):'home';
 const stamp=rt.stopwatch?'로드워크 · 일시정지 제외':'운동 시간 · '+r.done+' / '+rt.rounds+'라운드';
 const title=detail?rt.name:!ok?'여기까지 기록했어요':rt.stopwatch?'로드워크를 마쳤어요':r.done+'라운드를 마쳤어요';
 const saved=detail?(ok?'완료':'일부 완료'):ok?'운동 기록에 저장됨':'마친 라운드만 저장됨';
 const pick='<button class="addMoment" data-act="finishphoto">'+icon('photo',17)+'사진 넣기</button><input id="finishImage" type="file" accept="image/*" aria-label="훈련 카드에 넣을 사진" hidden>';
 return '<section class="finish"><div class="finishTop">'+brand()+tool(up,'cross','닫기')+'</div><div class="finishMain"><p>'+(detail?dayText(r.date):dateShort(r.date))+'</p><h1 tabindex="-1">'+title+'</h1><p class="saveLine">'+icon('verified',19)+saved+'</p>'+
 '<div class="resultPhoto"><div class="finishCaption"><b>'+(detail?localClock(new Date(r.date))+' 운동 기록':campIndex(r)>=0?campName(r.camp.step):rt.name)+'</b>'+pick+'</div>'+
 '<strong>'+runTime(seconds(r))+'</strong><p>'+stamp+'</p></div>'+
 campResult(r,s)+gxResult(r,s)+(!detail&&campIndex(r)<0?finishMilestone(s,r):'')+warn(s)+gpsReport(r)+roadLapDetails(r)+eraFeelRow(r)+priorRoundLine(s.state.history,r,rt)+(campIndex(r)<0?nextLesson(r,s):'')+
 (!s.state.active&&!s.error&&cxFromRow(r)?'<button class="cxRecap" data-act="cxRecord">'+icon('glove',20)+'<span>받은 콤보 다시 보기</span>'+icon('chev',17)+'</button>':'')+
 '<div class="resultOpts">'+action('storypic',icon('share',19)+(ok&&!rt.moves&&!rt.stopwatch?'기록·루틴 공유':'기록 공유'),'alt')+action('video',icon('video',21)+'영상 분석','alt')+'</div>'+
 action(up,detail?(recapOrigin?(recapOrigin.source==='single'?'홈으로 돌아가기':'하루 기록으로 돌아가기'):'기록으로 돌아가기'):'확인')+(!detail?mini('record','운동 기록 보기'+icon('chev',17),'centerAct'):!s.state.active&&!s.error&&campIndex(r)<0&&!cxFromRow(r)?mini('repeat','이 훈련 다시 열기'+icon('chev',17),'centerAct'):'')+'</div></section>';
}
function gallery(s){
 return '<section class="standard"><div class="dayHeading"><h1 tabindex="-1">사진첩</h1>'+mini('diary',icon('plus',19)+'사진 추가','blue')+'</div>'+warn(s)+'<div class="galleryGrid"><div id="gallery" aria-live="polite"></div><p class="footnote">보관한 카드만 이 브라우저에 남아요. 사진을 추가해도 운동 기록은 바뀌지 않아요.</p></div></section>';
}
function navigation(){
 return tabs.map(([k,ic,w])=>'<button data-act="'+k+'" '+((page==='library'?'home':page)===k?'aria-current="page"':'')+'>'+icon(ic,23)+'<span>'+w+'</span></button>').join('');
}
function bell(s,caption=false){
 const on=s.state.tone,label='라운드 알림음 '+(on?'켜짐':'꺼짐');
 return '<button class="bell '+(caption?'labelled':'iconbtn')+'" data-act="tone" aria-label="'+label+'" aria-pressed="'+on+'" title="'+label+'" '+(s.error?'disabled':'')+'>'+icon(on?'bell':'silent',22)+'<i></i>'+(caption?'<span>'+label+'</span>':'')+'</button>';
}
function layout(s){
 const menu=page==='library'||tabs.some(([t])=>t===page);document.body.dataset.page=page;
 head.hidden=nav.hidden=!menu;
 if(!menu){head.innerHTML='';nav.innerHTML='';return;}
 head.innerHTML='<button class="brandbtn" data-act="home" aria-label="PUNCH ERA 훈련 홈">'+brand()+'</button>'+
  '<div class="wideTabs">'+navigation()+'</div><div class="tools">'+bell(s)+tool('prefs','setting','설정')+'</div>';
 nav.innerHTML=navigation();
}

// A session keeps just the most recent fix and an anchor in RAM. Break the line on gaps.
function newTrack(meters=0,covered=0){
 let anchor=null,last=null,skip=false;
 const gap=()=>{last=anchor=null;skip=true};
 function distance(a,b){
  const rad=Math.PI/180,lat=(b.y-a.y)*rad,lng=(b.x-a.x)*rad;
  return 12742000*Math.asin(Math.min(1,Math.sqrt(Math.sin(lat/2)**2+Math.cos(a.y*rad)*Math.cos(b.y*rad)*Math.sin(lng/2)**2)));
 }
 function fix(pos,now){
  const c=pos?.coords,t=pos?.timestamp,y=c?.latitude,x=c?.longitude,q=c?.accuracy;
  if(![x,y,q,t].every(Number.isFinite)||Math.abs(x)>180||Math.abs(y)>90||q<=0||q>25||now-t>8000||t-now>1500)return 'weak';
  if(last&&t<=last.t)return 'old';
  const pt={x,y,t,q};
  if(last&&t-last.t>12000)gap();
  if(!last){last=anchor=pt;return 'first'}
  const dt=(t-last.t)/1000;
  if(dt<.35)return 'old';
  if(distance(last,pt)>Math.max(9*dt,Math.max(q,last.q),9))return 'jump';
  const m=distance(anchor,pt),threshold=Math.max(3.5,Math.max(q,anchor.q)*.95);
  if(m>9*(t-anchor.t)/1000&&m>=threshold)return 'jump';
  covered+=dt;last=pt;
  if(Number.isFinite(c.speed)&&c.speed>=0&&c.speed<.45){anchor=pt;return 'still'}
  if(m<threshold)return 'still';
  meters+=m;anchor=pt;return 'ok';
 }
 return {fix,gap,read:()=>({meters,covered,partial:skip,last:last?.t})};
}
const gpsKey=id=>'punch-era:run-metrics:v1:'+encodeURIComponent(id);
let gpsCached=null,gps=null,gpsDraft=false,gpsTicket=0,watch=null,gpsWanted=null,gpsNotice='',gpsSaveError=false;
function gpsRead(r){
 try{
  const m=JSON.parse(localStorage.getItem(gpsKey(r.id)));
  if(m&&m.routine===r.routine&&Number.isFinite(m.meters)&&m.meters>=0&&Number.isFinite(m.covered)&&m.covered>=0&&m.covered<1e8&&m.meters<=m.covered*9+1&&typeof m.partial==='boolean')return m;
 }catch{}
 return null;
}
function gpsPersist(){
 if(!gps)return;
 const {meters,covered,partial}=gps.track.read();
 if(!meters&&!covered)return;
 try{
  localStorage.setItem(gpsKey(gps.id),JSON.stringify({routine:gps.routine,meters,covered,partial:partial||gps.partial}));
  gpsSaveError=false;
 }catch{gpsSaveError=true}
}
function gpsStop(){
 ++gpsTicket;
 if(watch!=null){try{navigator.geolocation.clearWatch(watch)}catch{}}
 watch=null;
}
function gpsBreak(){
 gpsStop();
 if(gps){gps.track.gap();gpsPersist()}
}
function gpsSignal(s){
 const a=s.state.active;
 return !!(a?.phase==='road'&&gpsWanted===a.id&&s.running&&!s.error&&page==='train'&&document.visibilityState==='visible');
}
function gpsWatch(s){
 if(!gpsSignal(s)||watch!=null)return;
 const a=s.state.active;
 if(!gps||a.id!==gps.id){
  const m=gpsRead(a);
  gps={id:a.id,routine:a.routine,track:newTrack(m?.meters,m?.covered),partial:!!m||s.elapsed>0};
  gpsSaveError=false;
 }
 gpsNotice='위치 신호 찾는 중';
 const token=++gpsTicket,opened=Date.now();
 const fail=e=>{
  if(token!==gpsTicket)return;
  if(e?.code===1||e?.code===0){
   gpsBreak();gpsWanted=null;
   gpsNotice=e.code===1?'위치 권한 꺼짐 · 시간만 측정':'위치 사용 불가 · 시간만 측정';
   roundWake.stop();
  }else{gps.track.gap();gpsPersist();gpsNotice='신호 약함 · 거리 측정 대기'}
  gpsPaint();
 };
 try{
  if(!globalThis.isSecureContext||!navigator.geolocation?.watchPosition)return fail({code:0});
  const id=navigator.geolocation.watchPosition(p=>{
   if(token!==gpsTicket||!gpsSignal(app.snapshot())||p.timestamp<opened-250)return;
   const status=gps.track.fix(p,Date.now());
   if(status==='old')return;
   if(status==='first'&&Date.now()-opened>4500)gps.partial=true;
   gpsNotice=status==='weak'||status==='jump'?'신호 약함 · 거리 측정 대기':'GPS 측정 중';
   gpsPersist();gpsPaint();
  },fail,{enableHighAccuracy:true,timeout:15000,maximumAge:0});
  if(token===gpsTicket)watch=id;else navigator.geolocation.clearWatch(id);
 }catch{fail({code:0})}
}
function gpsSync(s){
 const a=s.state.active;
 if(!a||a.phase!=='road'||gps&&a.id!==gps.id){
  gpsStop();gps=null;gpsWanted=null;gpsNotice='';gpsSaveError=false;
 }
 gpsCached=a?.phase==='road'&&!gps?gpsRead(a):null;
 if(a?.phase!=='road')return;
 if(!gpsSignal(s)){
  if(watch!=null){
   gpsStop();
   if(gps){
    const m=gps.track.read();
    gps={...gps,track:newTrack(m.meters,m.covered),partial:gps.partial||m.partial};
    gpsPersist();
   }
  }
 }else gpsWatch(s);
 roundWake.sync(!!(wakeChoice&&gpsSignal(s)));
 gpsPaint();
}
function gpsKM(m){return m<999.5?Math.round(m)+' m':(m/1000).toFixed(2)+' km'}
function gpsPace(m){
 if(m.meters<49.99||m.covered<10)return '–:––';
 const n=Math.round(1000*m.covered/m.meters);
 return Math.floor(n/60)+':'+pad(n%60);
}
function gpsPaint(){
 const box=el('gpsStats');if(!box)return;
 const clock=app.clock(),on=gpsWanted!=null;
 const m=gps?.track.read()||gpsCached;
 box.hidden=!on&&!m?.meters;
 const set=(k,v)=>{const e=el(k);if(e&&e.textContent!==v)e.textContent=v};
 set('gpsDistance',m?gpsKM(m.meters):'0 m');set('gpsPace',m?gpsPace(m):'–:––');
 const lost=on&&clock.running&&m?.last!=null&&Date.now()-m.last>12000;
 if(lost){gps.track.gap();gpsPersist();gpsNotice='신호 약함 · 거리 측정 대기'}
 let status=on?(!clock.running?'GPS 일시정지':gpsNotice):gpsNotice||'시간만 측정';
 if(on&&clock.running&&status==='GPS 측정 중')status+=(m?.partial||gps?.partial?' · 일부 구간':' · 화면을 켜 두세요');
 set('gpsStatus',gpsSaveError?'거리 저장 공간 부족':status);
 set('gpsSwitch',on?'GPS 끄기':'GPS 켜기');
 el('gpsSwitch')?.setAttribute('aria-pressed',String(on));
}
function gpsPanel(){
 return '<div id="gpsStats" class="gpsStats" hidden><div><small>측정 거리</small><b id="gpsDistance">0 m</b></div><div><small>평균 페이스 /km</small><b id="gpsPace">–:––</b></div></div><div class="gpsRow"><span id="gpsStatus" role="status">시간만 측정</span><button id="gpsSwitch" data-act="gpsSwitch" aria-pressed="false">GPS 켜기</button></div>';
}
function gpsReport(r){
 if(!r.routine.startsWith('run:'))return '';
 const m=gps?.id===r.id?{...gps.track.read(),partial:gps.partial||gps.track.read().partial}:gpsRead(r);
 if(!m||!m.meters)return '';
 const partial=m.partial||r.elapsed-m.covered>6;
 return '<div class="gpsReport"><div class="gpsStats"><div><small>GPS 거리</small><b>'+gpsKM(m.meters)+'</b></div><div><small>평균 페이스 /km</small><b>'+gpsPace(m)+'</b></div></div><p>'+(gps?.id===r.id&&gpsSaveError?'거리 저장 실패 · ': '')+(partial?'일부 구간 · ':'')+'신호가 잡힌 '+runTime(Math.floor(m.covered))+' 기준'+(gpsPace(m)==='–:––'?' · 50m 및 10초부터 페이스 표시':'')+'</p></div>';
}
function gpsChoice(){
 return '<button class="gpsChoice" type="button" data-act="gpsChoice" aria-pressed="false">'+icon('road',19)+'GPS 거리 측정<span>꺼짐</span></button><p class="gpsNote">이번 운동만 · 화면을 열어 두세요. 좌표와 경로는 저장하지 않아요.</p>';
}

function runTime(n){
 return (n>=3600?pad(Math.floor(n/3600))+':':'')+timeLabel(n%3600);
}
// Whole active seconds, like the stopwatch. Boundaries use the run ID, never a day or a route.
function roadLapKey(a){return 'punch-era:road-laps:v1:'+encodeURIComponent(a.id)}
function roadLapRead(a,total){
 const raw=localStorage.getItem(roadLapKey(a));
 if(raw===null)return [];
 const log=JSON.parse(raw);
 if(log?.routine!==a.routine||!Array.isArray(log.ends)||!log.ends.every((t,i,items)=>
  Number.isSafeInteger(t)&&t>(items[i-1]||0)&&t<=total))throw Error('invalid laps');
 return log.ends;
}
function roadLapCaption(ends){
 if(!ends.length)return '종료하면 운동 시간이 저장돼요.';
 return ends.length+'구간 · '+runTime(ends.at(-1)-(ends.at(-2)||0))+' 완료';
}
function roadLapControls(s){
 let caption;
 try{caption=roadLapCaption(roadLapRead(s.state.active,s.elapsed))}
 catch{caption='구간 기록을 읽을 수 없어요.'}
 return '<p id="roadLapInfo" role="status" class="pauseNote">'+caption+'</p>'+
  (s.running?action('roadLap',icon('timer',19)+'구간 기록','roadLapBtn'):'');
}
function markRoadLap(s){
 const a=s.state.active,box=el('roadLapInfo');
 if(!box||!s.running||s.error||a?.phase!=='road')return;
 const t=s.elapsed;
 try{
  const head=JSON.parse(localStorage.getItem('punch-era-training-v1'))?.active;
  if(!head||head.id!==a.id||head.routine!==a.routine||head.ms!==a.ms||head.since!==a.since){
   box.textContent='다른 창에서 운동이 바뀌어 구간을 저장하지 못했어요.';return;
  }
  const ends=roadLapRead(a,t);
  if(t<=(ends.at(-1)||0)){box.textContent='구간은 1초 단위로 기록해요.';return}
  ends.push(t);
  const key=roadLapKey(a),text=JSON.stringify({routine:a.routine,ends});
  localStorage.setItem(key,text);
  if(localStorage.getItem(key)!==text)throw Error('not saved');
  box.textContent=roadLapCaption(ends);
 }catch{box.textContent='구간을 저장하지 못했어요. 시간은 계속 재고 있어요.'}
}
function roadLapDetails(r){
 if(!r.routine?.startsWith('run:')||!Number.isSafeInteger(r.elapsed))return '';
 let ends;
 try{ends=roadLapRead(r,r.elapsed)}catch{return ''}
 if(!ends.length)return '';
 if(ends.at(-1)<r.elapsed)ends.push(r.elapsed);
 return '<details class="roadLapBox"><summary>구간 기록 <span>'+ends.length+'구간</span></summary>'+
  '<table aria-label="로드워크 구간 기록"><thead><tr><th scope="col">구간</th><th scope="col">구간 시간</th><th scope="col">누적 시간</th></tr></thead><tbody>'+
  ends.map((n,i)=>'<tr><th scope="row">'+(i+1)+'</th><td>'+runTime(n-(ends[i-1]||0))+'</td><td>'+runTime(n)+'</td></tr>').join('')+
  '</tbody></table><p>구간은 이 브라우저에만 남아요. 백업에는 전체 운동 시간만 포함돼요.</p></details>';
}

function roadTimer(s){
 const a=s.state.active,r=lookup(a.routine);
 const on=s.running;
 return '<section class="timerPage roadRun"><div class="timerHead">'+(on?icon('road',24):tool('home','back','멈추고 홈으로'))+'<b>'+r.name+'</b>'+bell(s)+'</div>'+liveClock()+
 '<div class="midClock"><div class="phasePill"><i></i>'+(s.error?'저장 확인 필요':on?'로드워크 중':'일시정지')+'</div>'+
 '<h1 tabindex="-1" class="roadTitle">운동 시간</h1><div id="time" class="'+(s.elapsed>=3600?'wideRun':'')+'" role="timer" aria-live="off">'+runTime(s.elapsed)+'</div>'+
 gpsPanel()+'</div>'+
 '<div class="timerActions">'+warn(s)+(s.error?'':roadLapControls(s)+'<div class="runButtons">'+action(on?'pause':'run',icon(on?'pause':'play',20)+(on?'일시정지':'계속하기'),on?'hold':'')+
 action('endRun',icon('stop',19)+'종료','out')+'</div>')+'</div></section>';
}
function roadSettings(){
 return '<div class="runMode">'+icon('timer',27)+'<div><h3>스톱워치</h3><p>00:00부터 시간을 재요. 달리는 중 ‘구간 기록’을 누르면 시간을 멈추지 않고 구간을 나눠요.</p></div></div>'+
 '<div class="toneRow"><button id="sheetTone" data-act="sheetTone"></button></div>'+
 '<p class="muted">화면을 잠그거나 다른 앱으로 이동하면 시간만 측정해요. 거리와 페이스는 이 기기에만 남고 기록 백업에는 시간이 담겨요.</p>';
}
function roadOrder(r){
 return '<p class="goalText">내 속도에 맞춰 순서대로 진행하세요.</p><ol class="focusRows">'+r.focus.map((v,i)=>'<li><span class="orderId">'+pad(i+1)+'</span><strong>'+esc(v)+'</strong></li>').join('')+'</ol>';
}

function timer(s){
 if(s.state.active.phase==='road')return roadTimer(s);
 if(s.state.active.relay?.lang&&gxReadyTask(s.state.active))return gxTimer(s);
 const a=s.state.active,r=lookup(a.routine),rest=a.phase==='rest';
 const count=pad(a.done+1),kicker=rest?'REST':'ROUND '+count+' <i>/ '+pad(r.rounds)+'</i>';
 const pct=(1-s.left/(rest?r.rest:r.work))*100;
 const ci=campIndex(a),inCamp=ci>=0;
 const cue=inCamp?'<div class="cLive"><span>'+(rest?'다음 · ':'')+esc(r.focus[a.done])+'</span><strong id="campWord"></strong><small id="campSound" role="status"></small></div>':rest?previewLine(r,a.done):r.coach?signalMarkup(r):r.moves?chainMarkup(r,a):'<p class="cueWords">'+esc(r.focus[a.done])+'</p>';
 const status=s.error?'저장 확인 필요':s.running?(rest?'휴식':'훈련 중'):'일시정지';
 let actions='';
 if(endPrompt) actions='<div class="ask"><h2>지금 훈련을 끝낼까요?</h2>'+para('마친 라운드가 없어 이번 훈련은 기록되지 않아요.','hint')+action('cancel-end','훈련으로 돌아가기')+mini('end-now','기록 없이 종료','stopBtn')+'</div>';
 else if(!s.error)actions=(s.running?'':para(s.notice.includes('화면이')?'화면을 벗어나면 멈춰요. 지금 이어갈 수 있어요.':'완료한 라운드만 기록할 수 있어요.','pauseNote'))+
   action(s.running?'pause':'run',s.running?icon('pause',24)+'일시정지':icon('play',24)+'이어서 시작',s.running?'hold':'')+
   (!s.running?mini('finish',a.done?'여기까지 기록':'훈련 종료','stopBtn'):'');
 const cap=inCamp?(s.running?'<button class="liveCoach" data-act="campMute">'+(campSilent?'음성 켜기':'음성 끄기')+'</button>':tool('home','back','멈추고 홈으로'))+'<b>'+campLabel(ci)+'</b><span class="cTag">홈 복싱</span></div>':(s.running?(r.coach||r.moves?'<button class="liveCoach" data-act="liveCoach" id="liveCoach">음성 켜기</button>':icon('timer',22)):tool('home','back','멈추고 홈으로'))+'<b>'+(a.comboBeat?'받은 콤보':r.name)+'</b>'+bell(s)+'</div>';
 return '<section class="timerPage '+(rest?'rest ':'')+(inCamp?'cTimer':'')+'"><div class="timerHead">'+cap+liveClock()+
 '<div class="midClock"><div class="phasePill"><i></i>'+status+'</div><h1 tabindex="-1" class="roundNo">'+kicker+'</h1><div id="time" role="timer" aria-live="off">'+timeLabel(s.left)+'</div>'+
 '<div class="meter" aria-hidden="true"><i id="progress" style="width:'+pct+'%"></i></div>'+cue+
 '<p class="roundIndex">'+(rest?'휴식 '+r.rest+'초 · ':'')+a.done+' / '+r.rounds+'라운드 완료</p><p class="coachState" id="coachState" hidden></p></div><div class="timerActions">'+warn(s)+actions+'</div></section>';
}
function statline(items,cls=''){
 return '<div class="statline '+cls+'">'+items.map(([name,num])=>'<div><span>'+name+'</span><strong>'+num+'</strong></div>').join('')+'</div>';
}
const tagNames=['잽','연타','풋워크','가드 복귀','회피','훅','크로스'];
const noteKey='punch-era:review-notes:v1';
const timestamp=n=>{const v=Math.floor(Math.max(0,n)*10+.0001);return timeLabel(Math.floor(v/10))+'.'+v%10};
function tagCounts(marks){
 return tagNames.map((tag,k)=>({tag,count:marks.filter(m=>m.k===k).length})).filter(x=>x.count>0).sort((a,b)=>b.count-a.count);
}
function distribution(marks){
 return tagCounts(marks).map(v=>v.tag+' '+v.count+'회').join(' · ');
}
function peaksOf(samples){
 if(samples.length<3)return [];
 const smooth=samples.map((s,i)=>({t:s.t,val:(2*s.val+(samples[i-1]?.val||0)+(samples[i+1]?.val||0))/4}));
 const sorted=smooth.map(x=>x.val).sort((a,b)=>a-b),base=sorted[Math.floor(sorted.length*.4)];
 const peaks=[];
 for(const p of smooth.slice().sort((a,b)=>b.val-a.val)){
  if(p.val<Math.max(.45,base*1.22)||peaks.length===3)break;
  if(samples.find(x=>x.t===p.t)?.gap)continue;
  if(peaks.every(x=>Math.abs(x.t-p.t)>=1.45))peaks.push(p);
 }
 return peaks.sort((a,b)=>a.t-b.t);
}
function diffScore(first,next){
 let sum=0;
 for(let i=0;i<first.length;i+=4){
  const d=Math.abs((first[i]-next[i])*.26+(first[i+1]-next[i+1])*.63+(first[i+2]-next[i+2])*.11);
  sum+=Math.max(0,d-9);
 }
 return 4*sum/first.length;
}
function shapeNote(samples){
 const p=peaksOf(samples);
 if(!p.length)return '뚜렷한 변화 구간이 없어요. 느리게 재생해 직접 확인하세요.';
 const half=Math.floor(samples.length/2),mean=arr=>arr.reduce((n,x)=>n+x.val,0)/arr.length;
 const a=mean(samples.slice(0,half)),b=mean(samples.slice(half));
 return a>b*1.3?'앞부분에서 화면 변화가 더 컸어요.':b>a*1.3?'뒷부분에서 화면 변화가 더 컸어요.':'앞뒤 구간의 평균 화면 변화가 비슷해요.';
}
function patternInfo(marks){
 const groups=[];
 for(const m of marks.slice().sort((a,b)=>a.t-b.t)){
  if(!groups.length||groups.at(-1).t!==m.t)groups.push({t:m.t,tags:[]});
  groups.at(-1).tags.push(m.k);
 }
 const stats=new Map();
 for(let i=0;i+1<groups.length;i++){
  const a=groups[i],b=groups[i+1];
  if(a.tags.length!==1||b.tags.length!==1||b.t-a.t>2.00001)continue;
  const key=tagNames[a.tags[0]]+' → '+tagNames[b.tags[0]];
  if(!stats.has(key))stats.set(key,[]);
  stats.get(key).push([a.t,b.t]);
 }
 return Array.from(stats.entries()).filter(([k,v])=>v.length>1).sort((a,b)=>b[1].length-a[1].length).slice(0,3);
}
function patterns(marks,playable=false){
 const pairs=patternInfo(marks);
 if(!pairs.length)return marks.length&&playable?para('2초 안에 이어지는 동작을 두 번 이상 표시하면 반복 패턴이 보여요.','method'):'';
 return '<div class="patternList"><h3>반복해서 표시한 동작</h3>'+pairs.map(([label,events],i)=>'<div class="pat"><div><b>'+label+'</b><span>'+events.length+'회</span></div>'+(playable?'<div class="excerpts">'+events.slice(0,4).map((range,j)=>'<button data-act="pairMoment" data-i="'+i+'" data-n="'+j+'">'+icon('play',14)+timestamp(range[0])+'</button>').join('')+'</div>':'')+'</div>').join('')+para('2초 안에 연달아 표시한 동작 기준이에요. 같은 시점에 여러 동작을 표시하면 제외해요.','method')+'</div>';
}
let review=null,reviewTheme=null;
const preferredDark=window.matchMedia?.('(prefers-color-scheme: dark)');
const wantsDark=()=>reviewTheme===null?!!preferredDark?.matches:reviewTheme==='dark';
function syncReviewTheme(){
 const btn=main.querySelector('[data-act="contrast"]');
 if(!review||page!=='video'||!btn){delete document.body.dataset.review;return}
 const dark=wantsDark();
 document.body.dataset.review=dark?'dark':'light';
 btn.setAttribute('aria-label',dark?'밝은 배경으로 변경':'어두운 배경으로 변경');
 btn.title=btn.getAttribute('aria-label');
 btn.innerHTML=icon(dark?'sun':'moon',21);
}
preferredDark?.addEventListener?.('change',()=>{if(!reviewTheme)syncReviewTheme()});
icons.moon='<path d="M20.6 14a9 9 0 1 1-10.5-10.5A7.4 7.4 0 0 0 20.6 14Z"/>';
icons.sun='<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.6 1.6m10.8 10.8L19 19M5 19l1.6-1.6M17.4 6.6 19 5"/>';
function getNotes(){
 const a=JSON.parse(localStorage.getItem(noteKey)||'[]');
 if(!Array.isArray(a)||!a.every(x=>x&&typeof x.id==='string'&&/^[a-z0-9-]+$/.test(x.id)&&Number.isFinite(x.at)&&Array.isArray(x.marks)&&x.marks.every(m=>Number.isInteger(m.k)&&tagNames[m.k]&&Number.isFinite(m.t)&&m.t>=0)))throw Error('notes');
 return a;
}
// One portable review, two corners, explicit hand-off. Only annotation data is serialized.
const corner=i=>i?'레드':'블루';
const callName=v=>['미확인','유효타','시도만','판단 보류','펀치 아님'][v];
const clipKey=x=>'punch-era:corner:v1:'+x;
const roomId=()=>genID().slice(0,45);
function blankBook(){
 return {format:'punch-era-corners-1',uid:roomId(),key:'',duration:0,start:[],fixes:[],events:[],comments:[],ready:[false,false],rev:0,chain:[],author:0};
}
function newDuo(){
 return {picks:[],blocks:[],data:blankBook(),who:0,tab:0,adjust:null,percent:0,blocked:false,stored:null};
}
function stateOf(e){
 const [a,b]=e.v;
 if(a===3||b===3)return '보류';
 if(!a||!b)return '미확인';
 if(a!==b)return '이견';
 return a===1?'유효타':a===2?'시도만':'제외';
}
function sumBook(data,who){
 const rows=[0,1].map(()=>({tries:0,land:0,pct:'—'}));
 let open=0,conflicts=0;
 for(const event of data.events){
  if(['미확인','이견','보류'].includes(stateOf(event)))open++;
  if(['이견','보류'].includes(stateOf(event)))conflicts++;
  const v=who===undefined?(event.v[0]===event.v[1]?event.v[0]:0):event.v[who];
  if(v!==1&&v!==2)continue;
  const n=rows[event.side];n.tries++;if(v===1)n.land++;
 }
 for(const n of rows)if(n.tries)n.pct=Math.round(100*n.land/n.tries)+'%';
 const count=rows[0].tries+rows[1].tries;
 const decided=who===undefined&&data.ready.every(Boolean)&&!open&&count>0;
 const winner=!decided?null:rows[0].land===rows[1].land?'무승부':(rows[0].land>rows[1].land?'블루':'레드')+' 승';
 return {rows,open,conflicts,winner,count};
}
function updateVotes(data,idx,side,time,who,value){
 if(![1,2,3,4].includes(value)||![0,1].includes(who)||![0,1].includes(side))return false;
 const e=data.events[idx];
 if(e){
  if(e.v[who]===value)return false;
  const agrees=e.v[who]===0&&e.v[1-who]===value&&value!==3;
  e.v[who]=value;
  // An unchanged first agreement does not invalidate the other person's review.
  if(agrees){data.ready[who]=false;return true}
 }else{
  if(idx!==-1||data.events.length>=1500||time<0||time>data.duration||!Number.isFinite(time)||data.events.some(x=>x.side===side&&Math.abs(x.t-time)<.105))return false;
  const v=[0,0];v[who]=value;
  data.events.push({side,t:time,v,by:who});data.events.sort((a,b)=>a.t-b.t);
 }
 data.ready=[false,false];return true;
}
function approveBook(data,who){
 if(![0,1].includes(who)||!data.events.length||data.events.some(e=>!e.v[who]||e.v[who]===3))return false;
 data.ready[who]=!data.ready[who];return true;
}
function cleanMsg(s){
 return typeof s==='string'&&s.trim().length>0&&s.length<=180&&!/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/u.test(s);
}
async function shotKey(blob,signal){
 // Hash the exact original bytes in bounded chunks. File names, thumbnails and shot metadata are omitted.
 const block=4194304,hash=async b=>new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=Math.ceil(blob.size/block);
 if(!globalThis.crypto?.subtle)throw Error('환경에서 영상 확인을 지원하지 않아요.');
 const hashes=new Uint8Array(n*32);
 for(let i=0;i<n;i++){
  if(signal?.aborted)throw Error('closed');
  hashes.set(await hash(await blob.slice(i*block,(i+1)*block).arrayBuffer()),i*32);
 }
 return Array.from(await hash(hashes),t=>t.toString(16).padStart(2,'0')).join('');
}
function checkBook(z,key,duration){
 const fine=(ok,msg='올바른 스파링 기록 파일이 아니에요.')=>{if(!ok)throw Error(msg)};
 const id=x=>typeof x==='string'&&/^[a-z0-9-]{5,50}$/.test(x);
 const pair=x=>Array.isArray(x)&&x.length===2,side=x=>x===0||x===1;
 const at=x=>Number.isFinite(x)&&x>=0&&x<=duration+.05;
 const only=(x,keys)=>x&&Object.keys(x).sort().join(',')===keys.split(' ').sort().join(',');
 fine(only(z,'format uid key duration start fixes events comments ready rev chain author')&&z.format==='punch-era-corners-1'&&id(z.uid));
 fine(key&&z.key===key&&Number.isFinite(z.duration)&&Math.abs(z.duration-duration)<.051,'다른 영상의 기록이에요. 편집하거나 압축하지 않은 같은 원본을 열어 주세요.');
 fine(side(z.author)&&Number.isInteger(z.rev)&&z.rev>=1&&z.rev<=30000&&Array.isArray(z.chain)&&z.chain.length===z.rev&&z.chain.every(id));
 fine(pair(z.ready)&&z.ready.every(x=>typeof x==='boolean')&&pair(z.start)&&z.start[0]?.t===z.start[1]?.t);
 fine(z.start.every(p=>only(p,'u v t')&&at(p.t)&&[p.u,p.v].every(n=>Number.isFinite(n)&&n>=0&&n<=1)));
 fine(Math.hypot(z.start[0].u-z.start[1].u,z.start[0].v-z.start[1].v)>.01);
 fine(Array.isArray(z.fixes)&&z.fixes.length<=500&&z.fixes.every((p,i)=>only(p,'u v t side')&&side(p.side)&&at(p.t)&&[p.u,p.v].every(n=>Number.isFinite(n)&&n>=0&&n<=1)&&(!i||p.t>=z.fixes[i-1].t)));
 fine(Array.isArray(z.events)&&z.events.length<=1500&&Array.isArray(z.comments)&&z.comments.length<=500);
 const last=[-1,-1];
 for(const e of z.events){
  fine(only(e,'side by t v')&&side(e.side)&&side(e.by)&&at(e.t)&&e.t-last[e.side]>=.1049&&pair(e.v)&&e.v.every(v=>Number.isInteger(v)&&v>=0&&v<=4)&&e.v[e.by]!==0);
  last[e.side]=e.t;
 }
 fine(z.events.every((e,i)=>!i||z.events[i-1].t<=e.t));
 for(const c of z.comments)fine(only(c,'t by body')&&side(c.by)&&at(c.t)&&cleanMsg(c.body));
 for(let i=0;i<2;i++)if(z.ready[i])fine(z.events.length>0&&z.events.every(e=>e.v[i]&&e.v[i]!==3));
 return z;
}
function validateUpdate(cur,z){
 if(!cur.rev)return;
 if(cur.uid!==z.uid||!cur.chain.every((tag,i)=>z.chain[i]===tag))throw Error('별도로 편집한 기록이 있어요. 이 기기의 내용을 보존했어요.');
 if(z.rev<=cur.rev)throw Error('이미 반영했거나 이전에 만든 기록이에요.');
 if(JSON.stringify(cur.start)!==JSON.stringify(z.start))throw Error('처음 고른 코너가 달라 적용할 수 없어요.');
}
function changedBook(r){
 const d=r.duo,book=d.data;
 book.author=d.who;book.duration=r.duration;book.chain.push(roomId());book.rev=book.chain.length;
 r.dirty=true;
}
function saveBook(r,notify=true){
 const d=r.duo,q=d.data;
 if(r.demo||!q.key||q.start.length!==2||d.blocked||d.resume||!q.rev){if(notify)toast('영상과 두 코너를 먼저 확인해 주세요.');return false}
 try{
  checkBook(q,q.key,r.duration);
  const k=clipKey(q.key);
  if(localStorage.getItem(k)!==d.stored)throw Error('conflict');
  const encoded=JSON.stringify({who:d.who,data:q});
  localStorage.setItem(k,encoded);d.stored=encoded;r.dirty=false;
  if(notify)toast('영상 없이 이 브라우저에 복기 기록을 저장했어요.');return true;
 }catch(e){if(notify)toast(e.message==='conflict'?'다른 창의 기록을 보호했어요. 파일로 보관하세요.':'저장하지 못했어요. 파일로 보관하세요.');return false}
}
async function prepBook(r){
 const d=r.duo;
 if(r.demo)return;
 try{
  const k=await shotKey(r.file,r.abort.signal);if(review!==r)return;
  d.data.key=k;d.data.duration=r.duration;
  let raw;
  try{raw=localStorage.getItem(clipKey(k))}catch{d.blocked=true}
  if(raw){
   d.stored=raw;
   const saved=JSON.parse(raw);checkBook(saved.data,k,r.duration);
   if(![0,1].includes(saved.who))throw Error('role');
   d.resume=saved;
   if(!d.picks.length){applyBook(r,saved.data,saved.who,true);toast('같은 영상의 복기 기록을 열었어요.');return}
  }
 }catch(err){
  if(review!==r)return;d.blocked=true;
  tellClip(d.data.key?'저장 기록을 읽을 수 없어 덮어쓰지 않아요.':'영상 확인을 지원하지 않아 이 화면에서만 복기할 수 있어요.');
 }
 drawDuo(r);
}
function applyBook(r,data,who,saved=false){
 const d=r.duo;d.data=data;d.who=who;d.resume=null;d.tab=1;d.filter=false;
 d.ed=null;d.hint=null;d.undo=null;d.text='';if(el('duoText'))el('duoText').value='';r.dirty=!saved;
 stepTo(data.start[0].t);startDuoAnalysis(r,data.start.map(p=>({...p,size:'auto'})));
 drawDuo(r);
}
function fileBook(r){
 return new File([JSON.stringify(r.duo.data)],'PUNCH-ERA-'+r.duo.data.key.slice(0,7)+'-'+r.duo.data.rev+'.json',{type:'application/json'});
}
function handOff(r){
 const d=r.duo,q=d.data,allowed=q.start.length===2&&!!q.key&&!r.demo;
 r.player.pause();
 let can=false;
 if(allowed)try{can=!!navigator.share&&navigator.canShare?.({files:[fileBook(r)]})}catch{}
 dialog('파트너와 복기', '<div class="pairSheet"><p class="muted">두 사람의 동의를 먼저 확인하세요. 원본 영상과 파일명은 보내지 않아요.</p><h3>내 기록 보내기</h3>'+
 para('코너 위치와 보정 지점, 영상 확인값, 표시 시각과 판정, 대화가 들어 있어요. 상대가 답할 때까지 편집을 잠시 멈춰 주세요.','muted')+
 (allowed?(can?action('duoSend',icon('share',19)+'기록 공유하기','space1'):'')+action('duoDownload',icon('saveimage',19)+'복기 파일 받기','space1 alt'):para('같은 원본을 열고 두 사람을 선택하면 보낼 수 있어요.','hint'))+
 '<h3>받은 기록 열기</h3>'+para('같은 영상을 열고 상대가 보낸 JSON 파일을 선택하세요. 편집본이나 메신저에서 압축한 영상은 맞지 않아요.','muted')+
 (q.key?action('duoImport','파트너 파일 불러오기','space1 alt'):para('영상을 확인하고 있어요.','hint'))+
 (d.stored?action('duoForget','이 기기의 복기 기록 삭제','space1 out'):'')+'<p id="importFail" role="alert"></p></div>');
}
async function bringBook(file){
 const r=review,d=r?.duo;if(!d||r.demo||!file)return;
 const out=el('importFail');
 try{
  if(!file.size||file.size>2100000)throw Error('파일 크기를 확인하세요. 최대 2MB예요.');
  let raw;try{raw=JSON.parse(await file.text())}catch{throw Error('PUNCH ERA에서 받은 JSON 파일을 선택하세요.')}
  if(review!==r||!dlg.open||!out?.isConnected)return;
  const incoming=checkBook(raw,d.data.key,r.duration);
  const cur=d.resume?.data||d.data;
  if(d.resume&&d.data.rev)throw Error('기존 기록과 새 기록을 자동으로 합칠 수 없어요.');
  validateUpdate(cur,incoming);
  d.imported=incoming;
  const who=cur.rev?(d.resume?.who??d.who):1-incoming.author;
  dialog('받은 기록 확인',para('같은 영상이에요. '+corner(who)+'로 열고 표시 '+incoming.events.length+'개와 대화 '+incoming.comments.length+'개를 확인해요. 파일 작성자의 신원은 검증하지 않아요.','muted')+
   action('duoApply','기록 열기','space')+mini('close','취소','centerAct blue'));
 }catch(err){if(out)out.textContent=err.message||'불러오지 못했어요.'}
}

let videoMode='spar';
Object.assign(icons,{
 team:'<circle cx="9" cy="7.5" r="3.3"/><path d="M2 20v-1a6.6 6.6 0 0 1 13.2 0v1M16 4a3.5 3.5 0 0 1 0 7M17.5 14a5.6 5.6 0 0 1 4.5 5.5"/>',
 bubble:'<path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H10l-6 4v-4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"/><path d="M8 9h8m-8 4h5"/>',
 exchange:'<path d="M4 7h16l-4-4M20 17H4l4 4"/>'
});
const sideDot=i=>'<i class="sideDot color'+i+'" aria-hidden="true"></i>';
// Only the review log is shared. Original bytes and camera/audio tracks never enter the connection.
const maxRoomBytes=2000000;
function roomToken(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')}
function parseSignal(raw,type,match){
 if(typeof raw!=='string'||raw.length>28000)throw Error('연결 코드 길이를 확인하세요.');
 let obj;
 try{
  const code=raw.replace(/\s+/g,'');
  if(!code.startsWith(type==='offer'?'PE1-I-':'PE1-A-'))throw Error();
  obj=JSON.parse(atob(code.slice(6)));
 }catch{throw Error(type==='offer'?'파트너가 보낸 초대 코드를 전부 붙여 넣어 주세요.':'파트너가 보낸 답장 코드를 전부 붙여 넣어 주세요.')}
 const {id,until,sdp}=obj||{};
 if(typeof id!=='string'||!/^[a-f0-9]{32}$/.test(id)||match&&match!==id)throw Error('이번 초대의 답장이 아니에요.');
 if(!Number.isSafeInteger(until)||Date.now()>until||until>Date.now()+720000)throw Error('코드가 만료됐거나 기기 시간이 달라요. 다시 초대해 주세요.');
 if(typeof sdp!=='string'||sdp.length>18000||!sdp.startsWith('v=0')||!/^a=fingerprint:sha-256 /mi.test(sdp)||
    (sdp.match(/^m=/mg)||[]).length!==1||!/^m=application \d+ UDP\/DTLS\/SCTP webrtc-datachannel\s*$/mi.test(sdp)||
    !/^a=candidate:/m.test(sdp)||sdp.split(/\r?\n/).some(l=>l.startsWith('a=candidate:')&&!/ typ host( |$)/.test(l)))throw Error('이 기기에서 사용할 수 없는 연결 코드예요.');
 return {id,until,desc:{type,sdp}};
}
function makeSignal(kind,session,sdp){
 const raw=(kind==='offer'?'PE1-I-':'PE1-A-')+btoa(JSON.stringify({id:session.id,until:session.until,sdp}));
 parseSignal(raw,kind,session.id);return raw;
}
function reviewEvent(q,op){return q.events.findIndex(e=>e.t===op.t&&e.side===op.side)}
function validRevision(token){return typeof token==='string'&&/^[a-z0-9-]{5,50}$/.test(token)}
function liveOp(q,op,who,stamp){
 if(!op||![0,1].includes(who)||q.rev>=29999||!validRevision(stamp))return false;
 const at=Number.isFinite(op.t)&&op.t>=0&&op.t<=q.duration+.05;
 const seen=op.prev===q.chain.at(-1);
 const side=[0,1].includes(op.side),vote=[1,2,3,4].includes(op.v);
 let index;
 switch(op.k){
  case 'mark':
   if(!at||!side||!vote||!updateVotes(q,-1,op.side,op.t,who,op.v))return false;
   break;
  case 'vote':
   index=reviewEvent(q,op);
   if(!seen||!at||!side||!vote||index<0||!updateVotes(q,index,op.side,op.t,who,op.v))return false;
   break;
  case 'sign':
   if(!seen||!approveBook(q,who))return false;break;
  case 'undo':
   index=reviewEvent(q,op);
   if(!seen||index<0||q.events[index].by!==who||q.events[index].v[1-who])return false;
   q.events.splice(index,1);q.ready=[false,false];break;
  case 'chat':
   if(!at||!cleanMsg(op.body)||q.comments.length>=500)return false;
   q.comments.push({t:op.t,body:op.body,by:who});break;
  default:return false;
 }
 q.author=who;q.chain.push(stamp);q.rev=q.chain.length;
 return true;
}
function sendRoom(l,m){
 const msg=JSON.stringify(m);
 if(l.ch?.readyState!=='open'||msg.length>13500||l.ch.bufferedAmount>3000000)throw Error('연결이 불안정해요.');
 l.ch.send(msg);
}
function roomSnapshot(l,q){
 const raw=JSON.stringify(q);
 if(raw.length>maxRoomBytes)throw Error('기록이 너무 커요. 파일 교환을 이용하세요.');
 for(let i=0;i<raw.length;i+=3300)sendRoom(l,{type:'part',body:raw.slice(i,i+3300)});
 sendRoom(l,{type:'done',who:l.who});
}
function validateRoomStart(d,incoming,duration){
 const q=checkBook(incoming,d.data.key,duration);
 if(!d.data.rev)return q;
 if(JSON.stringify(d.data)===JSON.stringify(q))return q;
 throw Error('이 기기에 다른 기록이 있어 연결을 멈췄어요. 기록을 파일로 확인해 주세요.');
}

function stillHere(r,l){return !!l&&review===r&&r.duo.live===l&&!r.abort.signal.aborted}
function endRoom(r,reason='',silent=false){
 const d=r.duo,l=d.live;if(!l)return;
 d.live=null;
 clearTimeout(l.timer);clearTimeout(l.ackTimer);clearTimeout(l.waitTimer);clearTimeout(l.failTimer);
 try{l.ch?.close()}catch{}
 try{l.pc?.close()}catch{}
 l.code='';l.parts='';l.request=null;
 if(silent||review!==r)return;
 const here=dlg.open&&el('roomSheet');
 d.lastRoom=reason||'연결을 종료했어요. 복기는 이 화면에 남아 있어요.';
 if(here)dlg.close();
 drawDuo(r);
 if(reason&&here)roomHub(r);else toast(d.lastRoom);
}
function roomMenu(r){
 const d=r.duo,l=d.live;
 const label=l?.active?'실시간 연결':l?'연결 준비':'파트너';
 return mini('roomHub',icon(l?.active?'team':'exchange',17)+label,'blue');
}
function roomHub(r){
 const d=r.duo,q=d.data,l=d.live;
 if(r.demo)return;
 releaseQueued(r,false);r.player.pause();
 const fail='<p role="alert" id="roomWarn"></p>';
 const out=(title,html)=>dialog(title,'<div id="roomSheet">'+html+fail+'</div>');
 const note=t=>para(t,'roomHint');
 const msg=t=>'<p class="roomNotice" role="status">'+esc(t)+'</p>';
 const files=mini('duoFiles',icon('exchange',17)+'복기 파일 교환·관리','centerAct blue');
 const end=mini('roomEnd',l?.active?'연결 끝내기':'초대 취소','centerAct danger');
 const input=title=>'<label class="codeLabel" for="roomEntry">'+title+'</label><textarea id="roomEntry" rows="2" maxlength="28000" placeholder="코드를 여기에 붙여 넣으세요" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>';
 if(!l){
  const supported=!!(globalThis.RTCPeerConnection&&globalThis.crypto?.getRandomValues);
  const busy=d.resume||d.blocked||r.mediaFailed||!q.key;
  const why=!supported?'이 브라우저는 직접 연결을 지원하지 않아요. 복기 파일을 주고받거나 한 기기에서 번갈아 보세요.':d.resume?'보관된 복기를 먼저 확인해 주세요.':d.blocked?'이 브라우저에서는 복기 파일을 이용해 주세요.':r.mediaFailed?'영상을 다시 불러온 후 연결해 주세요.':!q.key?'원본 확인을 마친 후 다시 열어 주세요.':'';
  const canHost=q.start.length===2;
  const info=d.lastRoom;d.lastRoom='';
  return out('파트너와 복기',(info?msg(info)+files:'')+
   '<div class="roomIntro"><b>실시간 복기 · 같은 Wi-Fi</b>'+note('각자 같은 원본을 열어 주세요. 두 사람을 선택한 쪽이 초대하고, 상대는 초대 코드를 입력해요.')+'</div>'+
   (busy||!supported?note(why):
    (canHost?action('roomHost','초대 코드 만들기','space1'):note('초대하려면 영상에서 두 사람을 먼저 선택하세요.'))+
    (!q.rev||d.stored&&!r.dirty?action('roomEnter','초대받았어요','space1 alt'):note('새 기록이 있어요. 초대를 받으려면 기록이 없는 원본이나 같은 저장본을 열어 주세요.'))+
    note('두 사람의 동의가 필요해요. 연결 코드는 네트워크 정보를 포함하니 상대에게만 전달하세요. 연결하면 코너 위치·영상 확인값·기존 판정·대화를 함께 봐요. 원본 영상과 소리는 전송하지 않아요.'))+
   (info?'':'<div class="roomRule"></div>'+files));
 }
 if(l.active){
  const ping=l.scene;
  return out('실시간 복기','<div class="roomIntro"><b>'+sideDot(d.who)+' 나 · '+corner(d.who)+'　'+sideDot(1-d.who)+' 파트너 · '+corner(1-d.who)+'</b>'+
   note('판정과 대화가 양쪽에 바로 보여요. 보고 있는 장면을 보내면 파트너가 눌러서 같은 구간을 돌려볼 수 있어요.')+'</div>'+
   (ping!=null?action('roomWatch','상대가 보낸 '+precise(ping)+' 보기','space1'):'')+
   action('roomPing',precise(d.cue?.t??displayedTime(r))+' 장면 보내기','space1 alt')+
   note('양쪽에서 각각 저장하세요. 연결을 끝내면 각자 이어서 편집할 수 있어요.')+end);
 }
 const show=l.code?'<label class="codeLabel" for="roomOut">'+(l.host?'내 초대 코드':'내 답장 코드')+'</label><textarea id="roomOut" readonly rows="2" spellcheck="false">'+esc(l.code)+'</textarea>'+
   '<div class="roomCopy">'+mini('roomCopy','코드 복사','blue')+(navigator.share?mini('roomShare','코드 공유','blue'):'')+'</div>':'';
 let body;
 if(l.phase==='join')body=note('같은 원본을 열고 초대 코드를 붙여 넣으세요. 답장은 초대한 사람에게만 보내세요.')+input('받은 초대 코드')+action('roomJoin','답장 코드 만들기','space1');
 else if(l.phase==='offer')body=note('초대 코드를 상대에게 보내고 답장을 아래에 붙여 넣으세요. 코드는 10분 동안 한 번만 쓸 수 있어요.')+show+input('받은 답장 코드')+action('roomConnect','연결하기','space1');
 else if(l.phase==='answer')body=note('답장 코드를 초대한 사람에게 보내 주세요. 상대가 입력하면 두 기기가 연결돼요.')+show;
 else body=note(l.phase==='gather'?'연결 코드를 만들고 있어요.':'연결 후 같은 원본인지 확인해요. 잠시만 기다려 주세요.');
 return out(l.host?'파트너 초대':'초대받았어요',body+end);
}
function roomWarn(t){
 const o=el('roomWarn');if(o)o.textContent=t;else toast(t);
}
function roomRefresh(r,l,force=false){
 if(!stillHere(r,l))return;
 drawDuo(r);
 if(force||dlg.open&&el('roomSheet'))roomHub(r);
}
function liveStatus(l){
 return '<div class="roomLine">'+mini('roomHub',icon('team',15)+(l.request?'전송 중':l.active?'실시간 · '+corner(l.who):'연결 준비 중'),'blue')+
 (l.active?mini(l.scene!=null?'roomWatch':'roomPing',l.scene!=null?precise(l.scene)+' 보기':'이 장면 보내기','blue'):'')+'</div>';
}
function roomBadge(r){
 const d=r.duo,l=d.live,o=el('roomTop');if(o)o.innerHTML=roomMenu(r);
 const b=el('roomState');if(b)b.innerHTML=l?liveStatus(l):'';
 const save=el('duoDock')?.querySelector('[data-act="duoSave"]');
 if(save)save.disabled=!!(l?.request||!d.data.key||d.blocked||d.resume);
}
function newRoom(r,host){
 const d=r.duo;if(!d||r.demo||d.live||!d.data.key||d.blocked||d.resume||r.mediaFailed)return;
 if(host&&d.data.start.length!==2)return;
 if(!host&&d.data.rev&&(!d.stored||r.dirty))return;
 d.adjust=null;
 if(d.cue)stepTo(d.cue.t);
 const l=d.live={host,who:host?d.who:null,id:roomToken(),until:Date.now()+600000,phase:host?'gather':'join',parts:'',seq:0};
 l.timer=setTimeout(()=>stillHere(r,l)&&!l.active&&endRoom(r,'초대 시간이 지났어요. 코드를 다시 만들어 주세요.'),600000);
 roomRefresh(r,l,true);
 if(host)startRoom(r,l);
}
function limitMatch(r,l){
 clearTimeout(l.waitTimer);
 l.waitTimer=setTimeout(()=>{if(stillHere(r,l)&&!l.active)endRoom(r,'응답이 없어요. 같은 Wi-Fi인지 확인하거나 복기 파일을 주고받으세요.')},20000);
}
function hangupMsg(){return '연결이 끊겼어요. 이미 반영된 기록은 이 화면에 남아 있어요.'}
function sendFailure(r,l){
 if(stillHere(r,l))endRoom(r,l.request?'응답을 받지 못했어요. 직전 입력이 반영됐는지 확인하세요.':hangupMsg());
}
async function startRoom(r,l,invite){
 const valid=()=>stillHere(r,l);
 try{
  const pc=l.pc=new RTCPeerConnection({iceServers:[],iceCandidatePoolSize:0});
  pc.onconnectionstatechange=()=>{
   if(!valid())return;
   if(['failed','closed'].includes(pc.connectionState))sendFailure(r,l);
   if(pc.connectionState==='disconnected'){
    clearTimeout(l.failTimer);
    l.failTimer=setTimeout(()=>{if(valid()&&pc.connectionState!=='connected')sendFailure(r,l)},5500);
   }
  };
  const bind=ch=>{
   if(!valid()||l.ch||ch.label!=='punch-era-v1'||!ch.ordered){ch.close();return}
   l.ch=ch;
   ch.onclose=ch.onerror=()=>sendFailure(r,l);
   ch.onopen=()=>{
    if(!valid()||l.opened)return;
    l.opened=true;
    limitMatch(r,l);
    l.phase='match';roomRefresh(r,l);
    if(!l.host)try{sendRoom(l,{type:'hello',id:l.id,key:r.duo.data.key})}catch{sendFailure(r,l)}
   };
   ch.onmessage=e=>{
    if(!valid())return;
    try{
     if(typeof e.data!=='string'||e.data.length>13500)throw Error();
     receiveRoom(r,l,JSON.parse(e.data));
    }catch(err){endRoom(r,err.message==='different'?'같은 영상 원본이 아니에요. 양쪽에서 같은 파일을 다시 열어 주세요.':err.message==='conflict'?'이 기기의 기존 복기를 보호하기 위해 연결을 멈췄어요.':'기록을 확인할 수 없어 연결을 끝냈어요. 기존 기록은 그대로예요.')}
   };
   if(ch.readyState==='open')ch.onopen();
  };
  if(l.host)bind(pc.createDataChannel('punch-era-v1',{ordered:true}));
  else{
   pc.ondatachannel=e=>bind(e.channel);
   await pc.setRemoteDescription(invite.desc);
  }
  if(!valid())return;
  const gathered=new Promise(resolve=>{
   const done=()=>{clearTimeout(limit);pc.onicecandidate=null;pc.onicegatheringstatechange=null;resolve()};
   const limit=setTimeout(done,6000);
   pc.onicecandidate=e=>{if(!e.candidate)done()};
   pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')done()};
  });
  await pc.setLocalDescription(l.host?await pc.createOffer():await pc.createAnswer());
  await gathered;
  if(!valid()||l.phase!=='gather')return;
  if(!/^a=candidate:/m.test(pc.localDescription?.sdp||'')){
   endRoom(r,'이 브라우저에서 직접 연결할 주소를 찾지 못했어요. 같은 Wi-Fi인지 확인하거나, 아래에서 복기 파일을 주고받으세요.');return;
  }
  l.phase=l.host?'offer':'answer';
  l.code=makeSignal(l.phase,l,pc.localDescription.sdp);
  roomRefresh(r,l);
 }catch{if(valid())endRoom(r,'직접 연결을 준비하지 못했어요. 같은 Wi-Fi와 브라우저를 확인하거나 파일 교환을 이용하세요.')}
}
function roomConnected(r,l){
 clearTimeout(l.timer);clearTimeout(l.waitTimer);
 l.phase='ready';l.code='';l.parts='';l.active=true;
 if(el('roomSheet')&&dlg.open)dlg.close();
 drawDuo(r);toast(corner(l.who)+'로 연결됐어요. 판정과 대화를 함께 봐요.');
}
function roomUpdated(r,l,op,who){
 const d=r.duo,self=l.who===who,chat=op.k==='chat';
 r.dirty=true;
 if(self&&op.k==='mark')d.undo=d.data.events[reviewEvent(d.data,op)];
 if(!chat&&(!self||op.k!=='mark'))d.undo=null;
 let removed=false;
 if(!self&&!chat&&dlg.open&&dlg.querySelector('[data-act="duoVote"]')){
  const index=d.data.events.indexOf(d.edRef);
  if(index<0){d.ed=d.edRef=null;removed=true;dlg.close()}
  else{
   d.ed=index;
   const label=dlg.querySelector('.jointCheck');
   if(label&&op.k==='vote')label.innerHTML=d.edRef.v.map((v,i)=>'<span>'+sideDot(i)+corner(i)+' · '+callName(v)+'</span>').join('');
  }
 }
 if(!self&&!chat&&d.cue&&cueMarked(d,d.cue))stepTo(d.cue.t);
 const field=el('duoText'),writing=field&&field===document.activeElement;
 const range=writing?[field.selectionStart,field.selectionEnd]:null;
 if(self&&op.k==='chat'&&l.posted!=null){
  if(field?.value.trim()===l.posted)field.value='';
  if(d.text?.trim()===l.posted)d.text='';
  l.posted=null;
 }
 drawDuo(r);
 if(writing&&el('duoText')){
  el('duoText').focus({preventScroll:true});
  if(el('duoText').value)el('duoText').setSelectionRange(...range);
 }
 if(!self)toast(removed?'파트너가 이 장면의 표시를 취소했어요.':chat?'파트너가 대화를 남겼어요.':'파트너의 판정이 반영됐어요.');
 else if(op.k==='sign')toast(d.data.ready[who]?'내 판정을 확정했어요.':'확정을 취소했어요.');
}
function hostAccept(r,l,op,remote){
 const q=r.duo.data,stamp=roomId(),who=remote?1-l.who:l.who;
 // A partner may only vote as their own corner. Rebuild the operation before relaying it.
 const clean={k:op.k,t:op.t,side:op.side,v:op.v,body:op.body,prev:op.prev};
 if(!liveOp(q,clean,who,stamp)){
  if(remote)sendRoom(l,{type:'reject'});else toast('기록이 바뀌었거나 이미 표시한 장면이에요. 다시 확인해 주세요.');
  return;
 }
 roomUpdated(r,l,clean,who);
 sendRoom(l,{type:'op',op:clean,by:who,stamp,rev:q.rev});
}
function receiveRoom(r,l,m){
 const d=r.duo,q=d.data;
 if(!l.active){
  if(Date.now()>l.until)throw Error();
  if(l.host&&l.phase==='match'&&m.type==='hello'&&m.id===l.id){
   if(m.key!==q.key){sendRoom(l,{type:'different'});throw Error('different')}
   checkBook(q,q.key,r.duration);l.phase='sent';
   roomSnapshot(l,q);return;
  }
  if(!l.host&&m.type==='different')throw Error('different');
  if(!l.host&&l.phase==='match'&&m.type==='part'&&typeof m.body==='string'&&m.body.length<=3300&&l.parts.length+m.body.length<=maxRoomBytes){
   l.parts+=m.body;return;
  }
  if(!l.host&&l.phase==='match'&&m.type==='done'&&[0,1].includes(m.who)){
   let book;
   try{book=validateRoomStart(d,JSON.parse(l.parts),r.duration)}catch{throw Error(q.rev?'conflict':'invalid')}
   l.who=1-m.who;
   d.tab=0;d.who=l.who;d.data=book;d.undo=d.ed=null;d.cue=null;d.ignoredCues=null;
   r.dirty=!d.stored||JSON.parse(d.stored).who!==l.who;
   stepTo(book.start[0].t);startDuoAnalysis(r,book.start.map(p=>({...p,size:'auto'})));
   sendRoom(l,{type:'ready',rev:book.rev});roomConnected(r,l);return;
  }
  if(l.host&&l.phase==='sent'&&m.type==='ready'&&m.rev===q.rev){roomConnected(r,l);return}
  throw Error();
 }
 if(m.type==='scene'&&Number.isFinite(m.t)&&m.t>=0&&m.t<=r.duration+.05){
  l.scene=Math.min(m.t,r.duration);roomBadge(r);toast('파트너가 '+precise(l.scene)+' 장면을 보냈어요.');return;
 }
 if(l.host&&m.type==='request'){hostAccept(r,l,m.op,true);return}
 if(!l.host&&l.request&&m.type==='reject'){
  clearTimeout(l.ackTimer);l.request=l.posted=null;
  roomBadge(r);toast('먼저 반영된 기록이 있어요. 확인 후 다시 눌러 주세요.');return;
 }
 if(!l.host&&m.type==='op'&&m.rev===q.rev+1&&[0,1].includes(m.by)&&validRevision(m.stamp)){
  if(m.by===l.who&&(!l.request||['k','t','side','v','body','prev'].some(k=>m.op[k]!==l.request[k])))throw Error();
  if(!liveOp(q,m.op,m.by,m.stamp))throw Error();
  if(m.by===l.who){clearTimeout(l.ackTimer);l.request=null}
  roomUpdated(r,l,m.op,m.by);return;
 }
 throw Error();
}
function roomInput(r,l,k,b){
 const d=r.duo,q=d.data,n=Number(b.dataset.n),who=l.who;
 if(k==='duoSave'&&l.request){toast('전송 중이에요. 응답을 받은 뒤 저장하세요.');return true}
 if(['duoSwitch','duoPass','duoFiles','duoApply','duoForget','duoImport','duoFix','duoAdjust','duoAgain','duoErase','duoRestore','duoResume'].includes(k)){
  if(k==='duoFiles'||k==='duoSwitch')roomHub(r);
  else toast('연결을 끝낸 뒤 사용할 수 있어요.');
  return true;
 }
 if(!['duoTag','duoUndo','duoVote','duoSign','duoPost','duoQuick'].includes(k))return false;
 if(!l.active||l.request){r.press=null;toast(l.request?'이전 기록의 응답을 기다려 주세요.':'연결 준비가 끝나면 기록할 수 있어요.');return true}
 const op={prev:q.chain.at(-1)};
 if(k==='duoTag'){
  const cue=d.cue;
  op.k='mark';op.side=Math.floor(n/10);op.v=n%10;
  op.t=cue?Math.floor(cue.t*1000+.0001)/1000:tagInstant(r,n,performance.now()).t;
  if(cue){r.press=null;stepTo(cue.t);if(cueMarked(d,cue)){toast('이미 표시한 장면이에요.');return true}}
  const idx=q.events.findIndex(e=>e.side===op.side&&Math.abs(e.t-op.t)<.105);
  if(idx>=0){editPunch(r,idx);return true}
 }else if(k==='duoVote'||k==='duoUndo'){
  const e=k==='duoVote'?q.events[d.ed]:d.undo;
  if(!e)return true;
  op.t=e.t;op.side=e.side;op.k=k==='duoVote'?'vote':'undo';
  if(k==='duoVote'){op.v=n;d.ed=d.edRef=null;dlg.close();if(e.v[who]===n)return true}
 }else if(k==='duoSign')op.k='sign';
 else{
  const note=el('duoText');
  op.body=k==='duoQuick'?chatChoices[n]:note.value.trim();
  if(!cleanMsg(op.body)||q.comments.length>=500){toast('180자까지 한 줄씩, 최대 500개를 남길 수 있어요.');return true}
  op.k='chat';op.t=Math.min(q.duration,displayedTime(r));r.player.pause();
  if(k==='duoPost')l.posted=op.body;
 }
 try{
  if(l.host)hostAccept(r,l,op,false);
  else{
   l.request=op;sendRoom(l,{type:'request',op});
   l.ackTimer=setTimeout(()=>sendFailure(r,l),6500);roomBadge(r);
  }
 }catch{sendFailure(r,l)}
 return true;
}
function roomAction(r,k,b){
 const d=r.duo,l=d.live;
 if(k.startsWith('duo')&&l)return roomInput(r,l,k,b);
 if(!k.startsWith('room')||r.demo)return false;
 if(k==='roomHub')roomHub(r);
 if(k==='roomHost'||k==='roomEnter')newRoom(r,k==='roomHost');
 if(!l)return true;
 if(k==='roomLeave'){const to=r.destination;dlg.close();endRoom(r,'',true);drawDuo(r);leaveReview(to||'video');return true}
 if(k==='roomEnd'){endRoom(r);return true}
 if(k==='roomCopy'){
  const node=el('roomOut');if(!node||!l.code)return true;
  node.focus();node.select();
  const msg=t=>{if(stillHere(r,l)&&node.isConnected)roomWarn(t)};
  const copy=()=>{try{if(document.execCommand('copy')){msg('코드를 복사했어요.');return}}catch{}msg('선택한 코드를 복사해 주세요.')};
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(l.code).then(()=>msg('코드를 복사했어요.'),copy);
  else copy();
 }
 if(k==='roomShare'&&l.code&&navigator.share)navigator.share({text:l.code}).catch(e=>{if(e.name!=='AbortError'&&stillHere(r,l))roomWarn('코드를 복사해서 전달해 주세요.')});
 if(k==='roomJoin'||k==='roomConnect'){
  try{
   const offer=k==='roomJoin';
   if((offer&&l.phase!=='join')||(!offer&&l.phase!=='offer'))return true;
   const remote=parseSignal(el('roomEntry').value,offer?'offer':'answer',offer?null:l.id);
   if(offer){
    l.id=remote.id;l.until=remote.until;l.phase='gather';
    clearTimeout(l.timer);
    l.timer=setTimeout(()=>stillHere(r,l)&&!l.active&&endRoom(r,'초대 시간이 지났어요. 새 코드를 요청해 주세요.'),Math.max(1,l.until-Date.now()));
    roomRefresh(r,l);
    startRoom(r,l,remote);
   }else{
    if(Date.now()>l.until||remote.until!==l.until)throw Error('초대와 답장 시간이 달라요. 다시 초대해 주세요.');
    l.phase='match';l.code='';limitMatch(r,l);roomRefresh(r,l);
    l.pc.setRemoteDescription(remote.desc).catch(()=>stillHere(r,l)&&endRoom(r,'답장 코드를 확인하고 다시 초대해 주세요.'));
   }
  }catch(err){roomWarn(err.message)}
 }
 if(l.active&&k==='roomPing'){
  try{sendRoom(l,{type:'scene',t:d.cue?.t??displayedTime(r)});if(dlg.open)dlg.close();toast('파트너에게 현재 시각을 보냈어요.')}catch{sendFailure(r,l)}
 }
 if(l.active&&k==='roomWatch'&&l.scene!=null){
  if(r.mediaFailed){roomWarn('영상을 다시 불러온 뒤 확인해 주세요.');return true}
  const t=l.scene;l.scene=null;roomBadge(r);watchMoment(r,t);
 }
 return true;
}

function hubTitle(){
 return '<h1 tabindex="-1">영상 복기</h1><div class="reviewModes" role="group" aria-label="영상 종류">'+
 [['spar','team','스파링'],['solo','video','개인 분석']].map(([id,ic,name])=>'<button data-act="modePick" data-mode="'+id+'" aria-pressed="'+(videoMode===id)+'">'+icon(ic,20)+name+'</button>').join('')+'</div>';
}
function sparLanding(){
 return '<section class="standard videoLobby">'+hubTitle()+'<div class="pair videoOverview"><div>'+
 '<div class="sparArt"><div><h2>함께 보는 스파링</h2><p>같은 장면을 돌려 보고<br>서로의 판정을 비교하세요.</p></div></div>'+
 '<div class="clipButtons">'+action('cameraClip',icon('video',21)+'영상 촬영')+action('libraryClip',icon('photo',21)+'앨범에서 선택','alt')+'</div><div id="clipNotice" role="status"></div>'+
 mini('example',icon('play',18)+'예시 영상으로 판정 연습하기','centerAct blue')+
 '<div class="lockNote">'+icon('lock',18)+para('촬영과 공유 전에 동의를 받으세요. 앱은 영상을 기기에서만 열고, 복기 파일에는 원본을 넣지 않아요.')+'</div></div>'+
 '<div class="rightSide sparHow">'+top('함께 복기하는 방법')+
 [['두 사람 선택','두 사람이 떨어진 장면에서 나와 상대를 차례로 누르세요. 초대받았다면 바로 ‘파트너’를 누르세요.'],['펀치 직접 기록','위치는 자동으로 따라가요. 펀치를 볼 때마다 해당 코너의 유효타, 시도만, 보류 중 하나를 누르세요.'],['파트너와 확인','각자 같은 원본을 열고 ‘파트너’에서 연결하세요. 한 기기에서 번갈아 보거나 파일을 주고받을 수도 있어요.']].map(([title,desc],i)=>'<div class="sparStep"><b>'+pad(i+1)+'</b><div><strong>'+title+'</strong><p>'+desc+'</p></div></div>').join('')+
 '<p class="hint">이 기록은 연습용이며 공식 경기 결과나 랭크에 반영되지 않아요.</p></div></div></section>';
}
const cornerKey=(k,name,extra='')=>'<button data-act="'+k+'" '+extra+'>'+name+'</button>';
function duelMarkup(){
 const demo=review.demo;
 return '<section class="standard watch cornerWatch"><div class="dayHeading">'+tool('exitClip','back','영상 닫기')+'<h1 tabindex="-1">스파링 복기</h1>'+
 tool('contrast','moon','어두운 배경으로 변경')+(demo?'<b class="simFlag">모의 영상</b>':'<span id="roomTop">'+roomMenu(review)+'</span>')+'</div>'+
 '<div class="pair"><div class="mediaColumn"><div class="viewFilm">'+
 '<video id="film" role="button" tabindex="0" aria-describedby="duoHint" preload="auto" playsinline aria-label="두 사람 선택. 영상 위 몸통을 차례로 누르세요."></video>'+
 [0,1].map(k=>'<span class="personPin color'+k+'" id="pin'+k+'" aria-hidden="true" hidden><b>'+corner(k)+'</b></span>').join('')+'</div>'+
 '<div class="seek"><span id="elapsed">00:00.0</span><input type="range" aria-label="재생 위치" min="0" max="1" value="0" step="0.01" id="scrub"><span id="length">00:00.0</span></div>'+
 reviewControls()+
 '<div class="loopLine" id="loopText" role="status"></div><div id="clipNotice" role="status"></div>'+
 '<div class="duoLine">'+icon('aim',18)+'<span id="duoHint" role="status">영상 준비 중</span><button id="duoToggle" data-act="duoToggle" hidden>표시 끄기</button><button id="duoFix" data-act="duoFix" hidden>위치 보정</button></div><div class="duoRetry" id="duoRetry" hidden><span role="status"></span><button data-act="duoRetry">다시 읽기</button></div></div>'+
 '<div class="analysisColumn"><div id="roomState" aria-live="polite"></div><div id="duoDock"></div></div></div></section>';
}
function pickPanel(d){
 const idx=d.picks.length;
 return '<div class="awaitPick">'+[0,1].map(i=>'<div class="pickState '+(idx===i?'nextUp':'')+'">'+sideDot(i)+'<span>'+corner(i)+' · '+(i?'상대':'나')+'</span>'+(idx>i?icon('verified',19):'<b>'+pad(i+1)+'</b>')+'</div>').join('')+'</div>'+
 (idx?mini('duoAgain','처음부터 다시 선택','blue centerAct'):'<p class="duoFoot">두 사람의 머리와 어깨가 모두 보이는 장면에서 시작하세요.</p>')+
 (review.demo? action('duoExample','예시 위치로 시작','alt space1'):d.data.key?mini('duoFiles',icon('exchange',18)+'받은 복기 파일 열기','blue centerAct'):'')+
 '<p class="duoFoot">겹치면 표시가 잠시 사라질 수 있어요. 사람이 바뀌어 보이면 멈춘 뒤 위치를 보정하세요.</p>';
}
function tallyDuo(rows){
 return '<div class="duoScore">'+['시도','유효타','적중률'].map((title,index)=>{
  const key=['tries','land','pct'][index];
  return '<div><b class="color0">'+rows[0][key]+'</b><span>'+title+'</span><b class="color1">'+rows[1][key]+'</b></div>';
 }).join('')+'</div>';
}
function callPads(d){
 const rows=sumBook(d.data,d.who).rows,e=d.undo,i=d.data.events.indexOf(e);
 const recent=i<0?'<p class="duoFoot" id="cuePrompt">펀치 후보를 확인하거나 지금 보이는 장면을 직접 기록하세요.</p>':
 '<div class="justTagged" role="status">'+cornerKey('duoSee',icon('play',13)+precise(e.t)+' · '+corner(e.side)+' '+callName(e.v[d.who]),'data-n="'+i+'" aria-label="직전 기록 '+precise(e.t)+' '+corner(e.side)+' '+callName(e.v[d.who])+' 다시 보기"')+
 mini('duoUndo',icon('reset',15)+'실행 취소','blue')+'</div>';
 return '<div id="cueFocus" role="group" aria-label="선택한 펀치 후보" tabindex="-1" hidden></div>'+
 '<div class="callPads" role="group" aria-describedby="cueFocus">'+rows.map((o,k)=>'<div class="padBox color'+k+'"><div class="padName">'+sideDot(k)+'<b>'+corner(k)+(k===d.who?'<em> · 나</em>':'')+'</b><span>시도 '+o.tries+'</span></div>'+
 '<button class="scored" data-act="duoTag" data-n="'+(k*10+1)+'" aria-label="'+corner(k)+' 유효타">유효타 <b>'+o.land+'</b></button>'+
 '<div class="padLite"><button data-act="duoTag" data-n="'+(k*10+2)+'" aria-label="'+corner(k)+' 시도만">시도만</button>'+
 '<button data-act="duoTag" data-n="'+(k*10+3)+'" aria-label="'+corner(k)+' 보류">보류</button></div></div>').join('')+'</div>'+
 recent+
 '<div id="cueDeck"></div><div class="eventList">'+top('표시한 펀치','<span>'+d.data.events.length+'개</span>')+
 eventRows(d,true)+'</div>';
}
function eventRows(d,tap=false){
 const events=d.data.events;
 if(!events.length)return '<p class="duoFoot">맞으면 ‘유효타’, 막히거나 빗나가면 ‘시도만’을 누르세요. 유효타도 시도에 포함돼요.</p>';
 const rows=events.map((e,i)=>({e,i})).reverse().map(({e,i})=>{
  const kind=stateOf(e),status=kind==='미확인'?(e.v[d.who]?'상대 대기':'내 차례'):kind;
  return '<div class="judgeRow"><button data-act="duoSee" data-n="'+i+'" aria-label="'+precise(e.t)+' 반복">'+icon('play',13)+precise(e.t)+'</button><button data-act="duoEdit" data-n="'+i+'">'+
  sideDot(e.side)+'<strong>'+corner(e.side)+'</strong><span>'+(tap?callName(e.v[d.who]):status)+'</span>'+icon('chev',15)+'</button></div>';
 });
 return rows.length<5?rows.join(''):rows.slice(0,3).join('')+'<details class="mineTally"><summary>나머지 '+(rows.length-3)+'개 장면 보기</summary>'+rows.slice(3).join('')+'</details>';
}
function cueBlock(d,t){
 return d.blocks.find(b=>b.begin<=t+.001&&t<=b.stop+.001);
}
function cueMarked(d,p){
 return d.data.events.some(e=>Math.abs(e.t-p.t)<.105);
}
function cueAvailable(d,p){
 return p.punch&&!d.ignoredCues?.has(p)&&!cueMarked(d,p);
}
function refreshSuggestions(r){
 const d=r.duo,o=el('cueDeck');if(!o)return;
 d.block=cueBlock(d,displayedTime(r));
 const block=d.cue?cueBlock(d,d.cue.t):d.block,focus=el('cueFocus');
 if(focus){
  const prompt=el('cuePrompt');
  if(prompt)prompt.textContent=d.cue?'위 시각으로 기록해요. 시간은 ‘이 순간에 멈춤’을 누른 뒤 조정하세요.':
   block?.peaks.some(p=>p.punch)?'아래에서 펀치 후보를 확인하거나 지금 보이는 장면을 직접 기록하세요.':'위치는 자동으로 따라가요. 유효타와 시도는 직접 눌러 기록하세요.';
  focus.hidden=!d.cue;
  focus.innerHTML=d.cue?'<strong>'+precise(d.cue.t)+'에 기록</strong>'+mini('duoCueSkip','건너뛰기','blue')+mini('duoCueExit','검토 종료','blue'):'';
 }
 if(!block){o.innerHTML=d.pending?'<p class="duoFoot">펀치 후보를 찾는 중이에요.</p>':'';return}
 const peaks=block.peaks,group=peaks.filter(p=>p.punch),other=peaks.filter(p=>!p.punch);
 const ready=group.filter(p=>cueAvailable(d,p)),skip=group.filter(p=>d.ignoredCues?.has(p)&&!cueMarked(d,p));
 const start=ready[0];
 const extra=other.length?'<div class="candidate"><strong>다시 볼 움직임</strong><div>'+
 other.map(p=>cornerKey('duoPeak',icon('play',13)+timestamp(p.t),'data-t="'+p.t+'"')).join('')+'</div>'+
 '<p class="duoFoot">화면 변화가 큰 장면이에요. 시간을 누르면 느리게 반복해요.</p></div>':'';
 o.innerHTML=(group.length?'<section class="punchCues"><div class="cueHead"><strong>펀치 후보</strong>'+
 (d.cue?'<span>검토 중</span>':start?cornerKey('duoCue',icon('play',13)+(ready.length===group.length?'확인하기':'이어서 보기')+' · '+ready.length,'data-t="'+start.t+'"'):'<span>남은 후보 없음</span>')+'</div>'+
 '<p class="duoFoot">두 사람 사이에서 빠르게 왕복한 움직임이에요. 영상을 보고 직접 눌러야 기록돼요.</p>'+
 '<div class="cueChips">'+group.map(p=>{
  const used=cueMarked(d,p),skipped=!used&&d.ignoredCues?.has(p),state=used?'기록됨':skipped?'건너뜀':'';
  return cornerKey(used?'duoPeak':'duoCue',icon('play',12)+precise(p.t)+(state?'<span>'+state+'</span>':''),'data-t="'+p.t+'" aria-label="펀치 후보 '+precise(p.t)+(state?' '+state:'')+'" aria-pressed="'+(d.cue===p)+'"');
 }).join('')+'</div>'+(skip.length?'<p class="duoFoot">건너뛴 후보도 시간을 누르면 다시 볼 수 있어요.</p>':'')+'</section>':
 '<p class="duoFoot">이 구간에는 뚜렷한 펀치 후보가 없어요. 직접 기록할 수 있어요.</p>')+extra;
}
function playCue(r,p){
 const d=r.duo;
 if(!p||!p.punch||d.tab!==0||r.mediaFailed)return;
 if(cueMarked(d,p)){watchMoment(r,p.t);return}
 d.ignoredCues?.delete(p);r.press=null;
 watchMoment(r,p.t);d.cue=p;
 el('loopText').innerHTML='<span>후보 장면 반복</span>'+cornerKey('duoPauseAt','이 순간에 멈춤','data-t="'+p.t+'"');
 refreshSuggestions(r);
 el('cueFocus')?.focus({preventScroll:true});
}
function skipCue(r){
 const d=r.duo,p=d.cue;if(!p)return;
 const group=cueBlock(d,p.t)?.peaks||[];
 (d.ignoredCues??=new Set()).add(p);
 const next=group.find(x=>x.t>p.t&&cueAvailable(d,x))||group.find(x=>cueAvailable(d,x));
 if(next)playCue(r,next);
 else{stepTo(p.t);el('playPause').focus({preventScroll:true})}
}

function decisionPanel(d){
 const q=d.data,stats=sumBook(q),mine=sumBook(q,d.who),all=stats.winner;
 if(!q.events.length)return '<div class="verdict"><b>아직 표시한 펀치가 없어요</b><p>영상을 보며 각 코너의 유효타와 시도를 직접 눌러 주세요.</p>'+
  cornerKey('duoTab','직접 기록으로','data-n="0" class="btn space1"')+'</div>';
 const missing=q.events.findIndex(e=>!e.v[d.who]);
 const need=missing>=0?missing:q.events.findIndex(e=>e.v[d.who]===3);
 const differ=q.events.findIndex(e=>stateOf(e)==='이견');
 const next=need>=0?need:differ, signed=q.ready[d.who], pending=stats.open>0;
 const rows=pending?mine.rows:stats.rows;
 const title=all||(stats.conflicts?'판정 보류':!pending&&!stats.count?'비교 제외':'확인 대기');
 const message=all?'두 사람이 확정한 유효타로 비교했어요.':
  need>=0?'다음 장면을 보고 '+corner(d.who)+'의 의견을 남겨 주세요.':
  differ>=0?'의견이 달라요. 같은 장면을 다시 확인해 주세요.':
  !pending&&!stats.count?'두 사람이 모두 제외한 장면만 있어요.':
  !signed?'내 기록을 확인하고 확정해 주세요.':d.live?.active?'파트너의 확인을 기다리고 있어요.':review.demo?'코너를 바꿔 상대의 판정도 연습해 보세요.':'파트너에게 기기를 넘기거나 복기 파일을 보내 주세요.';
 const score=k=>'<strong class="color'+k+'">'+((pending?mine.count:stats.count)?rows[k].land:'—')+'</strong>';
 const sign=!pending&&!stats.count?cornerKey('duoTab','다시 기록하기','data-n="0" class="btn space1"'):cornerKey('duoSign',signed?'내 확정 취소':corner(d.who)+' 판정 확정','class="btn space1 '+(signed?'alt':'')+'"');
 const nextAction=next>=0?cornerKey('duoEdit',precise(q.events[next].t)+(need>=0?' 장면 확인하기':' 이견 검토하기'),'data-n="'+next+'" class="btn space1"'):
  signed&&!all&&!d.live&&(pending||stats.count)?action('duoSwitch',review.demo?corner(1-d.who)+'로 연습하기':'파트너에게 기기 넘기기','space1'):null;
 return '<div class="verdict"><span>'+(pending?'내가 기록한 유효타':all?'연습 판정 · 합의한 유효타':'합의한 유효타')+'</span><div class="bigDigits">'+score(0)+'<b>'+title+'</b>'+score(1)+'</div>'+
 '<div class="cornerLegend"><span>'+sideDot(0)+'블루</span><span>'+sideDot(1)+'레드</span></div><p>'+message+'</p></div>'+
 (nextAction||sign)+
 '<div class="jointCheck">'+q.ready.map((x,i)=>'<span>'+sideDot(i)+corner(i)+' '+(x?'확정':'검토 중')+'</span>').join('')+'</div>'+
 (nextAction&&signed?mini('duoSign','내 확정 취소','centerAct blue'):'')+
 '<div class="eventList">'+top('장면별 판정','<span>'+(pending?stats.open+'개 미확정':q.events.length+'개 확인')+'</span>')+eventRows(d)+'</div>'+
 '<details class="mineTally"><summary>두 사람의 합의 기록</summary>'+(stats.count?tallyDuo(stats.rows):'<p class="duoFoot">아직 합의한 시도가 없어요.</p>')+'</details>'+
 '<details class="mineTally"><summary>내가 표시한 통계</summary>'+tallyDuo(mine.rows)+'</details>'+
 '<p class="duoFoot">두 사람이 모두 확정해야 결과가 나와요. 유효타 수가 같으면 무승부예요. 시도 수는 승패에 영향을 주지 않아요. 랭크와 공식 전적에는 남지 않아요.</p>';
}
const chatChoices=['같이 다시 볼까?','가드에 막힌 것 같아','동의해','여기 움직임 좋아'];
function messagePanel(d){
 return '<div class="chatTop"><strong>이 장면에 남기기</strong><b id="commentAt"></b></div><div class="quickWords">'+chatChoices.map((k,i)=>cornerKey('duoQuick',k,'data-n="'+i+'"')).join('')+'</div>'+
 '<div class="msgWrite"><input id="duoText" maxlength="180" placeholder="한 줄 남기기" aria-label="장면에 남길 말"><button data-act="duoPost">남기기</button></div>'+
 '<p class="duoFoot">'+(d.live?.active?'보낸 말과 장면의 시간이 파트너에게 바로 보여요.':review.demo?'예시에서는 한 기기로 번갈아 대화해 보세요.':'이 기기에 남긴 대화는 복기 파일을 교환할 때 상대에게 보여요.')+'</p>'+
 '<div class="duoMessages">'+d.data.comments.map((m,i)=>'<div class="comment '+(m.by===d.who?'myMsg':'')+'"><button data-act="duoPeak" data-t="'+m.t+'">'+sideDot(m.by)+corner(m.by)+' · '+precise(m.t)+icon('play',12)+'</button><p>'+esc(m.body)+'</p></div>').reverse().join('')+'</div>';
}
function drawDuo(r){
 if(review!==r)return;
 const d=r.duo,q=d.data,ready=d.picks.length===2,box=el('duoDock'),writing=el('duoText');
 if(writing)d.text=writing.value;
 roomBadge(r);
 el('duoFix').hidden=!ready||!!d.live;el('duoFix').textContent=d.adjust===null?'위치 보정':'취소';
 if(r.player)r.player.setAttribute('aria-label',!ready?'두 사람 선택. 영상 위 몸통을 차례로 누르세요.':d.adjust===null?'화면을 눌러 재생 또는 일시정지':corner(d.adjust)+'의 몸통을 눌러 위치 보정');
 const gap=sumBook(q).open;box.classList.toggle('inputMode',ready&&d.tab===0);
 box.innerHTML=(d.resume?'<div class="savedAlert">'+(q.rev?'기존 복기와 새 기록이 따로 있어요.'+mini('duoDownload','새 기록 파일 받기','blue'):'이 기기에 같은 영상의 복기가 있어요.')+mini('duoRestore','기존 기록 열기','blue')+'</div>':'')+
 (!ready?pickPanel(d):
 '<div class="judgeSwitch"><span>'+sideDot(d.who)+'내 코너 · '+corner(d.who)+'</span>'+mini('duoSwitch',icon('exchange',16)+'기기 넘기기','blue')+'</div>'+
 '<div class="duoTabs" role="group" aria-label="복기 화면">'+['직접 기록','판정','대화'].map((txt,i)=>cornerKey('duoTab',txt+(i===1&&gap?' <small>'+gap+'건</small>':i===2&&q.comments.length?' <small>'+q.comments.length+'</small>':''),'data-n="'+i+'" aria-pressed="'+(d.tab===i)+'"')).join('')+'</div>'+
 (d.tab===0?callPads(d):d.tab===1?decisionPanel(d):messagePanel(d))+
 (r.demo?'<p class="duoFoot exampleNote">모의 영상에서는 저장하거나 전송하지 않아요.</p>':
 '<div class="duoTools"><button class="btn alt" data-act="duoSave" '+(!q.key||d.blocked||d.resume?'disabled':'')+'>'+(d.blocked?'저장 불가':d.resume?'기존 복기 있음':!q.key?'영상 확인 중':r.dirty?'기기에 저장':'저장됨')+'</button>'+action('duoFiles',icon('exchange',16)+'파일 교환')+'</div>'));
 if(ready&&d.tab===1){
  const recommendation=reviewLessonCard(r);
  if(recommendation)box.querySelector('.eventList')?.insertAdjacentHTML('beforebegin',recommendation);
 }
 if(el('duoText'))el('duoText').value=d.text||'';
 if(ready&&d.tab===0)box.querySelector('.judgeSwitch').classList.add('recordSwitch');
 if(d.live){
  box.querySelector('.judgeSwitch')?.remove();
  box.querySelectorAll('[data-act="duoFiles"],[data-act="duoAgain"],[data-act="duoSwitch"]').forEach(a=>a.remove());
  if(!d.live.active)box.querySelectorAll('[data-act="duoTag"],[data-act="duoVote"],[data-act="duoPost"],[data-act="duoQuick"],[data-act="duoSign"]').forEach(a=>a.disabled=true);
  if(d.live.request){const save=box.querySelector('[data-act="duoSave"]');if(save)save.disabled=true}
 }
 const undo=box.querySelector('[data-act="duoUndo"]');if(undo)undo.disabled=!d.undo;
 if(el('commentAt'))el('commentAt').textContent=precise(displayedTime(r));
 d.hint=null;refreshSuggestions(r);drawPins(r);
}

el('bookPick').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)bringBook(f)});
document.addEventListener('keydown',e=>{
 if(e.target.id==='duoText'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();el('duoDock')?.querySelector('[data-act="duoPost"]')?.click()}
});
function watchMoment(r,t){
 if(!Number.isFinite(t))return;
 if(r.duo.adjust!==null){r.duo.adjust=null;drawDuo(r)}
 if(dlg.open)dlg.close();
 loopToggle(t,2,markBounds(t,r.duration));
 el('elapsed').classList.remove('cueTime');
 const label=el('loopText');
 label.innerHTML='<span>'+precise(t)+' 주변 반복</span>'+cornerKey('duoPauseAt','이 순간에 멈춤','data-t="'+t+'"');
 r.player.currentTime=r.loop.start;setSpeed(.5);playVideo();
 main.querySelector('.viewFilm').scrollIntoView({block:'nearest'});
}
function editPunch(r,n){
 const d=r.duo,q=d.data,e=q.events[n];
 if(!e)return;
 releaseQueued(r,false);r.player.pause();d.ed=n;d.edRef=e;
 dialog(corner(e.side)+' 펀치 · '+precise(e.t),
 '<div class="jointCheck">'+e.v.map((v,i)=>'<span>'+sideDot(i)+corner(i)+' · '+callName(v)+'</span>').join('')+'</div>'+
 cornerKey('duoSee',icon('play',16)+'장면 다시 보기','class="btn alt" data-n="'+n+'"')+
 '<div class="changeVote"><h3>'+corner(d.who)+'의 의견</h3><div>'+
 [1,2,3,4].map(v=>cornerKey('duoVote',callName(v),'data-n="'+v+'" aria-pressed="'+(v===e.v[d.who])+'"')).join('')+'</div>'+
 '<p class="muted">의견이 바뀌면 두 사람의 확정이 풀려요. 펀치가 아닌 장면은 둘 다 제외해야 해요.</p></div>');
}
function duoAct(r,k,b){
 const d=r.duo,q=d.data,n=Number(b.dataset.n),v=r.player,who=d.who;
 if(!r.duration){tellClip('영상 준비 중이에요.');return}
 const redraw=()=>drawDuo(r),change=()=>{changedBook(r);redraw()};
 switch(k){
  case 'duoCue':{
   const t=Number(b.dataset.t),p=cueBlock(d,t)?.peaks.find(x=>x.t===t);
   playCue(r,p);break;
  }
  case 'duoCueSkip':skipCue(r);break;
  case 'duoCueExit':if(d.cue){stepTo(d.cue.t);el('playPause').focus({preventScroll:true})}break;
  case 'duoAgain':d.picks=[];redraw();break;
  case 'duoExample':
   if(!r.demo)return;
   d.picks=[];stepTo(0);clickCorner(r,{u:.352,v:.45});clickCorner(r,{u:.637,v:.45});break;
  case 'duoTab':if(d.cue)stepTo(d.cue.t);if(n!==0){releaseQueued(r,false);v.pause()}d.tab=n;redraw();break;
  case 'duoRetry':
   if(!d.pending&&d.failed)readDuo(r,d.failed.opt);
   break;
  case 'duoToggle':
   d.hidden=!d.hidden;drawPins(r);break;
  case 'duoFix':
   releaseQueued(r,false);v.pause();loopToggle();
   if(d.adjust!==null){d.adjust=null;redraw();break}
   dialog('위치 보정',para('위치를 고칠 사람을 선택하고 영상에서 몸통을 눌러 주세요. 앞 구간과 판정은 유지돼요.','muted')+
    '<div class="adjCorners">'+[0,1].map(i=>cornerKey('duoAdjust',sideDot(i)+corner(i),'data-n="'+i+'"')).join('')+'</div>');break;
  case 'duoAdjust':
   dlg.close();d.hidden=false;d.adjust=n;redraw();v.scrollIntoView({block:'nearest'});break;
  case 'duoTag':{
   const side=Math.floor(n/10),value=n%10,cue=d.cue;
   const t=cue?Math.floor(cue.t*1000+.0001)/1000:tagInstant(r,n,performance.now()).t;
   if(cue){
    r.press=null;stepTo(cue.t);
    if(cueMarked(d,cue)){toast('이미 표시한 장면이에요.');return}
   }
   if(!updateVotes(q,-1,side,t,who,value)){
    const index=q.events.findIndex(x=>x.side===side&&Math.abs(x.t-t)<.105);
    if(index>=0)editPunch(r,index);else toast('더 이상 표시할 수 없어요.');
    return;
   }
   d.undo=q.events.find(e=>e.side===side&&e.t===t);
   change();break;
  }
  case 'duoUndo':{
   const idx=q.events.indexOf(d.undo);
   if(idx<0||d.undo.by!==who||d.undo.v[1-who])return;
   q.events.splice(idx,1);d.undo=null;q.ready=[false,false];change();break;
  }
  case 'duoEdit':editPunch(r,n);break;
  case 'duoVote':{
   const idx=d.ed;dlg.close();d.ed=null;
   if(q.events[idx]&&updateVotes(q,idx,q.events[idx].side,q.events[idx].t,who,n)){
    d.undo=null;change();toast('의견을 반영했어요.');
   }break;
  }
  case 'duoPauseAt':{
   const t=Number(b.dataset.t);if(!Number.isFinite(t))break;
   stepTo(t);el('elapsed').classList.add('cueTime');
   el('playPause').focus({preventScroll:true});break;
  }
  case 'duoPeak':watchMoment(r,Number(b.dataset.t));break;
  case 'duoSee':watchMoment(r,q.events[n]?.t);break;
  case 'duoSign':
   if(approveBook(q,who)){d.undo=null;change();toast(q.ready[who]?'내 판정을 확정했어요.':'확정을 취소했어요.')}break;
  case 'duoSwitch':
   releaseQueued(r,false);v.pause();
   dialog('기기를 넘길까요?',para('이 기기에서 '+corner(1-who)+'가 직접 장면을 확인하고 의견을 남길 수 있어요. 작성 중인 문구는 지워져요.','muted')+
   action('duoPass',corner(1-who)+'로 이어보기','space')+mini('close','취소','centerAct blue'));break;
  case 'duoPass':
   if(d.cue)stepTo(d.cue.t);
   d.ignoredCues=null;
   dlg.close();d.who=1-who;d.tab=q.events.length?1:0;d.undo=null;d.text='';if(el('duoText'))el('duoText').value='';
   redraw();el('duoDock').scrollIntoView({block:'nearest'});break;
  case 'duoPost':case 'duoQuick':{
   const input=el('duoText'),body=k==='duoQuick'?chatChoices[n]:input.value.trim();
   if(!cleanMsg(body)){toast('한 줄로 180자까지 남길 수 있어요.');return}
   if(q.comments.length>=500){toast('대화는 500개까지 남길 수 있어요.');return}
   v.pause();
   q.comments.push({t:Math.min(r.duration,displayedTime(r)),body,by:who});
   if(k==='duoPost'){d.text='';input.value=''}
   change();break;
  }
  case 'duoFiles':releaseQueued(r,false);if(!r.demo)handOff(r);break;
  case 'duoSave':saveBook(r);redraw();break;
  case 'duoSend':case 'duoDownload':{
   if(r.demo||!q.key||q.start.length!==2)return;
   try{checkBook(q,q.key,r.duration)}catch(err){if(el('importFail'))el('importFail').textContent=err.message;else toast(err.message);return}
   const f=fileBook(r);
   if(k==='duoSend'){
    navigator.share({files:[f]}).catch(err=>{if(err.name!=='AbortError'&&el('importFail'))el('importFail').textContent='공유할 수 없어요. 복기 파일을 내려받아 보세요.'});
   }else{
    const a=document.createElement('a'),url=URL.createObjectURL(f);
    a.href=url;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
   }break;
  }
  case 'duoForget':
   dialog('저장한 복기를 지울까요?',para('이 영상의 판정과 대화만 이 브라우저에서 지우고 복기를 닫아요. 지금 저장하지 않은 내용도 사라져요. 영상은 유지돼요.','muted')+
   action('close','취소','space alt')+mini('duoErase','지우고 닫기','centerAct danger'));break;
  case 'duoErase':{
   dlg.close();
   try{
    if(!d.stored||localStorage.getItem(clipKey(q.key))!==d.stored)throw Error();
    localStorage.removeItem(clipKey(q.key));r.dirty=false;leaveReview('video');toast('이 기기의 복기 기록을 지웠어요.');
   }catch{toast('저장 내용이 달라 삭제하지 않았어요.')}break;
  }
  case 'duoImport':el('bookPick').click();break;
  case 'duoApply':{
   if(!d.imported)return;
   dlg.close();const owner=d.resume?.who??(q.rev?who:1-d.imported.author);
   applyBook(r,d.imported,owner);d.imported=null;break;
  }
  case 'duoRestore':
   if(!d.resume)return;
   if(q.rev)dialog('기존 기록으로 바꿀까요?',para('지금 저장하지 않은 판정과 대화는 사라져요.','muted')+action('duoResume','기존 기록 열기','space')+mini('close','취소','centerAct blue'));
   else applyBook(r,d.resume.data,d.resume.who,true);break;
  case 'duoResume':dlg.close();if(d.resume)applyBook(r,d.resume.data,d.resume.who,true);break;
 }
}

function videoPage(){
 if(review)return review.duo?duelMarkup():playerMarkup();
 if(videoMode==='spar')return sparLanding();
 return '<section class="standard videoLobby">'+hubTitle()+'<div class="pair videoOverview"><div><div class="how"><div class="howCopy"><h2>내 복싱 다시 보기</h2>'+para('내 모습을 한 번 누르고<br>움직임을 따라가세요.')+'</div><div class="howPic"></div></div>'+
 '<div class="clipButtons">'+action('cameraClip',icon('video',21)+'영상 촬영')+action('libraryClip',icon('photo',21)+'앨범에서 선택','alt')+'</div><div id="clipNotice" role="status"></div>'+
 mini('example',icon('replay',19)+'예시 영상으로 체험','centerAct blue')+
 '<div class="lockNote">'+icon('lock',18)+para('영상은 기기 안에서만 분석해요. 영상을 닫으면 앱에서 사라져요.')+'</div></div>'+
 '<div class="rightSide">'+top('촬영 가이드')+'<div class="tipRow">'+icon('phone',22)+para('휴대폰을 고정해 양발과 주먹이 보이게 찍으세요. 다른 사람이 함께 나오면 먼저 동의를 구하세요.')+'</div><div class="tipRow">'+icon('bars',22)+para('옷의 로고처럼 구별하기 쉬운 곳을 한 번 누르세요. 재생하면 다음 구간도 이어서 찾아요. 움직임이 겹치면 위치가 달라질 수 있어요.')+'</div><div class="myNotes">'+top('내가 표시한 동작')+'<div id="pastNotes"></div></div></div></div></section>';
}
// Only the user's own markers and finalized two-corner observations may suggest a drill.
// This mapping never changes scores and never trains on, uploads, or stores a video.
const reviewMoves={
 '잽':'lessonlightc','연타':'lessonmixa','풋워크':'lessonfoota','가드 복귀':'lessonguardb',
 '회피':'lessonlighte','훅':'lessonhooka','크로스':'lessoncrossa'
};
const reviewSequences={
 '잽 → 잽':'lessonjabb','잽 → 크로스':'lessoncrossb','잽 → 풋워크':'lessonrhythmc',
 '잽 → 회피':'lessonlighte','잽 → 가드 복귀':'lessonlightc','풋워크 → 잽':'lessonjabc',
 '가드 복귀 → 잽':'lessonguardb','가드 복귀 → 연타':'lessondefenda','연타 → 가드 복귀':'lessondefenda',
 '크로스 → 가드 복귀':'lessoncrossa','크로스 → 훅':'lessonmixa','크로스 → 풋워크':'lessoncrossc',
 '연타 → 풋워크':'lessoncrossc','연타 → 회피':'lessondefendc',
 '회피 → 풋워크':'lessonslipc','회피 → 연타':'lessondefendb','회피 → 잽':'lessondefendb',
 '훅 → 훅':'lessonhookf','훅 → 가드 복귀':'lessonhooka'
};
function reviewSuggestion(r){
 if(!r)return null;
 if(r.duo){
  const d=r.duo,summary=sumBook(d.data),who=d.who;
  if(!summary.winner||![0,1].includes(who))return null;
  const mine=summary.rows[who],other=summary.rows[1-who];
  const own=corner(who),opponent=corner(1-who);
  if(mine.tries>mine.land)return {id:'lessonjabc',why:'두 사람이 확인한 '+own+'의 ‘시도만’ '+(mine.tries-mine.land)+'회'};
  if(mine.land)return {id:'lessoncrossc',why:'두 사람이 확인한 '+own+' 유효타 '+mine.land+'회'};
  if(other.land)return {id:'lessonlighte',why:'두 사람이 확인한 상대('+opponent+') 유효타 '+other.land+'회'};
  if(other.tries)return {id:'lessonguardc',why:'두 사람이 확인한 상대('+opponent+')의 ‘시도만’ '+other.tries+'회'};
  return null;
 }
 if(!r.marks?.length)return null;
 const pair=patternInfo(r.marks).find(([label])=>Object.hasOwn(reviewSequences,label));
 if(pair)return {id:reviewSequences[pair[0]],why:pair[0]+' 순서로 '+pair[1].length+'회 표시'};
 const counts=tagCounts(r.marks);
 if(!counts.length)return null;
 const topTags=new Set(counts.filter(t=>t.count===counts[0].count).map(t=>t.tag));
 let recent;
 for(const mark of r.marks){
  if(topTags.has(tagNames[mark.k])&&(!recent||mark.t>=recent.t))recent=mark;
 }
 const tag=tagNames[recent.k];
 return {id:reviewMoves[tag],why:tag+' 동작을 '+counts[0].count+'회 표시'};
}
function reviewLessonCard(r,noteID=''){
 const match=reviewSuggestion(r);
 if(!match||!LESSONS[match.id])return '';
 const routine=preferred(match.id);
 const label=r.duo?.live?'연결 종료 후 훈련 가능':!r.demo&&r.dirty?(r.duo?'복기':'표시')+' 저장 후 훈련 설정':'훈련 설정';
 return '<div class="reviewLesson">'+
  '<div class="lessonLinkTop"><b>'+(r.demo?'예시 · ':'')+'추천 훈련</b><span>'+routine.rounds+'라운드 · '+durationText(total(routine))+'</span></div>'+
  '<strong>'+esc(routine.name)+'</strong><p>'+esc(match.why)+'</p>'+
  '<button type="button" data-act="reviewLesson" '+(r.duo?.live?'disabled ':'')+'data-lesson="'+match.id+'"'+(noteID?' data-note="'+esc(noteID)+'"':'')+'>'+
  label+icon('chev',16)+'</button><p role="status"></p></div>';
}
function openReviewLesson(b){
 const fail=message=>{
  const msg=b.closest('.reviewLesson')?.querySelector('[role="status"]');
  if(msg)msg.textContent=message;else toast(message);
 };
 const r=review;
 if(r?.duo?.live)return fail('파트너와 연결을 끝낸 뒤 훈련을 열어 주세요.');
 if(r?.duo?.text?.trim())return fail('대화 탭에서 작성 중인 문구를 먼저 남기거나 지워 주세요.');
 let source=r;
 if(!r&&b.dataset.note){
  try{source=getNotes().find(t=>t.id===b.dataset.note)}catch{return fail('저장된 표시를 읽지 못했어요.')}
 }
 const match=reviewSuggestion(source);
 if(!match||match.id!==b.dataset.lesson||!LESSONS[match.id])return fail('기록이 바뀌었어요. 복기 내용을 다시 확인해 주세요.');
 app.refreshStored();
 const state=app.snapshot();
 if(state.error)return fail('홈에서 훈련 기록의 저장 상태를 먼저 확인해 주세요.');
 if(state.state.active||state.running)return fail('진행 중인 운동이 있어요. 홈에서 마친 뒤 열어 주세요.');
 if(r){
  releaseQueued(r,false);r.player?.pause();
  if(!r.demo&&r.dirty){
   if(r.duo&&!r.duo.data.key&&!r.duo.blocked)return fail('영상을 확인 중이에요. 잠시 뒤 다시 눌러 주세요.');
   if(!(r.duo?saveBook(r,false):saveNote(false)))return fail('저장하지 못했어요. 복기는 그대로 두었어요. 저장 상태를 확인해 주세요.');
   if(r.duo)drawDuo(r);
  }
 }
 setUp(preferred(match.id).id,false,{tab:'timing'});
}

function showNotes(){
 const pane=el('pastNotes');if(!pane)return;
 try{
  const list=getNotes();
  pane.innerHTML=list.length?list.map(r=>'<button class="noteRow" data-act="note" data-note="'+r.id+'"><span><b>'+dateShort(r.at)+' · '+pad(new Date(r.at).getHours())+':'+pad(new Date(r.at).getMinutes())+'</b><small>'+distribution(r.marks)+'</small></span>'+icon('chev',18)+'</button>').join(''):para('잽 다음에 풋워크를 자주 썼나요? 영상에서 동작을 표시하고 저장하면 반복한 순서를 볼 수 있어요.','hint');
 }catch{pane.innerHTML=para('이 브라우저에서 저장한 표시를 열 수 없어요.','hint')}
}
function openNote(id){
 try{
  const x=getNotes().find(t=>t.id===id);if(!x)return;
  dialog('동작 표시',para(dayText(x.at)+' · '+distribution(x.marks),'muted')+reviewLessonCard(x,x.id)+patterns(x.marks)+'<div class="savedMarks">'+x.marks.map(m=>'<p><b>'+precise(m.t)+'</b>'+tagNames[m.k]+'</p>').join('')+'</div>'+para('영상을 다시 열 때 참고할 원본의 시간이에요.','hint')+
   '<button class="textbtn danger centerAct" data-act="askErase" data-note="'+x.id+'">이 표시 기록 삭제</button>');
 }catch{toast('표시를 불러올 수 없어요.')}
}
function saveNote(notify=true){
 const r=review;if(!r||r.demo||!r.marks.length)return false;
 try{
  const prev=getNotes().filter(x=>x.id!==r.id);
  localStorage.setItem(noteKey,JSON.stringify([{id:r.id,at:Date.now(),marks:r.marks},...prev]));
  r.dirty=false;r.saved=true;drawMarks();if(notify)toast('동작과 시간만 저장했어요.');return true;
 }catch{if(notify)toast('저장할 수 없어요. 브라우저 저장 공간을 확인하세요.');return false}
}
function releaseReview(){
 if(!review)return;
 if(review.duo?.live)endRoom(review,'',true);
 const old=review;review=null;old.frameCache=old.fullCache=old.track=null;
 old.abort.abort();
 for(const p of [old.player,old.scan]){
  if(!p)continue;p.pause();p.removeAttribute('src');p.load();
 }
 URL.revokeObjectURL(old.url);
}
function tellClip(message){const t=el('clipNotice');if(t)t.textContent=message;else toast(message)}
function openClip(file,demo=false){
 if(!file||page!=='video')return;
 if(file.size===0||(!demo&&!(file.type.startsWith('video/')||(!file.type&&/\.(mov|mp4|m4v|webm)$/i.test(file.name))))){tellClip('재생 가능한 영상 파일을 골라 주세요.');return}
 releaseReview();
 review={id:genID(),demo,file,duo:videoMode==='spar'?newDuo():null,url:URL.createObjectURL(file),abort:new AbortController(),duration:0,clipStart:0,clipEnd:0,marks:[],speed:1,loop:null,job:0,dirty:false};
 render('video');
}
function sampleClip(){
 const txt=el(videoMode==='spar'?'pairdata':'sampledata').content.textContent.trim(),s=atob(txt),bytes=Uint8Array.from(s,c=>c.charCodeAt(0));
 return new Blob([bytes],{type:'video/mp4'});
}
function leaveReview(to){
 if(review?.duo?.live){
  releaseQueued(review,false);review.player.pause();review.destination=to;
  dialog('파트너 연결을 끝낼까요?',para(review.duo.live.request?'응답을 기다리는 중이에요. 지금 닫으면 마지막 입력은 남지 않을 수 있어요.':'연결을 끝내면 서로의 새 기록이 전달되지 않아요.','muted')+action('roomLeave','연결 끝내고 닫기','space1')+mini('close','계속 복기하기','centerAct blue'));return;
 }
 if(review?.dirty&&!review.demo){
  releaseQueued(review,false);
  el('film')?.pause();review.destination=to;
  dialog('기록을 저장할까요?',para(review.duo?'판정과 대화만 이 브라우저에 저장해요. 원본 영상은 포함되지 않아요.':'동작과 시간만 이 브라우저에 저장해요. 원본 영상은 포함되지 않아요.','muted')+
   '<div id="saveProblem" role="alert"></div>'+action('saveCloseClip','저장하고 닫기','space')+action('close','계속 보기','space1 alt')+mini('quitClip','저장하지 않고 닫기','centerAct danger'));return;
 }
 releaseReview();if(dlg.open)dlg.close();render(to);
}
function playerMarkup(){
 const r=review;
 return '<section class="standard watch"><div class="dayHeading"><h1 tabindex="-1">'+(r.demo?'예시 영상':'영상 분석')+'</h1>'+tool('contrast','moon','어두운 배경으로 변경')+mini('exitClip',icon('cross',20)+'영상 닫기')+'</div><div class="pair">'+
 '<div class="mediaColumn"><div class="viewFilm"><video id="film" role="button" tabindex="0" aria-describedby="pickMessage" preload="auto" playsinline aria-label="영상에서 분석할 부분 선택. 엔터로 가운데 선택, 방향키로 이동"></video><span id="targetBox" aria-hidden="true" hidden></span>'+(r.demo?'<span class="smallMark" id="frameLabel">복싱볼 · 모의 영상</span>':'')+'</div><div id="clipNotice" role="status"></div>'+
 '<div id="scopeLine">'+icon('aim',19)+'<p id="pickMessage" role="status">따라갈 사람의 몸통을 한 번 누르세요.</p><button id="pickAny" data-act="pickCenter">가운데</button><div id="targetTools" hidden><button id="sizePick" data-act="nextSize">범위 자동</button><button id="fixPick" aria-pressed="false" data-act="fixPick">위치 보정</button><button data-act="resetPick">전체 화면</button></div></div>'+
 '<div class="seek"><span id="elapsed">00:00.0</span><input type="range" aria-label="재생 위치" min="0" max="1" value="0" step="0.01" id="scrub"><span id="length">00:00.0</span></div>'+
 reviewControls()+
 '<div class="loopLine" id="loopText" role="status"></div></div>'+
 '<div class="analysisColumn"><div class="markPanel">'+top('내가 본 동작','<span id="tagTime"></span>')+
 '<p class="muted">재생 중 누르면 1.5초 전부터 느리게 반복해요.</p><div class="chips" id="tags">'+tagNames.map((t,i)=>'<button data-act="tag" data-n="'+i+'" aria-pressed="false">'+t+'</button>').join('')+'</div>'+
 '<div id="markAdjust" hidden><div><b id="markName"></b><button id="previewMark" data-act="replayMark"></button></div>'+
 '<div class="shiftTools"><button id="shiftLeft" data-act="shiftMark" data-n="-1" aria-label="표시를 0.1초 앞으로">−0.1초</button><button data-act="pinMark">표시 시점</button><button id="shiftRight" data-act="shiftMark" data-n="1" aria-label="표시를 0.1초 뒤로">+0.1초</button></div></div></div>'+
 '<div id="soloLesson"></div><div class="motionTop"><h2 id="motionTitle">움직임 구간</h2>'+mini('scanHere','여기부터 분석','blue')+'</div><div class="motion" id="motion" role="status"></div>'+
 '<p class="method">화면 변화가 기준이라 카메라가 흔들려도 표시될 수 있어요.</p>'+
 '<div id="myTags"></div>'+(r.demo?para('예시 영상의 표시는 저장되지 않아요.','hint'):action('saveNote','표시 저장'))+'</div></div></section>';
}
function whenVideo(v,event,signal,ms=4500){
 return new Promise((ok,no)=>{
  const cleanup=()=>{clearTimeout(t);v.removeEventListener(event,done);v.removeEventListener('error',bad);signal.removeEventListener('abort',bad)};
  const done=()=>{cleanup();ok()},bad=()=>{cleanup();no(Error('decode'))};
  const t=setTimeout(bad,ms);v.addEventListener(event,done,{once:true});v.addEventListener('error',bad,{once:true});signal.addEventListener('abort',bad,{once:true});
  if(signal.aborted)bad();
 });
}
function paintTimeline(r,samples){
 const node=el('motion');if(!node)return;
 const pks=peaksOf(samples);r.intervals=pks;
 const max=Math.max(.6,...samples.map(s=>s.val));
 const graph='<div class="wave" aria-hidden="true">'+waveSamples(samples).map(s=>'<i style="height:'+Math.max(4,Math.round(100*s.val/max))+'%" class="'+(s.gap?'missed':pks.some(p=>Math.abs(s.t-p.t)<.28)?'accent':'')+'"></i>').join('')+'</div>';
 node.innerHTML=graph+'<div class="axis"><span>'+timestamp(r.clipStart)+'</span><span>'+timestamp(r.clipEnd)+'</span></div>'+para(r.target?traceInsight(r.track):shapeNote(samples),'insight')+
  (pks.length?'<div class="seekPoints">'+pks.map((p,i)=>'<button data-act="jumpPeak" aria-pressed="false" data-n="'+i+'" aria-label="'+timestamp(p.t)+' 주변 반복">'+icon('play',14)+timestamp(p.t)+'</button>').join('')+'</div>':'');
 const desc=main.querySelector('.analysisColumn>.method');
 if(desc)desc.textContent=(pks.length?'시간을 누르면 해당 구간을 최대 2초씩 느리게 반복해요. ':'')+'화면 변화가 기준이라 카메라가 흔들려도 표시될 수 있어요.';
}
// All coordinates refer to decoded pixels. Letterboxing is excluded, including at resize.
function fitVideo(vw,vh,w,h){
 const scale=Math.min(w/vw,h/vh),sw=scale*vw,sh=scale*vh;
 return {x:(w-sw)/2,y:(h-sh)/2,w:sw,h:sh};
}
function filmPoint(a,x,y){
 const u=(x-a.x)/a.w,v=(y-a.y)/a.h;
 return Number.isFinite(u+v)&&u>=0&&v>=0&&u<=1&&v<=1?{u,v}:null;
}
function trackingBox(w,h,target){
 const side=Math.min(w,h),radius=Math.max(4,Math.round(side*({small:.065,normal:.106,large:.155}[target.size]||.106)));
 const ry=Math.min(Math.floor((h-2)/2),Math.round(radius*1.14)),rx=Math.min(Math.floor((w-2)/2),radius);
 return {x:Math.min(w-rx-1,Math.max(rx,Math.round(target.u*(w-1)))),y:Math.min(h-ry-1,Math.max(ry,Math.round(target.v*(h-1)))),rx,ry};
}
function gray(pixels,w){
 const out=new Uint8Array(pixels.length/4);
 for(let j=0,i=0;i<pixels.length;i+=4,j++)out[j]=(pixels[i]*77+pixels[i+1]*150+pixels[i+2]*29)>>8;
 if(!w)return out;
 // Band-limit once at decode, reducing compression shimmer and aliasing of small patterns.
 const scratch=new Uint8Array(out);
 for(let i=1;i<out.length-1;i++)scratch[i]=(out[i-1]+2*out[i]+out[i+1]+2)>>2;
 for(let i=w;i<out.length-w;i++)out[i]=(scratch[i-w]+2*scratch[i]+scratch[i+w]+2)>>2;
 return out;
}
// A small chroma plane distinguishes equal-brightness patterns. Frames never leave this tab.
function tint(pixels){
 const out=new Uint8Array(pixels.length/4);
 for(let j=0,i=0;i<pixels.length;i+=4,j++){
  const warm=Math.round((255+pixels[i]-pixels[i+1])/34);
  const cool=Math.round((255+pixels[i+2]-pixels[i+1])/34);
  out[j]=(warm<<4)|cool;
 }
 return out;
}
function makeTracker(first,w,h,initial,shirt){
 const {rx,ry}=initial;
 let x=initial.x,y=initial.y,prev=first,dx=0,dy=0;
 const index=[];
 const step=Math.max(1,Math.floor(rx/6));
 for(let b=-ry;b<=ry;b+=step)for(let a=-rx;a<=rx;a+=step){
  if(a*a/(rx*rx)+b*b/(ry*ry)<=1.04)index.push(b*w+a);
 }
 const center=y*w+x;
 const colorIndex=[];
 const spacing=Math.max(1,Math.round(rx*.29));
 for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)if(a*a+b*b<=5)colorIndex.push((b*w+a)*spacing);
 function colorDiff(frame,loc){
  if(!shirt||!frame)return 0;
  let sum=0;
  for(const k of colorIndex){
   const a=shirt[center+k],b=frame[loc+k];
   sum+=Math.abs((a&15)-(b&15))+Math.abs((a>>4)-(b>>4));
  }
  return sum*17/colorIndex.length;
 }
 const mean=index.reduce((s,k)=>s+first[k+center],0)/index.length;
 const contrast=Math.sqrt(index.reduce((s,k)=>s+(first[k+center]-mean)**2,0)/index.length);
 if(contrast<5.5||rx<3||ry<3)return null;
 const reach=Math.min(53,Math.max(10,Math.ceil(Math.min(w,h)*.35)));
 const count=index.length;
 const template=index.map(k=>first[center+k]-mean);
 return (frame,miss=0,color=null)=>{
  const lead=miss?Math.min(miss+1,5)*.75:.44;
  const src=y*w+x,ex=x+dx*lead,ey=y+dy*lead;
  const range=miss?Math.min(Math.max(w,h),reach+miss*4):reach;
  const xmin=Math.max(rx,x-range),xmax=Math.min(w-1-rx,x+range),ymin=Math.max(ry,y-range),ymax=Math.min(h-1-ry,y+range);
  let best=1e6,err=1e6,match=1e6,quality=-1,dye=1e6,nx=x,ny=y;
  // Compare the original pattern as well as the previous frame, accounting for brightness.
  function consider(a,b){
   const dest=b*w+a;
   let near=0,anchor=0,tot=0,sq=0,agree=0;
   for(let n=0;n<count;n++){
    const k=index[n],v=frame[dest+k];
    const d1=Math.abs(v-prev[src+k]),d2=Math.abs(v-first[center+k]);
    near+=Math.min(80,d1);anchor+=Math.min(80,d2);
    tot+=v;sq+=v*v;agree+=template[n]*v;
   }
   const sigma=Math.sqrt(Math.max(0,sq/count-(tot/count)**2));
   if(sigma<Math.max(3,contrast*.32))return;
   const corr=agree/(count*contrast*sigma);
   const dc=colorDiff(color,dest);
   if(dc>(miss?42:54))return;
   const score=(near*.48+anchor*.52)/count+Math.min(29,contrast*.75)*(1-corr)+dc*.62+
     (Math.abs(a-ex)+Math.abs(b-ey))*.035;
   if(score<best){dye=dc;best=score;err=near/count;match=anchor/count;nx=a;ny=b;quality=corr}
  }
  consider(x,y);
  if(best<.0001){prev=frame;dx=dy=0;return {x,y,val:0}}
  for(let b=Math.max(ymin,y-3);b<=Math.min(ymax,y+3);b++)
   for(let a=Math.max(xmin,x-3);a<=Math.min(xmax,x+3);a++)consider(a,b);
  if(best>3.3||miss){
   const stride=miss>6&&rx>=9?3:2;
   for(let b=ymin;b<=ymax;b+=stride)for(let a=xmin;a<=xmax;a+=stride)consider(a,b);
   const bx=nx,by=ny;
   for(let b=Math.max(ymin,by-2);b<=Math.min(ymax,by+2);b++)
    for(let a=Math.max(xmin,bx-2);a<=Math.min(xmax,bx+2);a++)consider(a,b);
  }
  const colored=!!color&&!!shirt&&dye<13;
  if(miss&&Math.hypot(nx-ex,ny-ey)>Math.max(rx*1.6,16)+miss*3.2&&(quality<.945||match>10||dye>14))return null;
  const cutoff=miss?(miss>11?.72:.59):(.48-(colored&&err<18?.095:0));
  if(quality<cutoff||err>Math.min(43,Math.max(14,contrast*1.02))||match>Math.min(51,Math.max(21,contrast*1.29)))return null;
  dx=(nx-x)/(miss+1);dy=(ny-y)/(miss+1);x=nx;y=ny;prev=frame;
  return {x,y,val:Math.max(0,err-2.8)*.65+Math.hypot(dx,dy)*4};
 };
}
function* walkFrames(frames,w,h,seed,anchor){
 const box=trackingBox(w,h,seed),origin=frames[anchor];
 const trace=[{t:origin.t,x:box.x,y:box.y}],points=[];
 let weak=false,partial=false;
 for(const sign of [1,-1]){
  const next=makeTracker(origin.luma,w,h,box,origin.color);
  if(!next){weak=true;break}
  let missed=0,last=origin.t;
  for(let k=anchor+sign;k>=0&&k<frames.length;k+=sign){
   if(k%8===0)yield;
   const here=frames[k],delta=Math.abs(here.t-last);
   // Retain the last trusted template. Leave ambiguous frames unlabelled.
   const p=delta>2.2||missed>12&&missed%3!==0?null:next(here.luma,missed,here.color);
   const t=sign===1?here.t:frames[k+1].t;
   if(!p){partial=true;missed++;points.push({t,val:0,gap:true});continue}
   if(missed&&sign===-1)trace.at(-1).gapBefore=true;
   trace.push({t:here.t,x:p.x,y:p.y,gapBefore:!!missed&&sign===1});
   points.push({t,val:missed?0:p.val,gap:!!missed});
   missed=0;last=here.t;
  }
 }
 trace.sort((a,b)=>a.t-b.t);points.sort((a,b)=>a.t-b.t);
 return {trace,points,w,h,box,partial,weak};
}
function traceAt(track,t){
 const pts=track.trace;
 if(!pts?.length||t<pts[0].t-.045||t>pts.at(-1).t+.045)return null;
 let j=0;while(j<pts.length-1&&pts[j].t<t)j++;
 const a=pts[Math.max(0,j-1)],b=pts[j],f=Math.min(1,Math.max(0,(t-a.t)/(b.t-a.t||1)));
 if(b.gapBefore&&t>a.t+.018&&t<b.t-.018)return null;
 if(b.gapBefore)return t<=a.t+.018?{x:a.x,y:a.y}:{x:b.x,y:b.y};
 return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
}

function* traceSequence(frames,w,h,seed,anchor){
 const a=yield* walkFrames(frames,w,h,seed,anchor);
 if(seed.size!=='auto'||(!a.partial&&!a.weak))return a;
 if(a.weak&&frames[anchor].color){
  const b=yield* walkFrames(frames,w,h,{...seed,size:'large'},anchor);
  if(!b.weak&&b.trace.length>=4)return b;
 }
 const b=yield* walkFrames(frames,w,h,{...seed,size:'small'},anchor);
 if(a.weak&&!b.weak&&b.trace.length>=4)return b;
 if(b.weak||b.trace.length<=a.trace.length)return a;
 let shared=0,off=0,early=0;
 for(const p of a.trace){
  const q=traceAt(b,p.t);
  if(!q)continue;
  shared++;
  const deviation=Math.hypot(q.x-p.x,q.y-p.y);
  if(deviation>a.box.rx*.9)off++;
  if(Math.abs(p.t-frames[anchor].t)<=.82&&deviation>a.box.rx*.9)early++;
 }
 if(shared<.84*a.trace.length||early>1||off>Math.max(1,shared*.55))return a;
 return b;
}

function trackFromTap(...args){
 const gen=traceSequence(...args);let part;
 do{part=gen.next()}while(!part.done);
 return part.value;
}
async function followAsync(valid,...args){
 const gen=traceSequence(...args);let then=performance.now();
 while(valid()){
  const part=gen.next();
  if(part.done)return part.value;
  if(performance.now()-then>=13){
   await new Promise(res=>setTimeout(res,0));then=performance.now();
  }
 }
 return null;
}
function traceInsight(track){
 const pts=track.trace;
 if(pts.length<4)return '';
 let best=0,at=0,minX=pts[0].x,maxX=pts[0].x,minY=pts[0].y,maxY=pts[0].y;
 for(let i=1;i<pts.length;i++){
  const step=pts[i].gapBefore?0:Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);
  minX=Math.min(minX,pts[i].x);maxX=Math.max(maxX,pts[i].x);minY=Math.min(minY,pts[i].y);maxY=Math.max(maxY,pts[i].y);
  if(step>best){best=step;at=pts[i].t;}
 }
 if(Math.hypot(maxX-minX,maxY-minY)<Math.max(3,Math.min(track.w,track.h)*.025))return '선택한 부분의 위치는 거의 그대로예요.';
 if(best<Math.max(3,Math.min(track.w,track.h)*.023))return '선택한 부분이 조금씩 이동했어요.';
 return timestamp(at)+' 부근에서 선택한 부분이 가장 크게 이동했어요.';
}
function waveSamples(samples){
 const limit=72;
 if(samples.length<=limit)return samples;
 const rows=[];
 for(let i=0;i<limit;i++){
  const a=Math.floor(i*samples.length/limit),b=Math.floor((i+1)*samples.length/limit);
  rows.push(samples.slice(a,b).reduce((prev,next)=>prev.val>next.val?prev:next));
 }
 return rows;
}
// Keep a fixed appearance reference across windows. Motion and colour are independent evidence.
// A temporary median image downweights rails, walls and spectators in a fixed camera shot.
function buildField(frames,w,h){
 const len=w*h,step=Math.max(1,Math.floor(frames.length/15)),ref=[];
 for(let i=0;i<frames.length;i+=step)ref.push(frames[i].luma);
 const bg=new Uint8Array(len),sample=new Uint8Array(ref.length);
 for(let i=0;i<len;i++){
  for(let j=0;j<ref.length;j++)sample[j]=ref[j][i];
  bg[i]=sample.sort()[sample.length>>1];
 }
 let active=0,area=0;
 for(const img of ref)for(let i=0;i<len;i+=11){if(Math.abs(img[i]-bg[i])>22)active++;area++}
 const ratio=active/area;
 return {bg,fixed:ratio<.35&&ratio>.008,ratio};
}
function keyShade(f,i){
 const k=i*4,a=f.rgb[k],b=f.rgb[k+1],c=f.rgb[k+2],l=a+b+c+68;
 return [250*(a-b)/l,250*(b-c)/l,f.luma[i]];
}
function shadeTemplate(f,x,y,r,w){
 const v=[],s=Math.max(2,Math.round(r*.48));
 for(let j=-s;j<=s;j++)for(let i=-s;i<=s;i++){
  if(i*i+j*j>s*s*1.1)continue;
  v.push(keyShade(f,(y+j)*w+x+i));
 }
 const mid=[0,1,2].map(k=>v.map(a=>a[k]).sort((a,b)=>a-b)[v.length>>1]);
 const spread=Math.sqrt(v.reduce((s,z)=>s+(z[2]-mid[2])**2,0)/v.length);
 return {mid,spread};
}
function localField(f,anchor,bg,w,h){
 const [u,v,y]=anchor.mid,amount=Math.abs(u)+Math.abs(v),saturated=amount>12;
 const tol=Math.max(11,Math.min(33,5+amount*.23));
 const size=(w+1)*(h+1),visual=new Float32Array(size),fg=new Float32Array(size);
 const color=f.rgb;
 for(let j=0;j<h;j++){
  let a=0,b=0;const base=(j+1)*(w+1);
  for(let i=0;i<w;i++){
   const p=j*w+i,k=p*4,red=color[k],green=color[k+1],blue=color[k+2],br=f.luma[p];
   const scale=250/(red+green+blue+68);
   const e=(red-green)*scale-u,d=(green-blue)*scale-v;
   const mix=1/(1+(e*e+d*d)/(tol*tol));
   const lit=1/(1+((br-y)/(saturated?145:77))**2);
   const moved=Math.min(1,Math.max(0,Math.abs(bg[p]-br)-6)/26);
   a+=mix*(saturated?.73+.27*lit:lit)*(.65+.35*moved);b+=moved;
   visual[base+i+1]=visual[base+i-w]+a;
   fg[base+i+1]=fg[base+i-w]+b;
  }
 }
 return {visual,fg};
}
function regionSum(data,x,y,sx,sy,stride){
 const l=x-sx,r=x+sx+1,b=(y+sy+1)*stride,t=(y-sy)*stride;
 return (data[b+r]-data[b+l]-data[t+r]+data[t+l])/((2*sx+1)*(2*sy+1));
}
function nextPerson(f,person,scene,w,h){
 const {ref,x,y,r,dx,dy,miss}=person;
 const {visual,fg}=localField(f,ref,scene.bg,w,h),stride=w+1;
 const colorful=Math.abs(ref.mid[0])+Math.abs(ref.mid[1])>12;
 const expectedX=x+dx*Math.min(miss+1,3.6),expectedY=y+dy*Math.min(miss+1,3);
 const radius=Math.max(4,Math.round(r*(colorful?.45:.64))),ry=Math.round(radius*1.2);
 const reach=Math.round(Math.max(10,r*1.3)+Math.min(32,miss)*3.6);
 const x0=Math.max(radius,Math.floor(expectedX-reach)),x1=Math.min(w-radius-1,Math.ceil(expectedX+reach));
 const y0=Math.max(ry,Math.floor(expectedY-reach*.64)),y1=Math.min(h-ry-1,Math.ceil(expectedY+reach*.64));
 
 let best=null,score=-10;
 for(let b=y0;b<=y1;b+=1)for(let a=x0;a<=x1;a+=1){
  const c=regionSum(visual,a,b,radius,ry,stride);
  if(c<(colorful?.29:.31))continue;
  const mov=regionSum(fg,a,b,radius,ry,stride);
  const small=regionSum(visual,a,b,2,2,stride);
  if(small<.21||scene.fixed&&mov<(colorful?.23:.32)&&!(colorful&&c>.54&&small>.64))continue;
  const distance=Math.sqrt((a-expectedX)**2+(b-expectedY)**2*1.5);
  const quality=colorful?.74*c+.14*small+(scene.fixed?.24:.13)*mov:
    .71*c+.08*small+(scene.fixed?.33:.14)*mov;
  if(quality<(colorful?(miss>2?.53:.438):(miss>2?.54:.47)))continue;
  const cost=distance/(r*(colorful?5:6)+Math.min(32,miss)*5+1)+Math.abs(b-y)*.003+Math.min(.22,Math.abs(b-person.y0)*(colorful?.0045:.006));
  const s=quality-cost;
  if(s>score){score=s;best={x:a,y:b,quality,mov}}
 }
 if(!best||score<(miss?.31:.28))return null;
 return best;
}
// Look for a compact, contrasting crown with both flanks and an open top.
// A glove can produce the same outline. Disambiguate over time, not by a single peak.
function findCaps(f,w,h,scene){
 const W=w+1,n=W*(h+1),lum=f.luma,sm=new Int32Array(n),dif=new Int32Array(n);
 for(let j=0;j<h;j++){
  let z=0,dev=0;
  for(let i=0;i<w;i++){
   const u=j*w+i,id=(j+1)*W+i+1;
   z+=lum[u];dev+=Math.min(Math.abs(lum[u]-scene.bg[u]),100);
   sm[id]=sm[id-W]+z;dif[id]=dif[id-W]+dev;
  }
 }
 function avg(x1,y1,x2,y2,t=sm){
  const l=Math.max(x1,0),top=Math.max(y1,0)*W,r=Math.min(x2,w),b=Math.min(y2,h)*W;
  if(r<=l||b<=top)return 0;
  return (t[b+r]-t[b+l]-t[top+r]+t[top+l])/Math.max(1,(r-l)*((b-top)/W));
 }
 const side=Math.min(w,h),res=[];
 for(let r=Math.max(3,Math.round(side*.041));r<=side*.152;r+=Math.max(1,Math.round(.24*r))){
  const step=Math.max(2,r>>2),a=Math.round(.67*r),b=Math.round(.54*r),z=Math.round(.3*r),m=r+Math.round(.72*r);
  const edge=Math.round(.54*r);
  for(let y=edge;y<h-r;y+=step)for(let x=edge;x<w-edge;x+=step){
   const mid=avg(x-a,y-b,x+a,y+z);
   if(mid>112)continue;
   const l=avg(x-m,y-b,x-r,y+z),q=avg(x+r,y-b,x+m,y+z);
   if(l+q-2*mid<56)continue;
   const top=avg(x-a,y-m,x+a,y-r),edgeTop=avg(x-b,y-r,x+b,y-b),base=avg(x-b,y+z,x+b,y+r);
   const p=avg(x-m,y-m,x-z,y-b),t=avg(x+z,y-m,x+m,y-b);
   const u=avg(x-r,y-z,x-b,y+z),v=avg(x+b,y-z,x+r,y+z);
   const inner=Math.max(mid,edgeTop*.73+mid*.27);
   const cap=(level,d=100)=>Math.max(0,Math.min(1,level/d));
   const nearTop=y<r+1,nearSide=x<r+1||x>w-r-1;
   const up=nearTop?.55:cap(top-inner);
   if(!nearTop&&up<.18)continue;
   const left=x<r+1?.45:cap(l-.6*u-.4*mid),right=x>w-r-1?.45:cap(q-.6*v-.4*mid);
   const upper=cap(Math.min(p,t)-mid);
   const fg=avg(x-a,y-b,x+a,y+z,dif);
   const below=avg(x-b,y+r,x+b,y+m);
   const score=.23*up+.24*Math.min(left,right)+.12*Math.max(left,right)+.12*upper+.11*cap(108-mid,90)+
     .09*cap(110-(base-mid),78)+.04*cap(below-base+45,100)+.05*cap(fg,65)-.09*cap(Math.abs(u-v)-10,80);
   if(score>=.49)res.push({x,y,r,mid,score,fg,base,nearTop,nearSide});
  }
 }
 const chosen=[];
 for(const o of res.sort((a,b)=>b.score-a.score)){
  if(chosen.some(k=>(k.x-o.x)**2+(k.y-o.y)**2<Math.max(o.r,k.r)**2*1.5))continue;
  chosen.push(o);if(chosen.length===15)break;
 }
 return chosen;
}
// Anchor the painted point on the upper body. A single light patch can be a wall.
// Prefer a compact outline above the tap, supported by neighbouring frames.
const within=(v,a,b)=>Math.max(a,Math.min(b,v));
function bodyCue(c,f,w,h,r,scene){
 const Y=f.luma;
 let max=-1,offset=0,value=0,support=0;
 const a=Math.max(1,Math.round(.32*r));
 // Contrast between the crown and adjacent material helps reject shoes, gloves and walls.
 let transition=0,num=0,tu=0,tv=0;
 for(let j=0;j<=2*r;j+=2)for(let k=-r;k<=r;k+=2){
  const x=c.x+k,y=c.y+j;if(x<0||x>=w||y>=h)continue;
  const [u,v,z]=keyShade(f,y*w+x);
  const saturation=Math.min(1,Math.max(0,Math.hypot(u,v)-5)/6)*Math.min(1,Math.max(0,z-12)/22);
  transition+=saturation;
  tu+=saturation*within(u,-16,16);tv+=saturation*within(v,-16,16);
  num++;
 }
 const chroma=transition/(num||1);
 for(let off=-4;off<=4;off++){
  let sum=0,ct=0,energy=0,fg=0,span=0;
  for(let j=4;j<10;j++){
   const y=Math.round(c.y+r*j*.34);
   if(y>=h-1)break;
   const mid=c.x+off*j*.036*r;
   for(let k=-3;k<=3;k++){
    const x=Math.round(mid+k*a);if(x<=1||x>=w-2)continue;
    const i=x+w*y;
    sum+=Y[i];ct++;
    fg+=Math.min(1,Math.abs(scene.bg[i]-Y[i])/55);
    energy+=Math.min(1,(Math.abs(Y[i-2]-Y[i+2])+Math.abs(Y[i-w]-Y[i+w]))/52);
    if(Math.abs(k)===3)span+=Math.abs(Y[y*w+within(x+Math.sign(k)*a*2,0,w-1)]-Y[i])/180;
   }
  }
  if(!ct)continue;
  const mass=(fg*.54+energy*.46)/ct;
  const merit=mass+span/ct-.037*Math.abs(off);
  if(merit>max){max=merit;value=sum/ct;support=mass;offset=off*r*.25}
 }
 // Locate two nearly parallel sleeve edges in the band below the crown.
 // Compare both sides against the scene and allow a slant on a leaning upper body.
 const lines=[];
 for(let j=1.35;j<=3.8;j+=.55){
  const y=Math.round(c.y+r*j);if(y>=h-1)break;
  const limit=Math.ceil(3.3*r),a=Math.max(1,Math.round(.22*r)),dif=[];
  for(let i=-limit;i<=limit;i++){
   const x=c.x+i;if(x<a||x>=w-a)continue;
   const col=x+y*w;
   const delta=(Y[col+a]-Y[col-a])*.5+(Y[col+a-w]+Y[col+a+w]-Y[col-a-w]-Y[col-a+w])*.25;
   const u=Math.abs(scene.bg[col-a]-Y[col-a]),v=Math.abs(scene.bg[col+a]-Y[col+a]);
   dif.push([i,delta,(u-v)/2]);
  }
  let best=.2,mid=null;
  for(const [l,d0,f0] of dif){
   if(l>0||d0>-10)continue;
   for(const [rt,d1,f1] of dif){
    if(rt<0||d1<10||rt-l<1.7*r||rt-l>4.8*r)continue;
    const x=(rt+l)*.5,edgeL=Math.min(110,-d0-f0*.33),edgeR=Math.min(110,d1+f1*.33);
    const score=(Math.min(edgeL,edgeR)+.35*(edgeL+edgeR))/160-.09*Math.abs((rt-l)/r-3.3)-.10*Math.abs(x/r);
    if(score>best){best=score;mid=x}
   }
  }
  if(mid!==null)lines.push(mid);
 }
 if(lines.length>=2)offset=lines.sort((a,b)=>a-b)[lines.length>>1];
 else offset*=.2;
 return {offset,value,support,chroma,tu:tu/(num||1),tv:tv/(num||1)};
}
function nearestCap(list,x,y,side){
 let best=null,rank=.53;
 for(const c of list){
  if(c.r<Math.max(4,side*.061)||c.score<.68||c.mid>87)continue;
  const dx=Math.abs(x-c.x),dy=y-c.y;
  if(dx>c.r*2.3+side*.028||dy<-.48*c.r||dy>c.r*5.8+2)continue;
  const score=c.score+.12*Math.min(1,c.r/(side*.1))-.24*dx/(1.7*c.r)-.065*Math.abs(dy/c.r-2.75);
  if(score>rank){best=c;rank=score}
 }
 return best;
}
function startBody(s,x,y,i,caps,w,h){
 if(s.outline)return {...s.outline};
 if(s.miss)return null;
 const side=Math.min(w,h),c0=nearestCap(caps(i),x,y,side);
 let c=c0;
 if(!c){
  // At a frame boundary the crown can be clipped. Check adjacent frames.
  for(const k of [1,-1,2,-2,3,-3]){
   const n=nearestCap(caps(i+k),x,y,side);
   if(n&&n.score>.79){c=n;break}
  }
 }
 if(!c)return null;
 let hits=0;
 for(const k of [1,-1,2,-2,3,-3]){
  if(caps(i+k).some(o=>o.score>.64&&o.r>c.r*.6&&o.r<c.r*1.65&&Math.hypot(c.x-o.x,c.y-o.y)<c.r*(1.65+.42*Math.abs(k))))hits++;
 }
 if(hits<2&&c.score<.86||hits===0)return null;
 return {x:c.x,y:c.y,r:c.r,scale:c.r,vx:0,vy:0,shade:c.mid,miss:0,chroma:c.body.chroma,tu:c.body.tu,tv:c.body.tv,shirt:c.body.value,shift:c.body.offset,quality:c.score,cloth:c.cloth};
}
function capOptions(p,list,i,dir,caps,w,h){
 const res=[],m=p.miss,r=p.r;
 const px=p.x+within(p.vx,-r,r)*Math.min(2.1,m+1)*.77,py=p.y+within(p.vy,-r*.7,r*.7)*Math.min(1.65,m+1)*.68;
 for(const c of list){
  const dx=c.x-px,dy=c.y-py,d=Math.hypot(dx,dy);
  const ratio=c.r/r;
  // A shorter apparent silhouette is possible after a change of distance
  // or posture. Reacquire only after several consistent, supported views.
  const sig=Math.hypot(p.tu,p.tv),colorFit=(p.tu*c.body.tu+p.tv*c.body.tv)/(sig*sig+1);
  const compact=m>=5&&ratio>=.36&&ratio<.75&&c.r>=p.scale*.32&&c.body.value>46&&c.body.support>.25&&
    c.mid<52&&c.body.chroma>Math.max(.32,p.chroma*.48)&&colorFit>.40&&c.score>.53&&c.y>p.y+1.7*r;
  // A much smaller patch after a long loss can be a foot or a shadow.
  // Require the same appearance across multiple frames before accepting it.
  if(m>=5&&ratio<.75&&!compact)continue;
  const steady=m<2&&ratio>.74&&ratio<1.3&&d<r*1.35&&sig>2&&colorFit>.3&&c.body.support>.2;
  if(c.score<(steady?.51:compact?.54:.60)||c.mid>Math.max(85,p.shade+42)||ratio>1.72||ratio<.55&&!compact)continue;
  if(d>r*(1.77+Math.min(m,14)*.68)+3)continue;
  const match=Math.abs(c.mid-p.shade)/75,scale=Math.abs(Math.log(ratio));
  const body=Math.abs(c.body.value-p.shirt)/155;
  const grade=c.score+(compact?.18*c.body.chroma:steady?.06:0)-(compact?.09:.38)*scale-.125*match-.13*body+.10*c.body.support-
    .21*d/(r*(1+m*.6))-.035*Math.min(3,Math.abs(c.y-p.y)/r);
  if(grade<(compact?.36:m>=3?.57:.37))continue;
  if(m>=3&&c.body.support<.11)continue;
  if(m>=3&&!compact&&(c.body.value<.44*p.shirt||c.body.support<.135||p.chroma>.18&&c.body.chroma<.055))continue;
  if(m>=2){
   let memory=0;
   for(let j=1;j<=3;j++)if(caps(i+j*dir).some(a=>a.score>(compact?.54:.62)&&(!compact||a.body.chroma>.275&&a.body.value>34&&(a.body.tu*p.tu+a.body.tv*p.tv)>.30*sig*sig)&&a.r>.61*c.r&&a.r<1.65*c.r&&Math.hypot(c.x-a.x,c.y-a.y)<(compact?c.r:r)*(1.2+.6*j)))memory++;
   if(memory<2)continue;
  }
  res.push({c,grade});
 }
 return res.sort((a,b)=>b.grade-a.grade);
}
function registerBody(p,c,w,h){
 const t=p.miss,dt=t+1;
 p.vx=within(p.vx*(t?.1:.34)+.66*(c.x-p.x)/dt,-p.r,p.r);
 p.vy=within(p.vy*(t?.1:.34)+.66*(c.y-p.y)/dt,-p.r,p.r);
 p.x=c.x;p.y=c.y;p.r=t>=3?c.r:.81*p.r+.19*c.r;p.shade=p.shade*.90+.1*c.mid;
 p.shirt=p.shirt*.9+.1*c.body.value;
 p.shift=t>=3?c.body.offset:p.shift*.52+c.body.offset*.48;
 p.chroma=.84*p.chroma+.16*c.body.chroma;
 p.tu=.88*p.tu+.12*c.body.tu;p.tv=.88*p.tv+.12*c.body.tv;
 p.miss=0;p.quality=c.score;
 return {x:within(c.x+p.shift*.65,1,w-2),y:within(c.y+(p.r<.66*p.scale?3.72:3.29)*p.r,1,h-4),quality:c.score,body:true};
}
// For sparring only. Keep a fixed upper-shirt sample from the first trusted
// outline. It survives analysis-window changes and is never learned from a merge.
function clothTone(c,f,w,h){
 const r=c.r,u=[],v=[],l=[];
 for(let j=0;j<5;j++)for(let k=-2;k<=2;k++){
  const x=Math.round(c.x+.6*c.body.offset+k*.29*r),y=Math.round(c.y+(2.12+j*.3)*r);
  if(x<0||x>=w||y<0||y>=h)continue;
  const a=keyShade(f,y*w+x);
  u.push(a[0]);v.push(a[1]);l.push(a[2]);
 }
 if(u.length<18)return null;
 const mid=xs=>xs.sort((a,b)=>a-b)[xs.length>>1];
 return [mid(u),mid(v),mid(l)];
}
function protectCorners(people,opts,i,dir,caps){
 const [a,b]=people.map(p=>p.outline);
 if(!a?.cloth||!b?.cloth)return;
 const [x,y]=opts.map(o=>o[0]?.c);
 const d=(u,v)=>Math.hypot(u.x-v.x,u.y-v.y)/(u.r+v.r);
 // Avoid applying the identity test on unrelated losses elsewhere in frame.
 const close=d(a,b)<2.65;
 const dist=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1],(u[2]-v[2])*.28);
 const span=dist(a.cloth,b.cloth);
 const rivals=(c,p,o)=>c?.cloth&&dist(c.cloth,o.cloth)<span*.33&&dist(c.cloth,p.cloth)>span*.63;
 // A merged silhouette, or a newly visible glove, can abruptly replace a head.
 const odd=(c,p)=>c.r<p.r*.7||c.r>p.r*1.5;
 const crossed=span>=14&&close&&x&&y&&d(x,y)<2.15&&(rivals(x,a,b)||rivals(y,b,a)||odd(x,a)||odd(y,b));
 if(crossed||close&&(!x||!y||d(x,y)<1.3||(x.x-y.x)*(a.x-b.x)<0)){
  a.contested=b.contested=true;
 }
 if(!a.contested&&!b.contested)return;
 if(span<14){
  if(span<6&&dist(people[0].ref.mid,people[1].ref.mid)<7&&d(a,b)<1.95&&
    Math.abs(a.scale-b.scale)<=.22*Math.max(a.scale,b.scale)&&Math.abs(a.y-b.y)<1.7*Math.max(a.r,b.r)){
   opts[0]=[];opts[1]=[];
  }
  return;
 }
 for(const k of [0,1]){
  const p=people[k].outline,o=people[1-k].outline;
  if(!p.contested&&p.miss===0&&x&&y&&d(x,y)>2.8)continue;
  const belongs=c=>{
   if(!c.cloth)return false;
   const own=dist(c.cloth,p.cloth),other=dist(c.cloth,o.cloth);
   return own<Math.max(10,span*.55)&&other-own>.26*span;
  };
  opts[k]=opts[k].filter(({c})=>{
   if(!belongs(c))return false;
   if(c.r>Math.max(p.scale,p.r)*1.55||c.r<p.scale*.75&&c.y>p.y+1.38*p.r&&p.miss>=2)return false;
   if(!p.miss||!caps(i+dir).length)return true;
   return caps(i+dir).some(t=>t.score>.55&&d(t,c)<1.2&&belongs(t));
  });
 }
}

function linkBodies(people,i,dir,caps,w,h,manual,paired){
 const opts=people.map((a,k)=>!a.outline||manual[k]?[]:capOptions(a.outline,caps(i),i,dir,caps,w,h));
 if(paired&&!manual.some(Boolean))protectCorners(people,opts,i,dir,caps);
 else if(paired)for(const p of people)if(p.outline)p.outline.contested=false;
 const best=opts.map(a=>a[0]);
 // An established track owns its observation. A returning one must find
 // independent evidence, even if the other subject is nearer to its old spot.
 if(best[0]&&best[1]){
  for(const k of [0,1]){
   const self=people[k].outline,opp=people[1-k].outline;
   if(self.miss<2||opp.miss>1||!best[1-k])continue;
   const o=best[1-k].c;
   best[k]=opts[k].find(a=>Math.hypot(a.c.x-o.x,a.c.y-o.y)>1.95*(a.c.r+o.r)&&
     !(Math.abs(a.c.x-o.x)<o.r*2.7&&a.c.y>o.y&&a.c.y<o.y+o.r*5.1));
  }
 }
 if(best[0]&&best[1]){
  const a=best[0],b=best[1],d=Math.hypot(a.c.x-b.c.x,a.c.y-b.c.y);
  if(d<1.2*(a.c.r+b.c.r)){
   const prior=people.map(p=>p.outline);
   const reliab=(o,p)=>o.grade-.04*Math.min(6,p.miss)+.10*p.r/Math.max(a.c.r,b.c.r);
   const separation=Math.abs(prior[0].shirt-prior[1].shirt);
   const identity=(o,p)=>separation>32?.17*Math.min(1,Math.abs(o.c.body.value-p.shirt)/separation):0;
   const margin=reliab(a,prior[0])-identity(a,prior[0])-reliab(b,prior[1])+identity(b,prior[1]);
   if(margin<.068)best[0]=null;
   if(margin>-.068)best[1]=null;
  }
 }
 if(people.length===2){
  for(let k=0;k<2;k++){
   const p=people[k].outline,q=people[1-k].outline;
   if(!p||!q||manual[k]||manual[1-k])continue;
   if(!best[k]&&best[1-k]&&Math.hypot(p.x-q.x,p.y-q.y)<(p.r+q.r)*1.9)p.covered=true;
   if(p.covered&&best[k]){
    const c=best[k].c,other=best[1-k]?.c||q;
    const tooNear=Math.hypot(other.x-c.x,other.y-c.y)<1.85*(c.r+other.r);
    const sameCandidate=opts[1-k].some(b=>b.c===c)&&!best[1-k]&&q.miss<4;
    if(tooNear||sameCandidate)best[k]=null;
    else p.covered=false;
   }
  }
 }
 return best.map((o,k)=>{
  const p=people[k].outline;if(!p||manual[k])return null;
  if(!o){p.miss++;return null}
  p.contested=false;
  return registerBody(p,o.c,w,h);
 });
}

function* followPeople(frames,w,h,seeds,anchor,fixes=[]){
 // In single-person mode keep a strong alternate outline as an exclusion
 // track when present. This extra track is local, unlabelled and transient.
 const count=seeds.length;
 let done=0;
 // Re-anchor manual corrections at their original media time, even after reopening the video.
 const pins=new Map();
 for(const fix of fixes){
  let j=0;
  for(let i=1;i<frames.length;i++)if(Math.abs(frames[i].t-fix.t)<Math.abs(frames[j].t-fix.t))j=i;
  const pos={u:fix.u,v:fix.v,size:'auto'},box=trackingBox(w,h,pos);
  pins.set(j+'-'+fix.side,{...pos,x:Math.round(pos.u*(w-1)),y:Math.round(pos.v*(h-1)),ref:shadeTemplate(frames[j],box.x,box.y,box.rx,w)});
 }
 seeds=seeds.map((s,k)=>{const a=pins.get(anchor+'-'+k);return a?{...a,t:s.t}:s});
 const scene=buildField(frames,w,h);
 const cache=[];
 function caps(i){
  if(!frames[i])return [];
  if(!cache[i]){
   const a=findCaps(frames[i],w,h,scene);
   for(const c of a){
    c.body=bodyCue(c,frames[i],w,h,c.r,scene);
    if(count===2)c.cloth=clothTone(c,frames[i],w,h);
   }
   cache[i]=a;
  }
  return cache[i];
 }
 const tracks=seeds.map(seed=>{
  const box=trackingBox(w,h,seed),r=box.rx;
  const x=within(Math.round(seed.u*(w-1)),0,w-1),y=within(Math.round(seed.v*(h-1)),0,h-1);
  const ref=seed.ref||shadeTemplate(frames[anchor],box.x,box.y,r,w);
  return {trace:seed.miss?[]:[{t:frames[anchor].t,x,y}],points:[],w,h,box,partial:false,weak:false,init:{x,y,r,outline:startBody(seed,x,y,anchor,caps,w,h),y0:seed.y0||y,dx:seed.dx||0,dy:seed.dy||0,miss:seed.miss||0,ref}};
 });
 if(count===1&&tracks[0].init.outline){
  const p=tracks[0].init.outline;
  let rival=seeds[0].alternate;
  if(!rival){
   const alternatives=caps(anchor).filter(a=>a.score>.76&&a.r>=Math.min(w,h)*.061&&a.body.support>.14&&a.body.value>37&&
     a.mid<84&&Math.abs(a.x-p.x)>2.5*(p.r+a.r)&&Math.abs(a.y-p.y)<3.5*Math.max(p.r,a.r));
   if(alternatives.length===1){
    const a=alternatives[0];
    rival=startBody({},a.x,Math.min(h-1,a.y+a.r*2.8),anchor,caps,w,h);
   }
  }
  if(rival){
   const x=rival.x,y=Math.min(h-2,rival.y+3*rival.r),r=tracks[0].init.r;
   tracks.push({trace:[],points:[],init:{x,y,r,y0:y,outline:rival,dx:0,dy:0,miss:rival.miss}});
  }
 }
 for(const dir of [1,-1]){
  const people=tracks.map(tr=>({...tr.init,outline:tr.init.outline?{...tr.init.outline}:null}));
  for(let i=anchor+dir;i>=0&&i<frames.length;i+=dir){
   if(++done%3===0)yield done/frames.length;
   const manual=people.map((p,k)=>pins.get(i+'-'+k)),linked=linkBodies(people,i,dir,caps,w,h,manual,count===2);
   const f=frames[i],found=people.map((p,k)=>{
    const a=manual[k];
    if(!a&&p.outline)return linked[k];
    if(!a)return nextPerson(f,p,scene,w,h);
    Object.assign(p,{outline:startBody(a,a.x,a.y,i,caps,w,h),x:a.x,y:a.y,y0:a.y,ref:a.ref,dx:0,dy:0,miss:0});
    return {x:a.x,y:a.y,quality:2};
   });
   if(found.length===2&&found[0]&&found[1]&&Math.hypot(found[0].x-found[1].x,found[0].y-found[1].y)<Math.max(4,people[0].r*.92)){
    const a=found[0].quality,b=found[1].quality;
    if(a-b<.1)found[0]=null;
    if(b-a<.1)found[1]=null;
   }
   for(let k=0;k<people.length;k++){
    const tr=tracks[k],p=people[k],q=found[k];
    if(!q){p.miss++;tr.partial=true;tr.points.push({t:f.t,val:0,gap:true});continue}
    if(!q.body&&p.miss>3&&dir>0&&Math.hypot(q.x-p.x,q.y-p.y)>2*p.r&&q.quality<.56){p.miss++;tr.points.push({t:f.t,val:0,gap:true});continue}
    const dx=(q.x-p.x)/(p.miss+1),dy=(q.y-p.y)/(p.miss+1);
    if(p.miss&&dir<0&&tr.trace.length)tr.trace.at(-1).gapBefore=true;
    tr.trace.push({t:f.t,x:q.x,y:q.y,gapBefore:p.miss>0&&dir>0,fixed:q.quality===2});
    tr.points.push({t:f.t,val:p.miss?0:Math.sqrt(dx**2+dy**2)*4,gap:!!p.miss});
    p.dx=p.dx*.36+dx*.64;p.dy=p.dy*.52+dy*.48;p.x=q.x;p.y=q.y;p.miss=0;
   }
  }
  for(let k=0;k<people.length;k++){
   const p=people[k],dirKey=dir>0?'endSeed':'beginSeed';
   tracks[k][dirKey]={...seeds[k],u:p.x/(w-1),v:p.y/(h-1),y0:p.y0,dx:p.dx,dy:p.dy,ref:p.ref,outline:p.outline,miss:p.miss};
  }
 }
 if(count<tracks.length){
  for(const key of ['beginSeed','endSeed'])tracks[0][key].alternate=tracks[1][key].outline;
  tracks.length=count;
 }
 for(const tr of tracks){
  tr.points.sort((a,b)=>a.t-b.t);tr.trace.sort((a,b)=>a.t-b.t);
  tr.weak=tr.trace.length<3;
  // Suppress flicker only for tiny, bounded dropouts. No bridging through the other corner.
  const other=tracks[1-tracks.indexOf(tr)];
  if(other)other.trace.sort((a,b)=>a.t-b.t);
  for(let i=1;i<tr.trace.length;i++){
   const a=tr.trace[i-1],b=tr.trace[i],dt=b.t-a.t;
   if(!b.gapBefore||dt>.135||Math.hypot(a.x-b.x,a.y-b.y)>tr.init.r*.62)continue;
   if(other&&[a,b].some(p=>{const q=traceAt(other,p.t);return !q||Math.hypot(q.x-p.x,q.y-p.y)<2.2*tr.init.r}))continue;
   b.gapBefore=false;
  }
  // Do not draw over a failed decode or blend across a correction.
  for(let j=1;j<tr.trace.length;j++){
   const p=tr.trace[j],a=tr.trace[j-1];
   if(p.t-a.t>.099||p.fixed&&Math.hypot(a.x-p.x,a.y-p.y)>tr.init.r*1.45)p.gapBefore=true;
  }
  // Symmetric easing preserves the time of the original tap.
  tr.trace=tr.trace.map((pt,i,pts)=>{
   if(!i||i===pts.length-1||pt.gapBefore||pts[i+1].gapBefore||pt.t===frames[anchor].t)return pt;
   if(pt.fixed||pts[i+1].fixed)return pt;
   const prev=pts[i-1],next=pts[i+1];
   return {...pt,x:(prev.x+pt.x*3+next.x)/5,y:(prev.y+pt.y*3+next.y)/5};
  });
 }
 return tracks;
}


// One pass over the pixels serves both corners. Nobody is identified or uploaded.
async function personTracks(valid,frames,w,h,targets,at,fixes=[],progress=null){
 const gen=followPeople(frames,w,h,targets,at,fixes);let last=performance.now();
 while(valid()){
  const next=gen.next();if(next.done)return next.value;
  if(progress&&Number.isFinite(next.value))progress(next.value);
  if(performance.now()-last>11){await new Promise(ok=>setTimeout(ok,0));last=performance.now()}
 }
 return null;
}
function trustedSeed(path,forward){
 const p=forward?path.endSeed:path.beginSeed;
 return p?{...p,t:forward?path.stop:path.begin}:null;
}
function fieldStep(paths,player,duration){
 if(!paths?.length)return null;
 const t=player.currentTime,first=paths[0],last=paths.at(-1);
 const forward=t>=last.stop-(player.paused?.085:3.6)&&duration>last.stop+.035;
 const back=t<first.begin-.032&&first.begin>.03;
 if(!forward&&!back)return null;
 const edge=forward?last:first;
 const seeds=edge.tracks.map(track=>trustedSeed(track,forward));
 if(!seeds[0]||seeds.some(s=>!s))return null;
 // Never promote a wall or the other boxer to a new template at the window boundary.
 const time=forward?edge.stop:edge.begin;
 return {begin:forward?time:Math.max(0,time-8),end:forward?Math.min(duration,time+8):time,seeds,time};
}
function keepDuo(r){
 const d=r.duo;
 if(!d||d.pending||d.adjust!==null||d.halt||!d.blocks.length||r.abort.signal.aborted||review!==r)return;
 const next=fieldStep(d.blocks,r.player,r.duration);
 if(next)readDuo(r,next);
}
function corridor(frames,tracks,w,h){
 const short=Math.min(w,h),scores=[],bursts=[];
 if(short<28||tracks.length<2)return [];
 let run=0,previousOrder=0;
 // Approximate horizontal motion from space/time intensity gradients. Any
 // evidence of an extension and return is only a replay cue, never a vote.
 for(let i=1;i<frames.length;i++){
  const before=frames[i-1],after=frames[i],a=traceAt(tracks[0],after.t),b=traceAt(tracks[1],after.t);
  if(after.t-before.t>.095)run++;
  if(!a||!b||after.t-before.t>.095||after.t<=before.t)continue;
  if(scores.length&&after.t-scores.at(-1).t>.21)run++;
  const span=Math.abs(a.x-b.x),order=Math.sign(b.x-a.x);
  if(order!==previousOrder){run++;previousOrder=order}
  if(span<short*.16||span>short*.95||Math.abs(a.y-b.y)>short*.31){run++;continue}
  const left=Math.max(2,Math.round(Math.min(a.x,b.x)+short*.045)),right=Math.min(w-3,Math.round(Math.max(a.x,b.x)-short*.045));
  const top=Math.max(2,Math.round(Math.min(a.y,b.y)-short*.24)),bottom=Math.min(h-3,Math.round(Math.max(a.y,b.y)+short*.05));
  const mid=(a.x+b.x)*.5,reach=(right-left)*.245;
  const A=before.luma,B=after.luma;
  let total=0,n=0,background=0,m=0,center=0,flow=0,energy=0;
  for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
   if(x>=left&&x<=right&&y>=top&&y<=bottom)continue;
   const j=y*w+x;
   background+=Math.min(120,Math.max(0,Math.abs(B[j]-A[j])-8));m++;
  }
  for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
   const j=y*w+x,dt=B[j]-A[j],v=Math.min(120,Math.max(0,Math.abs(dt)-8));n++;
   if(!v)continue;
   total+=v;
   if(Math.abs(x-mid)<reach)center+=v;
   const dx=B[j+2]+A[j+2]-B[j-2]-A[j-2],dy=B[j+2*w]+A[j+2*w]-B[j-2*w]-A[j-2*w];
   if(Math.abs(dx)>12&&Math.abs(dx)>.7*Math.abs(dy)){
    flow-=Math.sign(dx*dt)*v;
    energy+=v;
   }
  }
  if(n<36||m<20)continue;
  const bg=background/m,val=Math.max(0,total/n-bg*1.15),local=total>0?val*n/total:0;
  scores.push({run,t:after.t,dir:flow/n*local,coherence:Math.abs(flow)/(energy||1),inside:center/n*local,val});
 }
 // Seek a pivot with inward motion followed by opposite motion across
 // several samples. Avoid guessing the boxer or whether a punch landed.
 for(let i=0;i<scores.length;i++){
  const p=scores[i];let pre=0,post=0,mag=0,mid=0,core=0,l=0,r=0;
  for(let j=Math.max(0,i-10);j<=Math.min(scores.length-1,i+10);j++){
   const a=scores[j],dt=a.t-p.t;
   if(a.run!==p.run||Math.abs(dt)>.32)continue;
   const wt=1-Math.abs(dt)*1.25;
   if(dt<=0){pre+=a.dir*wt;if(a.coherence>.27&&Math.abs(a.dir)>.42)l++}
   else{post+=a.dir*wt;if(a.coherence>.27&&Math.abs(a.dir)>.42)r++}
   mid+=a.inside*wt;mag+=Math.abs(a.dir)*wt;core+=a.val*wt;
  }
  if(pre*post>=0||l<2||r<2||mid<3||mid<core*.22||Math.abs(pre-post)<mag*.65||Math.abs(pre)<1.95||Math.abs(post)<1.95)continue;
  const val=Math.sqrt(Math.abs(pre*post))*Math.min(1,mid/7)*(1-.35*Math.abs(pre+post)/mag);
  bursts.push({t:p.t,val,punch:true});
 }
 const peaks=[];
 for(const p of bursts.sort((a,b)=>b.val-a.val)){
  if(peaks.length>=6)break;
  if(peaks.every(v=>Math.abs(v.t-p.t)>.45))peaks.push(p);
 }
 // Retain the original replay option for motion without a reliable pivot.
 const ranked=[...scores].sort((a,b)=>b.val-a.val),base=ranked[Math.floor(ranked.length*.55)]?.val||0;
 for(const p of ranked){
  if(p.val<Math.max(4,base*1.45)||peaks.length>=6)break;
  if(peaks.every(v=>Math.abs(v.t-p.t)>.64))peaks.push({t:p.t,val:p.val});
 }
 return peaks.sort((a,b)=>a.t-b.t);
}

// A jump in decoder time should never require another identity pick. Try
// a fresh decoder at the failing timestamp before reducing the scan length.
async function samplePair(r,opt,signal,report){
 const {begin,end,time}=opt,{w,h}=scanSize(r.player),d=r.duo;
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
 if(!ctx)throw Error('canvas');
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 const N=Math.max(2,Math.ceil((end-begin)*18)),frames=[];
 const stableTime=t=>Math.min(Math.max(0,r.duration-.002),Math.max(0,t));
 const pivot=stableTime(time),step=(end-begin)/N;
 const times=Array.from({length:N+1},(_,j)=>stableTime(begin+step*j));
 // Insert exact timestamps, including previous corrections, rather than rounding them onto another frame.
 const fixes=d.data.fixes.filter(p=>p.t>=begin-.0005&&p.t<=end+.0005);
 const fixed=[pivot,...fixes.map(f=>stableTime(f.t))];
 const order=[...new Set([...times.filter(t=>!fixed.some(a=>Math.abs(t-a)<step*.41)),...fixed])].sort((a,b)=>a-b);
 let probe=null,refresh=0;
 function close(){
  if(!probe)return;
  if(r.scan===probe)r.scan=null;
  probe.pause();probe.removeAttribute('src');probe.load();probe=null;
 }
 async function restart(){
  close();
  if(signal.aborted)throw Error('stop');
  probe=document.createElement('video');r.scan=probe;
  probe.muted=probe.playsInline=true;probe.preload='auto';
  const ready=whenVideo(probe,'loadeddata',signal,9500);
  probe.src=r.url;probe.load();await ready;
 }
 async function decode(t){
  if(signal.aborted)throw Error('stop');
  if(!probe)await restart();
  if(Math.abs(probe.currentTime-t)>.0001||probe.seeking){
   const load=whenVideo(probe,'seeked',signal,4600);probe.currentTime=t;await load;
  }
  if(signal.aborted)throw Error('stop');
  if(probe.readyState<2||!probe.videoWidth||probe.error||Math.abs(probe.currentTime-t)>.10)throw Error('frame');
  ctx.drawImage(probe,0,0,w,h);
  const rgb=ctx.getImageData(0,0,w,h).data;
  return {t,luma:gray(rgb,w),rgb};
 }
 let dropped=0;
 try{
  for(const t of order){
   let frame;
   try{frame=await decode(t)}
   catch(err){
    if(signal.aborted)throw err;
    if(++refresh>3)throw err;
    report(Math.floor(82*frames.length/order.length),true);
    try{await restart();frame=await decode(t)}
    catch(again){
     if(signal.aborted||fixed.includes(t)||t===order[0]||t===order.at(-1)||++dropped>2)throw again;
     // An unreadable isolated sample is a gap, not a made-up coordinate.
     close();continue;
    }
   }
   frames.push(frame);
   if(refresh||frames.length%6===0)report(Math.floor(82*frames.length/order.length),false);
  }
  return {frames,w,h,fixes,anchor:frames.findIndex(f=>f.t===pivot)};
 }finally{close();canvas.width=canvas.height=0}
}
async function readDuo(r,opt){
 if(!(opt.end>opt.begin)||review!==r)return;
 const d=r.duo,seq=++r.job;
 d.percent=0;d.failed=null;d.recover=false;d.halt=false;d.pending=true;
 r.worker?.abort();const ctl=new AbortController(),signal=ctl.signal,abort=()=>ctl.abort();
 r.worker=ctl;r.abort.signal.addEventListener('abort',abort,{once:true});
 const valid=()=>r===review&&r.job===seq&&!signal.aborted;
 const report=(num,recover=false)=>{
  if(!valid())return;
  d.percent=num;d.recover=recover;drawPins(r);
 };
 let block=null,phase='decode';
 try{
  report(0);
  let part;
  try{part=await samplePair(r,opt,signal,report)}
  catch(err){
   if(!valid()||opt.end-opt.begin<3.5)throw err;
   // Retry with a smaller, contiguous piece starting at the same trusted seed.
   const span=Math.max(1.5,(opt.end-opt.begin)*.45);
   opt={...opt,begin:Math.max(opt.begin,opt.time-span),end:Math.min(opt.end,opt.time+span)};
   report(0,true);
   part=await samplePair(r,opt,signal,report);
  }
  if(!valid())return;
  const {frames,w,h,anchor,fixes}=part;
  phase='tracking';report(83);
  const tracks=await personTracks(valid,frames,w,h,opt.seeds,anchor,fixes,v=>report(Math.floor(83+v*16)));
  if(!valid()||!tracks)return;
  for(const tr of tracks){tr.begin=opt.begin;tr.stop=opt.end}
  const peaks=corridor(frames,tracks,w,h);
  block={begin:opt.begin,stop:opt.end,tracks,peaks};
 }catch(err){
  if(valid()){
   d.failed={opt,phase};d.pending=false;d.recover=false;d.halt=true;
   releaseQueued(r,false);drawPins(r);
   refreshSuggestions(r);
  }
  return;
 }finally{
  r.abort.signal.removeEventListener('abort',abort);
  if(r.worker===ctl)r.worker=null;
 }
 if(!valid()||!block)return;
 d.blocks.push(block);d.blocks.sort((a,b)=>a.begin-b.begin);
 d.pending=false;d.percent=0;d.recover=false;
 refreshSuggestions(r);drawPins(r);releaseQueued(r);keepDuo(r);
}
function startDuoAnalysis(r,picks){
 const d=r.duo;d.percent=0;d.hidden=false;d.failed=null;
 const time=picks[0].t,begin=Math.max(0,Math.min(time-2,r.duration-8));
 d.cue=null;d.ignoredCues=null;d.blocks=[];d.picks=picks;d.adjust=null;
 readDuo(r,{begin,end:Math.min(r.duration,begin+8),seeds:picks,time});
}
function getDuoPoint(r,k,t){
 const d=r.duo;
 const edit=d.data.fixes.findLast(f=>f.side===k&&Math.abs(f.t-t)<.017);
 if(edit)return edit;
 for(let i=d.blocks.length-1;i>=0;i--){
  const block=d.blocks[i];
  if(t<block.begin-.035||t>block.stop+.035)continue;
  const tr=block.tracks[k],p=traceAt(tr,t);
  if(p)return {u:p.x/(tr.w-1),v:p.y/(tr.h-1)};
 }
 const seed=d.picks[k];
 return seed&&!seed.miss&&Math.abs(seed.t-t)<.028?seed:null;
}
function drawPins(r){
 if(r!==review||!r.duration)return;
 const d=r.duo,v=r.player,t=displayedTime(r),rect=contentRect(v);
 const ready=d.picks.length===2,adjust=d.adjust!==null;
 const coords=[0,1].map(k=>d.adjust===k?null:getDuoPoint(r,k,t));
 if(coords[0]&&coords[1]&&Math.hypot((coords[0].u-coords[1].u)*rect.w,(coords[0].v-coords[1].v)*rect.h)<Math.min(rect.w,rect.h)*.085)coords.fill(null);
 for(let k=0;k<2;k++){
  const o=el('pin'+k),p=coords[k];o.hidden=!p||!!(d.hidden&&!adjust&&ready);
  if(p){
   const x=p.u*rect.w,y=p.v*rect.h,other=coords[1-k];
   const close=other&&Math.abs(other.u-p.u)*rect.w<46&&Math.abs(other.v-p.v)*rect.h<41;
   o.style.left=rect.x+x+'px';o.style.top=rect.y+y+'px';
   o.style.setProperty('--nudge',Math.round(within(x,20,rect.w-20)-x)+'px');
   o.classList.toggle('compact',!v.paused&&ready&&!adjust);
   o.classList.toggle('below',y<44||!!(close&&(other.v===p.v?k:p.v>other.v)&&y<rect.h-42));
  }
 }
 const missing=coords.map((p,i)=>p?'':corner(i)).filter(Boolean);
 const active=d.blocks.find(b=>b.begin<=t+.001&&t<=b.stop+.001);
 const note=adjust?corner(d.adjust)+'의 몸통을 눌러 주세요.':
   !d.picks[0]?'블루로 정할 사람의 상체를 누르세요.':!d.picks[1]?'레드로 정할 사람의 상체를 누르세요.':
   d.hidden?'위치 표시 숨김':
   !active&&d.failed?(d.failed.phase==='decode'?'구간 읽기 실패':'위치 계산 실패'):
   !active&&d.pending?d.recover?'구간 다시 읽는 중':'위치 확인 중 · '+d.percent+'%':
   !active?'이 구간은 아직 확인 전이에요.':
   missing.length?(missing.length===2?'두 사람':missing[0])+' 위치 불확실 · 표시 보류':
   '두 사람 추적 중';
 if(d.hint!==note){
  const hint=el('duoHint');
  if(note==='두 사람 추적 중')hint.innerHTML='<span class="verifiedHint" aria-label="두 사람 추적 중"><span class="pinLegend color0">블루</span><span class="pinLegend color1">레드</span></span>';
  else hint.textContent=note;
  d.hint=note;
 }
 const retry=el('duoRetry');retry.hidden=!d.failed||adjust;
 if(!retry.hidden){
  const message=d.failed.phase==='decode'?'읽지 못한 구간이 있어요.':'위치 계산을 마치지 못했어요.';
  const label=message+' 선택은 유지돼요.';
  if(retry.firstElementChild.textContent!==label)retry.firstElementChild.textContent=label;
 }
 const toggle=el('duoToggle');
 toggle.hidden=!ready||adjust;
 if(!toggle.hidden){
  const text=d.hidden?'표시 켜기':'표시 끄기';
  if(toggle.textContent!==text)toggle.textContent=text;
 }
 if(active!==d.block&&el('cueDeck'))refreshSuggestions(r);
}
function clickCorner(r,p){
 const d=r.duo,v=r.player,t=displayedTime(r);
 if(d.live&&d.picks.length<2){roomHub(r);return}
 if(!p||!r.duration||v.seeking&&!r.demo){if(v.seeking)tellClip('장면이 바뀌는 중이에요. 잠시 후 눌러 주세요.');return}
 if(d.picks.length===2&&d.adjust===null){if(r.playQueued)releaseQueued(r,false);else v.paused?playVideo():v.pause();return}
 v.pause();loopToggle();el('clipNotice').textContent='';
 const k=d.adjust??d.picks.length,other=getDuoPoint(r,1-k,t);
 if(d.picks.length===1&&Math.abs(t-d.picks[0].t)>.04){
  stepTo(d.picks[0].t);tellClip('처음 선택한 장면으로 돌아왔어요. 레드의 몸통을 눌러 주세요.');return;
 }
 if(k===1&&!other&&d.picks.length===1){
  stepTo(d.picks[0].t);tellClip('처음 선택한 장면에서 레드의 몸통을 누르세요.');return;
 }
 const box=contentRect(v);
 if(other&&Math.hypot((p.u-other.u)*box.w,(p.v-other.v)*box.h)<Math.min(box.w,box.h)*.13){
  tellClip('두 선택이 너무 가까워요. 서로 다른 사람을 눌러 주세요.');return;
 }
 const here={u:p.u,v:p.v,t,size:'auto'};
 if(k===0&&!d.picks.length){d.picks=[here];drawDuo(r);return}
 if(d.picks.length<2){
  const picks=[d.picks[0],{...here,t:d.picks[0].t}];
  d.data.start=picks.map(o=>({u:o.u,v:o.v,t:o.t}));changedBook(r);
  startDuoAnalysis(r,picks);drawDuo(r);return;
 }
 // Manual corrections keep preceding windows and never reassign recorded punches.
 const prevFix=d.data.fixes.findIndex(q=>q.side===k&&Math.abs(q.t-t)<.06);
 if(prevFix<0&&d.data.fixes.length>=500){toast('보정 지점은 500개까지 저장할 수 있어요.');return}
 if(prevFix>=0)d.data.fixes.splice(prevFix,1);
 d.data.fixes.push({u:here.u,v:here.v,t,side:k});d.data.fixes.sort((a,b)=>a.t-b.t);
 changedBook(r);
 const old=d.blocks,keep=old.filter(b=>b.begin<t).map(b=>{
  if(b.stop<=t)return b;
  return {...b,stop:t,peaks:b.peaks.filter(p=>p.t<t),tracks:b.tracks.map(tr=>({...tr,trace:tr.trace.filter(p=>p.t<t)}))};
 });
 const prev=d.picks[1-k],pair=[];
 pair[k]=here;
 const last=old.filter(b=>b.begin<=t).at(-1)?.tracks[1-k];
 const edge=last?.trace?.filter(z=>z.t<=t)?.at(-1);
 const ref=last?.init?.ref;
 pair[1-k]=other?{u:other.u,v:other.v,t,size:'auto',ref}:edge?
  {u:edge.x/(last.w-1),v:edge.y/(last.h-1),t,size:'auto',ref,miss:Math.max(2,Math.round((t-edge.t)*18))}:
  {...(last?.beginSeed||prev),miss:6,t};
 d.picks=pair;d.adjust=null;d.blocks=keep;d.percent=0;d.failed=null;
 if(!old.length||t<old[0].begin||t>old.at(-1).stop+.05){
  startDuoAnalysis(r,d.data.start.map(p=>({...p,size:'auto'})));
 }else if(r.duration-t>.05)readDuo(r,{begin:t,end:Math.min(r.duration,t+8),seeds:pair,time:t});
 else{r.job++;r.worker?.abort();d.pending=false;d.halt=true}
 drawDuo(r);
}
function bindDuo(r){
 const v=r.player,signal=r.abort.signal;
 v.addEventListener('click',e=>{
  const b=v.getBoundingClientRect(),p=filmPoint(contentRect(v),e.clientX-b.left,e.clientY-b.top);
  if(!p){tellClip('검은 여백 안쪽에서 선택하세요.');return}
  clickCorner(r,p);
 },{signal});
 v.addEventListener('keydown',e=>{
  if(['Enter',' '].includes(e.key)){
   e.preventDefault();clickCorner(r,{u:r.duo.picks.length?.68:.32,v:.46});
  }
 },{signal});
 window.addEventListener('resize',()=>drawPins(r),{signal});
 const box=el('duoDock');
 box.addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-act="duoTag"]');
  if(b&&e.isPrimary&&e.button===0)r.press={k:Number(b.dataset.n),time:displayedTime(r),stamp:performance.now(),moving:!v.paused};
 },{signal});
 box.addEventListener('pointercancel',()=>r.press=null,{signal});
}

function contentRect(v){return fitVideo(v.videoWidth,v.videoHeight,v.clientWidth,v.clientHeight)}
function pastPaths(paths,t){
 const before=[];
 for(const path of paths){
  if(path.begin>=t)continue;
  if(path.stop<t){before.push(path);continue}
  const trace=path.trace.filter(x=>x.t<t),points=path.points.filter(x=>x.t<t);
  if(trace.length>=4)before.push({...path,trace,points,stop:t});
 }
 return before;
}
function aimCorrection(r,active){
 r.correcting=active;
 el('fixPick').setAttribute('aria-pressed',String(active));
 el('fixPick').textContent=active?'보정 취소':'위치 보정';
 if(active){
  releaseQueued(r,false);r.player.pause();loopToggle();
  el('pickMessage').textContent='같은 사람을 다시 누르세요. 앞 구간은 유지돼요.';
 }else el('pickMessage').textContent=r.targetHelp||'따라갈 사람의 몸통을 한 번 누르세요.';
}
function pointOnPath(r,t){
 const paths=r.paths||[];
 for(let i=paths.length-1;i>=0;i--){
  const track=paths[i],p=traceAt(track,t);if(p)return {p,track};
 }
 return null;
}
// Continue from a trusted observation in the overlap, never from a predicted location.
function extension(r,t){
 if(!r.target||!r.paths?.length||r.pending||r.stopped)return null;
 const list=r.paths.filter(x=>!x.weak&&x.trace.length>3);
 if(!list.length)return null;
 const last=list.reduce((x,y)=>x.stop>y.stop?x:y),first=list.reduce((x,y)=>x.begin<y.begin?x:y);
 const forward=t>=last.stop-(r.player.paused?.02:2.8)&&last.stop<r.duration-.035;
 const back=t<first.begin-.025&&first.begin>.025;
 if(!forward&&!back)return null;
 const path=forward?last:first;
 const seed=forward?path.trace.at(-1):path.trace[0];
 if((forward?path.stop-seed.t:seed.t-path.begin)>(path.init?.ref ? .12 : 1.55)){
  const edge=forward?path.endSeed:path.beginSeed;
  if(!edge?.ref)return null;
  const at=forward?path.stop:path.begin;
  return {begin:forward?at:Math.max(0,at-8.86),seed:{...edge,t:at}};
 }
 const begin=forward?Math.max(0,seed.t-.12):Math.max(0,seed.t-8.65);
 if(forward&&begin<=path.begin+.05||!forward&&begin>=path.begin-.05)return null;
 return {begin,seed:{u:seed.x/(path.w-1),v:seed.y/(path.h-1),size:r.target.size,t:seed.t}};
}
function carryTarget(r,t){
 if(r!==review||r.correcting)return;
 const next=extension(r,t);if(!next)return;
 const source=r.paths.findLast(p=>p.trace.some(q=>q.t===next.seed.t));
 if(source?.init?.ref)next.seed.ref=source.init.ref;
 if(source){
  const edge=next.begin>=source.begin?source.endSeed:source.beginSeed;
  if(edge?.outline&&!edge.miss){
   next.seed.outline=edge.outline;next.seed.alternate=edge.alternate;
  }
 }
 r.target=next.seed;r.pending=true;
 targetHint(r,'같은 대상을 다음 구간에서도 찾고 있어요.');
 analyse(r,next.begin);
}
function targetMark(r,instant=false){
 const v=r.player,box=el('targetBox');
 if(!box||r!==review)return;
 if(!r.target||!v.videoWidth){box.hidden=true;return}
 const t=displayedTime(r),found=pointOnPath(r,t),track=found?.track,area=contentRect(v);
 const o=found?.p;
 if(r.correcting){box.hidden=true;return}
 if(!r.pending&&r.paths?.length){
  const visible=track||r.paths.findLast(p=>p.begin<=t&&t<=p.stop);
  if(visible&&visible!==r.track)showTargetGraph(r,visible);
 }
 if(!instant&&!o&&!(r.pending&&Math.abs(t-r.target.t)<.05&&!r.paths?.length)){
  box.hidden=true;
  const msg=r.pending?'같은 대상을 찾고 있어요.':r.stopped?'다시 보일 때 몸통을 눌러 주세요.':'위치가 불확실해 표시를 잠시 숨겨요.';
  if(r.targetState!==msg){el('pickMessage').textContent=msg;r.targetState=msg}
  return;
 }
 if(r.targetState!=='active'){r.targetState='active';el('pickMessage').textContent=r.targetHelp||'선택한 부분을 따라가요.'}
 const dims=scanSize(v),w=track?.w||dims.w,h=track?.h||dims.h;
 const at=track?.box||trackingBox(w,h,r.target);
 const x=(o?.x??at.x)+.5,y=(o?.y??at.y)+.5;
 const bw=(2*at.rx+1)/w*area.w,bh=(2*at.ry+1)/h*area.h;
 box.style.width=bw+'px';box.style.height=bh+'px';
 box.style.left=(area.x+x/w*area.w-bw/2)+'px';box.style.top=(area.y+y/h*area.h-bh/2)+'px';
 box.hidden=false;
}
function targetHint(r,text){
 r.targetHelp=text;if(r.correcting)return;r.targetState='active';
 el('pickMessage').textContent=text;
}
function scanSize(v){
 const ratio=v.videoWidth/v.videoHeight;
 return ratio>1?{w:192,h:Math.max(12,Math.round(192/ratio))}:{w:Math.max(12,Math.round(192*ratio)),h:192};
}
function pickSubject(p,at){
 const r=review;if(!r?.duration||!p||!Number.isFinite(p.u+p.v))return;
 const v=r.player;
 v.pause();loopToggle();el('clipNotice').textContent='';
 releaseQueued(r,false);const t=at??displayedTime(r);
 const fix=r.correcting&&r.paths?.length&&t>.1;
 const start=fix?Math.min(t,r.duration-.6):r.frameCache&&t>=r.frameCache.start&&t<=r.frameCache.end?r.frameCache.start:Math.min(Math.max(0,t-2),Math.max(0,r.duration-9));
 r.stopped=false;r.pending=true;r.paths=fix?pastPaths(r.paths,t):[];
 aimCorrection(r,false);
 r.target={u:p.u,v:p.v,size:p.size||r.target?.size||'auto',t};r.track=null;
 targetHint(r,'선택한 부분을 따라가는 중이에요.');
 v.setAttribute('aria-label','영상을 눌러 재생 또는 일시정지. 위치 변경은 위치 보정에서 선택');
 el('targetTools').hidden=false;el('pickAny').hidden=true;
 el('sizePick').textContent='범위 '+({auto:'자동',small:'작게',normal:'보통',large:'넓게'})[r.target.size];
 el('motionTitle').textContent='대상 움직임';
 el('scopeLine').classList.add('picked');
 targetMark(r,true);analyse(r,start);
}
function wholeView(r){
 releaseQueued(r,false);r.player.pause();loopToggle();aimCorrection(r,false);el('clipNotice').textContent='';r.target=null;r.track=null;r.paths=[];r.pending=false;r.stopped=false;targetMark(r);
 targetHint(r,'따라갈 사람의 몸통을 한 번 누르세요.');
 r.player.setAttribute('aria-label','영상에서 분석할 부분 선택. 엔터로 가운데 선택, 방향키로 이동');
 el('targetTools').hidden=true;el('pickAny').hidden=false;
 el('motionTitle').textContent='움직임 구간';
 el('scopeLine').classList.remove('picked');
 analyse(r,r.windowStart);
}
function chooseInFilm(e){
 const r=review;if(!r?.duration)return;
 const v=r.player,b=v.getBoundingClientRect();
 const p=filmPoint(contentRect(v),e.clientX-b.left,e.clientY-b.top);
 if(p&&r.target&&!r.correcting){
  if(r.playQueued)releaseQueued(r,false);else v.paused?playVideo():v.pause();
  return;
 }
 if(!p){tellClip('검은 여백 안쪽의 영상을 눌러 주세요.');return}
 pickSubject(p);
}
function bindSelection(r){
 const v=r.player;
 v.addEventListener('click',chooseInFilm,{signal:r.abort.signal});
 v.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){
   e.preventDefault();
   if(r.target&&!r.correcting){if(r.playQueued)releaseQueued(r,false);else v.paused?playVideo():v.pause()}
   else pickSubject({u:.5,v:.5});return
  }
  if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();
  const current=pointOnPath(r,displayedTime(r)),p=current?.p;
  let u=p?p.x/(current.track.w-1):r.target?.u??.5,vv=p?p.y/(current.track.h-1):r.target?.v??.5;
  u+=e.key==='ArrowRight'?.04:e.key==='ArrowLeft'?-.04:0;
  vv+=e.key==='ArrowUp'?-.04:e.key==='ArrowDown'?.04:0;
  pickSubject({u:Math.max(0,Math.min(1,u)),v:Math.max(0,Math.min(1,vv))});
 },{signal:r.abort.signal});
 const adjust=()=>targetMark(r);window.addEventListener('resize',adjust,{signal:r.abort.signal});
 if(typeof ResizeObserver==='function'){
  const obs=new ResizeObserver(adjust);obs.observe(v);r.abort.signal.addEventListener('abort',()=>obs.disconnect(),{once:true});
 }
}
async function presentTarget(r){
 const data=r.frameCache,target=r.target;
 if(!data||!target)return;
 const {frames,w,h}=data;
 let closest=0;
 for(let i=1;i<frames.length;i++)if(Math.abs(frames[i].t-target.t)<Math.abs(frames[closest].t-target.t))closest=i;
 const job=r.job;
 const valid=()=>r===review&&r.job===job&&!r.abort.signal.aborted;
 const track=r.demo?await followAsync(valid,frames,w,h,target,closest):(await personTracks(valid,frames,w,h,[target],closest))?.[0];
 if(!valid()||!track)return;
 r.pending=false;track.begin=data.start;track.stop=data.end;releaseQueued(r);
 r.track=track;

 const pane=el('motion'),desc=main.querySelector('.analysisColumn>.method');
 if(track.weak||track.trace.length<4){
  r.stopped=true;
  targetHint(r,'위치를 확인할 수 없어 표시를 숨겼어요.');
  pane.innerHTML=para('무늬나 색이 잘 보이는 곳을 다시 선택하세요.','insight');
  desc.textContent='복장과 배경의 색이 비슷하거나 화면에서 사라지면 추적이 어려워요.';
  targetMark(r);return;
 }
 r.paths=r.paths.filter(x=>x.begin!==track.begin);r.paths.push(track);
 showTargetGraph(r,track);
 targetMark(r);
 carryTarget(r,r.player.currentTime);
}
function showTargetGraph(r,track){
 const pane=el('motion'),desc=main.querySelector('.analysisColumn>.method');
 r.track=track;r.clipStart=track.begin;r.clipEnd=track.stop;
 targetHint(r,track.partial?'보일 때 다시 따라가요. 화면을 누르면 재생하거나 멈춰요.':'추적 중 · 화면을 누르면 재생하거나 멈춰요.');
 paintTimeline(r,track.points);
 if(track.partial)pane.insertAdjacentHTML('afterbegin','<p class="partialTrack">불확실한 구간은 비워 뒀어요.</p>');
 desc.textContent=(r.intervals.length?'시간을 누르면 0.5배속으로 반복해요. ':'')+'그래프는 선택한 부분의 움직임을 보여 줘요. 카메라가 흔들리거나 사람이 겹치면 추적이 빗나갈 수 있어요.';
}
async function analyse(r,from=0){
 const id=++r.job,node=el('motion');
 if(r.worker)r.worker.abort();
 const targeted=!!r.target;
 const begin=Math.max(0,Math.min(from,r.duration-.6)),end=Math.min(r.duration,begin+(targeted?9:15));
 r.pending=targeted;
 r.intervals=[];r.windowStart=begin;r.windowEnd=end;r.clipStart=begin;r.clipEnd=end;
 const caption=main.querySelector('.analysisColumn>.method');
 caption.textContent=targeted?'선택한 부분의 움직임만 확인하고 있어요.':'화면 변화가 기준이라 카메라가 흔들려도 표시될 수 있어요.';
 if(targeted&&r.frameCache?.start===begin){await presentTarget(r);return}
 if(targeted)r.frameCache=null;
 if(!targeted&&r.fullCache?.start===begin){paintTimeline(r,r.fullCache.points);return}
 const video=document.createElement('video'),controller=new AbortController();r.worker=controller;
 const signal=controller.signal,abort=()=>controller.abort();r.abort.signal.addEventListener('abort',abort,{once:true});
 r.scan=video;video.muted=true;video.playsInline=true;video.preload='auto';
 const canvas=document.createElement('canvas'),{w,h}=targeted?scanSize(r.player):{w:84,h:60};
 canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 const n=Math.max(4,Math.ceil((end-begin)*(targeted?24:6)));
 node.innerHTML='<div class="processing"><div><i></i></div>'+(targeted?'대상을 따라가고 있어요':'움직임을 확인하고 있어요')+'</div>';
 const progress=node.querySelector('i');
 try{
  const ready=whenVideo(video,'loadeddata',signal,7200);video.src=r.url;video.load();await ready;
  let before=null,points=[],frames=[];
  const nearest=targeted?Math.min(n,Math.max(0,Math.round((r.target.t-begin)*n/(end-begin)))):-1;
  for(let i=0;i<=n;i++){
   if(review!==r||id!==r.job||signal.aborted)return;
   const seek=Math.max(0,Math.min(i===nearest?r.target.t:begin+(end-begin)*i/n+(targeted&&i>0?.003:0),r.duration-.02));
   if(Math.abs(video.currentTime-seek)>.0001){
    const moved=whenVideo(video,'seeked',signal);video.currentTime=seek;await moved;
   }
   ctx.drawImage(video,0,0,w,h);
   const pixels=ctx.getImageData(0,0,w,h).data;
   if(targeted){
    if(!frames.length||seek>frames.at(-1).t+.0005)frames.push({luma:gray(pixels,w),color:tint(pixels),rgb:pixels,t:seek});
   }
   else{if(before)points.push({t:seek,val:diffScore(before,pixels)});before=pixels}
   progress.style.width=Math.round(100*i/n)+'%';
  }
  if(r===review&&id===r.job){
   if(targeted){r.frameCache={start:begin,end,frames,w,h};await presentTarget(r)}
   else{r.fullCache={start:begin,points};paintTimeline(r,points)}
  }
 }catch(e){
  if(r===review&&id===r.job){
   node.innerHTML=para('구간을 읽지 못했어요. 다른 시점에서 다시 시도하세요.','hint');
   if(targeted){r.pending=false;r.stopped=true;releaseQueued(r,false);targetHint(r,'이 구간을 읽지 못했어요. 다시 시도해 주세요.')}
   caption.textContent='이 영상은 재생 속도를 낮춰서 직접 확인할 수 있어요.';
  }
 }finally{
  r.abort.signal.removeEventListener('abort',abort);
  video.removeAttribute('src');video.load();if(r.scan===video)r.scan=null;
 }
}

function precise(t){
 const n=Math.floor(Math.max(0,t)*100+.0001);
 return timeLabel(Math.floor(n/100))+'.'+pad(n%100);
}
function displayedTime(r){
 const v=r.player,now=v.currentTime;
 if(v.seeking||!Number.isFinite(r.presented)||Math.abs(now-r.presented)>.21)return now;
 return r.presented;
}
function markBounds(t,duration,tail=t){
 return {start:Math.max(0,t-1.5),end:Math.min(duration,tail+.65)};
}
function frameBinding(r){
 const v=r.player;let handle;
 const signal=r.abort.signal;
 if(typeof v.requestVideoFrameCallback==='function'){
  const draw=(now,meta)=>{
   if(r!==review||signal.aborted)return;
   if(!v.seeking&&Math.abs(meta.mediaTime-v.currentTime)<.21){
    r.presented=meta.mediaTime;
    if(r.duo)drawPins(r);else if(r.target)targetMark(r);
    if(el('tagTime'))el('tagTime').textContent=precise(meta.mediaTime);
   }
   handle=v.requestVideoFrameCallback(draw);
  };
  handle=v.requestVideoFrameCallback(draw);
  signal.addEventListener('abort',()=>v.cancelVideoFrameCallback?.(handle),{once:true});
 }
 v.addEventListener('seeking',()=>{r.presented=NaN},{signal});
 if(r.duo)return;
 el('tags').addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-act="tag"]');
  if(!b||b.disabled||e.button!==0||!e.isPrimary)return;
  r.press={k:Number(b.dataset.n),time:displayedTime(r),stamp:performance.now(),moving:!v.paused};
 },{signal});
 el('tags').addEventListener('pointercancel',()=>{r.press=null},{signal});
}
function tagInstant(r,k,now){
 const p=r.press;r.press=null;
 const use=p?.k===k&&now-p.stamp<1700;
 const value=use?p.time:displayedTime(r);
 return {t:Math.max(0,Math.min(r.duration,Math.floor(value*1000+.0001)/1000)),moving:use?p.moving:!r.player.paused};
}
function labelEdit(){
 const r=review,m=r.editMark,box=el('markAdjust');
 if(!box)return;
 box.hidden=!m;
 if(!m)return;
 const name=tagNames[m.k];
 el('markName').textContent=name+' · '+precise(m.t);
 el('shiftLeft').disabled=m.t<.0005;el('shiftRight').disabled=m.t>=r.duration-.0005;
 const n=Math.round(Math.min(m.t,1.5)*10)/10;
 el('previewMark').textContent=m.t<1.5?'처음부터 보기':n+'초 전부터 보기';
}
function replayMark(m){
 const r=review,v=r.player;v.pause();
 r.editMark=m;labelEdit();
 loopToggle(m.t,2,markBounds(m.t,r.duration));
 v.currentTime=r.loop.start;r.presented=NaN;setSpeed(.5);
 playVideo();
}
function adjustMark(r,by){
 const m=r.editMark;if(!m)return false;
 const value=Math.max(0,Math.min(r.duration,Math.round((m.t+by)*1000)/1000));
 if(r.marks.some(x=>x!==m&&x.k===m.k&&Math.abs(x.t-value)<.085))return false;
 m.t=value;r.marks.sort((a,b)=>a.t-b.t);
 return true;
}
function drawMarks(){
 const r=review;
 const counts=tagCounts(r.marks).map(({tag,count})=>'<span>'+tag+' <b>'+count+'회</b></span>').join('');
 el('myTags').innerHTML=r.marks.length?'<p class="summaryLine" aria-live="polite">'+counts+'</p>'+patterns(r.marks,true)+'<div class="markList">'+r.marks.map((m,i)=>'<div><button data-act="goMark" data-n="'+i+'">'+icon('play',17)+'<span>'+precise(m.t)+'</span>'+tagNames[m.k]+'</button><button aria-label="'+precise(m.t)+' '+tagNames[m.k]+' 표시 제거" data-act="delMark" data-n="'+i+'">'+icon('cross',19)+'</button></div>').join('')+'</div>':'';
 const slot=el('soloLesson');
 if(slot)slot.innerHTML=reviewLessonCard(r);
 const save=main.querySelector('[data-act=saveNote]');
 if(save){save.disabled=!r.marks.length||!r.dirty;save.textContent=r.saved&&!r.dirty?'표시 저장됨':'표시 저장'}
 labelEdit();syncMarks();
}
function syncMarks(){
 const r=review,t=displayedTime(r);
 el('tagTime').textContent=precise(t);
 el('tags').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(r.marks.some(m=>m.k===i&&Math.abs(m.t-t)<.085))));
}
function loopToggle(mid=null,length=2,bounds=null){
 const r=review,btn=el('repeat');
 if(r.duo?.cue){r.duo.cue=null;refreshSuggestions(r)}
 if(mid===null)r.loop=null;
 else if(bounds)r.loop=bounds;
 else{
  const bounded=r.target&&r.track&&r.intervals?.some(p=>p.t===mid)&&r.clipEnd>r.clipStart;
  const left=bounded?r.clipStart:0,right=bounded?r.clipEnd:r.duration;
  const start=Math.max(left,Math.min(mid-length/2,right-length));
  r.loop={start,end:Math.min(start+length,right)};
 }
 btn.setAttribute('aria-pressed',String(!!r.loop));
 main.querySelectorAll('[data-act="jumpPeak"]').forEach(b=>b.setAttribute('aria-pressed',String(!!r.loop&&!bounds&&r.intervals?.[Number(b.dataset.n)]?.t===mid)));
 el('loopText').textContent=r.loop?precise(r.loop.start)+' – '+precise(r.loop.end)+' 반복 중':'';
}
function releaseQueued(r,play=true){
 if(!r?.playQueued||review!==r)return;
 r.playQueued=false;
 if(el('clipNotice')?.textContent==='처음 위치를 확인한 뒤 재생할게요.')tellClip('');
 refreshPlayback();
 if(play&&document.visibilityState==='visible'&&!dlg.open)playVideo();
}
function refreshPlayback(){
 const r=review;if(!r)return;const v=r.player;
 const b=el('playPause');
 b.setAttribute('aria-label',v.paused?'재생':'일시정지');b.innerHTML=icon(v.paused?'play':'pause',21);
 if(r.duo)drawPins(r);else targetMark(r);
}
function stepTo(t){
 const r=review,v=r.player;el('elapsed').classList.remove('cueTime');
 releaseQueued(r,false);v.pause();loopToggle();v.currentTime=Math.max(0,Math.min(t,r.duration));syncTime();
}
function syncTime(){
 const r=review;if(!r||r.mediaFailed)return;const v=r.player;
 if(!v.paused&&r.loop&&v.currentTime>=r.loop.end-.015){v.currentTime=r.loop.start}
 el('elapsed').textContent=timestamp(v.currentTime);el('scrub').value=v.currentTime;
 if(r.duo){drawPins(r);keepDuo(r);if(el('commentAt'))el('commentAt').textContent=precise(displayedTime(r));return}
 syncMarks();if(r.target){carryTarget(r,v.currentTime);targetMark(r)}
}
function setSpeed(value){
 review.speed=value;review.player.playbackRate=value;
 el('rate').textContent=value+'×';el('rate').setAttribute('aria-label','재생 속도 '+value+'배');
}
// Both review modes share one sound control. Only the visible player can be heard.
function reviewControls(){
 return '<div id="mediaWarning" role="alert" hidden></div><div class="playbar">'+tool('stepLeft','prev','0.1초 뒤로')+
 '<button class="iconbtn" id="playPause" data-act="togglePlay" aria-label="재생">'+icon('play',22)+'</button>'+
 tool('stepRight','next','0.1초 앞으로')+'<span></span>'+
 '<button id="clipSound" class="iconbtn" type="button" data-act="clipSound" aria-label="영상 소리" aria-pressed="true" title="영상 소리 끄기">'+icon('speaker',21)+'</button>'+
 '<button id="rate" data-act="rate" aria-label="재생 속도 1배">1×</button>'+
 '<button id="repeat" data-act="loopClip" aria-label="반복" title="구간 반복" aria-pressed="false">'+icon('cycle',18)+'<span>반복</span></button></div>';
}
// Read only box headers and the media handler, even for files with a very large mdat.
// Return null for incomplete/unknown formats. Never disable sound on a guess.
async function clipAudioTrack(file,signal){
 if(!file?.slice||!Number.isSafeInteger(file.size)||file.size<8)return null;
 let budget=128;
 async function* boxes(start,end){
  while(start<end){
   if(signal.aborted||--budget<0||end-start<8)throw Error('unavailable');
   const head=new DataView(await file.slice(start,Math.min(end,start+16)).arrayBuffer());
   let n=head.getUint32(0),offset=8;
   const kind=head.getUint32(4);
   if(n===1){n=head.getUint32(8)*4294967296+head.getUint32(12);offset=16}
   if(n===0)n=end-start;
   if(n<offset||n>end-start||!Number.isSafeInteger(n))throw Error('size');
   yield {kind,start:start+offset,end:start+n};
   start+=n;
  }
 }
 try{
  for await(const root of boxes(0,file.size)){
   if(root.kind!==0x6d6f6f76)continue; // moov
   let picture=false;
   for await(const track of boxes(root.start,root.end)){
    if(track.kind!==0x7472616b)continue; // trak
    let handler=0;
    for await(const media of boxes(track.start,track.end)){
     if(media.kind!==0x6d646961)continue; // mdia
     for await(const h of boxes(media.start,media.end)){
      if(h.kind!==0x68646c72)continue; // hdlr
      if(h.end-h.start<12||signal.aborted)return null;
      handler=new DataView(await file.slice(h.start+8,h.start+12).arrayBuffer()).getUint32(0);
      break;
     }
     break;
    }
    if(!handler)return null;
    if(handler===0x736f756e)return true; // soun
    if(handler===0x76696465)picture=true; // vide
   }
   return picture?false:null;
  }
 }catch{}
 return null;
}
function syncClipSound(r){
 if(!r||r!==review||r.abort.signal.aborted)return;
 const v=r.player,b=el('clipSound');if(!b||!v)return;
 const silent=r.hasAudio===false&&!v.audioTracks?.length&&!v.webkitAudioDecodedByteCount;
 const on=!v.muted&&v.volume!==0;
 const state=silent?'none':on?'on':'off';
 b.disabled=!r.duration||silent;
 if(b.dataset.sound===state)return;
 b.dataset.sound=state;
 if(silent){
  b.removeAttribute('aria-pressed');
  b.setAttribute('aria-label','소리 없는 영상');b.title='원본 영상에 오디오 트랙이 없어요.';
  b.innerHTML='<span>소리<br>없음</span>';
 }else{
  b.setAttribute('aria-label','영상 소리');b.setAttribute('aria-pressed',String(on));
  b.title=on?'영상 소리 끄기':'영상 소리 켜기';
  b.innerHTML=icon(on?'speaker':'speakerOff',21);
 }
}
function switchClipSound(r){
 const v=r.player;
 if(el('clipSound').disabled)return;
 const enable=v.muted||v.volume===0;
 if(enable&&v.volume===0){try{v.volume=.5}catch{}}
 v.muted=!enable;
 syncClipSound(r);
 if(enable&&v.volume===0)toast('기기 음량을 확인해 주세요.');
}
function bindClipSound(r,listen){
 const v=r.player,signal=r.abort.signal;
 v.defaultMuted=false;v.muted=false;
 const sync=()=>syncClipSound(r);
 listen('volumechange',sync);
 listen('playing',sync);
 listen('loadeddata',sync);
 v.audioTracks?.addEventListener?.('addtrack',sync,{signal});
 if(r.demo)r.hasAudio=false;
 else clipAudioTrack(r.file,signal).then(result=>{
  if(review!==r||signal.aborted)return;
  r.hasAudio=result;sync();
 });
 sync();
}
function playVideo(){
 const r=review;if(!r||!r.duration)return;
 if(r.mediaFailed||r.playQueued)return;
 if(r.duo?.pending&&!r.duo.blocks.length||r.pending&&!r.paths?.length){
  r.playQueued=true;el('playPause').setAttribute('aria-label','재생 대기 취소');
  el('playPause').innerHTML=icon('pause',21);
  tellClip('처음 위치를 확인한 뒤 재생할게요.');return
 }
 if(r.loop&&(r.player.currentTime<r.loop.start||r.player.currentTime>=r.loop.end-.02))r.player.currentTime=r.loop.start;
 r.player.play().catch(e=>{
  if(r!==review||e.name==='AbortError')return;
  refreshPlayback();
  r.playHint=e.name==='NotAllowedError'&&!r.player.muted&&r.hasAudio!==false?
   '소리와 함께 재생하려면 재생 버튼을 한 번 더 눌러 주세요.':'재생을 다시 눌러 주세요.';
  tellClip(r.playHint);
 });
}
function loadReviewUI(){
 const r=review;if(!r){showNotes();return}
 head.hidden=nav.hidden=true;
 const v=el('film');r.player=v;frameBinding(r);
 let frameId=0;const checkLoop=()=>{
  if(review!==r||v.paused)return;
  if(r.target)targetMark(r);
  if(r.duo){drawPins(r);keepDuo(r);if(el('commentAt'))el('commentAt').textContent=precise(displayedTime(r))}else if(!v.requestVideoFrameCallback)el('tagTime').textContent=precise(v.currentTime);
  el('scrub').value=v.currentTime;
  el('elapsed').textContent=timestamp(v.currentTime);
  if(r.loop&&v.currentTime>=r.loop.end-.016){v.currentTime=r.loop.start}
  frameId=requestAnimationFrame(checkLoop);
 };
 const listen=(e,cb)=>v.addEventListener(e,cb,{signal:r.abort.signal});
 const disable=val=>main.querySelectorAll('.playbar button,#pickAny,.chips button,[data-act=scanHere],#scrub').forEach(b=>b.disabled=val);
 disable(true);bindClipSound(r,listen);if(!r.duo)drawMarks();
 const warning=el('mediaWarning');
 let retryTimer;
 const lockFilm=on=>{
  for(const node of main.querySelectorAll('.playbar,.viewFilm,.seek,.loopLine,.duoLine,.duoRetry,#scopeLine,.analysisColumn'))node.inert=on;
  main.querySelector('.watch').classList.toggle('stalled',on);
 };
 const fail=msg=>{
  if(review!==r)return;
  if(!r.mediaReady){releaseReview();render('video');tellClip(msg);return}
  clearTimeout(retryTimer);
  if(!r.mediaFailed){
   r.retryTime=Number.isFinite(v.currentTime)?v.currentTime:0;
   r.retryMuted=v.muted;
  }
  r.mediaFailed=true;r.reloading=false;r.press=null;
  releaseQueued(r,false);v.pause();cancelAnimationFrame(frameId);lockFilm(true);
  warning.hidden=false;
  warning.innerHTML='<b>영상 재생이 멈췄어요</b><p>'+(r.dirty&&!r.demo?'지금까지 작성한 기록은 이 화면에 남아 있어요. 닫기 전에 저장하세요.':'영상을 다시 불러오거나 복기를 닫을 수 있어요.')+'</p>'+
   '<div>'+mini('retryFilm','다시 불러오기','blue')+mini('exitClip',r.dirty&&!r.demo?'저장 또는 닫기':'복기 닫기','blue')+'</div>';
  if(!dlg.open)warning.scrollIntoView({block:'nearest'});
 };
 r.reloadFilm=()=>{
  if(!r.mediaFailed||r.reloading||review!==r)return;
  r.reloading=true;r.presented=NaN;
  warning.innerHTML='<p>같은 영상을 다시 불러오고 있어요.</p>'+mini('exitClip','복기 닫기','blue');
  retryTimer=setTimeout(()=>{if(r.reloading)fail()},12000);
  v.src=r.url;v.load();
 };
 r.abort.signal.addEventListener('abort',()=>clearTimeout(retryTimer),{once:true});
 listen('loadeddata',()=>{
  if(!r.reloading||review!==r||v.readyState<2||!v.videoWidth)return;
  clearTimeout(retryTimer);r.reloading=r.mediaFailed=false;
  v.muted=r.retryMuted;setSpeed(r.speed);v.currentTime=Math.min(r.duration,r.retryTime);
  lockFilm(false);warning.hidden=true;warning.textContent='';
  syncClipSound(r);refreshPlayback();syncTime();toast('영상을 다시 열었어요.');
 });
 const ready=()=>{
  if(r.duration||!Number.isFinite(v.duration)||v.duration<=0||v.readyState<1)return;
  r.duration=v.duration;
  if(v.duration<.6||!v.videoWidth)return fail('0.6초 이상이고 화면이 있는 영상을 골라 주세요.');
  r.mediaReady=true;el('length').textContent=timestamp(r.duration);el('scrub').max=r.duration;
  if(r.duo){v.classList.toggle('tall',v.videoHeight>v.videoWidth);disable(false);syncClipSound(r);setSpeed(.5);drawDuo(r);prepBook(r);return}
  main.querySelector('[data-act=scanHere]').hidden=r.duration<=15;
  disable(false);syncClipSound(r);analyse(r,0);
 };
 listen('error',()=>fail('이 브라우저에서 재생할 수 없어요. MP4 형식의 다른 영상을 골라 주세요.'));
 listen('loadedmetadata',ready);listen('loadeddata',ready);listen('durationchange',ready);
 listen('play',()=>{el('elapsed').classList.remove('cueTime');if(r.playHint&&el('clipNotice')?.textContent===r.playHint)tellClip('');r.playHint='';refreshPlayback();cancelAnimationFrame(frameId);frameId=requestAnimationFrame(checkLoop)});listen('pause',refreshPlayback);
 listen('timeupdate',syncTime);listen('seeked',syncTime);
 listen('ended',()=>{if(!r.mediaFailed&&r.loop){v.currentTime=r.loop.start;playVideo()}});
 if(r.duo)bindDuo(r);else bindSelection(r);
 const input=el('scrub');input.addEventListener('input',()=>stepTo(+input.value));
 v.src=r.url;v.load();
 setTimeout(()=>{if(review===r&&!r.duration)fail('영상 길이를 읽지 못했어요. 짧은 MP4 영상으로 다시 시도해 주세요.')},14000);
}
function reviewAction(k,b){
 const r=review,n=Number(b.dataset.n),v=r?.player;
 if(r?.duo?.adjust!=null&&['togglePlay','loopClip'].includes(k)){
  r.duo.adjust=null;drawDuo(r);
 }
 if(k==='modePick'&&!r){videoMode=b.dataset.mode;render('video');return true}
 if(r?.duo&&!r.demo&&roomAction(r,k,b))return true;
 if(r?.duo&&k.startsWith('duo')){duoAct(r,k,b);return true}
 if(r?.correcting&&['togglePlay','stepLeft','stepRight','nextSize','goMark','pairMoment','tag','jumpPeak','loopClip','replayMark','scanHere'].includes(k))aimCorrection(r,false);
 if(r&&k==='contrast'){reviewTheme=wantsDark()?'light':'dark';syncReviewTheme();return true}
 if(r&&k==='quitClip'){if(dlg.open)dlg.close();const to=r.destination;releaseReview();render(to||'video');return true}
 if(r&&k==='exitClip'){leaveReview('video');return true}
 if(r&&k==='saveCloseClip'){
  const d=r.duo;
  if(d?saveBook(r,false):saveNote(false)){
   leaveReview(r.destination||'video');toast('이 브라우저에 기록을 저장했어요.');
  }else{
   const txt=d&&!d.data.key?(d.blocked?'이 브라우저에서 영상을 확인할 수 없어 저장할 수 없어요.':'영상 확인 중이에요. 잠시 뒤 다시 시도해 주세요.'):
    d?.resume?'기존 복기를 보호했어요. 새 기록은 파일로 보관해 주세요.':
    d?'저장하지 못했어요. 기록을 파일로 보관하거나 다시 시도해 주세요.':'저장하지 못했어요. 브라우저 저장 공간을 확인하고 다시 시도해 주세요.';
   el('saveProblem').innerHTML='<p>'+txt+'</p>'+(d?.data.key?mini('duoDownload','복기 파일 받기','blue'):'');
  }
  return true;
 }
 if(r&&k==='retryFilm'){r.reloadFilm?.();return true}
 if(k==='reviewLesson'){openReviewLesson(b);return true}
 if(k==='note'){openNote(b.dataset.note);return true}
 if(k==='askErase'){
  dialog('표시 기록을 삭제할까요?',para('선택한 동작과 시간만 지워요. 원본 영상은 그대로예요.','muted')+'<div class="space">'+action('close','취소','alt')+'</div><button class="textbtn centerAct danger" data-act="erase" data-note="'+esc(b.dataset.note)+'">표시 기록 삭제</button>');return true
 }
 if(k==='erase'){
  try{localStorage.setItem(noteKey,JSON.stringify(getNotes().filter(n=>n.id!==b.dataset.note)));dlg.close();showNotes();toast('표시 기록을 삭제했어요.')}catch{dlg.close();toast('삭제하지 못했어요.')}return true
 }
 if(k==='cameraClip'||k==='libraryClip'){const input=el(k);input.value='';input.click();return true}
 if(k==='example'){openClip(sampleClip(),true);return true}
 if(!r||!r.duration)return false;
 const markChanged=()=>{r.dirty=r.saved||r.marks.length>0;drawMarks()};
 const jump=t=>{loopToggle(t);v.currentTime=r.loop.start;setSpeed(.5);playVideo()};
 switch(k){
  case 'clipSound':switchClipSound(r);return true;
  case 'togglePlay':if(r.playQueued)releaseQueued(r,false);else v.paused?playVideo():v.pause();return true;
  case 'rate':setSpeed(r.speed===1?.5:r.speed===.5?.25:1);return true;
  case 'stepLeft':stepTo(v.currentTime-.1);return true;
  case 'stepRight':stepTo(v.currentTime+.1);return true;
  case 'loopClip':if(r.loop)loopToggle();else{loopToggle(v.currentTime);v.currentTime=r.loop.start;playVideo()}return true;
  case 'jumpPeak':if(r.intervals?.[n]){jump(r.intervals[n].t);if(v.getBoundingClientRect().top<0)v.scrollIntoView({block:'center',behavior:'instant'})}return true;
  case 'pickCenter':pickSubject({u:.5,v:.5});return true;
  case 'nextSize':if(r.target){const here=pointOnPath(r,displayedTime(r)),p=here?{...r.target,u:here.p.x/(here.track.w-1),v:here.p.y/(here.track.h-1),t:displayedTime(r)}:r.target;pickSubject({...p,size:({auto:'small',small:'normal',normal:'large',large:'auto'})[p.size]},p.t)}return true;
  case 'fixPick':if(r.target){aimCorrection(r,!r.correcting);targetMark(r)}return true;
  case 'resetPick':wholeView(r);return true;
  case 'scanHere':{
   v.pause();loopToggle();
   if(r.target){
    const point=pointOnPath(r,displayedTime(r));
    if(!point){carryTarget(r,v.currentTime);targetMark(r);return true}
    const {p,track}=point;
    r.target={u:p.x/(track.w-1),v:p.y/(track.h-1),size:r.target.size,t:v.currentTime};
    r.stopped=false;targetHint(r,'여기서부터 같은 대상을 확인해요.');
   }
   analyse(r,v.currentTime);return true
  }
  case 'tag':{
   if(!tagNames[n])return true;
   const {t,moving}=tagInstant(r,n,performance.now());
   v.pause();loopToggle();
   const prior=r.marks.find(m=>m.k===n&&Math.abs(m.t-t)<.085);
   const m=prior||{t,k:n};r.editMark=m;
   if(!prior){r.marks.push(m);r.marks.sort((a,b)=>a.t-b.t);markChanged()}
   else labelEdit();
   if(moving)replayMark(m);else stepTo(m.t);
   return true
  }
  case 'replayMark':if(r.editMark)replayMark(r.editMark);return true;
  case 'pinMark':if(r.editMark)stepTo(r.editMark.t);return true;
  case 'shiftMark':{
   if(!r.editMark)return true;
   if(!adjustMark(r,n*.1)){toast('같은 동작이 이미 표시된 시점이에요.');return true}
   stepTo(r.editMark.t);markChanged();return true
  }
  case 'pairMoment':{
   const pair=patternInfo(r.marks)[Number(b.dataset.i)]?.[1]?.[n];if(!pair)return true;
   loopToggle(pair[0],2,markBounds(pair[0],r.duration,pair[1]));v.currentTime=r.loop.start;setSpeed(.5);playVideo();
   v.scrollIntoView({block:'center',behavior:'instant'});return true;
  }
  case 'goMark':if(r.marks[n]){replayMark(r.marks[n]);v.scrollIntoView({block:'center',behavior:'instant'})}return true;
  case 'delMark':if(r.saved&&r.marks.length===1){toast('저장한 마지막 표시는 영상 분석 목록에서 삭제할 수 있어요.');return true}if(r.editMark===r.marks[n]){r.editMark=null;loopToggle()}r.marks.splice(n,1);markChanged();return true;
  case 'saveNote':saveNote();return true;
  default:return false
 }
}
for(const id of ['cameraClip','libraryClip'])el(id).addEventListener('change',e=>{
 const file=e.target.files?.[0];e.target.value='';if(file)openClip(file);
});

// Never pick a network voice. Retire unfinished calls rather than accumulating a speech queue.
function createRingVoice(env,onUpdate){
 let current=null,timer=null,problem=false,api=null,chosen=null;
 try{api=env.speechSynthesis}catch{}
 let voices=[],key='';
 try{key=env.localStorage.getItem('punch-era:coach-name')||''}catch{}
 const identity=v=>v.voiceURI||v.name;
 const score=v=>(/premium|프리미엄/i.test(v.name)?60:/enhanced|고품질|향상된|natural/i.test(v.name)?40:0)+(v.default?10:0)+(/ko[-_]KR/i.test(v.lang)?2:0);
 function pick(i){
  if(!voices[i])return;
  stop();key=identity(voices[i]);chosen=voices[i];problem=false;
  try{env.localStorage.setItem('punch-era:coach-name',key)}catch{}
  onUpdate?.();
 }
 function refresh(){
  let local=[];
  if(typeof env.SpeechSynthesisUtterance==='function'&&api?.speak&&api.cancel){
   try{local=api.getVoices().filter(v=>v.localService===true&&/^ko(?:[-_]|$)/i.test(v.lang))}catch{}
  }
  const previous=chosen;
  voices=local.sort((a,b)=>score(b)-score(a));
  chosen=voices.find(v=>identity(v)===key)||voices[0]||null;
  if(!chosen&&current)stop();
  if(chosen&&previous?.name!==chosen.name)problem=false;
  if(previous!==chosen)onUpdate?.();
 }
 function stop(){
  if(timer!==null)env.clearTimeout(timer);
  timer=null;
  const task=current;current=null;
  if(task){task.onstart=task.onerror=task.onend=null;try{api.cancel()}catch{}}
 }
 function speak(word,windowMs,fail,trial=false){
  stop();
  if(!chosen||!word||windowMs<490||problem&&!trial)return false;
  if(trial)problem=false;
  const voice=chosen;
  let started=false;
  const retire=()=>{
   stop();problem=true;onUpdate?.();if(!started)fail?.();
  };
  try{
   const u=new env.SpeechSynthesisUtterance(word);
   u.lang=voice.lang;u.voice=voice;u.rate=trial||windowMs>=1500 ? 0.97:windowMs>=950?1.01:1.09;u.pitch=1;u.volume=1;
   current=u;
   u.onend=()=>{if(current!==u)return;current=null;env.clearTimeout(timer);timer=null};
   u.onerror=()=>{if(current===u)retire()};
   const limit=Math.min(trial?10000:3400,Math.max(430,windowMs-45));
   const start=env.performance.now();
   u.onstart=()=>{
    if(current!==u)return;
    const lag=env.performance.now()-start;
    if(lag>=Math.min(limit-240,trial?1800:560)){retire();return}
    started=true;
   };
   timer=env.setTimeout(()=>{if(current===u){if(!started)retire();else stop()}},limit);
   if(api.paused)api.resume?.();
   api.speak(u);return true;
  }catch{stop();problem=true;onUpdate?.();return false}
 }
 try{api?.addEventListener?.('voiceschanged',refresh)}catch{}
 return {refresh,speak,stop,pick,list:()=>voices.map(v=>v.name),index:()=>voices.indexOf(chosen),retry:()=>{problem=false},available:()=>!!chosen,ready:()=>!!chosen&&!problem};
}

// One attempt per uninterrupted stretch of training. A user pause resets it.
function createRoundWake({onChange}={}){
 let state='off', generation=0, held=null;
 const visible=()=>globalThis.document?.visibilityState==='visible';
 function set(next){
  if(next===state)return;
  state=next;
  try{onChange?.(next)}catch{}
 }
 async function release(lock){
  try{if(lock&&!lock.released)await lock.release()}catch{}
 }
 function stop(){
  if(state==='off')return;
  generation++;
  const lock=held;
  held=null;
  set('off');
  release(lock);
 }
 async function acquire(ticket){
  let lock;
  try{
   const api=globalThis.navigator?.wakeLock;
   if(typeof api?.request!=='function'){set('unsupported');return}
   lock=await api.request('screen');
   // Pausing, then resuming can leave two requests completing out of order.
   if(generation!==ticket){if(lock!==held)release(lock);return}
   if(!visible()){stop();release(lock);return}
   if(lock.released){set('released');return}
   lock.addEventListener('release',()=>{
    if(generation!==ticket||held!==lock)return;
    held=null;
    set('released');
   },{once:true});
   held=lock;
   set('on');
  }catch{
   if(lock&&held!==lock)release(lock);
   if(generation===ticket)set(visible()?'denied':'off');
  }
 }
 function sync(want){
  if(!want||!visible())return stop();
  if(state!=='off')return;
  const ticket=++generation;
  set('pending');
  if(ticket===generation)acquire(ticket);
 }
 return {sync,stop,status:()=>state};
}

// Learn the crossing from the live clock. An app opened in the final seconds
// has no prior running sample, so it cannot announce an old warning.
function createRoundWarning(fire){
 let session,round,armed,spent;
 function reset(){session=null;round=-1;armed=false;spent=false}
 reset();
 function sample(clock,sessionId,enabled){
  if(!sessionId||clock?.phase!=='work'||!Number.isFinite(clock.remainingMs)){
   armed=false;return false;
  }
  if(sessionId!==session||round!==clock.done){
   session=sessionId;round=clock.done;armed=spent=false;
  }
  if(spent)return false;
  const live=clock.running&&!clock.error,ms=clock.remainingMs;
  if(ms>10000){armed=!!live;return false}
  // Consume even on a muted, interrupted or missed crossing.
  spent=true;
  if(!armed||!live||!enabled||clock.tone===false||ms<8000)return false;
  try{return fire()!==false}catch{return false}
 }
 return {sample,reset};
}

// Two short, differently tuned hardwood strikes. A single source lets pause
// or mute cancel the second strike as well as the first.
let clapContext=null,clapBuffer=null;
function playClap(ctx,level){
 const noop=()=>{};
 if(ctx?.state!=='running')return noop;
 try{
  if(clapContext!==ctx||!clapBuffer){
   const rate=ctx.sampleRate,buffer=ctx.createBuffer(1,Math.ceil(rate*.30),rate);
   const out=buffer.getChannelData(0);
   let seed=119,peak=0;
   for(let j=0;j<2;j++){
    const offset=Math.round(j*.164*rate),pitch=j?.943:1;
    let lastNoise=0;
    for(let n=0;n<.134*rate;n++){
     const t=n/rate,x=2*Math.PI*t*pitch;
     seed=(Math.imul(seed,1664525)+1013904223)>>>0;
     const noise=seed/2147483648-1;
     const knock=Math.sin(683*x)*Math.exp(-51*t)+.72*Math.sin(1534*x)*Math.exp(-75*t)
       +.48*Math.sin(2564*x)*Math.exp(-109*t)+.26*Math.sin(3985*x)*Math.exp(-154*t);
     const transient=(noise-.72*lastNoise)*Math.exp(-177*t);
     lastNoise=noise;
     const hit=(knock+1.2*transient)*Math.min(1,t/.00048)*Math.min(1,(.134-t)/.008)*(j?.91:1);
     out[offset+n]=hit;peak=Math.max(peak,Math.abs(hit));
    }
   }
   if(!peak)return noop;
   for(let n=0;n<out.length;n++)out[n]*=.92/peak;
   clapBuffer=buffer;clapContext=ctx;
  }
  const src=ctx.createBufferSource(),gain=ctx.createGain();
  src.buffer=clapBuffer;gain.gain.value=[.32,.64,.90][level]??.64;
  src.connect(gain);gain.connect(ctx.destination);
  let active=true;
  src.onended=()=>{active=false;src.disconnect();gain.disconnect()};
  src.start(ctx.currentTime+.005);
  return ()=>{
   if(!active)return;
   active=false;
   try{
    const now=ctx.currentTime;
    gain.gain.setTargetAtTime(0,now,.002);
    src.stop(now+.012);
   }catch{try{gain.disconnect()}catch{}}
  };
 }catch{return noop}
}

// A repeatable cue sheet is derived from the existing session ID. No camera input or performance claims.
const cornerModes=[
 ['flow','연속 훈련','줄 없이 줄넘기 동작, 섀도복싱, 맨몸 운동을 이어서 해요.','layers'],
 ['react','반응 훈련','신호를 듣고 동작을 따라 하세요. ‘멈춤’에는 자세를 유지해요.','pulse'],
 ['rival','가상 상대','‘상대 잽’처럼 공격을 알려 줘요. 혼자 방어를 연습해 보세요.','glove'],
 ['steps','풋워크','한 걸음씩 가볍게 이동하세요. 제자리 신호에선 발을 멈춰요.','road']
];
const cornerWord={
 '상대 잽':'가드 또는 회피','상대 원투':'방어 후 이동','상대 전진':'거리 조절','상대 후퇴':'내 거리 유지','상대 훅':'가드로 방어','상대 페인트':'차분히 기다리기',
 '멈춤':'자세 유지','제자리':'발을 멈추고 균형 잡기','가볍게 걷기':'천천히 호흡 정리',
 '줄넘기 동작':'줄 없이 가볍게','양발 번갈아':'내 속도에 맞추기','자유 섀도':'내 리듬으로','스쿼트':'편한 범위에서 천천히','팔 벌려 걷기':'한 발씩 번갈아'
};
function coachDeck(r,round,session){
 const i=r.route[round],kind=r.coach;
 const pool={
  flow:['줄넘기 동작|양발 번갈아|가볍게 걷기','잽|앞으로 한 걸음|잽 잽|뒤로 한 걸음','잽|원투|원투 가드|잽 잽 원투','슬립|가드|슬립 후 잽','잽|잽 잽|옆으로 이동','자유 섀도|가드|자유 섀도|원투','원투|옆으로 이동|잽 후 이동','잽|천천히 원투|가볍게 잽 잽','스쿼트|팔 벌려 걷기|제자리 걷기'],
  react:['잽|가드|멈춤','잽|슬립|원투|회피','원투|가드|멈춤|슬립|잽','잽|스텝 아웃|원투','가드|옆으로 이동|슬립','멈춤|잽|원투','잽 잽 원투|원투 가드|크로스 훅','원투|잽 잽|잽 가드','슬립|원투|잽 잽|가드|멈춤'],
  rival:['상대 잽|상대 후퇴|상대 전진','상대 잽|상대 원투|상대 페인트','상대 전진|상대 원투|상대 훅|상대 후퇴','상대 잽|상대 후퇴|상대 전진','상대 잽|상대 원투|상대 후퇴','상대 페인트|상대 원투|상대 잽','상대 전진|상대 잽|상대 원투','상대 훅|상대 잽|상대 전진','상대 잽|상대 훅|상대 원투|상대 페인트|상대 전진'],
  steps:['앞으로|뒤로|제자리','왼쪽|오른쪽|제자리','오른쪽|왼쪽|뒤로|앞으로','왼쪽 앞으로|오른쪽 뒤로|오른쪽 앞으로|왼쪽 뒤로','앞으로|제자리|뒤로|왼쪽|오른쪽','앞으로|왼쪽 앞으로|오른쪽 앞으로|뒤로','왼쪽|오른쪽|앞으로|제자리','뒤로|왼쪽 뒤로|오른쪽 뒤로|앞으로','앞으로|뒤로|왼쪽|오른쪽|제자리']
 }[kind][i].split('|');
 let seed=0x811c9dc5;
 for(const ch of session+'|'+r.id+'|'+round)seed=Math.imul(seed^ch.charCodeAt(0),16777619);
 const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 const end=r.work*1000,slow=kind==='flow'&&[0,5,8].includes(i);
 const list=[{at:0,title:r.focus[round],sub:kind==='rival'?'상대의 공격에 대응하세요':'첫 신호를 기다리세요',word:''}];
 for(let at=1550;at<end-(kind==='flow'&&i===8?11000:2350);){
  const options=pool.filter(v=>v!==list.at(-1).title);
  const word=options[Math.floor(random()*options.length)];
  if(!(at> end-11800&&at<end-9500))list.push({at,title:word,word,sub:cornerWord[word]||(kind==='steps'?'한 걸음씩 이동':kind==='flow'?'다음 신호까지 반복':'한 번 하고 가드로 복귀')});
  at+=slow?12500+Math.round(random()*5000):kind==='flow'?5400+Math.round(random()*2900):2600+Math.round(random()*2350);
 }
 if(kind==='flow'&&i===8)list.push({at:end-9000,title:'가볍게 걷기',word:'가볍게 걷기',sub:'천천히 호흡 정리'});
 return list;
}
function activeSignal(deck,ms){
 let i=0;
 while(i+1<deck.length&&deck[i+1].at<=ms)i++;
 return {i,...deck[i],until:deck[i+1]?.at??Infinity};
}

function speechOptions(){
 return '<div class="voicePick" hidden><label for="voiceName">목소리</label><select id="voiceName" aria-label="코치 목소리"></select></div>';
}
function paintPicker(active){
 const box=el('voiceName');if(!box||!dlg.open)return;
 const names=ringSpeech.list();
 box.parentElement.hidden=!active||!names.length;
 const key=JSON.stringify(names);
 if(box.dataset.choices!==key){
  box.replaceChildren(...names.map((name,i)=>new Option(name,String(i))));
  box.dataset.choices=key;
 }
 box.disabled=names.length<2;box.selectedIndex=ringSpeech.index();
}
function editorSpeech(){
 const enabled=comboSetup?.tone&&comboSetup.voice;
 return '<div class="editorSound"><button data-act="listenMove" aria-pressed="'+!!enabled+'">'+icon('speaker',17)+'<span>음성 코치 '+(enabled?'켬':'꺼짐')+'</span></button>'+mini('listenSet','콤보 듣기','blue')+'</div><p class="editorNote" id="listenNote" role="status"></p>';
}
const missingVoice='한국어 음성을 찾지 못했어요. 기기에 한국어 음성을 설치한 뒤 다시 눌러 주세요.';
function editorSay(w){
 const note=el('listenNote');if(!note||!w)return;
 const no=()=>{if(dlg.open&&note.isConnected)note.textContent='음성이 안 들리면 기기 음량과 한국어 음성을 확인하세요.'};
 ringSpeech.refresh();
 if(!ringSpeech.available()){note.textContent=missingVoice;return}
 note.textContent=comboSetup.tone&&comboSetup.voice?'':'미리 듣기 중 · 훈련 구령은 음성 코치를 켜세요.';
 if(!ringSpeech.speak(w,Math.min(9500,1700+w.length*235),no,true))no();
}
function editorListen(k,b){
 if(!el('listenNote')||!dlg.open)return;
 if(k==='listenSet'){editorSay(comboMoves.join(', ')||'잽, 원투, 가드');return}
 const v=!(comboSetup.voice&&comboSetup.tone);
 comboSetup.voice=v;comboSetup.tone=v;
 b.setAttribute('aria-pressed',String(v));b.querySelector('span').textContent='음성 코치 '+(v?'켬':'꺼짐');
 el('listenNote').textContent='';
 if(v)editorSay(comboMoves.at(-1)||'잽, 원투, 가드');
}
function liveSpeak(){
 const f=coachFrame;if(!f?.active||!f.r.moves&&!f.r.coach)return;
 if(app.clock().tone&&f.prefer&&ringSpeech.ready()){
  f.prefer=false;stopSample();paintSensor();return;
 }
 ringSpeech.refresh();ringSpeech.retry();
 if(!ringSpeech.available()){toast(missingVoice);return}
 if(!app.clock().tone){
  unlockAudio();pausingTap=true;
  try{if(!app.setTone()){render('train');return}}finally{pausingTap=false}
 }
 f.prefer=true;
 const toggle=main.querySelector('[data-act="tone"]');
 if(toggle)toggle.outerHTML=bell(app.snapshot());
 paintSensor();
 const c=app.clock();
 if(c.phase==='work'){
  const t=f.r.work*1000-c.remainingMs;
  const sig=f.deck?activeSignal(f.deck,t):null;
  const word=sig?sig.word:stepFor(f.r,c.remainingMs,f.beat).current;
  const ms=Math.min(c.remainingMs,sig?sig.until-t:f.beat-t%f.beat);
  if(word&&ms>=650&&!(c.remainingMs<11000&&c.remainingMs>9600))hintSignal(f,c,word,ms,true);
 }
}
function liveLabel(){
 const b=el('liveCoach');if(!b)return;
 const f=coachFrame,active=!!(app.clock().tone&&f?.prefer&&ringSpeech.ready());
 b.textContent=active?'음성 켜짐':'음성 켜기';
 b.setAttribute('aria-pressed',String(active));
}
document.addEventListener('change',e=>{
 if(e.target.id!=='voiceName'||!dlg.open)return;
 const i=e.target.selectedIndex;ringSpeech.pick(i);chooseAudio(2);
});

function cuePref(k,otherwise=true){
 try{const val=localStorage.getItem('punch-era:signal:v1:'+k);return val===null?otherwise:val==='1'}catch{return otherwise}
}
function storeCue(k,v){
 try{localStorage.setItem('punch-era:signal:v1:'+k,v?'1':'0');return true}catch{return false}
}
const ringSpeech=createRingVoice(globalThis,()=>{paintAudio();paintSensor()});
const roundWake=createRoundWake({onChange:()=>paintSensor()});
let wakeChoice=cuePref('hold'),clapChoice=cuePref('clap'),cornerVoice=cuePref('voice');
let stopClap=null,coachFrame=null,practiceDraft=null,previewIndex=0;
const warning=createRoundWarning(()=>{
 if(audio?.state!=='running'||document.visibilityState!=='visible')return false;
 ringSpeech.stop();muteClap();stopClap=playClap(audio,bellLevel);
});
function muteClap(){stopClap?.();stopClap=null}
function stopSample(){
 campStop();
 previewIndex++;ringSpeech.stop();muteClap();
}
function coachSettings(){
 const pref=(id,heading,active,desc,extra='')=>'<div class="cornerSetting"><div class="signalRow"><button class="signalSwitch" data-act="'+id+'" aria-pressed="'+active+'">'+heading+'<i></i></button>'+extra+'</div><p>'+desc+'</p></div>';
 return pref('cornerClap','종료 10초 전',clapChoice,'알림음이 켜져 있으면 각 라운드가 끝나기 전에 두 번 울려요.',mini('cornerHear',icon('play',14)+'듣기','blue'))+
 pref('cornerHold','화면 켜짐 유지',wakeChoice,'지원 기기에서 라운드와 휴식 중 자동 잠금을 막아요. 화면을 벗어나면 훈련이 멈춰요. 로드워크는 잠그면 시간만 계속 재요.');
}
function audioForm(){
 return '<section class="voicePanel"><div class="signalRow"><b>동작 안내</b>'+mini('cornerSample',icon('speaker',17)+'미리 듣기','blue')+'</div>'+
 '<div class="signalChoices" role="group" aria-label="동작 안내">'+['무음','박자음','음성 코치'].map((n,i)=>'<button data-act="cornerAudio" data-i="'+i+'" aria-pressed="false">'+n+'</button>').join('')+'</div>'+speechOptions()+'<p class="signalText" id="signalText" role="status"></p></section>';
}
function currentAudioDraft(){return el('cornerBox')?practiceDraft:el('panel-speed')?draft:null}
function paintAudio(note=''){
 const t=el('signalText'),d=currentAudioDraft();
 if(!t||!d||!dlg.open)return;
 const fast=d.beat===800,voice=ringSpeech.ready();
 const idx=!d.tone?0:d.voice?2:1;
 paintPicker(idx===2);
 dlg.querySelectorAll('[data-act="cornerAudio"]').forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===idx))});
 const text=idx===0?'무음이에요. 구령을 들으려면 음성 코치를 누르세요.':idx===1?'동작이 바뀔 때 짧은 박자음이 울려요.':!ringSpeech.available()?missingVoice+' 지금은 박자음으로 안내해요.':!voice?'박자음으로 전환했어요. 미리 듣기로 음성을 다시 시도하세요.':fast?'짧은 구령만 읽고 긴 동작은 박자음으로 알려요.':'기기의 미디어 음량을 확인하세요. 긴 동작은 박자음으로 바뀔 수 있어요.';
 t.textContent=note||text;
 const bellBtn=el('sheetTone');
 if(bellBtn){
  bellBtn.setAttribute('aria-pressed',String(!!d.tone));
  bellBtn.innerHTML=icon(d.tone?'bell':'silent',18)+'공통 알림음 '+(d.tone?'켜짐':'꺼짐');
 }
}
function chooseAudio(i){
 const d=currentAudioDraft();if(!d||![0,1,2].includes(i))return;
 stopSample();
 if(i===2){ringSpeech.refresh();ringSpeech.retry()}
 d.tone=i!==0;d.voice=i===2;
 paintAudio();
 if(i===2)trySignal(false,true);
}
function trySignal(clap=false,forceVoice=false){
 stopSample();quietBell();
 const n=previewIndex,d=currentAudioDraft();
 unlockAudio();const ctx=audio;
 const playTone=()=>{
  if(previewIndex!==n||!dlg.open||document.visibilityState!=='visible')return;
  if(!ctx||ctx.state!=='running'){if(clap)toast('소리를 재생할 수 없어요.');else paintAudio('재생할 수 없어요. 소리 설정을 확인하세요.');return}
  if(clap)stopClap=playClap(ctx,bellLevel);else play('firstTap');
 };
 const beep=()=>{if(ctx?.state==='running')playTone();else if(audioReady)audioReady.then(playTone,playTone);else playTone()};
 if(clap){beep();return}
 if(!d)return;
 ringSpeech.refresh();
 if((forceVoice||d.voice||!d.tone)&&ringSpeech.available()){
  const word=d.moves?.slice(0,3).join(', ')||({rival:'상대 잽',steps:'왼쪽',react:'가드',flow:'원투, 가드'})[d.mode]||'잽';
  if(ringSpeech.speak(word,5200,()=>{if(previewIndex===n){paintAudio();beep()}},true)){paintAudio('미리 듣기 · '+word+(d.tone?'':' · 현재 무음'));return}
 }
 paintAudio(ringSpeech.ready()?'박자음 미리 듣기':'');beep();
}
function paintSensor(){
 liveLabel();
 const line=el('coachState');if(!line)return;
 const f=coachFrame,tone=app.clock().tone;
 const info=[];
 if(f?.r&&(f.r.moves||f.r.coach)&&f.active){
  const voice=f.prefer&&ringSpeech.ready();
  info.push(!tone?'무음':voice?'음성 코치':f.prefer?'음성 미지원 · 박자음':'박자음');
 }
 const status=roundWake.status();
 if(wakeChoice&&status!=='off'&&status!=='pending')info.push(status==='on'?'화면 켜짐 유지':status==='released'?'화면 유지 해제됨':'자동 잠금 주의');
 line.textContent=info.join(' · ');line.hidden=!info.length;
}

function openCorner(plan){
 if(app.snapshot().state.active)return;
 const last=plan?.coach?plan:lookup(selected);
 const chosen=last?.coach?last:lookup('corner1:flow:10');
 practiceDraft={mode:chosen.coach,minutes:chosen.minutes,tone:app.clock().tone,voice:cornerVoice};
 ringSpeech.refresh();
 const modes=cornerModes.map(([value,name,,ic])=>'<button type="button" data-act="cornerMode" data-mode="'+value+'" aria-pressed="false">'+icon(ic,19)+name+'</button>').join('');
 const times=[5,10,15,30].map(n=>'<button data-act="cornerTime" data-min="'+n+'" aria-pressed="false">'+n+'분</button>').join('');
 dialog('코치 훈련','<div class="planBody" id="cornerBox"><div class="trainModes" role="group" aria-label="훈련 모드">'+modes+'</div>'+
  '<p class="modeHelp" id="modeHelp"></p><div class="signalRow timeHead"><b>총시간</b><small>휴식 포함</small></div>'+
  '<div class="signalChoices timeSet" role="group" aria-label="총시간">'+times+'</div>'+
  '<details class="courseView"><summary><b id="cornerSummary"></b>'+icon('down',18)+'</summary><div id="cornerOrder"></div></details>'+
  audioForm()+'<p class="signalFine">무음 설정은 다른 훈련에도 적용돼요.</p></div>'+
  '<div class="cornerFoot"><p id="coachError" role="alert"></p><div class="sheetBtns">'+action('cornerKeep','홈에 저장','alt')+action('cornerStart',icon('play',18)+'훈련 시작')+'</div></div>');
 updateCorner();
 el('sheetTitle').setAttribute('tabindex','-1');el('sheetTitle').focus({preventScroll:true});
}
function cornerSelected(){
 const d=practiceDraft;
 return d&&lookup('corner1:'+d.mode+':'+d.minutes);
}
function updateCorner(){
 const r=cornerSelected();if(!r||!el('cornerBox'))return;
 const cfg=cornerModes.find(x=>x[0]===r.coach);
 el('modeHelp').textContent=cfg[2];
 el('cornerSummary').textContent=r.rounds+'라운드 · 운동 '+timeLabel(r.work)+' · 휴식 '+r.rest+'초';
 el('cornerOrder').innerHTML=roundRows(r);
 dlg.querySelectorAll('[data-act="cornerMode"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===r.coach)));
 dlg.querySelectorAll('[data-act="cornerTime"]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.min)===r.minutes)));
 el('coachError').textContent='';paintAudio();
}
function cornerAction(k,b,s){
 if(k==='cornerHear'){trySignal(true);return}
 if(k==='cornerClap'||k==='cornerHold'){
  const held=k==='cornerHold',val=held?wakeChoice=!wakeChoice:clapChoice=!clapChoice;
  if(!storeCue(held?'hold':'clap',val))toast('이번 화면에만 적용돼요.');
  b.setAttribute('aria-pressed',String(val));return;
 }
 if(s.state.active||s.error||s.running)return;
 if(k==='cornerAtHome'){openCorner(lookup('corner1:flow:10'));return}
 if(k==='cornerOpen'){openCorner();return}
 if(k==='cornerSample'){trySignal();return}
 if(k==='cornerAudio'){chooseAudio(+b.dataset.i);return}
 if(!practiceDraft||!el('cornerBox')||!dlg.open)return;
 stopSample();
 if(k==='cornerMode'){practiceDraft.mode=b.dataset.mode;updateCorner();return}
 if(k==='cornerTime'){practiceDraft.minutes=+b.dataset.min;updateCorner();return}
 if(!['cornerStart','cornerKeep'].includes(k))return;
 const r=cornerSelected();if(!r)return;
 if(app.refreshStored()||app.snapshot().state.active){render('home');toast('운동 상태가 바뀌었어요. 다시 확인하세요.');return}
 if(practiceDraft.tone!==s.state.tone){
  if(practiceDraft.tone)unlockAudio();else quietBell();
  pausingTap=true;
  try{if(!app.setTone()){render('home');return}}finally{pausingTap=false}
 }
 cornerVoice=practiceDraft.voice;
 const keepMode=storeCue('voice',cornerVoice),saved=setHero(r.id);
 if(k==='cornerStart'){launchPlan(r.id);return}
 render('home');toast(keepMode&&saved?'홈에서 바로 시작할 수 있어요.':'이번 화면에만 적용돼요.');
}
function trainingJumps(){
 return '<div class="trainingJumps"><button data-act="cornerOpen">'+icon('bars',22)+'<b>코치 훈련</b>'+icon('chev',16)+'</button>'+
 '<button data-act="video" aria-label="스파링 · 영상 분석">'+icon('video',21)+'<b>영상 분석</b>'+icon('chev',16)+'</button></div>';
}

function signalMarkup(r){
 return '<div class="follow coachLive"><small id="directionKind"></small><strong id="direction"></strong><span id="directionHint"></span></div>';
}
function syncGuidance(s){
 const a=s.state.active,train=page==='train'&&a&&!s.error&&a.phase!=='road',active=!!train&&s.running&&!preparing;
 const r=train?lookup(a.routine):null;
 const valid=active&&a.phase==='work';
 const live=r&&(r.coach||r.moves);
 const id=a?.id,prior=coachFrame;
 stopSample();campFrame=null;
 if(train&&campIndex(a)>=0){campSync(s,campIndex(a),active);return}
 coachFrame=train?{id,r,active,beat:r.moves?cxLiveBeat(r,a):0,prefer:prior?.id===id?prior.prefer:r.coach?cornerVoice:!!r.moves&&plans.voices?.[r.id]!==false,round:a.done,
  deck:live&&r.coach&&a.phase==='work'?coachDeck(r,a.done,id):null,slot:-1}:null;
 if(a?.phase!=='road')roundWake.sync(!!(wakeChoice&&train&&(active||preparing)));
 if(!a)warning.reset();
 const clock=app.clock();
 if(train)warning.sample(clock,id,false);
 if(valid&&live&&prior?.id===id&&prior.round===a.done&&prior.active&&prior.r.id===r.id&&
   (r.moves||prior.deck))coachFrame.slot=prior.slot;
 if(train&&a.phase==='work'&&!preparing)refreshGuidance(clock,true);
 paintSensor();
}
function stopGuidance(){
 stopSample();roundWake.stop();
 if(coachFrame)coachFrame.active=false;
}
function hintSignal(f,c,word,period,initial){
 if(!word||!c.tone||!c.running||c.error||document.visibilityState!=='visible')return;
 const canTap=()=>coachFrame===f&&f.active&&app.clock().running&&app.clock().tone&&document.visibilityState==='visible';
 const tap=()=>{if(canTap())play(initial?'firstTap':'tap')};
 if(f.prefer&&ringSpeech.ready()&&word.replace(/\s/g,'').length<=(period>=1500?9:period>=950?5:3)){
  if(ringSpeech.speak(word,period,tap))return;
 }
 tap();
}
function refreshGuidance(c,first=false){
 if(campFrame){campUpdate(c);return}
 const f=coachFrame;if(!f||c.phase!=='work'||c.error)return;
 const warnSoon=clapChoice&&c.tone&&c.remainingMs>10000&&c.remainingMs<11100;
 if(warning.sample(c,f.id,clapChoice)){f.warnUntil=c.remainingMs-325;paintSensor()}
 const r=f.r,elapsed=Math.max(0,r.work*1000-c.remainingMs);
 let index,word,until,t0,head;
 if(f.deck){
  const signal=activeSignal(f.deck,elapsed);
  index=signal.i;
  if(first||f.slot!==index){
   el('directionKind').textContent=!index?'이번 라운드':r.coach==='rival'?'상대의 움직임':r.focus[c.done];
   el('direction').textContent=signal.title;
   el('direction').classList.toggle('longMove',signal.title.length>7);
   el('directionHint').textContent=signal.sub;
  }
  word=signal.word;t0=signal.at;until=signal.until;head=true;
 }else if(r.moves){
  index=Math.floor(elapsed/f.beat);t0=index*f.beat;until=t0+f.beat;
  const step=stepFor(r,c.remainingMs,f.beat);
  word=step.idx===r.moves.length?'':step.current;head=!step.idx;
 }else return;
 if(f.slot===index)return;
 // Let the 300 ms clapper finish, but only whilst this word remains the live step.
 // No delayed callback can survive a skipped step, pause, mute or round change.
 if(f.warnUntil&&c.remainingMs>f.warnUntil&&!first&&f.active&&c.tone){f.waiting=index;return}
 f.slot=index;
 if(!f.active||!c.running||!c.tone||!word)return;
 const late=elapsed-t0,period=Math.min(c.remainingMs,until-elapsed);
 if(late>(f.waiting===index?Math.min(480,period*.72):Math.min(430,period*.44))||first&&elapsed>380||period<400)return;

 // Reserve the last part of a cue for the clapper. Never queue speech behind a stale prompt.
 const gap=warnSoon?c.remainingMs-10000:period;
 if(gap<120)return;
 hintSignal(f,c,word,Math.min(gap,period),head);
}
function applyTrainingSound(){
 const clock=app.clock();
 if(!clock.tone){stopSample();if(coachFrame){coachFrame.warnUntil=null;if(coachFrame.waiting!=null)coachFrame.slot=Math.max(coachFrame.slot,coachFrame.waiting)}}
 if(coachFrame)warning.sample(clock,coachFrame.id,false);
 paintSensor();
}

dlg.addEventListener('close',()=>{if(!dlg.open&&page!=='train')stopSample()});
ringSpeech.refresh();
function render(next=page,keep=false){
 const was=page;
 if(was==='video'&&next==='video'&&review&&el('film')){if(dlg.open)dlg.close();return;}
 if(was==='video'&&next!=='video')releaseReview();
 if(was==='gallery')clearGallery();if(was==='studio'&&next!=='studio')clearStudio();
 if(dlg.open)dlg.close();
 page=next;const s=app.snapshot();
 if(s.running)page='train';
 if(page==='train'&&!s.state.active)page=s.recent?'result':'home';
 if(page==='result'&&!s.recent)page='home';
 if(page==='library'&&(s.state.active||s.error))page='home';
 if(page==='detail'&&!currentRow)page='record';
 
 if(!['detail','studio'].includes(page)){currentRow=null;recapOrigin=null}
 if(page!=='train'||s.running||s.error)endPrompt=false;
 layout(s);let html;
 if(page==='library')html=libraryView();
 else if(page==='studio'&&studio)html=studioPage();
 else if(page==='video')html=videoPage();
 else if(page==='train')html=preparing&&s.state.active&&!s.error?preparation(s):timer(s);
 else if(['detail','result'].includes(page))html=result(s);
 else if(page==='record')html=records(s);
 else if(page==='gallery')html=gallery(s);
 else html=home(s);
 html=mcInjection(html,s);
 main.innerHTML=html;
 if(el('moveNow'))updateCue(app.clock());else follow=null;
 syncGuidance(s);gpsSync(s);
 mountCover();
 tickMinute();
 syncReviewTheme();
 if(page==='studio')mountStudio();
 if(page==='gallery')readGallery();
 if(page==='video')loadReviewUI();
 if(!keep){window.scrollTo(0,0);(main.querySelector('h1[tabindex]')||main).focus({preventScroll:true});}
 syncLoop();
}
function focusButton(k){
 (main.querySelector('[data-act="'+k+'"]')||head.querySelector('[data-act="'+k+'"]'))?.focus({preventScroll:true});
}
function syncLoop(){
 if(app.clock().running&&loop===null)loop=setInterval(timerStep,follow?50:150);
 else if(!app.clock().running&&loop!==null){clearInterval(loop);loop=null;}
}
function timerStep(){
 const before=app.clock();if(!before.running)return;
 if(before.phase==='road'){
  gpsPaint();
  const o=el('time');if(o){const t=runTime(before.elapsed);if(o.textContent!==t)o.textContent=t;o.classList.toggle('wideRun',before.elapsed>=3600)}
  return;
 }
 app.tick({visible:document.visibilityState==='visible'});
 const a=app.clock();
 if(!a.running&&a.error)cueEpoch++;
 if(a.running!==before.running||a.phase!==before.phase||a.done!==before.done){
  const wasFocus=document.activeElement?.dataset?.act==='pause';
  const ending=campFrame;
  render('train');
  if(ending&&page==='result'&&!campSilent&&app.snapshot().recent?.id===ending.id)campSay(ending.i===11?'final':'end');
  if(page==='train'&&wasFocus)focusButton(a.error?'retry':a.running?'pause':'run');
  if(page==='train'&&a.running){
   const next=roundPreview(lookup(app.snapshot().state.active.routine),a.done);
   const live=app.snapshot().state.active;
   el('speak').textContent=live?.relay?.lang&&gxReadyTask(live)?gxCue(live): (a.phase==='rest'?'휴식. 다음 '+(a.done+1)+'라운드':(a.done+1)+'라운드 시작')+'. '+next.text;
  }
  return;
 }
 if(follow)updateCue(a);
 refreshGuidance(a);
 if(el('time')){
  const text=timeLabel(a.left);
  if(el('time').textContent!==text){
   el('time').textContent=text;
   const r=lookup(app.snapshot().state.active.routine);
   el('progress').style.width=(1-a.left/(a.phase==='rest'?r.rest:r.work))*100+'%';
  }
 }
}
function lose(){
 quietBell();stopGuidance();
 if(page==='video'){releaseQueued(review,false);el('film')?.pause()}
 if(app.clock().phase==='road'){if(gpsWanted&&document.visibilityState!=='visible')gpsBreak();return}
 if(preparing){stopPrep();render('train')}
 cueEpoch++;if(app.pause('화면이 떠 있는 동안만 시간을 세요. 준비되면 이어서 시작해.'))render('train');
}
function observed(){
 tickMinute();
 if(page==='studio'&&studio?.working)return;
 if(!app.refreshStored()){if(app.clock().phase==='road'){gpsSync(app.snapshot());timerStep()}return}
 cueEpoch++;
 if(page==='studio'||page==='video')return;
 if(page==='result'&&!app.snapshot().recent)render('record');else render(page,true);
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')lose();else observed();});
window.addEventListener('pagehide',()=>{if(gpsWanted)gpsBreak();if(review?.duo?.live)endRoom(review,'연결을 종료했어요.');lose()});window.addEventListener('blur',lose);
window.addEventListener('focus',observed);window.addEventListener('pageshow',observed);
window.addEventListener('storage',e=>{
 if(e.key===eraPrefix+'profile'&&page==='home'&&!dlg.open){render('home',true);return}
 if(e.key===null||e.key==='punch-era-training-v1'||e.key?.startsWith(RECORD_PREFIX))observed()});
dlg.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='freeText'&&!e.isComposing){e.preventDefault();dlg.querySelector('[data-act="addFree"]')?.click()}});
document.addEventListener('change',e=>{if(['take','album'].includes(e.target.id))fromPicker(e.target)});
dlg.addEventListener('click',ev=>{if(ev.target===dlg){const b=dlg.getBoundingClientRect();if(ev.clientX<b.x||ev.clientX>b.right||ev.clientY<b.y||ev.clientY>b.bottom)dlg.close()}});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!dlg.open){if(page==='video'&&review)leaveReview('video');else if(page==='studio')backStudio();else if(page==='detail'){if(recapOrigin)recapAction('recapBack',null,app.snapshot());else render('record')}else if(page==='library')render('home');}});
function finishNow(){
 if(app.finishPartial()){render(app.snapshot().recent?'result':'home');if(page==='home')toast('완료한 라운드가 없어 기록하지 않았어요.');}
 else render();
}
document.addEventListener('click',event=>{
 const b=event.target.closest('button[data-act]');if(!b||b.disabled)return;
 const k=b.dataset.act,s=app.snapshot();
 if(k.startsWith('camp')){campAction(k,b,s);return}
 if(!s.running&&k.startsWith('corner')){cornerAction(k,b,s);return}
 if(!s.running&&dlg.open&&page!=='train'&&!k.startsWith('corner'))stopSample();
 if(k.startsWith('gx')){if(!s.running&&b.isConnected)gxAct(k,b);return}
 if(k.startsWith('cx')){if(!s.running)cxActions(k,b);return}
 if(k.startsWith('myc')){mcHandle(k,b,s);return}
 if(!s.running&&k.startsWith('arc')&&arcAction(k))return;
 if(page==='studio'&&studioPress(k))return;
 if(page==='video'&&reviewAction(k,b))return;
 if((k==='tryBell'||k==='ringLevel')&&!s.running){previewRing(b);return}
 if(k==='gpsChoice'&&dlg.open&&draft&&roadKey(draft.base)){
  gpsDraft=!gpsDraft;b.setAttribute('aria-pressed',String(gpsDraft));b.querySelector('span').textContent=gpsDraft?'켜짐':'꺼짐';return
 }
 if(k==='gpsSwitch'&&s.state.active?.phase==='road'&&!s.error){
  if(gpsWanted){gpsBreak();gpsWanted=null;gpsNotice=''}
  else gpsWanted=s.state.active.id;
  gpsSync(s);return
 }
 if(k==='liveCoach'&&s.running){liveSpeak();return}
 if((k==='listenMove'||k==='listenSet')&&!s.running){editorListen(k,b);return}
 if(k==='roadLap'){markRoadLap(s);return}
 if(k==='endRun'&&s.state.active?.phase==='road'&&!s.error){
  const wasShort=s.elapsed<1;gpsStop();if(gps&&!wasShort)gpsPersist();
  if(s.state.tone)unlockAudio();
  const saved=app.finishRun(),now=app.snapshot();
  render(now.recent?'result':now.state.active?'train':'home');
  if(saved&&wasShort&&!now.recent)toast('1초 미만은 저장하지 않아요.');
  return;
 }
 if(!s.running&&recapAction(k,b,s))return;
 if(!s.running&&k.startsWith('era')){eraAction(k,b,s);return}
 if(!s.running&&mainAction(k,b,s))return;
 if(s.running&&!['pause','tone'].includes(k))return;
 switch(k){
  case 'close':dlg.close();return;
  case 'home':case 'record':case 'video':case 'gallery':cueEpoch++;app.refreshStored();render(k);return;
  case 'prefs':prefs(s);return;
  case 'tone':{
   const inside=dlg.open;
   cueEpoch++;if(!s.state.tone){unlockAudio();ringSpeech.refresh();ringSpeech.retry()}
   if(s.state.tone)quietBell();
   app.setTone();
   const next=app.snapshot();
   if(!next.error&&s.running){
    b.outerHTML=bell(next);applyTrainingSound();focusButton('tone');return;
   }
   render(page,true);
   if(inside&&!next.error){prefs(next);dlg.querySelector('[data-act="tone"]')?.focus();}else focusButton('tone');
   if(!inside&&!next.error)toast('라운드 알림음 '+(next.state.tone?'켜짐':'꺼짐'));
   return;
  }
  case 'prepare':launchPlan(selected);return;
  case 'continue':case 'run':
   if(s.state.tone||campIndex(s.state.active)>=0)unlockAudio();ringSpeech.refresh();ringSpeech.retry();
   app.useTimer(document.visibilityState==='visible');render('train');if(app.clock().running)focusButton('pause');return;
  case 'pause':{
   if(page!=='train'||!s.running||s.error)return;
   quietBell();cueEpoch++;
   // A tap can arrive between a round boundary and the next interval callback.
   // Keep the visibility and long-gap rules. Roadwork has its own wall clock.
   if(s.state.active.phase!=='road'&&document.visibilityState==='visible'&&document.hasFocus?.()!==false){
    pausingTap=true;
    try{app.tick({visible:true})}finally{pausingTap=false}
   }
   // A final round, a long gap or a failed write may have stopped the clock.
   if(app.clock().running)app.pause();
   render('train');
   if(page==='train')focusButton(app.clock().error?'retry':'run');
   return;
  }
  case 'finish':
   if(!s.state.active||s.error)return;
   if(s.state.active.done===0){endPrompt=true;render('train');focusButton('cancel-end');return}
   finishNow();return;
  case 'cancel-end':endPrompt=false;render('train');focusButton('run');return;
  case 'end-now':if(endPrompt){endPrompt=false;finishNow()}return;
  case 'retry':{
   if(!app.retry()){render();focusButton('retry');return;}
   const n=app.snapshot();
   if(n.recent&&n.recent.id!==s.recent?.id)render('result');
   else if(n.state.active)render('train');
   else render('home');
   return;
  }
  
  case 'detail':
   currentRow=s.state.history[Number(b.dataset.idx)];if(currentRow)render('detail');return;
  case 'repeat':if(s.state.active||!currentRow)return;{const base=baseOf(lookup(currentRow.routine));selected=roadKey(base)?'run:'+base:currentRow.routine}render('home');return;
  case 'finishphoto':{
   const row=currentRow||s.recent,input=el('finishImage');
   if(!input||!row||!['result','detail'].includes(page))return;
   input.value='';
   input.onchange=()=>{
    const file=input.files?.[0];input.value='';
    if(file&&el('finishImage')===input&&(currentRow||app.snapshot().recent)?.id===row.id)startStudio(shareData(row),null,file);
   };
   input.click();return;
  }
  case 'storypic':{const r=currentRow||s.recent;if(r)openStudio(shareData(r));return}
  case 'previewcard':if(dlg.open)dlg.close();openStudio(shareData(demoRecord()));return;
  case 'diary':openStudio(null);return;
  case 'shoot':case 'pickphoto':if(dlg.open)dlg.close();requestFile(k);return;
  case 'morePics':galleryMax+=9;renderPhotos();return;
  default:if(k.startsWith('memory-'))openKept(k.slice(7));
 }
});
icons.stop='<rect x="5" y="5" width="14" height="14" rx="2.5" stroke="none" fill="currentColor"/>';

// Two local clips, independently chosen anchor times. All times below are seconds.
function proofWindow(a,b,spanA,spanB){
 const at=[a,b],lengths=[spanA,spanB];
 if(!at.every((v,i)=>Number.isFinite(v)&&v>=0&&Number.isFinite(lengths[i])&&lengths[i]>0&&v<=lengths[i]))return null;
 return {lo:-Math.min(1.5,a,b),hi:Math.min(2,spanA-a,spanB-b)};
}
function proofOffset(range,delta){
 return Math.max(range.lo,Math.min(range.hi,delta));
}
function proofStamp(value){
 const ticks=Math.round(Math.max(0,value)*10);
 return String(Math.floor(ticks/600)).padStart(2,'0')+':'+String(Math.floor(ticks%600/10)).padStart(2,'0')+'.'+ticks%10;
}
let disposeProofCompare=null;
function openProofCompare(title,onReturn){
 disposeProofCompare?.();
 const names=['지난번','이번'];
 const pane=(label,i)=>'<div class="pcSide" data-pc-side="'+i+'">'+
  '<div class="pcName"><b>'+label+'</b><button type="button" data-pc="pick" aria-label="'+label+' 영상 바꾸기" hidden>바꾸기</button></div>'+
  '<input type="file" accept="video/*" aria-label="'+label+' 영상 선택" hidden>'+
  '<div class="pcView"><button type="button" data-pc="add" aria-label="'+label+' 영상 선택">'+icon('plus',25)+'영상 선택</button></div>'+
  '<p class="pcError" role="status" hidden></p>'+
  '<div class="pcSeek" hidden><time>00:00.0</time><input type="range" aria-label="'+label+' 기준 장면" min="0" max="1" step="0.01" value="0">'+
  '<div class="pcNudge"><button type="button" data-pc="minus" aria-label="'+label+' 기준 0.1초 전">−0.1초</button><button type="button" data-pc="plus" aria-label="'+label+' 기준 0.1초 후">+0.1초</button></div></div></div>';
 dialog('두 장면 비교','<div class="pcCompare">'+
  '<p class="pcFocus">'+esc(title||'나의 동작')+'</p>'+
  '<p class="pcHelp">같은 동작이 보이는 순간에 두 영상을 각각 맞춰 보세요.</p>'+
  '<div class="pcGrid">'+names.map(pane).join('')+'</div>'+
  '<div class="pcPair" hidden>'+
  '<button type="button" class="btn" data-pc="play"></button>'+
  '<div class="pcMove"><button type="button" data-pc="earlier" aria-label="함께 0.1초 전">−0.1초</button>'+
  '<button type="button" data-pc="zero" aria-label="두 영상의 기준 장면으로 돌아가기">기준으로</button>'+
  '<button type="button" data-pc="later" aria-label="함께 0.1초 후">+0.1초</button></div>'+
  '<p class="pcNotice" role="status"></p></div>'+
  '<p class="pcHelp pcPrivacy">비교 영상은 무음으로 재생돼요. 이 기기에서만 열고, 창을 닫으면 선택을 해제해요.</p>'+
  '<button type="button" class="textbtn pcBack" data-pc="back">'+icon('back',18)+'돌아가기</button></div>');
 const root=dlg.querySelector('.pcCompare'),find=sel=>root.querySelector(sel);
 const button=k=>find('[data-pc="'+k+'"]'),pair=find('.pcPair'),notice=find('.pcNotice');
 const list=[...root.querySelectorAll('.pcSide')].map((node,i)=>({
  i,node,file:node.querySelector('input[type=file]'),frame:node.querySelector('.pcView'),
  add:node.querySelector('[data-pc="add"]'),pick:node.querySelector('[data-pc="pick"]'),
  info:node.querySelector('.pcError'),tools:node.querySelector('.pcSeek'),
  ruler:node.querySelector('input[type=range]'),time:node.querySelector('time'),
  v:null,url:null,anchor:0,len:0,timeout:0
 }));
 let alive=true,playing=false,seq=0,raf=0,limit=0,offset=0;
 const valid=()=>alive&&dlg.open&&dlg.contains(root);
 const windowOf=()=>proofWindow(list[0].anchor,list[1].anchor,list[0].len,list[1].len);
 const blocked='함께 재생이 어려워요. 아래의 ±0.1초로 두 장면을 함께 넘겨 보세요.';
 function say(s){notice.textContent=s}
 function display(){
  for(const t of list){
   const a=t.anchor;
   t.tools.hidden=!t.len;
   t.time.textContent=proofStamp(a+offset);
   t.ruler.value=String(a);
   t.ruler.setAttribute('aria-valuetext',proofStamp(a));
   t.node.querySelector('[data-pc="minus"]').disabled=a<=.0001;
   t.node.querySelector('[data-pc="plus"]').disabled=a>=t.len-.0001;
  }
  const w=windowOf();pair.hidden=!w;
  if(!w)return;
  button('play').disabled=w.hi-w.lo<.04;
  button('play').innerHTML=playing?icon('pause')+'멈춤':icon('play',19)+'함께 재생 · 0.5배';
  button('zero').textContent=Math.abs(offset)<.05?'기준 장면':(offset>0?'+':'−')+Math.abs(offset).toFixed(1)+'초 · 복귀';
  button('earlier').disabled=offset<=w.lo+.0001;
  button('later').disabled=offset>=w.hi-.0001;
 }
 function halt(){
  playing=false;++seq;
  cancelAnimationFrame(raf);clearTimeout(limit);
  for(const t of list)if(t.v)t.v.pause();
 }
 function position(delta=0){
  halt();
  const w=windowOf();offset=w?proofOffset(w,delta):0;
  for(const t of list)if(t.len)try{t.v.currentTime=t.anchor+offset}catch{say('영상 위치를 바꿀 수 없어요. 다른 영상을 선택해 주세요.')}
  display();
 }
 function resetInfo(){
  const w=windowOf();
  if(!w)return;
  say(w.hi-w.lo<.04?'두 장면을 영상 중간으로 옮겨 보세요.':'기준 장면 앞 최대 1.5초부터 뒤 2초까지 함께 봐요.');
 }
 function release(t){
  clearTimeout(t.timeout);
  const v=t.v;t.v=null;t.len=t.anchor=0;
  if(v){v.pause();v.removeAttribute('src');v.load();v.remove()}
  if(t.url){URL.revokeObjectURL(t.url);t.url=null}
  t.add.hidden=false;t.pick.hidden=true;t.file.value='';
 }
 function report(t,msg){
  release(t);t.info.textContent=msg;t.info.hidden=false;position();
 }
 function select(t,f){
  if(!valid()||!f)return;
  halt();release(t);position();
  if(!f.size||(f.type&&!/^video\//i.test(f.type)&&f.type!=='application/octet-stream'))return report(t,'동영상 파일을 선택해 주세요.');
  const v=document.createElement('video');t.v=v;
  v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload='auto';
  v.setAttribute('playsinline','');v.setAttribute('muted','');v.setAttribute('aria-label',names[t.i]+' 영상');
  t.frame.appendChild(v);t.add.hidden=true;t.pick.hidden=false;
  t.info.textContent='영상을 여는 중…';t.info.hidden=false;
  const current=()=>valid()&&t.v===v;
  const fail=()=>{if(current())report(t,'영상을 열지 못했어요. 재생 가능한 MP4를 골라 주세요.')};
  v.addEventListener('error',fail);
  v.addEventListener('loadedmetadata',()=>{
   if(!current())return;
   if(!(Number.isFinite(v.duration)&&v.duration>.05&&v.videoWidth>0&&v.videoHeight>0))return fail();
   clearTimeout(t.timeout);t.info.hidden=true;
   t.len=Math.max(.01,Math.floor((v.duration-.01)*100)/100);
   t.ruler.max=String(t.len);t.anchor=Math.min(.05,t.len);
   position();resetInfo();
  },{once:true});
  t.timeout=setTimeout(fail,20000);
  try{t.url=URL.createObjectURL(f);v.src=t.url;v.load()}catch{fail()}
 }
 function play(){
  const w=windowOf();
  if(!w||w.hi-w.lo<.04)return;
  if(playing){position(offset);say('지금 멈춘 두 장면을 함께 넘겨 보세요.');return}
  position(w.lo);playing=true;display();
  const token=seq;
  const current=()=>valid()&&seq===token&&playing;
  const fail=()=>{if(current()){position(0);say(blocked)}};
  const [a,b]=list;
  say('두 장면을 함께 재생하고 있어요.');
  limit=setTimeout(fail,Math.ceil((w.hi-w.lo)*2000)+3800);
  const draw=()=>{
   if(!current())return;
   const x=a.v.currentTime-a.anchor,y=b.v.currentTime-b.anchor;
   if(x>=w.hi-.01||y>=w.hi-.01||a.v.ended||b.v.ended){position(0);resetInfo();return}
   if(a.v.paused||b.v.paused)return fail();
   if(Math.abs(x-y)>.10){
    if(!a.v.seeking&&!b.v.seeking){
     const side=x>y?a:b;
     try{side.v.currentTime=side.anchor+proofOffset(w,Math.min(x,y))}catch{return fail()}
    }
   }
   offset=proofOffset(w,Math.min(x,y));
   for(const t of list)t.time.textContent=proofStamp(t.v.currentTime);
   raf=requestAnimationFrame(draw);
  };
  try{
   const starts=list.map(t=>{t.v.muted=true;t.v.playbackRate=.5;return t.v.play()});
   Promise.all(starts).then(()=>{if(current())raf=requestAnimationFrame(draw)},fail);
  }catch{fail()}
 }
 function pause(){
  if(!alive||!playing)return;
  position(offset);resetInfo();
 }
 function hidden(){if(document.visibilityState!=='visible')pause()}
 function leave(){if(valid())dlg.close();dispose()}
 function closed(){if(!valid())dispose()}
 function dispose(){
  if(!alive)return;
  alive=false;halt();observer.disconnect();
  for(const t of list)release(t);
  window.removeEventListener('blur',pause);
  window.removeEventListener('pagehide',leave);
  document.removeEventListener('visibilitychange',hidden);
  dlg.removeEventListener('close',closed);
  if(disposeProofCompare===dispose)disposeProofCompare=null;
 }
 const observer=new MutationObserver(closed);
 observer.observe(dlg,{childList:true,attributes:true,attributeFilter:['open']});
 disposeProofCompare=dispose;
 dlg.addEventListener('close',closed);
 window.addEventListener('blur',pause);
 window.addEventListener('pagehide',leave);
 document.addEventListener('visibilitychange',hidden);
 for(const t of list){
  const pick=()=>{pause();t.file.click()};
  t.pick.addEventListener('click',pick);t.add.addEventListener('click',pick);
  t.file.addEventListener('change',()=>{const f=t.file.files?.[0];t.file.value='';if(f)select(t,f)});
  const set=v=>{if(!t.len||!valid())return;t.anchor=Math.max(0,Math.min(t.len,Math.round(v*100)/100));position();resetInfo()};
  t.ruler.addEventListener('input',()=>set(Number(t.ruler.value)));
  t.node.querySelector('[data-pc="minus"]').addEventListener('click',()=>set(t.anchor-.1));
  t.node.querySelector('[data-pc="plus"]').addEventListener('click',()=>set(t.anchor+.1));
 }
 button('play').addEventListener('click',play);
 button('earlier').addEventListener('click',()=>{position(offset-.1);resetInfo()});
 button('later').addEventListener('click',()=>{position(offset+.1);resetInfo()});
 button('zero').addEventListener('click',()=>{position();resetInfo()});
 button('back').addEventListener('click',()=>{dispose();dlg.close();if(typeof onReturn==='function')onReturn()});
 display();
}

// An invitation can only describe one of these built-in, unmodified plans.
// Neither the text template nor the image renderer receives a user profile or a session.
const ciOptions=['nfJab','nfFoot','nfGuard'];
function ciSuggestedFocus(focus){
 if(ciOptions.includes(focus))return focus;
 const label=typeof focus==='string'?focus:'';
 return /풋워크|발놀림|스텝|이동|발의|거리|footwork/i.test(label)?'nfFoot':/잽|jab/i.test(label)?'nfJab':/가드|회피|디펜스|방어|슬립|블록|guard|defen/i.test(label)?'nfGuard':'nfJab';
}
function ciInvitation(id,lang){
 if(!ciOptions.includes(id)||!['ko','en','ja'].includes(lang))return null;
 const plan=planData(id),pos=ciOptions.indexOf(id);
 if(!plan||plan.rounds!==3||plan.work!==180||plan.rest!==30||plan.moves?.length!==3||plan.total!==600)return null;
 const phrases={
  ko:{start:'같이 3라운드 할래?',titles:ciOptions.map(k=>lookup(k).name),rows:plan.moves,
   timing:['운동 × 3','휴식 × 2','총 시간'],question:'다음엔 뭘 같이 할까?',reply:'원하면 A나 B로 답해 줘.'},
  en:{start:'Three rounds together?',titles:['Jab control','Footwork','Defense'],rows:[
   ['Jab only','Double jab','Jab → Cross → Move'],
   ['Forward and back','Step → Jab','Move → One-two → Exit'],
   ['Guard and move','Slip → Cross','Defend → Counter']][pos],
   timing:['Work × 3','Rest × 2','Total'],question:'What should we train next?',reply:'Reply A or B if you like.'},
  ja:{start:'一緒に3ラウンドどう？',titles:['ジャブ練習','フットワーク','ディフェンス'],rows:[
   ['ジャブを繰り返す','ダブルジャブ','ジャブ → ストレート → 移動'],
   ['前進と後退','ステップ → ジャブ','移動 → ワンツー → 離脱'],
   ['ガードと移動','スリップ → ストレート','防御 → カウンター']][pos],
   timing:['運動 × 3','休憩 × 2','合計'],question:'次は一緒に何をする？',reply:'よければAかBで返信してね。'}
 }[lang];
 const choices=phrases.titles.filter((_,i)=>i!==pos);
 const times=[plan.work,plan.rest,plan.total].map(timeLabel);
 const alt=[phrases.start,phrases.titles[pos],...times.map((v,i)=>phrases.timing[i]+'  '+v),...phrases.rows.map((v,i)=>'R'+(i+1)+'  '+v),phrases.question,'A  '+choices[0],'B  '+choices[1],phrases.reply].join('\n');
 return {lang,id,title:phrases.titles[pos],...phrases,choices,times,alt};
}
function ciPoster(card,art){
 const c=document.createElement('canvas');c.width=1080;c.height=1350;
 const g=c.getContext('2d',{alpha:false}),ink='#0b182f',blue='#1556d9',white='#fff';
 const script=card.lang==='ja'?'"Hiragino Sans","Noto Sans CJK JP","Yu Gothic",sans-serif':'"Apple SD Gothic Neo","Noto Sans CJK KR","Malgun Gothic","Noto Sans CJK JP",Arial,sans-serif';
 const type=(s,x,y,z,col,w,family=script)=>{
  g.fillStyle=col;g.font='700 '+z+'px '+family;
  const size=Math.min(z,Math.floor(w*z/Math.max(1,g.measureText(s).width)));
  if(size<z)g.font='700 '+size+'px '+family;
  g.fillText(s,x,y,w);
 };
 g.fillStyle=white;g.fillRect(0,0,1080,1350);
 g.save();g.beginPath();g.rect(0,0,1080,370);g.clip();
 g.fillStyle=ink;g.fillRect(0,0,1080,370);
 if(art)g.drawImage(art,...coverBox(art.naturalWidth,art.naturalHeight,1080,470,false,.78));
 const shade=g.createLinearGradient(0,0,1080,0);
 shade.addColorStop(0,'rgba(5,11,26,.96)');shade.addColorStop(.57,'rgba(5,11,26,.86)');shade.addColorStop(1,'rgba(5,11,26,.18)');
 g.fillStyle=shade;g.fillRect(0,0,1080,370);drawMark(g,56,33);
 type(card.start,57,198,57,'#c9deff',745);type(card.title,53,318,93,white,725);g.restore();
 card.timing.forEach((word,i)=>{
  const x=58+333*i;
  type(word,x,451,47,'#405371',290);
  type(card.times[i],x-2,553,91,ink,290,'Ring,sans-serif');
 });
 const rule=y=>{g.fillStyle='#d3deed';g.fillRect(58,y,964,3)};
 card.rows.forEach((step,i)=>{
  const y=609+121*i;rule(y);
  drawWord(g,'R'+(i+1),57,y+81,'italic 700 65px Ring,sans-serif',blue);
  type(step,195,y+80,58,ink,835);
 });
 g.fillStyle=blue;g.fillRect(0,984,1080,366);
 type(card.question,55,1074,61,white,964);
 card.choices.forEach((choice,i)=>{
  const x=57+494*i;
  g.fillStyle=white;g.fillRect(x,1123,470,112);
  type(i?'B':'A',x+22,1202,68,blue,70,'Ring,sans-serif');
  type(choice,x+90,1198,50,ink,360);
 });
 type(card.reply,57,1313,46,white,964);
 return c;
}
function openCornerInvite(focusTitle,onReturn,onTrain){
 let id=ciSuggestedFocus(focusTitle),lang='ko',generation=0,disposed=false,busy=false;
 let file=null,blob=null,objectURL=null,observer=null;
 const btn=(key,name)=>'<button type="button" data-ci="'+key+'">'+name+'</button>';
 dialog('함께할 루틴','<section class="ciInvite" aria-label="훈련 초대장">'+
  '<div class="ciTabs" role="group" aria-label="공통 훈련 선택">'+ciOptions.map((k,i)=>btn(k,['잽 컨트롤','풋워크','디펜스'][i])).join('')+'</div>'+
  '<div class="ciTabs ciLang" role="group" aria-label="초대장 언어">'+btn('ko','한국어')+btn('en','<span lang="en">English</span>')+btn('ja','<span lang="ja">日本語</span>')+'</div>'+
  '<div class="ciPreview"><img hidden alt=""><span>초대장을 만들고 있어요.</span></div>'+
  '<p class="ciNotice" role="status" aria-live="polite"></p>'+
  '<div class="ciExports"><button type="button" class="btn" data-ci="save" disabled>'+icon('saveimage',19)+'이미지 저장</button>'+
  '<button type="button" class="btn" data-ci="share" disabled hidden>'+icon('share',19)+'공유</button></div>'+
  (typeof onTrain==='function'?'<button type="button" class="ciTrain" data-ci="train">나도 훈련 설정하기'+icon('chev',18)+'</button>':'')+
  '<details><summary>초대 문구 보기</summary><p class="ciCopy"></p></details></section>');
 const root=dlg.querySelector('.ciInvite'),find=k=>root.querySelector(k),control=k=>find('[data-ci="'+k+'"]');
 const img=find('img'),preview=find('.ciPreview span'),notice=find('.ciNotice'),copy=find('.ciCopy');
 const toolbar=dlg.querySelector('.sheetHead');
 if(typeof onReturn==='function'){
  toolbar.insertAdjacentHTML('afterbegin','<button type="button" class="iconbtn ciBack" data-ci="back" aria-label="이전 화면">'+icon('back',22)+'</button>');
  toolbar.querySelector('.ciBack').addEventListener('click',()=>exit(onReturn));
 }
 const visible=()=>!disposed&&dlg.open&&root.isConnected;
 const clean=()=>{releaseURL(objectURL);objectURL=file=blob=null;img.hidden=true;img.removeAttribute('src')};
 function dispose(){
  if(disposed)return;
  disposed=true;generation++;clean();observer?.disconnect();
  root.removeEventListener('click',clicked);dlg.removeEventListener('close',closed);
 }
 function closed(){if(!dlg.open||!root.isConnected)dispose()}
 function exit(next){
  if(!visible())return;
  dispose();dlg.close();next();
 }
 dlg.addEventListener('close',closed);
 if(typeof MutationObserver==='function'){
  observer=new MutationObserver(()=>{if(!root.isConnected)dispose()});
  observer.observe(dlg,{childList:true});
 }
 function state(){
  const can=nativeAllowed(file);
  control('share').hidden=!can;control('share').disabled=!can||busy;
  control('save').disabled=!blob||busy;control('save').classList.toggle('alt',can);
  root.querySelectorAll('.ciTabs button').forEach(b=>{
   b.setAttribute('aria-pressed',String(b.dataset.ci===id||b.dataset.ci===lang));b.disabled=busy;
  });
  if(control('train'))control('train').disabled=busy;
 }
 async function rebuild(){
  const rev=++generation,card=ciInvitation(id,lang);
  clean();state();notice.textContent='';copy.textContent=card?.alt||'';copy.lang=lang;
  preview.hidden=false;preview.textContent='초대장을 만들고 있어요.';
  if(!card){preview.textContent='기본 훈련 구성이 달라졌어요.';return}
  let canvas;
  try{
   if(!artCache){
    const art=getComputedStyle(document.documentElement).getPropertyValue('--night').trim().slice(4,-1).replace(/^['"]|['"]$/g,'');
    if(art)artCache=imageAt(art).catch(()=>null);
   }
   const picture=await artCache;
   if(document.fonts?.load)await Promise.allSettled([document.fonts.load('italic 700 70px Ring'),document.fonts.load('700 90px Ring')]);
   if(!visible()||rev!==generation)return;
   canvas=ciPoster(card,picture);
   const output=await encodeCanvas(canvas);
   if(!visible()||rev!==generation)return;
   objectURL=URL.createObjectURL(output);blob=output;
   try{file=new File([blob],'PUNCH-ERA-'+id+'-'+lang+'.'+(blob.type==='image/png'?'png':'jpg'),{type:blob.type})}catch{}
   img.lang=lang;img.alt=card.alt;img.src=objectURL;img.hidden=false;preview.hidden=true;
   notice.textContent='훈련 내용만 담겨요. 답장은 메신저에서 받아요.';
   state();
  }catch{
   if(!visible()||rev!==generation)return;
   clean();state();preview.textContent='이미지를 만들 수 없어요.';
   notice.textContent='아래 초대 문구를 복사해서 보내세요.';find('details').open=true;
  }finally{releaseRaster(canvas)}
 }
 async function clicked(e){
  const b=e.target.closest('button[data-ci]');
  if(!visible()||busy||!b||b.disabled)return;
  const key=b.dataset.ci;
  if(ciOptions.includes(key)){if(key!==id){id=key;rebuild()}return}
  if(['ko','en','ja'].includes(key)){if(lang!==key){lang=key;rebuild()}return}
  if(key==='train'&&typeof onTrain==='function'){exit(()=>onTrain(id));return}
  if(!blob)return;
  if(key==='save'){
   const a=document.createElement('a');
   let u;
   try{
    u=URL.createObjectURL(blob);a.href=u;a.download=file?.name||'PUNCH-ERA.'+(blob.type==='image/png'?'png':'jpg');
    root.appendChild(a);a.click();notice.textContent='저장 창이 안 뜨면 이미지를 길게 눌러 보세요.';
   }catch{notice.textContent='이미지를 길게 눌러 저장하세요.'}
   finally{a.remove();if(u)setTimeout(()=>releaseURL(u),60000)}
  }else if(key==='share'){
   if(!nativeAllowed(file)){state();notice.textContent='이미지를 저장한 뒤 공유해 주세요.';return}
   busy=true;state();
   try{
    await navigator.share({files:[file]});
    if(visible())notice.textContent='공유 화면을 닫았어요.';
   }catch(err){if(visible())notice.textContent=err?.name==='AbortError'?'공유를 취소했어요.':'공유가 안 되면 이미지를 저장해 주세요.'}
   finally{busy=false;if(visible())state()}
  }
 }
 root.addEventListener('click',clicked);
 const title=toolbar.querySelector('h2');title.tabIndex=-1;title.focus({preventScroll:true});rebuild();
}

// Athlete's corner. Only explicit self-reports, keyed to existing full workouts.
// Task IDs and question version stay stable. No changes to the timer or training log.
const mcPaths=[
 {key:'jab',title:'잽 후 가드 복귀',short:'잽',tip:'잽을 낸 손이 돌아오는 순간',ask:'잽을 낸 뒤 앞손이 제자리로 돌아왔나요?',invite:'nfJab',steps:['lessonlightc','lessonjaba','nfJab'],extra:['jab','lessonjabb','nfFirst']},
 {key:'step',title:'잽으로 거리 좁히기',short:'진입',tip:'앞발과 잽이 나가는 순간',ask:'잽과 앞발이 내가 정한 박자에 맞았나요?',invite:'nfJab',steps:['lessonrhythma','lessonjabc','lessonpressb'],extra:['rhythm','lessonrhythmb']},
 {key:'exit',title:'원투 후 빠져나오기',short:'이탈',tip:'원투가 끝나고 발을 옮기는 순간',ask:'원투 뒤에 멈추지 않고 빠져나왔나요?',invite:'nfFoot',steps:['lessonlightd','lessoncrossc','nfFoot'],extra:['lessondefendc']},
 {key:'guard',title:'회피 후 균형 잡기',short:'회피',tip:'머리를 피하고 다시 중심을 잡는 순간',ask:'피한 뒤 균형을 다시 잡았나요?',invite:'nfGuard',steps:['lessonslipa','lessonslipc','nfGuard'],extra:['slip','lessonlighte','lessondefendb','nfMove']},
 {key:'hook',title:'훅 후 가드 복귀',short:'훅',tip:'훅 궤적이 끝나고 주먹이 돌아오는 순간',ask:'훅을 친 뒤 손이 가드로 돌아왔나요?',invite:'nfGuard',steps:['lessonhooka','lessonhookc','lessonhooke'],extra:['hook','lessonhookb','lessonhookf','nfHook']},
 {key:'feet',title:'스텝 후 자세 유지',short:'스텝',tip:'마지막 발이 바닥에 닿는 순간',ask:'이동 후에 원래 자세로 멈출 수 있었나요?',invite:'nfFoot',steps:['lessonlightb','lessonguardc','lessonfootc'],extra:['foot','lessonfootb','lessonfoota','lessonpressa']}
];
const mcAnswers=['더 연습할래요','가끔 됐어요','잘 됐어요'];
const mcPrefix='punch-era:personal-corner:v1:';
const mcPath=k=>mcPaths.find(x=>x.key===k);
const mcSource=id=>{const r=lookup(id);return r&&!r.stopwatch&&!r.moves&&!r.coach?baseOf(r):''};
const mcMatch=id=>{const k=mcSource(id);return mcPaths.find(p=>p.steps.includes(k)||p.extra.includes(k))};
const mcFail='내 코너를 저장하지 못했어요. 운동 기록은 그대로예요.';
const mcIso=r=>{const d=new Date(r.date);return d.getFullYear()+'. '+(d.getMonth()+1)+'. '+d.getDate()+'.'};
const mcSeen=new Map();
function mcRead(key){
 try{const value=localStorage.getItem(mcPrefix+key);mcSeen.set(key,value);return value}catch{return undefined}
}
function mcWrite(key,value){
 try{
  const k=mcPrefix+key;
  if(!mcSeen.has(key)||localStorage.getItem(k)!==mcSeen.get(key))return false;
  if(value===null)localStorage.removeItem(k);else localStorage.setItem(k,value);
  mcSeen.set(key,value);return true;
 }catch{return false}
}
function mcCurrent(){return mcPath(mcRead('current'))}
function mcValid(r){
 const rt=lookup(r?.routine);
 return !!(rt&&!rt.stopwatch&&r.result==='full'&&!r.demo&&r.done>0&&r.done===rt.rounds&&typeof r.id==='string'&&r.id.length&&r.id.length<100&&Number.isFinite(Date.parse(r.date))&&mcMatch(r.routine));
}
function mcNoteKey(r){return 'look:'+JSON.stringify([r.id,r.date,mcSource(r.routine)])}
function mcNote(r){
 if(!mcValid(r))return -1;
 const raw=mcRead(mcNoteKey(r));
 if(raw===null)return -1;
 if(!['0','1','2'].includes(raw))return -2;
 return +raw;
}
function mcLog(s,p){
 return s.state.history.filter(r=>mcValid(r)&&mcMatch(r.routine)===p).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
}
function mcSuggestion(p,rows){
 // Completion does not measure skill. Only a positive personal check suggests a variation.
 const last=rows[0],key=last&&mcSource(last.routine),i=p.steps.indexOf(key);
 if(last&&mcNote(last)!==2)return last.routine;
 if(i===-1)return p.steps[0];
 return p.steps[(i+1)%p.steps.length];
}
function mcRecommendation(p,rows){
 const id=mcSuggestion(p,rows);
 return rows[0]?.routine===id?id:mcOption(id).id;
}
function mcCopy(p,row){
 const n=row?mcNote(row):-1;
 if(!row)return p.tip+'을 살펴보세요.';
 if(n===2)return '지난번엔 “잘 됐어요”를 골랐어요. 다른 연습에서도 확인해 볼까요?';
 if(n===1)return '지난번엔 “가끔 됐어요”를 골랐어요. 같은 동작을 다시 살펴보세요.';
 if(n===0)return '다시 해보고 싶었던 동작이에요. 오늘은 '+p.tip+'에 집중해 보세요.';
 return '지난 훈련은 '+esc(lookup(row.routine).name)+'였어요. '+p.tip+'을 살펴보세요.';
}
function mcRow(k,text,sub,ic,more=''){
 return '<button type="button" class="mcRow" data-act="'+k+'" '+more+'><span class="mcIcon">'+icon(ic,21)+'</span><span class="mcType"><b>'+text+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span>'+icon('chev',17)+'</button>';
}
function mcHome(s,record=false){
 const p=mcCurrent(),who=eraPerson(),n=who?.name?.trim();
 const msg=p?p.title:'오늘 연습할 한 가지 고르기';
 const heading=n?n+'의 코너':'내 코너';
 const last=p?mcLog(s,p)[0]:null;
 const hint=last?mcNote(last):-1;
 const prefix=record?'나의 성장 기록':heading;
 const copy=last?(hint>=0?'지난번 · '+mcAnswers[hint]:'지난 훈련 · '+dateShort(last.date)):'';
 return '<div class="mcDoor'+(record?' mcBook':'')+'"><button type="button" data-act="mycHome" aria-label="내 코너 · '+esc(msg)+'"><span class="mcEmblem">'+icon('glove',24)+'</span><span class="mcType"><small>'+esc(prefix)+'</small><b>'+msg+'</b></span>'+icon('chev',18)+'</button>'+
 (p&&!record&&!s.state.active?'<button type="button" class="mcShort" data-act="mycQuick" aria-label="'+esc(msg)+' 훈련 열기">'+icon('play',15)+'연습</button>':'')+
 (record&&copy?'<span class="mcLast">'+copy+'</span>':'')+'</div>';
}
function mcField(r,p){
 const answer=mcNote(r);
 if(answer===-2)return '<p class="hint mcFoot">자가 점검을 불러올 수 없어 운동 기록만 보여 드려요.</p>';
 const label=p.title,choices=mcAnswers.map((t,i)=>'<button data-act="mycRate" data-path="'+p.key+'" data-value="'+i+'" aria-pressed="'+(i===answer)+'">'+(i===answer?icon('mark',15):'')+t+'</button>').join('');
 return '<div class="mcFocusBox"><div class="mcLine"><b>'+label+'</b>'+mini('mycLook','영상 비교'+icon('chev',15),'blue')+'</div><p>'+p.ask+'</p><div class="mcPicks" role="group" aria-label="'+p.ask+'">'+choices+'</div><div class="mcStatus" role="status">'+(answer<0?'선택 사항 · 내가 느낀 점만 남겨요.':'내 코너에 저장됨 · 다시 누르면 해제돼요.')+'</div></div>';
}
function mcFinish(r,s){
 const p=mcMatch(r.routine);
 if(!p||!mcValid(r)||s.error)return '';
 const others=mcLog(s,p).filter(x=>x.id!==r.id&&Date.parse(x.date)<Date.parse(r.date)&&x.routine===r.routine);
 let prior='';
 for(const x of others){
  const n=mcNote(x);
  if(n>=0){prior='<span>같은 훈련 · '+dateShort(x.date)+' “'+mcAnswers[n]+'”</span>';break}
 }
 return '<section class="mcCheck" aria-label="내 운동 돌아보기">'+mcField(r,p)+
  '<button type="button" class="mcMore" data-act="mycFromFinish">'+(prior||'<span>이 기술의 훈련 기록</span>')+'<b>내 코너'+icon('chev',15)+'</b></button></section>';
}
function mcInjection(raw,s){
 // Keep the existing layout, hero, tabs, timer and progress UI intact.
 const before=(marker,add)=>raw.replace(marker,()=>add+marker);
 if(s.error||s.running)return raw;
 if(page==='home'&&!s.state.active)return before('<div class="trainingJumps">',mcHome(s)+gxDoor(s));
 if(page==='record')return before('<div class="pair">',mcHome(s,true));
 if(page==='video'&&!review&&videoMode!=='spar')return before('<div id="clipNotice"',mcRow('mycClip','지난 영상과 비교','기준 장면을 맞춰 두 영상을 함께 봐요.','layers'));
 if(page==='detail'||page==='result'){
  const r=currentRow||s.recent;
  if(r){
   if(campIndex(r)>=0)return raw;
   const block=mcFinish(r,s);
   const answer=block?mcNote(r):-1;
   if(answer>=0&&!s.state.active){
    const id=mcRecommendation(mcMatch(r.routine),[r]),rt=lookup(id);
    // A single follow-up action, consistent with the athlete's choice.
    const next='<button type="button" data-exact="1" data-act="mycPractice" data-id="'+id+'" class="continueBranch mcRepeat"><span>'+(answer===2?'다른 연습':'한 번 더')+'</span><b>'+esc(rt.name)+' · '+durationText(total(rt))+'</b>'+icon('chev',17)+'</button>';
    raw=raw.replace(/<button [^>]*class="continueBranch[^"]*"[^>]*>[\s\S]*?<\/button>/,'');
    return before('<button class="eraFeel"',block+next);
   }
   return before('<button class="eraFeel"',block);
  }
 }
 return raw;
}
const mcAlert='<p id="mcAlert" class="mcAlert" role="alert"></p>';
function mcTell(msg){
 const box=dlg.open?el('mcAlert'):main.querySelector('.mcStatus');
 if(box)box.textContent=msg;else toast(msg);
}
function mcShow(title,html){
 dialog(title,'<section class="mcSheet">'+html+mcAlert+'</section>');
 const h=el('sheetTitle');h.tabIndex=-1;h.focus({preventScroll:true});
}
function mcOption(k){return mcSource(k)===k?(preferred(k)||lookup(k)):lookup(k)}
function mcBio(s){
 const h=s.state.history,who=eraPerson(),name=who?.name?.trim();
 const when=h.length?mcIso(h.reduce((a,b)=>Date.parse(a.date)<Date.parse(b.date)?a:b))+' 첫 기록':'첫 훈련부터 여기에 남아요.';
 return '<button type="button" class="mcBio" data-act="eraProfile" aria-label="내 프로필 보기"><span>MY CORNER</span><strong>'+esc(name||'나의 복싱 이야기')+'</strong><small>'+esc([who?.style,when].filter(Boolean).join(' · '))+'</small>'+icon('chev',19)+'</button>';
}
function mcPractices(key){
 const r=lookup(key);
 return '<button type="button" class="btn mcStart" data-exact="1" data-act="mycPractice" data-id="'+key+'">'+icon('play',17)+esc(r.name)+' · '+durationText(total(r))+'</button>';
}
function mcPathsUI(active){
 return '<p class="mcIntro">어떤 순간을 바꾸고 싶나요?</p><div class="mcChoices">'+mcPaths.map(x=>{
  const r=mcOption(x.steps[0]);
  return '<button data-act="mycChoose" data-path="'+x.key+'" aria-pressed="'+(x===active)+'">'+thumb(r)+'<span class="mcType"><b>'+x.title+'</b><small>'+esc(r.name)+' · '+durationText(total(r))+'</small></span>'+icon(x===active?'mark':'chev',17)+'</button>';
 }).join('')+'</div>';
}
function mcUtilities(){
 return '<div class="mcTools"><button data-act="mycCompare">'+icon('layers',20)+'영상 비교</button><button data-act="mycInvite">'+icon('share',19)+'루틴 카드</button></div>';
}
function mcJournal(s,p,rows,max=3){
 if(!rows.length)return '<p class="mcHint">관련 훈련을 마치면 여기서 지난번의 나와 비교할 수 있어요.</p>';
 const idx=new Map(s.state.history.map((r,i)=>[r,i]));
 const lines=rows.slice(0,max).map(r=>{
  const answer=mcNote(r),o=lookup(r.routine),i=idx.get(r);
  return '<button type="button" class="mcMoment" data-act="mycOpen" data-idx="'+i+'"><span><small>'+mcIso(r)+' '+localClock(new Date(r.date))+'</small><b>'+esc(o.name)+' · '+r.done+'R</b></span><span>'+(answer>=0?mcAnswers[answer]:'기록 보기')+icon('chev',15)+'</span></button>';
 }).join('');
 return '<div class="mcLog">'+lines+'</div>'+(rows.length>max?mini('mycMore','이전 기록 더 보기'+icon('down',17),'blue centerAct'):'');
}
let mcView=null;
function mcHub(want,max=3){
 const s=app.snapshot(),current=mcCurrent(),p=mcPath(want)||current;
 if(s.running||s.error)return;
 const h=s.state.history,rows=p?mcLog(s,p):[];
 mcView={p,max};
 let html='';
 if(!p)html=mcBio(s)+mcUtilities()+mcPathsUI(null);
 else{
  const key=mcRecommendation(p,rows),last=rows[0];
  const change=mini('mycPick','기술 선택'+icon('chev',15),'blue');
  const recap='<p class="mcHint">'+mcCopy(p,last)+'</p>';
  const other=p.steps.filter(k=>k!==mcSource(key));
  html=mcBio(s)+'<div class="mcLine mcHeading"><span>'+ (current===p?'내 과제':'기술 기록')+'</span>'+change+'</div>'+
   '<h3 class="mcTitle">'+p.title+'</h3>'+recap+
   (current===p?'':mini('mycPin',icon('pin',16)+'이 기술에 집중하기','blue'))+
   (s.state.active?action('home','하던 운동 이어가기','alt mcStart'):
    mcPractices(key)+'<details class="mcExtras"><summary>다른 연습 보기'+icon('down',17)+'</summary>'+other.map(k=>mcRow('mycPractice',lookup(k).name,clockLabel(mcOption(k)),'play','data-id="'+mcOption(k).id+'"')).join('')+'</details>')+
   '<div class="mcLine mcHistTitle"><h3>이 기술의 기록</h3>'+mini('mycAll','전체 기록'+icon('chev',15),'blue')+'</div>'+mcJournal(s,p,rows,max);
 }
 if(p)html+=mcUtilities();
 if(!p&&h.length)html+=mini('mycAll','과제별 기록 보기'+icon('chev',17),'centerAct blue');
 html+='<p class="mcFine">내 점검은 이 브라우저에만 남아요. 실력 점수나 순위에는 쓰지 않아요.</p>';
 mcShow('내 코너',gxDoor(s)+html);
 const bio=dlg.querySelector('.mcBio');
 if(bio&&coverURL&&savedCover)paintCover(bio,savedCover,coverURL,bio.clientWidth,bio.clientHeight);
}
function mcPicker(){
 const cur=mcCurrent();
 mcShow('연습할 기술',mcPathsUI(cur)+(cur?mini('mycUnset','과제 선택 해제','centerAct'):'')+mini('mycHome',icon('back',16)+'내 코너','centerAct blue'));
}
function mcBrowse(){
 const s=app.snapshot();
 mcShow('과제별 기록',mcPaths.map(p=>{
  const rows=mcLog(s,p);
  return mcRow('mycTopic',p.title,rows.length?rows.length+'회 완주 · 최근 '+dateShort(rows[0].date):'관련 훈련을 찾아보세요.','book','data-path="'+p.key+'"');
 }).join('')+mini('mycHome',icon('back',16)+'내 코너','centerAct blue'));
}
function mcPoster(id,back){
 const test=app.snapshot();
 openCornerInvite(id,back,!test.state.active&&!test.error?mcPreview:undefined);
}
function mcPreview(id){
 const s=app.snapshot();if(!ciOptions.includes(id)||s.running||s.error||s.state.active){render('home');return}
 const r=lookup(id);
 mcShow('함께할 루틴','<div class="mcLine mcGuide"><h3>'+r.name+'</h3><b>총 10분</b></div>'+para('3분씩 3라운드 · 중간 휴식 30초씩 2번','muted')+roundRows(r)+
  para('초대장과 같은 시간으로 진행해요. 내 기본 설정은 유지돼요.'+(prepFor(r)?' 준비 '+prepFor(r)+'초는 별도예요.':''),'hint')+
  action('mycGoFixed',icon('play',17)+'이대로 시작','mcStart')+mini('mycInviteBack','초대장으로 돌아가기','centerAct blue'));
 mcView={...mcView,fixed:id};
}
function mcPlan(k,exact=false){
 const s=app.snapshot();if(s.running||s.error||s.state.active){render('home');return}
 if(!mcMatch(k))return;
 setUp(exact?k:mcOption(k).id);
}
function mcHandle(k,b,s){
 if(!k.startsWith('myc')||s.running||s.error)return;
 if(app.refreshStored()){render('home');toast('다른 창에서 바뀐 운동을 다시 불러왔어요.');return}
 const back=()=>mcHub(mcView?.p?.key,mcView?.max);
 const focus=(k==='mycQuick'||k==='mycClip')?mcCurrent():null;
 if(k==='mycHome')return mcHub();
 if(k==='mycPick')return mcPicker();
 if(k==='mycTopic'&&mcPath(b.dataset.path))return mcHub(b.dataset.path);
 if(k==='mycAll')return mcBrowse();
 if(k==='mycMore')return mcHub(mcView?.p?.key,Math.min(30000,mcView.max+10));
 if(k==='mycPin'||k==='mycChoose'||k==='mycUnset'){
  const p=k==='mycPin'?mcView?.p:mcPath(b.dataset.path);
  if(!p&&k!=='mycUnset')return;
  if(!mcWrite('current',p?p.key:null))return mcTell(mcFail);
  render(page,true);return mcHub();
 }
 if(k==='mycQuick'&&!focus)return mcHub();
 if(k==='mycQuick'&&focus)return mcPlan(mcRecommendation(focus,mcLog(s,focus)),true);
 if(k==='mycPractice')return mcPlan(b.dataset.id,b.dataset.exact==='1');
 if(k==='mycOpen'){
  const row=s.state.history[+b.dataset.idx];
  if(!mcValid(row))return;
  currentRow=row;recapOrigin=null;render('detail');return;
 }
 if(k==='mycCompare'||k==='mycClip'){
  const p=k==='mycClip'?focus:mcView?.p;
  return openProofCompare(p?p.title+' · '+p.tip:'같은 동작의 지난번과 이번 모습',k==='mycClip'?undefined:back);
 }
 if(k==='mycInvite'||k==='mycInviteBack')return mcPoster(k==='mycInviteBack'?mcView?.fixed:mcView?.p?.invite,back);
 if(k==='mycGoFixed'&&dlg.open&&ciOptions.includes(mcView?.fixed)&&!s.state.active){
  const keep=selected;
  launchPlan(mcView.fixed);selected=keep;return;
 }
 if(page!=='result'&&page!=='detail')return;
 const r=currentRow||s.recent,p=r&&mcMatch(r.routine);
 if(!p||!mcValid(r)||!s.state.history.some(x=>x.id===r.id&&x.date===r.date&&x.routine===r.routine&&full(x)))return;
 if(k==='mycLook')return openProofCompare(p.title+' · '+p.tip);
 if(k==='mycFromFinish')return mcHub(p.key);
 if(k==='mycRate'&&b.dataset.path===p.key&&['0','1','2'].includes(b.dataset.value)){
  const key=mcNoteKey(r),value=b.dataset.value,chosen=mcSeen.get(key)===value;
  if(!mcWrite(key,chosen?null:value))return mcTell(mcFail);
  render(page,true);
  main.querySelector('[data-act="mycRate"][data-value="'+value+'"]')?.focus({preventScroll:true});
  const t=main.querySelector('.mcStatus');if(t)t.textContent=chosen?'선택을 지웠어요. 운동 기록은 그대로예요.':'내 코너에 저장됨 · 다시 누르면 해제돼요.';
 }
}

// Portable workout only. The checksum detects copy errors; it doesn't attest to authorship.
function cxPlan(rounds,work,rest,moves,beat,prep){
 if(![800,1200,2000].includes(beat)||![0,5,10,15].includes(prep)||!validCombo(moves))return null;
 const plan=lookup(getPlanID('combo',rounds,work,rest,moves));
 return plan?.base==='combo'?{...plan,beat,prep}:null;
}
function cxEncode(r){
 const {rounds,work,rest,moves,beat,prep}=r;
 if(!cxPlan(rounds,work,rest,moves,beat,prep))return null;
 const bytes=new TextEncoder().encode(JSON.stringify([rounds,work,rest,moves,beat,prep]));
 let hash=2166136261;
 for(const b of bytes)hash=Math.imul(hash^b,16777619)>>>0;
 const payload=btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 return 'PE1.'+payload+'.'+hash.toString(36).padStart(7,'0');
}
function cxMessage(r){
 return 'PUNCH ERA · '+r.rounds+'R\n'+r.moves.join(' → ')+'\n내 콤보 → 불러오기\n'+cxEncode(r);
}
function cxDecode(input){
 if(typeof input!=='string'||input.length>2048)return null;
 const text=input.trim().replace(/\r\n?/g,'\n'),code=text.split('\n').at(-1);
 const m=/^PE1\.([A-Za-z0-9_-]{1,640})\.[0-9a-z]{7}$/.exec(code);
 if(!m)return null;
 try{
  const raw=atob(m[1].replace(/-/g,'+').replace(/_/g,'/'));
  const fields=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(raw,ch=>ch.charCodeAt(0))));
  if(!Array.isArray(fields)||fields.length!==6)return null;
  const r=cxPlan(...fields);
  return r&&cxEncode(r)===code&&(text===code||text===cxMessage(r))?r:null;
 }catch{return null}
}

// Combo exchange stays local until the user chooses an OS share target, copy or download.
let cxLast=null;
function cxLiveBeat(r,a){
 return [800,1200,2000].includes(a?.comboBeat)?a.comboBeat:beatFor(r.id);
}
function cxFromRow(row){
 if(!row?.comboBeat)return null;
 const r=lookup(row.routine);
 return r?.moves?cxPlan(r.rounds,r.work,r.rest,r.moves,row.comboBeat,row.comboPrep):null;
}
function cxShelf(){
 return '<div class="cxShelf">'+action('newCombo',icon('plus',20)+'콤보 만들기')+action('cxImport',icon('saveimage',19)+'불러오기','alt')+'</div><div id="cxRecent">'+cxRecent()+'</div>';
}
function cxRecent(){
 if(!cxLast)return '';
 return '<div class="cxRecent"><button data-act="cxRecall"><span>최근에 연 콤보</span><b>'+esc(cxLast.moves.join(' → '))+'</b></button>'+tool('cxDismiss','cross','최근 콤보 숨기기')+'</div>';
}
function cxRemember(r){
 cxLast=r;
 if(el('cxRecent'))el('cxRecent').innerHTML=cxRecent();
}
function cxCard(r){
 const seq=r.moves.map((x,i)=>'<li><span>'+pad(i+1)+'</span><strong>'+esc(x)+'</strong></li>').join('');
 return '<section class="cxCard"><div class="cxMeter"><b>'+r.moves.length+'동작</b><i></i><b>'+r.rounds+'라운드</b><span>총 '+durationText(total(r))+'</span></div>'+
 '<ol aria-label="동작 순서">'+seq+'</ol><div class="cxTimes"><span>운동 <b>'+durationText(r.work)+'</b></span>'+
 (r.rounds>1?'<span>휴식 <b>'+(r.rest?durationText(r.rest):'없음')+'</b></span>':'')+
 '<span>간격 <b>'+r.beat/1000+'초</b></span><span>준비 <b>'+(r.prep?r.prep+'초':'없음')+'</b></span></div></section>';
}
function cxSheet(title,html){
 dialog(title,'<div class="cxBody">'+html+'<p id="cxStatus" role="status" aria-live="polite"></p></div>');
 const heading=el('sheetTitle');heading.tabIndex=-1;heading.focus({preventScroll:true});
}
function cxTell(msg,bad=false){
 const t=el('cxStatus');
 if(!t){toast(msg);return}
 t.classList.toggle('cxBad',bad);t.textContent=msg;
 if(msg)t.scrollIntoView({block:'nearest'});
}
function cxOutgoing(id){
 const r=lookup(id);
 if(!r?.moves||!plans.combos.includes(id))return;
 const plan={...r,beat:beatFor(id),prep:prepFor(r)};
 const token=cxEncode(plan);if(!token){toast('이 콤보의 설정을 확인해 주세요.');return}
 const direct=typeof navigator.share==='function';
 cxSheet('콤보 공유',cxCard(plan)+
 '<p class="cxNote">직접 입력한 동작 이름과 시간 설정도 함께 보내요. 사진과 운동 기록은 빠져요.</p>'+
 (direct?action('cxSend',icon('share',19)+'메시지로 공유'):'')+
 '<div class="cxPair">'+action('cxCopy','코드 복사',direct?'alt':'')+action('cxFileOut','파일로 저장','alt')+'</div>'+
 '<details class="cxDetails"><summary>공유 코드 보기'+icon('down',17)+'</summary><textarea id="cxOut" rows="3" readonly spellcheck="false" aria-label="공유 코드">'+token+'</textarea></details>'+
 '<p class="cxHelp">받는 사람은 내 콤보 → 불러오기에서 코드나 파일을 열 수 있어요.</p>');
}
async function cxSend(k){
 const box=el('cxOut');if(!box)return;
 const r=cxDecode(box.value);if(!r)return;
 const same=()=>dlg.open&&box===el('cxOut');
 if(k==='cxCopy'){
  try{
   await navigator.clipboard.writeText(box.value);
   if(same())cxTell('코드를 복사했어요. 메시지에 붙여 넣으세요.');
  }catch{
   if(!same())return;
   box.closest('details').open=true;box.focus();box.select();box.setSelectionRange(0,box.value.length);
   cxTell('선택한 코드를 길게 눌러 복사하세요.');
  }
  return;
 }
 if(k==='cxSend'){
  try{await navigator.share({text:cxMessage(r)})}
  catch(e){if(same()&&e?.name!=='AbortError')cxTell('공유를 열지 못했어요. 코드를 복사해 주세요.',true)}
  return;
 }
 if(k==='cxFileOut'){
  let url;
  try{
   url=URL.createObjectURL(new Blob([cxMessage(r)],{type:'text/plain;charset=utf-8'}));
   const a=document.createElement('a');a.href=url;a.download='PUNCH-ERA-combo-'+box.value.slice(-7)+'.txt';
   document.body.append(a);a.click();a.remove();
   cxTell('저장 창이 열리지 않으면 코드를 복사하세요.');
  }catch{cxTell('파일을 만들지 못했어요. 코드를 복사해 주세요.',true)}
  finally{if(url)setTimeout(()=>URL.revokeObjectURL(url),30000)}
 }
}
function cxImport(){
 const paste=typeof navigator.clipboard?.readText==='function';
 cxSheet('콤보 불러오기',
 '<label for="cxIn">받은 메시지 또는 코드</label>'+
 '<textarea id="cxIn" rows="3" placeholder="PE1.로 시작하는 코드나 메시지 전체를 붙여 넣으세요." maxlength="2049" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>'+
 (paste?'<div class="cxPair">'+action('cxPaste','붙여넣기','alt')+action('cxCheck','미리보기')+'</div>':action('cxCheck','미리보기'))+
 '<div class="cxDivider"><span>또는</span></div><input hidden type="file" id="cxFile" accept=".txt,text/plain" aria-label="콤보 텍스트 파일">'+
 action('cxPick',icon('saveimage',18)+'콤보 파일 열기 (.txt)','alt')+
 '<p class="cxHelp">불러오면 동작과 속도를 먼저 보여드려요. 저장은 직접 선택할 수 있어요.</p>');
 const box=el('cxIn');
 box.oninput=()=>cxTell('');
 box.onpaste=e=>{
  const text=e.clipboardData?.getData('text/plain');
  if(!text)return;
  if(text.length>2048){e.preventDefault();box.value='';cxTell('메시지가 길어요. 콤보 코드 한 개만 붙여 넣으세요.',true);return}
  const r=cxDecode(text);
  if(r){e.preventDefault();cxPreview(r)}
 };
 el('cxFile').onchange=e=>{const file=e.target.files?.[0];if(file)cxRead(file,box)};
}
async function cxRead(file,box){
 if(!box)return;
 const before=box.value;
 const same=()=>dlg.open&&el('cxIn')===box&&box.value===before;
 if(file&&(!file.size||file.size>4096)){el('cxFile').value='';cxTell('4KB 이하의 콤보 텍스트 파일을 선택하세요.',true);return}
 try{
  const text=file?await file.text():await navigator.clipboard.readText();
  if(same())cxCheck(text);
 }catch{
  if(!same())return;
  box.focus();cxTell(file?'파일을 읽지 못했어요. 코드를 붙여 넣어 주세요.':'입력 칸을 길게 눌러 직접 붙여 넣으세요.',true);
 }finally{if(file&&box===el('cxIn'))el('cxFile').value=''}
}
function cxCheck(text){
 const r=cxDecode(text);if(r){cxPreview(r);return}
 cxTell('콤보를 읽지 못했어요. PE1.로 시작하는 코드 한 개를 끝까지 복사해 주세요.',true);
}
function cxPreview(r){
 if(!r)return;
 cxRemember(r);
 const exists=plans.combos.includes(r.id);
 const changed=exists&&(beatFor(r.id)!==r.beat||prepFor(r)!==r.prep);
 const note=changed?'동작과 라운드 구성이 같아요. 이번 연습에만 받은 간격과 준비 시간을 써요.':
  exists?'이미 내 콤보에 있어요. 동작이나 라운드 구성을 바꾸면 따로 저장할 수 있어요.':'저장 없이 연습할 수 있어요. 마친 라운드는 운동 기록에 남아요.';
 cxSheet('받은 콤보',cxCard(r)+'<p class="cxNote">'+note+'</p>'+
  action('cxStart',icon('play',19)+'바로 따라 하기')+
  action('cxMix','내 스타일로 편집','alt')+
  (!exists?mini('cxSave',icon('bookmark',17)+'내 콤보에 저장','centerAct blue cxKeep'):'')+
  '<p class="cxHelp">동작 안내는 내 소리 설정을 따라요. 운동 중에도 음성 코치를 켤 수 있어요.</p>');
}
function cxReady(){
 const changed=app.refreshStored(),s=app.snapshot();
 if(changed||s.error||s.state.active||s.running){render('home');toast('운동 상태가 바뀌었어요. 홈에서 확인하세요.');return false}
 const now=loadPlans();
 if(now.locked){cxTell('저장된 콤보를 확인할 수 없어요. 저장 공간을 확인해 주세요.',true);return false}
 if(JSON.stringify(now)!==JSON.stringify(plans)){
  plans=now;restoreTimer();openBook('mine');toast('다른 창에서 콤보가 바뀌었어요. 목록을 다시 확인하세요.');return false;
 }
 return true;
}
function cxActions(k,b){
 if(['cxCopy','cxSend','cxFileOut'].includes(k)){cxSend(k);return}
 if(k==='cxPick'){el('cxFile')?.click();return}
 if(k==='cxPaste'){cxRead(null,el('cxIn'));return}
 if(k==='cxCheck'){cxCheck(el('cxIn')?.value);return}
 if(k==='cxDismiss'){cxRemember(null);focusButton('cxImport');return}
 if(!cxReady())return;
 if(k==='cxImport'){cxImport();return}
 if(k==='cxShare'){cxOutgoing(plans.combos[Number(b.dataset.i)]);return}
 if(k==='cxJustSaved'){cxOutgoing(ccSavedId);return}
 if(k==='cxRecord'){cxPreview(cxFromRow(currentRow||app.snapshot().recent));return}
 if(k==='cxRecall'){cxPreview(cxLast);return}
 const r=cxLast;
 if(!r||!dlg.open||!dlg.querySelector('[data-act="cxStart"]'))return;
 if(k==='cxStart'){
  const keep=selected;
  try{launchPlan(r.id,false,r)}finally{selected=keep}
  return;
 }
 if(k==='cxMix'){
  oldCombo=null;
  editCombo({...r,moves:r.moves.slice(),remix:true,voice:plans.voices?.[r.id]??true},null);
  return;
 }
 if(k==='cxSave'){
  if(plans.combos.includes(r.id)){cxPreview(r);return}
  oldCombo=null;
  draft={...r,moves:r.moves.slice(),tone:app.clock().tone,voice:true};
  if(!saveChoice(r)){cxTell('저장 공간과 다른 창의 변경 사항을 확인하고 다시 시도하세요.',true);return}
  const persisted=setHero(r.id);
  category='mine';render('library');if(page==='library')ccAfterSave(r,persisted);
 }
}

// Global training relay — images are exchanged by hand. No transport or identity claims.
const {gxPair,gxPlan,gxOrigin,gxInbox,gxPass,gxDay,gxValidBox}=Punch;
const gxLangs=['ko','en','ja'],gxLabels=['한국어','English','日本語'];
let gxLang=(()=>{try{const n=localStorage.getItem('punch-era:relay-language');if(gxLangs.includes(n))return n}catch{}const lang=navigator.language?.split('-')[0];return gxLangs.includes(lang)?lang:'en'})();
const gxT=(k,e,j,l=gxLang)=>[k,e,j][gxLangs.indexOf(l)]||k;
const gxArt={
 JAB:'M4 18 11 11M7 21l7-7M3 15l6 6M10 11l1-5 4-4 5 2 2 4-4 5-5 1zM4 5h4M2 9h4',
 FOOT:'M5 13c-4-4-2-11 1-11s5 6 3 10zM5 16l4-1q1 5-2 5t-2-4zM15 15c-1-5 0-10 3-10s5 7 1 11zM15 18l4 1q0 4-2 3t-2-4z',
 DEFENSE:'M4 16 2 8Q2 3 6 3t4 5v7l-6 1ZM4 16l1 5 5-1v-5M20 16l2-8q0-5-4-5t-4 5v7l6 1Zm0 0-1 5-5-1v-5M6 11h4m4 0h4',
 CHEER:'M2 10l3-4 5 2v8l-5 1-3-3zM22 10l-3-4-5 2v8l5 1 3-3zM12 2v2m-4-1 1 2m7-2-1 2',
 WORLD:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20'
};
const gxGlyph=(k,n=24)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+gxArt[k]+'"/></svg>';
const gxName=(k,l=gxLang)=>k==='CHEER'?gxT('응원만','Cheer only','応援だけ',l):k==='DEFENSE'?gxT('디펜스','Defense','ディフェンス',l):k==='FOOT'?gxT('풋워크','Footwork','フットワーク',l):gxT('잽 컨트롤','Jab control','ジャブ練習',l);
const gxTitle=()=>gxT('글로벌 훈련 교류','Global training','世界とトレーニング');
const gxTry=()=>gxT('혼자 테스트','Try both roles','ひとりで体験');
const gxLater=()=>gxT('나중에 하기','Save for later','あとでやる');
const gxReceived=()=>gxT('받은 훈련','Received training','届いた練習');
const gxAnswer=()=>gxT('받은 답','Replies','届いた返信');
const gxKeep=()=>gxT('내 훈련 유지','Keep my routine','自分の練習を続ける');
const gxForward=()=>gxT('다음 훈련','Next session','次の練習');
const gxSkip=()=>gxT('답장 생략','Skip reply','返信しない');
const gxInvite=()=>gxT('훈련 초대장','Training invite','練習の招待状');
const gxSay=()=>gxT('다음엔 뭘 같이 할까?','What should we train next?','次は一緒に何をする？');
const gxHelp=t=>'<p class="gxHelp">'+t+'</p>';
const gxBtn=(k,t,c='')=>action('gx'+k,t,c);
const gxLink=(k,t)=>mini('gx'+k,t,'gxLink blue');
const gxRow=(k,g,t,n='')=>'<button class="gxRow" data-act="gx'+k+'"><span class="gxIcon">'+(gxArt[g]?gxGlyph(g):icon(g,22))+'</span><span><strong>'+t+'</strong>'+(n?'<small>'+n+'</small>':'')+'</span>'+icon('chev',17)+'</button>';
let gxView=null,gxFile=null,gxDemo=null,gxSrc=null,gxPicked=null,gxCardLang=gxLang;
const gxLangBar=(media=false)=>'<div class="gxLang" role="group" aria-label="'+(media?'Card language':'Language')+'">'+gxLangs.map((l,i)=>'<button data-act="gx'+(media?'Card':'Lang')+i+'" lang="'+l+'" aria-pressed="'+((media?gxCardLang:gxLang)===l)+'">'+gxLabels[i]+'</button>').join('')+'</div>';
function gxDoor(s){
 const b=s.state.relayBox,has=gxValidBox(b)&&b?.posts?.some(x=>x.choice&&!gxPair(s.state,x.id)?.completed);
 return '<button class="gxDoor" data-act="gxOpen">'+gxGlyph('WORLD',20)+'<b>'+gxTitle()+'</b><span>'+(has?gxForward():b?.keep?gxReceived():gxT('잽 3R','Jab 3R','ジャブ 3R'))+'</span>'+icon('chev',16)+'</button>';
}
function gxScreen(title,html,back='Open'){
 gxFile=null;
 const badge=gxDemo?'<div class="gxBadge">'+gxT('모의 체험 · 실제 기록과 분리','Demo · No workout saved','体験版 · 記録なし')+'</div>':'';
 dialog(title,'<section class="gx" lang="'+gxLang+'">'+badge+html+'<p role="status" id="gxNotice"></p>'+(back?gxLink(back,icon('back',15)+(back==='Exit'?gxT('테스트 종료','End demo','体験終了'):gxTitle())):'')+'</section>');
 const h=el('sheetTitle');h.lang=gxLang;h.tabIndex=-1;h.focus({preventScroll:true});
 dlg.querySelector('.sheetHead button').setAttribute('aria-label',gxT('닫기','Close','閉じる'));
}
function gxNote(msg){const p=el('gxNotice');if(p&&dlg.open){p.textContent=msg;p.scrollIntoView({block:'nearest'})}else toast(msg)}
function gxHome(){
 gxDemo=null;gxView=null;gxSrc=null;gxPicked=null;
 const s=app.snapshot().state,b=s.relayBox;
 const posts=gxValidBox(b)?b?.posts||[]:[];
 const ready=posts.filter(p=>p.choice&&!gxPair(s,p.id)?.completed);
 const last=[...s.history].reverse().find(gxOrigin);
 const resume=s.active?gxBtn('Resume',gxT('하던 운동 이어가기','Resume your workout','練習を再開')):'';
 gxScreen(gxTitle(),gxLangBar()+resume+
 (ready.length?gxRow('Answers','bookmark',gxT('파트너가 고른 훈련','Partner’s pick','相手が選んだ練習'),ready.length===1?gxName(ready[0].choice):gxForward()+' · '+ready.length):'')+
 '<button class="gxHero" data-act="gxStartPage"><small>PUNCH ERA　 /　 01</small><strong>'+gxT('잽 3라운드 보내기','Send 3 jab rounds','ジャブを3R送る')+'</strong><span>'+gxT('총 10분 · 완주 후 초대','10 min · Invite after training','10分 · 完了後に招待')+icon('chev',18)+'</span></button>'+
 (last?gxLink('Last',gxT('최근 잽 기록에서 초대하기','Invite from last jab session','前回のジャブ記録から招待')):'')+
 gxRow('Receive','JAB',gxReceived(),b?.keep?gxT('보관 중 · 잽 3R','Saved · Jab 3R','保存済み · ジャブ 3R'):gxT('초대 이미지와 같은 잽 찾기','Match the jab on your card','招待状と同じジャブを選ぶ'))+
 gxRow('Answers','FOOT',gxAnswer(),gxT('풋워크 또는 디펜스 연결','Connect footwork or defense','フットワーク・ディフェンス'))+
 gxRow('Recent','share',gxT('답장할 기록','Reply from history','記録から返信'),gxT('받은 잽을 마친 뒤 열려요','Finish a received jab session','受けたジャブを終えてから'))+
 gxBtn('Demo',icon('play',16)+gxTry(),'alt gxSpace')+
 gxHelp(gxT('두 역할을 번갈아 체험해요. 운동 기록과 등불은 남지 않아요.','Play both roles. No records or lights are saved.','両方の役を体験。記録や灯りは残りません。')),null);
}
function gxSteps(task,l=gxLang){
 const p=gxPlan(task),c=p&&ciInvitation(p.id,l);
 if(!c)return gxHelp(gxT('지원하지 않는 버전이에요.','Unsupported version.','未対応のバージョンです。'));
 return '<div class="gxPlan"><div><span>'+gxGlyph(task)+gxName(task,l)+'</span><b>10:00</b></div>'+c.rows.map((x,i)=>'<p><b>R'+(i+1)+'</b>'+esc(x)+'</p>').join('')+'<small>'+c.timing[0]+'　03:00　 ·　'+c.timing[1]+'　00:30</small></div>';
}
function gxTraining(role){
 const s=app.snapshot().state;
 gxView={role};
 const p=role==='next'?gxPair(s,gxSrc):null;
 if(role==='next'&&(!p?.key||p.completed))return gxAnswers();
 const task=p?.key||'JAB',sent=role==='out',taking=role==='in';
 const title=p?gxT('파트너가 고른 훈련','Partner’s pick','相手が選んだ練習'):sent?gxInvite():gxReceived();
 const txt=p?(p.uncertain?gxT('기준 시각 확인이 필요해요. 개인 훈련 기록은 남아요.','Check original time. Personal records still count.','基準時刻を確認してください。'):gxT('처음 잽을 마친 날보다 늦은 날짜에 끝내면 두 번째 등불이 켜져요.','Finish on a later date than your first jab workout to light both lamps.','最初のジャブ完了日より後に終えると二つ目が灯ります。')):sent?gxT('완주하면 친구에게 보낼 초대장을 만들 수 있어요.','Finish to create an invitation for a friend.','完了後に招待状を作れます。'):gxT('카드의 잽 그림과 JAB-01/v1을 확인하세요.','Check the jab symbol and JAB-01/v1 on your card.','ジャブの絵と JAB-01/v1 を確認してください。');
 gxScreen(title,(p?'<div class="gxHint">'+gxGlyph('JAB')+gxT('첫 등불 · 내 잽 3R 완료','First light · 3 jab rounds done','一つ目の灯り · ジャブ3R完了')+'</div>':'')+gxHelp(txt)+gxSteps(task)+
 (taking?'<b class="gxVersion">JAB-01/v1</b>':'')+
 (s.active?gxBtn('Resume',gxT('하던 운동 이어가기','Resume workout','練習を再開'))+gxHelp(gxT('새 운동은 기존 운동이 끝난 뒤 시작해요.','Finish your active session first.','進行中の練習を先に終えてください。')):gxBtn('Go',icon('play',17)+gxT('3라운드 시작','Start 3 rounds','3ラウンド開始')))+
 (taking||p?gxBtn('Later',gxLater(),'alt'):'')+
 (taking?gxLink('Cheer',gxGlyph('CHEER',20)+gxName('CHEER'))+gxLink('Mismatch',gxT('카드가 다르거나 잘렸어요','Card is different or cropped','カードが違う・切れている')):'')+
 (p&&!p.locked?gxLink('RePick',gxT('선택 수정','Change choice','選択を変更')):'')+
 (p?gxLink('close',gxKeep()):''));
}
function gxWhen(r){
 try{return esc(new Date(r.date).toLocaleString(gxLang,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'}))}catch{return '—'}
}
function gxAnswers(){
 const s=app.snapshot().state;
 const items=s.history.filter(gxOrigin).reverse();gxView={items};
 gxScreen(gxAnswer(),gxHelp(gxT('답장 이미지에 해당하는 내 잽 기록을 직접 고르세요. 자동 수신하지 않아요.','Pick your original jab workout. Replies are matched manually.','元のジャブ記録を選びます。返信は手動で登録します。'))+
 (items.map((r,i)=>{
  const p=gxPair(s,r.id);
  return gxRow('Entry'+i,p?.key||'JAB',gxWhen(r)+' · 3R',p?.completed?gxT('교류 완료','Completed','完了')+' · '+gxName(p.key):p?.key?gxForward()+' · '+gxName(p.key):p?gxAnswer():gxT('초대장 만들기','Create invite','招待状を作る'));
 }).join('')||gxSteps('JAB')+gxBtn('StartPage',gxT('먼저 잽 훈련하기','Train jabs first','先にジャブを練習')))+gxLink('close',gxT('나중에 확인','Check later','あとで確認')));
}
function gxRecents(){
 const items=app.snapshot().state.history.filter(gxInbox).reverse();gxView={items};
 gxScreen(gxReceived(),items.map((r,i)=>gxRow('Reply'+i,'JAB',gxWhen(r),gxT('답장 만들기','Create reply','返信を作成'))).join('')||gxHelp(gxT('아직 받은 잽을 마친 기록이 없어요.','No received workout completed yet.','受けた練習の完了記録はありません。'))+gxBtn('Receive',gxReceived()));
}
function gxChoices(){
 return '<div class="gxChoices">'+['FOOT','DEFENSE'].map((k,i)=>'<button data-act="gxPick'+i+'" aria-pressed="'+(gxPicked===k)+'">'+gxGlyph(k,30)+'<span>'+(i?'B':'A')+' · '+gxName(k)+'</span>'+(gxPicked===k?icon('mark',19):'')+'</button>').join('')+'</div>';
}
function gxPick(incoming){
 gxView={incoming};
 const p=incoming&&!gxDemo?gxPair(app.snapshot().state,gxSrc):null;
 if(p){gxView.at=p.post.at;if(p.locked)return gxTraining('next')}
 gxScreen(incoming?gxAnswer():gxSay(),
 gxHelp(incoming?gxT('받은 답장과 같은 그림을 고르세요.','Choose the picture in the reply.','返信と同じ絵を選びましょう。'):gxT('잽 3R 완료 · 운동 9분','Jab · 3 rounds complete · 9 min','ジャブ 3R 完了 · 運動9分'))+
 (incoming&&gxDemo?'<div class="gxHint">'+gxGlyph(gxDemo.answer)+gxAnswer()+' · '+gxName(gxDemo.answer)+'</div>':'')+
 gxChoices()+(gxPicked?gxSteps(gxPicked)+gxBtn('Confirm',incoming?gxT('이 선택 저장','Save choice','選択を保存'):gxT('답장 미리보기','Preview reply','返信を確認')):'')+
 (incoming?gxLink('Skip',gxKeep()):gxLink('Cheer',gxGlyph('CHEER',21)+gxName('CHEER'))+gxLink('Skip',gxSkip())),gxDemo?'Exit':'Open');
}
function gxCard(kind,lang){
 const task=kind==='INVITE'?'JAB':kind,cheer=task==='CHEER',invite=task==='JAB',thanks=kind==='THANKS';
 const tr=(a,b,c)=>gxT(a,b,c,lang);
 const c=document.createElement('canvas');c.width=1080;c.height=cheer?840:1240;
 const g=c.getContext('2d'),blue='#1557d7',ink='#111e35',white='#ffffff',gray='#435570';
 const text=(s,x,y,size,color,w=930)=>{g.font='700 '+size+'px system-ui,sans-serif';g.fillStyle=color;g.fillText(s,x,y,w)};
 const sign=(key,x,y,z,color)=>{g.save();g.translate(x,y);g.scale(z/24,z/24);g.lineCap='round';g.lineJoin='round';g.lineWidth=1.7;g.strokeStyle=color;g.stroke(new Path2D(gxArt[key]));g.restore()};
 g.fillStyle='#f6f8fc';g.fillRect(0,0,c.width,c.height);
 const shade=g.createLinearGradient(0,0,1000,520);shade.addColorStop(0,'#091730');shade.addColorStop(1,'#103d84');g.fillStyle=shade;g.fillRect(0,0,1080,424);
 drawMark(g,60,53);
 const kicker=cheer?tr('글러브 터치','Glove touch','グローブタッチ'):invite?tr('같이 3라운드 할래?','Three rounds together?','一緒に3ラウンドどう？'):tr('나도 잽 3R 마쳤어','I finished 3 jab rounds','ジャブ3R、完了！');
 const headline=cheer?tr('응원해요','You’ve got this','応援してるよ'):gxName(task,lang);
 const foot=invite?tr('내 코너 → 글로벌 훈련 교류 → 받은 훈련','Global training → Received training','世界とトレーニング → 届いた練習'):tr('내 코너 → 글로벌 훈련 교류 → 받은 답','Global training → Replies','世界とトレーニング → 届いた返信');
 text(kicker,62,223,53,'#bcdaff',715);text(headline,56,347,96,white,705);sign(task,794,116,208,white);
 if(cheer){sign('CHEER',430,510,215,blue);return {c,alt:kicker+' · '+headline}}
 const card=ciInvitation(gxPlan(task).id,lang);
 const tag=invite?'JAB-01/v1　·　3R　·　10:00':'JAB-01/v1　✓　→　'+(task==='FOOT'?'A   FOOT':'B   DEFENSE');
 text(tag,60,511,50,blue);
 const sub=invite?tr('운동 3분 × 3　 ·　 휴식 30초 × 2','3 × 3 min　 ·　2 × 30 sec rest','運動 3分 × 3　 ·　休憩 30秒 × 2'):gxSayFor(lang);
 text(sub,60,606,46,gray);
 card.rows.forEach((str,i)=>{const y=705+i*97;text('R'+(i+1),61,y,42,blue);text(str,165,y,50,ink,855)});
 if(invite){
  for(const [i,k] of ['FOOT','DEFENSE'].entries()){
   const x=60+490*i;sign(k,x,969,77,blue);text((i?'B':'A')+'  '+gxName(k,lang),x+92,1026,43,ink,374)
  }
 }else{text(tr('다음은 이 훈련 어때?','Try this next?','次はこれにしない？'),60,1030,49,blue)}
 g.fillStyle=blue;g.fillRect(0,1100,1080,140);text(foot,60,1188,43,white,956);
 return {c,alt:[kicker,headline,tag,sub,...card.rows,invite?'A '+gxName('FOOT',lang)+' · B '+gxName('DEFENSE',lang):'',foot].filter(Boolean).join(' · ')};
}
function gxSayFor(l){return gxT('내가 고른 다음 훈련 · 10분','My pick for next time · 10 min','次のおすすめ · 10分',l)}
async function gxPreview(kind){
 gxView={kind};
 const invite=kind==='INVITE',cheer=kind==='CHEER',test=!!gxDemo;
 const direct=typeof navigator.share==='function';
 gxScreen(invite?gxInvite():cheer?gxName('CHEER'):gxT('답장 미리보기','Preview reply','返信を確認'),
 gxLangBar(true)+'<div id="gxPreview"><p>…</p></div>'+
 (test?gxBtn('Swap',cheer||!invite?gxT('보낸 사람으로 전환','Switch to sender','送った側へ'):gxT('받는 사람으로 전환','Switch to recipient','受けた側へ')):
 '<div id="gxSend">'+(direct?gxBtn('Send',icon('share',19)+gxT('이미지 공유','Share image','画像を共有')):'')+'<a id="gxSave" class="btn'+(direct?' alt':'')+'" aria-disabled="true">'+icon('saveimage',18)+gxT('이미지 저장','Save image','画像を保存')+'</a>'+'</div>'+
 gxHelp(gxT('외부로 보낸 이미지는 회수할 수 없어요. 전송과 수신은 메신저에서 확인하세요.','Shared images cannot be recalled. Check delivery in your messenger.','送信した画像は取り消せません。受信はメッセージで確認してください。'))+
 (invite?gxLink('Match',gxAnswer()+icon('chev',16)):!cheer?gxLink('Change',gxT('선택 바꾸기','Change pick','選び直す')):'')),test?'Exit':'Open');
 const slot=el('gxPreview'),view=gxView,l=gxCardLang;
 const buttons=dlg.querySelectorAll('#gxSend button');buttons.forEach(b=>b.disabled=true);
 try{
  const {c,alt}=gxCard(kind,l);
  c.setAttribute('role','img');c.setAttribute('aria-label',alt);c.lang=l;slot.replaceChildren(c);
  if(test)return;
  const blob=await encodeCanvas(c);if(view!==gxView||slot!==el('gxPreview')||!dlg.open)return;
  const image=new Image();image.alt=alt;image.lang=l;
  image.src=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob)});
  if(image.decode)await image.decode();
  if(view!==gxView||slot!==el('gxPreview')||!dlg.open)return;
  slot.replaceChildren(image);
  const name='PUNCH-ERA-'+kind+'-'+l+'.jpg';
  let file;try{file=new File([blob],name,{type:blob.type})}catch{}
  gxFile={name,file,blob,slot};buttons.forEach(b=>b.disabled=false);
  const a=el('gxSave');a.download=name;a.href=image.src;a.removeAttribute('aria-disabled');
  a.addEventListener('click',()=>gxNote(gxT('저장되지 않으면 위 카드를 길게 눌러 이미지를 저장하세요.','If the download fails, press and hold the card to save it.','保存できない場合はカードを長押ししてください。')));
  if(direct&&(!file||navigator.canShare&&!navigator.canShare({files:[file]}))){
   el('gxSend').querySelector('[data-act="gxSend"]').hidden=true;
  }
 }catch{if(slot===el('gxPreview'))gxNote(gxT('이미지를 만들지 못했어요. 언어를 다시 선택하세요.','Try selecting the language again.','言語をもう一度選んでください。'))}
}
async function gxSend(){
 const f=gxFile;if(gxDemo||!f||!dlg.open||f.slot!==el('gxPreview')||f.busy)return;
 f.busy=true;
 try{
  await navigator.share({files:[f.file]});
 }catch(e){if(e.name!=='AbortError'&&gxFile===f)gxNote(gxT('공유가 안 되면 이미지를 저장해 주세요.','Save the image to share it manually.','画像を保存して送信してください。'))}
 finally{f.busy=false}
}
function gxLights(task){
 return '<div class="gxLights"><span>'+gxGlyph('JAB')+gxName('JAB')+'</span>'+icon('forward',19)+'<span>'+gxGlyph(task)+gxName(task)+'</span></div>'+gxHelp(gxT('두 번째 등불이 켜졌어요. 나만 보는 훈련 기록이에요.','Second light on. Only in your personal history.','二つ目の灯りがつきました。自分だけの記録です。'));
}
function gxResult(r,s){
 if(!r||s.error||!r.relay||r.demo)return '';
 const g=r.relay,l=g.lang||gxLang;
 const tx=(k,e,j)=>gxT(k,e,j,l);
 let html='';
 if(gxOrigin(r))html=gxBtn('FromResult',icon('share',18)+tx('훈련 초대장','Training invite','練習の招待状'));
 else if(gxInbox(r))html=gxBtn('FromResult',tx('나도 마쳤어 · 답장하기','I finished · Reply','完了 · 返信する'))+gxLink('Skip',tx('답장 생략','Skip reply','返信しない'));
 else if(g.role==='next'&&gxPass(r,g.task)){
  const p=gxPair(s.state,g.key);
  if(p?.completed?.id===r.id)html=gxLights(p.key);
  else if(p&&!p.completed)html=gxHelp(p.uncertain?tx('날짜 확인 필요 · 개인 기록은 저장됐어요.','Check time · Personal workout saved.','日時の確認が必要です。記録済み。'):tx('오늘 운동은 저장했어요. 다른 날에도 이 추천을 열 수 있어요.','Saved. You can try this pick on a later day.','保存しました。別の日にも挑戦できます。'));
 }
 return html?'<section class="gx gxAfter" lang="'+l+'">'+html+'</section>':'';
}
function gxReadyTask(a){return a?.relay?.v===1&&gxPlan(a.relay.task)?.id===a.routine&&gxLangs.includes(a.relay.lang)}
function gxCue(a){return ciInvitation(a.routine,a.relay.lang).rows[a.done]||''}
function gxTimer(s){
 const a=s.state.active,g=a.relay,l=g.lang,rest=a.phase==='rest',txt=(k,e,j)=>gxT(k,e,j,l);
 const caption=s.error?txt('저장 대기','Save pending','保存待ち'):!s.running?txt('일시정지','Paused','一時停止'):rest?txt('휴식','Rest','休憩'):txt('훈련 중','Training','練習中');
 const label=a.done?txt('여기까지 기록','Save completed rounds','完了したラウンドを記録'):txt('훈련 종료','End session','練習終了');
 const actions=endPrompt?gxHelp(txt('기록 없이 끝낼까요?','End without a record?','記録せずに終了しますか？'))+action('cancel-end',txt('돌아가기','Back','戻る'))+mini('end-now',txt('기록 없이 종료','End without saving','記録せずに終了'),'stopBtn'):
 s.error?warn(s):action(s.running?'pause':'run',icon(s.running?'pause':'play',23)+(s.running?txt('일시정지','Pause','一時停止'):txt('이어서 시작','Resume','再開')),s.running?'hold':'')+(!s.running?mini('finish',label,'stopBtn'):'');
 return '<section class="timerPage gxTimer '+(rest?'rest':'')+'" lang="'+l+'"><div class="timerHead">'+(s.running?gxGlyph(g.task):tool('home','back',txt('홈으로','Home','ホーム')))+'<b>'+gxName(g.task,l)+'</b>'+bell(s)+'</div>'+liveClock()+
 '<div class="midClock"><div class="phasePill"><i></i>'+caption+'</div><h1 class="roundNo" tabindex="-1">'+(rest?'REST':'ROUND '+pad(a.done+1)+' <i>/ 03</i>')+'</h1><div id="time" role="timer">'+timeLabel(s.left)+'</div><div class="meter" aria-hidden="true"><i id="progress" style="width:'+((1-s.left/(rest?30:180))*100)+'%"></i></div><p class="cueWords">'+(rest?txt('다음 · ','Next · ','次 · '):'')+esc(gxCue(a))+'</p><p class="roundIndex">'+a.done+' / 3 '+txt('라운드 완료','rounds complete','ラウンド完了')+'</p></div><div class="timerActions">'+actions+'</div></section>';
}
// These two clocks and stores only exist inside the demo. Nothing touches a user's records.
function gxSandbox(){
 const db=new Map();let ms=0;
 const storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
 const sim=createApp({storage,mono:()=>ms,wall:()=>new Date(new Date(2026,0,10,12).getTime()+ms)});
 return {sim,run(task,role,pair,another=false){
  if(another)ms+=86400000;
  const relay={role,lang:gxLang,key:pair?.src.id,chosen:pair?.post.at};
  if(!sim.start(gxPlan(task).id,{relay})||!sim.useTimer())return null;
  for(let i=0;i<600&&sim.clock().running;i++){ms+=1000;sim.tick()}
  return sim.snapshot().recent;
 }};
}
function gxDemoPage(step){
 const d=gxDemo;if(!d)return;
 const txt=gxT,first=step==='out',second=step==='in',who=second?txt('받는 사람','Recipient','受け手'):txt('보낸 사람','Sender','送り手');
 const task=first||second?'JAB':d.answer;
 gxView={step};
 const hint=first?txt('잽 초대부터 답장과 다음 날 훈련까지, 두 사람의 화면을 번갈아 봅니다. 10분을 한 번에 진행해요.','Try both roles. Each tap simulates a 10-minute workout.','両方の役を体験。10分間の練習を一度に進めます。'):second?txt('받은 이미지에서 잽과 JAB-01/v1을 확인했어요.','Match the jab and JAB-01/v1 on the invite.','ジャブと JAB-01/v1 を確認。'):txt('오늘과 다음 날의 차이를 확인하세요.','Compare today and tomorrow.','当日と翌日の違いを確認。');
 gxScreen(who,gxHelp(hint)+gxSteps(task)+(first||second?gxBtn('Fast',icon('play',17)+txt('3라운드 모의 완료','Simulate 3 rounds','3Rの完了を体験')):
 (d.same?gxHelp(txt('같은 날은 개인 기록만 남아요. 등불 1개 유지.','Same day · Personal history only. One light.','同日 · 個人記録のみ。灯りは一つ。')):gxBtn('Today',txt('같은 날 완주해 보기','Try same day','同日に完了'),'alt'))+gxBtn('Tomorrow',txt('다음 날 모의 완료','Finish the next day','翌日に完了'))),'Exit');
}
function gxAdvance(k){
 const d=gxDemo,t=gxT,step=gxView?.step;
 if(k==='Fast'&&['out','in'].includes(step)){
  const r=(step==='out'?d.a:d.b).run('JAB',step);
  if(step==='out'&&gxOrigin(r)&&d.a.sim.relay('open',r.id)){d.id=r.id;gxPreview('INVITE')}
  else if(step==='in'&&gxInbox(r)){gxPicked=null;gxPick(false)}
  return;
 }
 if(k==='Swap'){
  if(gxView.kind==='INVITE')return gxDemoPage('in');
  if(gxView.kind==='CHEER')return gxStop();
  d.answer=gxView.kind;gxPicked=null;gxPick(true);return;
 }
 if(k==='Today'||k==='Tomorrow'){
  const pair=gxPair(d.a.sim.snapshot().state,d.id);
  if(!pair||pair.completed||step!=='next')return;
  const r=d.a.run(d.answer,'next',pair,k==='Tomorrow');
  if(!r)return;
  const p=gxPair(d.a.sim.snapshot().state,d.id);
  if(p.completed)return gxDone(p);
  d.same=true;gxDemoPage('next');return
 }
}
function gxDone(p){
 gxScreen(gxT('교류 완료','Exchange complete','交流完了'),gxLights(p.key)+(gxDemo?gxBtn('Demo',gxT('다른 선택으로 다시 해보기','Try another choice','別の選択で試す')):gxHelp(gxWhen(p.src)+' → '+gxWhen(p.completed))),gxDemo?'Exit':'Open');
}
function gxStop(){
 gxScreen(gxT('여기까지','Done','終了'),gxHelp(gxT('응원과 생략은 다음 훈련을 바꾸지 않아요.','A cheer or a skipped reply leaves the routine unchanged.','応援とスキップでは次の練習は変わりません。'))+gxBtn('Demo',gxTry()),'Exit');
}
function gxBlocked(){
 if(app.snapshot().error){render('home');return}
 gxNote(gxT('다른 창의 변경이나 저장 상태를 확인하세요.','Check storage or another tab.','ほかのタブと保存状態をご確認ください。'));
}
function gxAct(kind,b){
 const k=kind.slice(2);
 if(k==='Open'||k==='Exit')return gxHome();
 if(k==='close'){dlg.close();return}
 if(k==='Demo'){gxDemo={a:gxSandbox(),b:gxSandbox()};gxPicked=null;gxCardLang=gxLang;return gxDemoPage('out')}
 if(/^Lang[012]$/.test(k)){
  gxLang=gxLangs[+k.at(-1)];gxCardLang=gxLang;
  let saved=true;try{localStorage.setItem('punch-era:relay-language',gxLang)}catch{saved=false}
  render(page,true);gxHome();if(!saved)gxNote('Language · this session only');return;
 }
 if(/^Card[012]$/.test(k)&&gxView?.kind){gxCardLang=gxLangs[+k.at(-1)];return gxPreview(gxView.kind)}
 if(k==='Send')return gxSend();
 if(k==='Cheer'){gxCardLang=gxLang;return gxPreview('CHEER')}
 if(k==='Skip'){
  if(gxDemo)return gxStop();
  if(dlg.open)dlg.close();else render('home');return;
 }
 if(/^Pick[01]$/.test(k)&&typeof gxView?.incoming==='boolean'){
  gxPicked=+k.at(-1)?'DEFENSE':'FOOT';return gxPick(gxView.incoming);
 }
 if(k==='Confirm'&&gxPicked&&typeof gxView?.incoming==='boolean'){
  if(!gxView.incoming){gxCardLang=gxLang;return gxPreview(gxPicked)}
  if(gxDemo){
   if(gxPicked!==gxDemo.answer)return gxNote(gxT('받은 그림과 달라요. 다시 골라 보세요.','Different picture. Try again.','絵が違います。選び直してください。'));
   if(gxDemo.a.sim.relay('choose',gxDemo.id,gxPicked,null))gxDemoPage('next');
   return
  }
 }
 if(gxDemo)return gxAdvance(k);
 if(app.refreshStored()){render('home');return}
 const s=app.snapshot();if(s.error||s.running)return gxBlocked();
 const state=s.state;
 if(k==='Resume'){if(state.active&&state.active.phase!=='road'){render('train');focusButton('run')}else{render('home');focusButton('continue')}return}
 if(k==='Mismatch')return gxScreen(gxReceived(),gxHelp(gxT('버전을 확인할 수 없어요. 기본 목록에서 진행한 훈련은 개인 기록에만 남아요.','Version unknown. Use the routine list for personal training.','バージョン不明。通常の練習は個人記録のみです。'))+gxBtn('Library',gxT('기본 목록','Routines','練習一覧')));
 if(k==='Library')return state.active?render('home'):openBook('all');
 if(k==='StartPage')return gxTraining('out');
 if(k==='Receive')return gxTraining('in');
 if(k==='Answers')return gxAnswers();
 if(k==='Recent')return gxRecents();
 if(k==='Later'){
  if(gxView.role==='in'&&!app.relay('keep'))return gxBlocked();
  render(page,true);gxHome();gxNote(gxT('내 코너에 보관했어요.','Saved in your corner.','コーナーに保存しました。'));return
 }
 if(k==='FromResult'||k==='Last'||/^(Entry|Reply)\d+$/.test(k)){
  const r=k==='FromResult'?(currentRow||s.recent):k==='Last'?[...state.history].reverse().find(gxOrigin):gxView.items[+k.slice(5)];
  if(!r||!state.history.some(x=>x.id===r.id&&x.date===r.date))return gxHome();
  gxPicked=null;gxCardLang=gxLang;gxSrc=r.id;
  if(gxInbox(r))return gxPick(false);
  if(!gxOrigin(r))return;
  const p=gxPair(state,r.id);
  if(k.startsWith('Entry')&&p){
   if(p.completed)return gxDone(p);
   if(p.key)return gxTraining('next');
   return gxPick(true)
  }
  if(!p&&!app.relay('open',r.id))return gxBlocked();
  return gxPreview('INVITE');
 }
 if(k==='Match'||k==='RePick'){
  const p=gxPair(state,gxSrc);if(!p)return gxHome();
  if(p.completed)return gxDone(p);
  gxPicked=p.key;return gxPick(true);
 }
 if(k==='Change')return gxPick(false);
 if(k==='Confirm'&&gxView.incoming){
  if(!app.relay('choose',gxSrc,gxPicked,gxView.at))return gxBlocked();
  return gxTraining('next');
 }
 if(k==='Go'&&gxView?.role){
  if(state.active)return render('home');
  const role=gxView.role,p=role==='next'?gxPair(state,gxSrc):null;
  const task=role==='next'?p?.key:'JAB',r=gxPlan(task);
  if(!r||p?.completed)return gxAnswers();
  const keep=selected;
  try{launchPlan(r.id,false,{prep:0,relay:{role,lang:gxLang,key:gxSrc,chosen:p?.post.at}})}finally{selected=keep}
 }
}
dlg.addEventListener('close',()=>{if(!dlg.open){gxFile=null;gxDemo=null;gxView=null;gxPicked=null}});

const campWeeks=['잽을 내고 다시 가드로','발과 손의 박자 맞추기','방어 후 복귀','나만의 3라운드'];
// Spoken Korean, offline English and the shorter live caption share one cue ID.
const calls={
 ready:['하나, 둘, 셋, 준비' , 'Get ready. Hands up.','준비 · 양손을 가드로'],
 one:['첫 라운드. 양손을 올리고 가볍게 시작해요.','Round one. Hands up. Start easy.'],
 two:['두 번째 라운드. 가드 올리고 시작해요.','Round two. Hands up.'],
 three:['마지막 라운드. 가볍게 시작해요.','Last round. Start easy.'],
 rest:['삼십 초 쉬어요. 어깨에 힘을 빼세요.','Rest for thirty seconds. Relax.','30초 휴식 · 어깨 힘 빼기'],
 soon:['다음 동작을 들어 보세요.','Listen for the next move.','다음 동작 미리 듣기'],
 count:['준비. 셋, 둘, 하나.','Ready. Three, two, one.','준비 · 가드 올리기'],
 ten:['십 초 남았어요. 끝까지 가볍게.','Ten seconds. Stay loose.','마지막 10초'],
 end:['세 라운드 끝. 오늘 훈련을 마쳤어요.','Three rounds done. Great work.'],
 final:['열두 번째 훈련 끝. 사 주 과정을 마쳤어요.','All twelve sessions complete. Well done.'],
 jab:['잽. 바로 가드.','Jab. Hands back.','잽 → 가드'],
 guard:['양손을 다시 볼 옆으로.','Hands back to your cheeks.','두 손을 볼 옆으로'],
 slip:['살짝 피하고, 제자리.','Slip. Back to center.','슬립 → 제자리'],
 js:['잽. 살짝 피하고 가드.','Jab. Slip. Hands up.','잽 → 슬립 → 가드'],
 combo:['잽, 크로스. 가드.','Jab. Cross. Hands up.','잽 → 크로스 → 가드'],
 single:['앞손으로 잽 한 번. 다시 제자리.','One jab. Back to guard.','앞손 잽 한 번'],
 double:['잽, 잽. 앞손을 거둬요.','Double jab. Hands back.','더블 잽 → 가드'],
 out:['원 투. 옆으로 한 걸음.','One two. Step aside.','원투 → 옆으로 이동'],
 back:['한 발 뒤로. 가드 유지.','Step back. Hands up.','한 발 뒤로'],
 front:['한 발 앞으로. 발 간격 유지.','Step forward. Keep your stance.','한 발 앞으로'],
 left:['왼쪽으로 작게 한 걸음.','Small step left.','왼쪽 한 걸음'],
 right:['오른쪽으로 작게 한 걸음.','Small step right.','오른쪽 한 걸음'],
 pivot:['작게 방향을 바꾸고 정면을 봐요.','Change direction. Face forward.','방향 전환 → 정면'],
 step:['한 발 들어가며 잽.','Step in and jab.','전진 → 잽'],
 walk:['발을 가볍게 옮기며 가드를 지켜요.','Move lightly. Hands up.','가드 유지하며 이동'],
 sj:['옆으로 이동하고 잽.','Step aside. Jab.','옆으로 이동 → 잽'],
 sd:['한 발 들어가며 잽, 잽.','Step in. Double jab.','전진 → 더블 잽'],
 entry:['한 발 들어가서 원 투. 뒤로 빠져요.','Step in. One two. Step back.','전진 → 원투 → 이탈'],
 block:['상대 잽. 가드로 막아요.','Block the jab.','상대 잽 → 가드'],
 duck:['상대 잽. 살짝 피하세요.','Slip the jab.','상대 잽 → 슬립'],
 defend:['상대 원 투. 가드하고 뒤로.','Block the one two. Step back.','상대 원투 → 가드 → 후진'],
 angle:['상대가 들어와요. 옆으로 빠져요.','Under pressure. Step aside.','압박 → 옆으로 이탈'],
 cross:['슬립. 크로스. 가드.','Slip. Cross. Hands up.','슬립 → 크로스 → 가드'],
 move:['잽. 옆으로 이동. 크로스.','Jab. Step aside. Cross.','잽 → 옆으로 이동 → 크로스'],
 counter:['가드로 막고 원 투.','Block. One two.','가드 → 원투'],
 answer:['피하고 잽으로 받아쳐요.','Slip and jab.','슬립 → 잽'],
 reset:['가드를 올리고 자세를 다시 잡아요.','Guard up. Reset your stance.','가드 · 자세 정돈'],
 breathe:['호흡을 이어 가며 천천히 반복해요.','Breathe. Repeat slowly.','천천히 반복'],
 free:['좋아하는 콤보를 자유롭게 이어 가세요.','Freestyle. Pick your combination.','내 콤보로 자유롭게'],
 rhythm:['같은 동작을 다른 박자로 해 봐요.','Same move. Change the rhythm.','같은 동작 · 박자 바꾸기'],
 slow:['속도를 낮추고 같은 동작을 반복해요.','Slow down. Repeat that move.','천천히 반복'],
 space:['발이 꼬이지 않게 작게 움직여요.','Small steps. Do not cross your feet.','보폭을 작게'],
 steady:['균형을 잡고 가드로 돌아와요.','Find your balance. Hands back.','균형 잡고 가드'],
 listen:['다음 구령까지 가볍게 움직여요.','Move lightly until the next cue.','구령 사이에는 가볍게 이동'],
 check:['잽을 친 손이 돌아오는 걸 느껴 보세요.','Feel your jab come back.','앞손의 복귀에 집중'],
 keep:['시선은 앞에. 손은 가드로.','Eyes forward. Hands up.','시선은 정면'],
};
const campDeck=[
 ['잽과 가드 반응','잽 뒤에 앞손이 바로 돌아왔나요?','jab guard jab single jab','js slip jab js guard','jab slip guard js single','check'],
 ['첫 원투 연결','뒷손을 뻗을 때도 앞손이 볼 옆에 있었나요?','single jab jab single','combo guard combo combo','free combo free jab','guard'],
 ['잽의 거리 조절','두 번째 잽도 균형을 지키며 거뒀나요?','single jab single jab','double guard double double','out combo out out','steady'],
 ['발부터 움직이기','방향을 바꿔도 발 간격이 유지됐나요?','front back back front','left right right left','pivot front pivot back','space'],
 ['한 걸음과 잽','발을 내딛는 순간에 잽이 나갔나요?','front back front back','step back step back','entry walk entry entry','space'],
 ['움직이며 더블 잽','지난 잽 훈련과 비교해 이동 뒤 균형은 어땠나요?','sj jab step back','sd back double walk','entry out walk out','steady'],
 ['상대의 잽 읽기','가상의 상대를 시야에 두고 빠져나왔나요?','block duck block block duck','defend guard defend walk','angle walk angle back','keep'],
 ['피하고 받아치기','피한 뒤에도 바로 반격할 자세였나요?','js slip js js','cross guard cross cross','move walk move combo','steady'],
 ['방어에서 원투까지','받아친 다음에 다시 가드로 돌아왔나요?','walk guard left right','cross slip cross guard','counter answer guard counter','keep'],
 ['내 거리에서 이탈','원투를 끝낸 뒤 나갈 방향을 정했나요?','back front walk front back','step back sj walk','out entry pivot out','steady'],
 ['나만의 리듬','가장 편하게 이어진 조합은 무엇이었나요?','free jab free combo','free rhythm slow rhythm','free walk free free','breathe'],
];
campDeck.push(['첫날과 같은 세 라운드','첫날과 비교해 잽 뒤 가드가 더 자연스러웠나요?',...campDeck[0].slice(2)]);
function campTimeline(i,round,rest){
 const d=campDeck[i],seq=d[round+2].split(' ');
 if(rest)return [[0,'rest'],[12,'soon'],[17,seq[0]],[26,'count']];
 const events=[[0,['one','two','three'][round]],[5,seq[0]],[11,'listen']];
 let n=1;
 for(let t=17;t<166;t+=6){
  const cue=t===47?d[5]:t===89?'breathe':t===131?'reset':seq[n++%seq.length];
  events.push([t,cue]);
 }
 events.push([170,'ten'],[175,seq[0]]);
 return events;
}

const campCuts={"ready": [0.2, 1.655], "one": [2.255, 2.615], "two": [5.27, 1.61], "three": [7.28, 2.15], "rest": [9.83, 2.535], "soon": [12.765, 1.85], "count": [15.015, 2.26], "ten": [17.675, 2.065], "end": [20.14, 2.13], "final": [22.67, 2.59], "jab": [25.66, 1.495], "guard": [27.555, 1.825], "slip": [29.78, 1.765], "js": [31.945, 1.925], "combo": [34.27, 2.095], "single": [36.765, 1.855], "double": [39.02, 1.89], "out": [41.31, 1.785], "back": [43.495, 1.73], "front": [45.625, 2.255], "left": [48.28, 1.67], "right": [50.35, 1.57], "pivot": [52.32, 2.43], "step": [55.15, 1.5], "walk": [57.05, 1.705], "sj": [59.155, 1.83], "sd": [61.385, 1.78], "entry": [63.565, 2.105], "block": [66.07, 1.255], "duck": [67.725, 1.25], "defend": [69.375, 1.875], "angle": [71.65, 2.265], "cross": [74.315, 2.015], "move": [76.73, 2.46], "counter": [79.59, 1.465], "answer": [81.455, 1.35], "reset": [83.205, 1.965], "breathe": [85.57, 1.745], "free": [87.715, 2.525], "rhythm": [90.64, 2.22], "slow": [93.26, 2.33], "space": [95.99, 2.505], "steady": [98.895, 2.065], "listen": [101.36, 2.46], "check": [104.22, 1.74], "keep": [106.36, 1.79]},campPack=PUNCH_ERA_AUDIO;

const {campIDs,campIndex,campProgress}=Punch;
const campLabel=i=>(1+Math.floor(i/3))+'주차 · '+(1+i%3)+'회차';
const campName=i=>campDeck[i][0];
const campRounds=i=>lookup(campIDs[i]).focus.join('  /  ');
function campBar(n){
 return '<div class="cBar" aria-label="12회 중 '+n+'회 완료">'+campIDs.map((_,j)=>'<i class="'+(j<n?'past':j===n?'now':'')+'"></i>').join('')+'</div>';
}
function campToday(s){
 const n=campProgress(s.state);
 const today=day(Date.now());
 const last=s.state.history.slice().reverse().find(r=>campIndex(r)>=0&&full(r)&&r.done===3&&day(r.date)===today&&r.camp.step===n-1);
 return {n,done:!!last||n===12,i:last||n===12?n-1:n};
}
function campCard(s){
 const {i,n,done}=campToday(s),all=n===12;
 const headline=all?'4주 완주를 축하해요':done?'오늘의 3라운드 완료':campName(i);
 const caption=all?'첫날과 마지막 날, 내 가드는 어땠나요?':done?'다음 훈련 · '+campName(n):'장비 없이 10분 · 3분씩 3라운드';
 return '<section class="cCard" aria-label="무료 4주 홈 복싱"><div class="cTop"><span>홈 복싱 &nbsp; / &nbsp; '+campLabel(i)+'</span><span>'+n+' / 12</span></div>'+campBar(n)+
 '<h3>'+headline+'</h3><p>'+caption+'</p>'+
 (done?'<div class="cRow">'+mini('campMap',all?'다시 연습하기':'4주 일정 보기','cMain')+mini('record','기록 보기','cSide')+'</div>':
 '<div class="cRow"><button class="cMain" data-act="campGo" data-i="'+i+'">'+icon('play',19)+'코치와 시작</button>'+mini('campListen',icon('speaker',17)+'듣기','cSide')+'</div>')+
 (!done?'<div class="cFoot">'+mini('campMap','무료 4주 과정'+icon('chev',15),'blue')+'<span id="campPreview" role="status">'+(ringSpeech.ready()?'한국어 음성':'한국어 미지원 시 영어')+'</span></div>':'')+'</section>';
}
function campMap(s){
 const {n,done}=campToday(s);
 let parts='<section class="cMap"><p>주 3회, 편한 날에 순서대로 해요. 쉬어도 진도는 그대로예요. 세 라운드를 마치면 다음 훈련이 열려요.</p><p>기본 동작을 배운 분을 위한 섀도복싱이에요. 주변을 비우고 화면을 켜 두세요. 라운드 사이에 30초씩 쉬어요.</p><p>기기 한국어 음성 우선 · 미지원 시 영어 구령</p>';
 campWeeks.forEach((wk,w)=>{
  parts+='<h3>'+(w+1)+'주차 &nbsp; '+wk+'</h3>';
  for(let i=w*3;i<w*3+3;i++){
   const on=i===n,past=i<n;
   parts+='<button class="'+(on?'current':'')+'" data-act="campGo" data-i="'+i+'" '+(i>n?'disabled':'')+'><span><b>'+pad(i+1)+' &nbsp; '+campName(i)+'</b><small>'+campRounds(i)+'</small></span><em>'+(on?(done?'다음 시작':'시작'):past?'복습':'예정')+'</em></button>';
  }
 });
 dialog('무료 4주 홈 복싱',parts+'</section>');
}
function campResult(r,s){
 const i=campIndex(r),n=campProgress(s.state);
 if(i<0)return '';
 const finished=full(r);
 return '<section class="cCard cResult"><div class="cTop"><span>'+campLabel(i)+' · '+campName(i)+'</span><span>'+n+' / 12</span></div>'+campBar(n)+
 '<h3>'+(finished?campDeck[i][1]:'마친 '+r.done+'라운드를 기록했어요.')+'</h3><p>'+
 (!finished?'일부 기록은 진도에 포함되지 않아요.':n===12?'4주 과정 완료 · 원하는 회차를 복습해 보세요.':'다음 훈련은 '+campLabel(n)+' · '+campName(n))+'</p>'+
 (!s.state.active&&!s.error?mini('campMap','전체 일정'+icon('chev',16),'blue'):'')+'</section>';
}
let campFrame=null,campSilent=false,campBuffer=null,campSrc=null,campTicket=0;
function campStop(){
 campTicket++;
 if(campSrc){try{campSrc.stop()}catch{}campSrc=null}
}
function campLoad(){
 if(!audio)return Promise.resolve(null);
 if(!campBuffer){
  try{
   const bin=Uint8Array.from(atob(campPack),v=>v.charCodeAt(0));
   campBuffer=new Promise((resolve,reject)=>audio.decodeAudioData(bin.buffer,resolve,reject)).catch(()=>{campBuffer=null;return null});
  }catch{return Promise.resolve(null)}
 }
 return campBuffer;
}
function campSay(key,preview=false){
 campStop();ringSpeech.stop();
 const ticket=campTicket,valid=()=>ticket===campTicket&&document.visibilityState==='visible';
 const label=txt=>{const x=el(preview?'campPreview':'campSound');if(x&&valid())x.textContent=txt};
 const spare=async()=>{
  if(!valid())return;
  try{
   const [data,ready]=await Promise.all([campLoad(),audioReady]);
   if(!valid())return;
   if(!data||!ready||audio.state!=='running')throw Error();
   const src=audio.createBufferSource();campSrc=src;
   src.buffer=data;src.connect(audio.destination);
   const [at,len]=campCuts[key];
   src.start(0,Math.max(0,at-.05),len+.16);
   label('영어 구령 · 기기 한국어 미지원');
  }catch{label('소리 재생 실패 · 화면 구령을 확인하세요')}
 };
 if(ringSpeech.ready()&&ringSpeech.speak(calls[key][0],4400,spare,true))label('한국어 코치');
 else spare();
}
function campSync(s,i,active){
 const a=s.state.active;
 coachFrame=null;
 roundWake.sync(!!(wakeChoice&&active));
 campFrame={id:a.id,i,active,slot:-1,events:campTimeline(i,a.done,a.phase==='rest')};
 campUpdate(app.clock());
}
function campUpdate(c){
 const f=campFrame;if(!f||c.error)return;
 const elapsed=(c.phase==='rest'?30:180)-c.remainingMs/1000;
 let slot=0;
 while(slot+1<f.events.length&&f.events[slot+1][0]<=elapsed)slot++;
 if(slot===f.slot)return;
 f.slot=slot;
 const [at,key]=f.events[slot],caption=el('campWord');
 if(caption)caption.textContent=calls[key][2]||calls[key][0];
 const x=el('campSound');
 if(!f.active||!c.running||campSilent){if(x)x.textContent=campSilent?'코치 음성 꺼짐':'이어서 시작하면 음성이 나와요';return}
 const gap=(f.events[slot+1]?.[0]??(c.phase==='rest'?30:180))-elapsed;
 if(gap>=3.4)campSay(key);
 else if(x)x.textContent='다음 구령을 기다려 주세요';
}
function campAction(k,b,s){
 if(k==='campMute'){
  if(!campFrame||!s.running)return;
  campSilent=!campSilent;
  stopSample();
  if(!campSilent){unlockAudio();ringSpeech.refresh();ringSpeech.retry()}
  b.textContent=campSilent?'음성 켜기':'음성 끄기';
  campFrame.slot=-1;campUpdate(app.clock());return;
 }
 if(s.running||s.error||s.state.active)return;
 if(app.refreshStored()){render('home');return}
 if(k==='campMap'){stopSample();campMap(s);return}
 if(k==='campListen'){
  unlockAudio();ringSpeech.refresh();ringSpeech.retry();campSay(campTimeline(campToday(s).i,0,false)[1][1],true);return;
 }
 if(k!=='campGo')return;
 const i=Number(b.dataset.i);
 if(!Number.isInteger(i)||i<0||i>=12||i>campProgress(s.state))return;
 stopSample();campSilent=false;unlockAudio();campLoad();
 const keep=selected;
 try{launchPlan(campIDs[i],false,{prep:0,camp:{step:i}})}finally{selected=keep}
}

restoreTimer();
coverBoot=restoreCover();
render('home',true);
})();

if ('serviceWorker' in navigator && window.isSecureContext) {
 window.addEventListener('load', () => {
  navigator.serviceWorker.register('./sw.js', {scope:'./',updateViaCache:'none'})
    .catch(() => console.warn('오프라인 준비를 완료하지 못했습니다.'));
 }, {once:true});
}
