const $=id=>document.getElementById(id);
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
let scripts=store.get('tp.scripts',null)||[{id:uid(),title:'Exemplo',text:'Olá! Este é o seu teleprompter.\n\nToque na tela para pausar ou continuar.\n\nArraste para voltar ou avançar o texto.\n\nUse os botões − e + para ajustar a velocidade.'}];
let cur=store.get('tp.cur',scripts[0].id);
const cfg=Object.assign({size:44,margin:6,gpos:30,delay:3,mirror:false,height:45,pos:'top',shade:40,speed:20},store.get('tp.cfg',{}));
const doc=()=>scripts.find(s=>s.id===cur)||scripts[0];
const persist=()=>{store.set('tp.scripts',scripts);store.set('tp.cur',cur)};

/* roteiros */
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function info(){const n=doc().text.trim().split(/\s+/).filter(Boolean).length;$('info').textContent=`${n} palavras · cerca de ${fmt(n/140*60)} de fala`}
function render(){
  $('list').replaceChildren(...scripts.map(s=>new Option(s.title||'Sem título',s.id)));
  cur=doc().id;$('list').value=cur;$('title').value=doc().title;$('text').value=doc().text;info();
}
$('list').onchange=e=>{cur=e.target.value;persist();render()};
$('title').oninput=e=>{doc().title=e.target.value;$('list').selectedOptions[0].text=e.target.value||'Sem título';persist()};
$('text').oninput=e=>{doc().text=e.target.value;info();persist()};
$('new').onclick=()=>{const s={id:uid(),title:'Novo roteiro',text:''};scripts.push(s);cur=s.id;persist();render();$('text').focus()};
$('del').onclick=()=>{if(!confirm('Excluir este roteiro?'))return;scripts=scripts.filter(s=>s.id!==cur);if(!scripts.length)scripts=[{id:uid(),title:'Novo roteiro',text:''}];cur=scripts[0].id;persist();render()};
async function deliver(file){
  if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
$('exp').onclick=()=>deliver(new File([JSON.stringify(scripts,null,1)],'roteiros-teleprompter.json',{type:'application/json'}));
$('imp').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;const t=await f.text();let list;
  if(/\.json$/i.test(f.name)){
    try{list=JSON.parse(t);if(!Array.isArray(list)||!list.every(s=>s&&typeof s.text==='string'))throw 0}catch{alert('Arquivo inválido.');return}
  }else list=[{title:f.name.replace(/\.txt$/i,''),text:t}];
  for(const s of list){const old=scripts.find(o=>o.id===s.id);
    if(old&&old.text===s.text&&old.title===s.title)continue;
    const n={id:uid(),title:String(s.title||'Importado'),text:s.text};scripts.push(n);cur=n.id}
  persist();render();e.target.value='';
};

/* palco */
const stage=$('stage'),win=$('win'),script=$('script'),cam=$('cam');
let y=0,playing=false,last=0,raf,timer,elapsed=0,recMode=false,stream,facing='user',rec,chunks=[],lock,video,camReq=0;
const guideY=()=>win.clientHeight*cfg.gpos/100;
const draw=()=>{script.style.transform=`translate3d(0,${guideY()-y}px,0)`};
const maxY=()=>Math.max(0,script.offsetHeight-parseFloat(getComputedStyle(script).fontSize));
function layout(){
  script.style.fontSize=cfg.size+'px';script.style.padding=`0 ${cfg.margin}%`;
  $('flip').classList.toggle('mirror',cfg.mirror);
  const h=recMode?cfg.height:100;
  win.style.height=h+'%';win.style.bottom='auto';
  win.style.top=!recMode?'0':cfg.pos==='top'?'0':cfg.pos==='mid'?(100-h)/2+'%':100-h+'%';
  stage.style.setProperty('--shade',cfg.shade/100);
  $('guide').style.top=guideY()+'px';$('spd').textContent=cfg.speed;draw();
}
for(const k of ['size','margin','gpos','delay','mirror','height','pos','shade']){
  const el=$(k),check=el.type==='checkbox';el[check?'checked':'value']=cfg[k];
  el.oninput=()=>{cfg[k]=check?el.checked:k==='pos'?el.value:+el.value;store.set('tp.cfg',cfg);layout()};
}
function tick(t){
  const dt=Math.min(.1,(t-last)/1000);last=t;
  y=Math.min(maxY(),y+cfg.speed*cfg.size*dt/20);elapsed+=dt;$('clock').textContent=fmt(elapsed);draw();
  if(y>=maxY())return pause();
  raf=requestAnimationFrame(tick);
}
async function wake(){try{lock=await navigator.wakeLock?.request('screen')}catch{}}
function run(){playing=true;stage.classList.add('playing');$('play').textContent='❚❚ Pausar';$('opts').hidden=true;last=performance.now();raf=requestAnimationFrame(tick)}
function pause(){clearInterval(timer);timer=null;$('count').hidden=true;playing=false;cancelAnimationFrame(raf);stage.classList.remove('playing');$('play').textContent='▶ Rolar'}
function countdown(then){
  let n=cfg.delay;if(!n)return then();
  $('opts').hidden=true;$('count').hidden=false;$('count').textContent=n;
  timer=setInterval(()=>{if(--n>0){$('count').textContent=n;return}clearInterval(timer);timer=null;$('count').hidden=true;then()},1000);
}
const toggle=()=>{if(playing||timer)return pause();if(y>=maxY())restart();countdown(run)};
function restart(){y=0;elapsed=0;$('clock').textContent='0:00';draw()}
const speed=d=>{cfg.speed=Math.max(1,Math.min(100,cfg.speed+d));store.set('tp.cfg',cfg);$('spd').textContent=cfg.speed};
const nudge=d=>{y=Math.max(0,Math.min(maxY(),y+d));draw()};

function stopCam(){camReq++;stream?.getTracks().forEach(t=>t.stop());stream=null;cam.srcObject=null}
async function startCam(){
  stopCam();const req=camReq;
  try{
    const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:facing,width:{ideal:1920},height:{ideal:1080}},audio:true});
    if(req!==camReq){s.getTracks().forEach(t=>t.stop());return}
    stream=s;cam.srcObject=s;cam.classList.toggle('front',facing==='user');cam.play().catch(()=>{});
  }catch(e){if(req===camReq)alert('Não consegui abrir a câmera e o microfone. Verifique a permissão nos Ajustes. ('+e.name+')')}
}
async function open(withCam){
  recMode=withCam;stage.classList.toggle('rec',withCam);stage.hidden=false;$('home').hidden=true;
  for(const el of [cam,$('swap'),$('recBtn'),...document.querySelectorAll('#opts .r')])el.hidden=!withCam;
  script.textContent=doc().text;restart();layout();wake();
  if(withCam)await startCam();
}
function close(){pause();if(rec)stopRec();stopCam();lock?.release().catch(()=>{});lock=null;stage.hidden=true;$('home').hidden=false}

/* gravação */
function startRec(){
  if(!stream||!window.MediaRecorder){alert('Gravação indisponível neste navegador ou câmera não liberada.');return}
  const type=['video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
  const r=new MediaRecorder(stream,{...(type&&{mimeType:type}),videoBitsPerSecond:8e6});
  const parts=[];
  r.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
  r.onstop=()=>{
    if(rec===r){rec=null;pause();$('recBtn').classList.remove('on');$('recBtn').textContent='● Gravar';$('swap').disabled=false}
    if(!parts.length)return;
    const mime=r.mimeType||type||'video/mp4',ext=mime.includes('mp4')?'mp4':'webm';
    video=new File(parts,`gravacao-${new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')}.${ext}`,{type:mime});
    $('result').src=URL.createObjectURL(video);$('done').hidden=false;
  };
  rec=r;r.start(1000);$('recBtn').classList.add('on');$('recBtn').textContent='■ Parar';$('swap').disabled=true;
}
function stopRec(){pause();if(rec&&rec.state!=='inactive')rec.stop()}
$('recBtn').onclick=()=>{if(rec)return stopRec();if(timer)return pause();pause();countdown(()=>{startRec();if(rec)run()})};
$('save').onclick=()=>deliver(video);
$('discard').onclick=()=>{if(!confirm('Fechar? Se não salvou, o vídeo será perdido.'))return;URL.revokeObjectURL($('result').src);$('result').removeAttribute('src');video=null;$('done').hidden=true};

$('goPlay').onclick=()=>open(false);$('goRec').onclick=()=>open(true);
$('back').onclick=close;$('play').onclick=toggle;$('restart').onclick=()=>{pause();restart()};
$('slow').onclick=()=>speed(-2);$('fast').onclick=()=>speed(2);
$('cfg').onclick=()=>{pause();$('opts').hidden=!$('opts').hidden};
$('swap').onclick=()=>{facing=facing==='user'?'environment':'user';startCam()};

/* toque e arraste */
let drag=null;
for(const el of [win,cam]){
  el.onpointerdown=e=>{drag={y:e.clientY,start:y,moved:false};el.setPointerCapture(e.pointerId)};
  el.onpointermove=e=>{if(!drag)return;const d=e.clientY-drag.y;if(Math.abs(d)>8)drag.moved=true;if(drag.moved){drag.start-=d;drag.y=e.clientY;y=Math.max(0,Math.min(maxY(),drag.start));draw()}};
  el.onpointerup=()=>{if(drag&&!drag.moved){if(!$('opts').hidden)$('opts').hidden=true;else toggle()}drag=null};
  el.onpointercancel=()=>{drag=null};
}
/* teclado e controles Bluetooth */
addEventListener('keydown',e=>{
  if(stage.hidden||!$('done').hidden)return;
  const map={' ':toggle,Enter:toggle,ArrowUp:()=>speed(2),ArrowDown:()=>speed(-2),ArrowLeft:()=>nudge(-cfg.size*2),ArrowRight:()=>nudge(cfg.size*2),PageUp:()=>nudge(-cfg.size*3),PageDown:toggle,Escape:close};
  if(map[e.key]){e.preventDefault();document.activeElement?.blur();map[e.key]()}
});
addEventListener('resize',()=>{if(!stage.hidden)layout()});
document.addEventListener('visibilitychange',()=>{
  if(stage.hidden)return;
  if(document.hidden){if(rec)stopRec();else pause()}
  else{wake();if(recMode&&!stream?.getTracks().every(t=>t.readyState==='live'))startCam()}
});
render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
