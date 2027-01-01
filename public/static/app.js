'use strict';
const $=id=>document.getElementById(id);let clips=[],channel='all',filter='all',view='catalog',toastTimer;const stateNames={publicado:'Publicado',programado:'Programado',producao:'Em produção',pronto:'Pronto'};const channelImg=n=>n==='Harlan Dusk'?'harlan':'silas';
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const dateBR=s=>s?s.split('-').reverse().join('/'):'Sem data';
const due=x=>x.release&&(x.status==='programado'||x.status==='producao')&&new Date(x.release+'T'+(x.time||'00:00')+':00-03:00')<new Date();
const dateLabel=x=>x.status==='producao'?'Previsão':x.status==='programado'?'Estreia':x.status==='publicado'?'Publicado':'Data';
function toast(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),4200)}
async function api(path){const r=await fetch(path,{cache:'no-store'});const x=await r.json();if(!r.ok)throw new Error(x.error||'Falha na conexão');return x}
async function load(){try{let x;try{x=await api('/api/catalog')}catch(e){x=await api('/catalog.json')}clips=x.clips;draw()}catch(e){toast('Não foi possível ler o catálogo. '+e.message)}}
function current(){let a=clips.filter(x=>channel==='all'||x.channel===channel);if(filter!=='all')a=a.filter(x=>x.status===filter);let q=$('search').value.trim().toLowerCase();if(q)a=a.filter(x=>(x.title+' '+x.channel).toLowerCase().includes(q));let s=$('sort').value;if(s==='title')a.sort((a,b)=>a.title.localeCompare(b.title));else a.sort((a,b)=>s==='oldest'?(a.release||'9999').localeCompare(b.release||'9999'):(b.release||'0000').localeCompare(a.release||'0000'));return a}
function draw(){const selected=clips.filter(x=>channel==='all'||x.channel===channel);$('totalSide').textContent=clips.length;$('statTotal').textContent=selected.length;$('statPublic').textContent=selected.filter(x=>x.status==='publicado').length;$('statScheduled').textContent=selected.filter(x=>x.status==='programado').length;$('statProduction').textContent=selected.filter(x=>x.status==='producao').length;$('catalogTitle').textContent=channel==='all'?'Todos os clipes':channel;let a=current();$('cards').innerHTML=a.length?a.map(card).join(''):'<div class="empty">Nenhum clipe encontrado. Tente outro filtro.</div>';calendar()}
function coverSrc(x){return x.coverData&&x.coverData.startsWith('data:image/jpeg;base64,')?x.coverData:(x.cover?'/covers/'+x.cover:'')}
function card(x){let state=stateNames[x.status]||'Pronto';let yt=x.youtube?'<a class="yt-btn" href="'+esc(x.youtube)+'" target="_blank" rel="noopener noreferrer">▶ Assistir no YouTube</a>':'<span class="muted">Link disponível após lançamento</span>';let progress=x.totalScenes?'<div class="production"><small><span>Principais aprovadas</span><span>'+esc(x.approved||0)+' / '+esc(x.totalScenes)+'</span></small><div class="meter"><span data-width="'+Math.round((x.approved||0)/x.totalScenes*100)+'"></span></div><small><span>Transições aprovadas</span><span>'+esc(x.transitionsApproved||0)+' / '+esc(x.transitionsTotal||0)+'</span></small></div>':'';return '<article class="clip-card"><div class="thumb">'+(coverSrc(x)?'<img loading="lazy" src="'+esc(coverSrc(x))+'" alt="Capa de '+esc(x.title)+'">':'')+'<span class="thumbnail-state pill '+esc(x.status)+'">'+state+'</span>'+(x.duration?'<span class="duration">'+esc(x.duration)+'</span>':'')+(x.coverPreview?'<span class="preview-label">Prévia · capa pendente</span>':'')+'</div><div class="clip-body"><div class="clip-top"><span class="artist"><img src="/covers/'+channelImg(x.channel)+'.png" alt="">'+esc(x.channel)+'</span><span class="muted">1080p'+(x.status==='producao'?' alvo':'')+'</span></div>'+(x.youtube?'<a class="clip-title" target="_blank" rel="noopener noreferrer" href="'+esc(x.youtube)+'">'+esc(x.title)+'</a>':'<span class="clip-title">'+esc(x.title)+'</span>')+'<div class="meta">'+dateLabel(x)+' <b>'+esc(dateBR(x.release))+(x.time?' · '+esc(x.time)+' BRT':'')+'</b></div>'+(due(x)?'<div class="meta amber">Horário previsto já passou · confirmar estado</div>':'')+progress+'<div class="clip-actions">'+yt+'</div></div></article>'}
function calendar(){let a=clips.filter(x=>(channel==='all'||x.channel===channel)&&x.release).sort((a,b)=>(a.release+a.time).localeCompare(b.release+b.time));$('calendarList').innerHTML=a.map(x=>'<div class="calendar-row"><div class="calendar-date">'+dateBR(x.release)+'<small>'+esc(x.time||'Horário não registrado')+'</small></div>'+(coverSrc(x)?'<img src="'+esc(coverSrc(x))+'" alt="">':'<div></div>')+'<div><h3>'+(x.youtube?'<a href="'+esc(x.youtube)+'" target="_blank" rel="noopener">'+esc(x.title)+'</a>':esc(x.title))+'</h3><span class="muted">'+esc(x.channel)+'</span></div><span class="pill '+esc(x.status)+'">'+stateNames[x.status]+'</span></div>').join('')||'<div class="empty">Sem datas cadastradas.</div>'}
function setView(name){view=name;document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));$('crumbText').textContent={catalog:'CATÁLOGO',live:'RENDER AO VIVO',calendar:'CALENDÁRIO'}[name];$('catalogPanel').hidden=name!=='catalog';$('calendarPanel').hidden=name!=='calendar';$('livePanel').hidden=name==='calendar';$('summary').hidden=name==='live';$('pageTitle').textContent={catalog:'Seu estúdio, em um só lugar.',live:'Renderização em tempo real.',calendar:'Tudo no calendário.'}[name];$('pageSub').textContent={catalog:'Gerencie cada clipe, acompanhe a produção e acesse seus lançamentos.',live:'Acompanhe as duas filas e os indicadores da sua RTX.',calendar:'Datas confirmadas e previstas de cada canal, em horário de Brasília.'}[name];document.querySelector('.sidebar').classList.remove('open');draw()}
function meter(id,v){const e=$(id);if(typeof v==='number'&&Number.isFinite(v))e.style.width=Math.max(0,Math.min(100,v))+'%';else e.style.width='0%'}
function duration(s){if(s==null)return '—';const h=Math.floor(s/3600),m=Math.floor(s%3600/60),ss=Math.floor(s%60);return (h?h+'h ':'')+String(m).padStart(2,'0')+'m '+String(ss).padStart(2,'0')+'s'}
function setText(id,v){$(id).textContent=v}
function updateBatch(b,offline=false){const panel=$('batchProgress');if(!b||!Number.isFinite(b.total)||b.total<=0){panel.hidden=true;return}panel.hidden=false;setText('batchLabel',b.label||'Lote atual');setText('batchCount',b.processed+'/'+b.total+' planos');meter('batchBar',100*b.processed/b.total);const redo=Array.isArray(b.redo)?b.redo:[];setText('batchDetail',b.rendered+' renderizados + '+b.reused+' reaproveitados'+(redo.length?' | Refação pendente: '+redo.join(', '):'')+(offline?' | Último sinal do PC':''));}
function updateActivePreview(job){const box=$('activePreview'),im=$('activePreviewImage');const uri=job?.preview;if(typeof uri!=='string'||uri.length>33000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(uri)){box.hidden=true;im.removeAttribute('src');return}if(im.getAttribute('src')!==uri)im.setAttribute('src',uri);box.hidden=false;}
async function monitor(){try{const x=await api('/api/status');checkRenderAlerts(x.completed);updateBatch(x.batch,x.online!==true);const online=x.online===true;const g=online?x.gpu:null;const job=online?x.active[0]:null;updateActivePreview(job);setText('connection',online?'PC conectado':'PC offline');$('liveBadge').className='pill '+(online&&job?'running':'neutral');setText('liveBadge',online?(job?'Renderizando':'Fila vazia'):'Computador offline');setText('renderTitle',online?(job?job.name.replaceAll('/',' · '):'Nenhum render ativo'):'Aguardando o computador');setText('renderSub',online?(job?job.stage:'Aguardando a próxima cena'):'Sem telemetria recente. O catálogo continua disponível.');setText('elapsed',job?duration(job.elapsed):'—');setText('waiting',online?x.waiting.length:'—');setText('activeModel',job?job.model:'Nenhum');let bar=$('renderProgress').querySelector('.bar');bar.classList.toggle('indeterminate',!!job&&!job.progress);meter('renderBar',job?.progress?.percent??0);setText('renderStep',job?.progress?(job.progress.step+' de '+job.progress.total+' passos de difusão · '+job.stage):job?'Processo ativo · sem porcentagem disponível':online?'GPU disponível para a próxima geração.':'O próximo sinal do PC reativa o monitor.');$('engineList').innerHTML=(x.engines||[]).map(e=>'<span class="engine '+(online&&e.online?'online ':'')+(online&&e.running?'active':'')+'"><i></i>'+esc(e.name)+' · '+(online&&e.online?e.running?'Ativo':'Ocioso':'Offline')+'</span>').join('');if(g){setText('gpuName',g.name);setText('gpuUtil',g.utilization==null?'—':Math.round(g.utilization)+'%');meter('gpuUtilBar',g.utilization);setText('gpuVram',g.vramUsed==null?'—':(g.vramUsed/1024).toFixed(1)+' / '+(g.vramTotal/1024).toFixed(0)+' GB');meter('gpuVramBar',100*g.vramUsed/g.vramTotal);setText('gpuTemp',g.temperature==null?'—':g.temperature.toFixed(0)+'°C');meter('gpuTempBar',g.temperature);$('gpuTempBar').parentElement.classList.toggle('hot',g.temperature>=85);setText('gpuHotspot',g.hotspot==null?'\u2014':g.hotspot.toFixed(0)+'\u00b0C');meter('gpuHotspotBar',g.hotspot==null?0:g.hotspot);$('gpuHotspotBar').parentElement.classList.toggle('hot',g.hotspot!=null&&g.hotspot>=95);setText('gpuPower',g.power==null?'—':Math.round(g.power)+' / '+Math.round(g.powerLimit)+' W');meter('gpuPowerBar',100*g.power/g.powerLimit)}else{setText('gpuName','RTX 3060 · aguardando sinal');['gpuUtil','gpuVram','gpuTemp','gpuHotspot','gpuPower'].forEach(id=>setText(id,'—'));['gpuUtilBar','gpuVramBar','gpuTempBar','gpuHotspotBar','gpuPowerBar'].forEach(id=>meter(id,0))}setText('lastUpdate',x.updated?'Último sinal do PC: '+x.updated.replace('T',' '):'Nenhum sinal recebido ainda');$('diskSide').innerHTML=online?(x.disks||[]).map(d=>'<div><span>'+esc(d.drive)+'</span><b>'+d.free.toFixed(1)+' GB livres</b></div>').join(''):''}catch(e){updateActivePreview(null);setText('connection','Aguardando sincronização');setText('liveBadge','Offline');setText('renderTitle','Aguardando o computador');setText('renderSub','Catálogo disponível, sem sinal da telemetria.');}}
function applyProgress(){document.querySelectorAll('[data-width]').forEach(e=>e.style.width=e.dataset.width+'%')}
const originalDraw=draw;draw=function(){originalDraw();applyProgress()};
document.querySelectorAll('[data-channel]').forEach(b=>b.addEventListener('click',()=>{channel=b.dataset.channel;document.querySelectorAll('[data-channel]').forEach(x=>x.classList.toggle('active',x===b));setView('catalog')}));
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('active',x===b));draw()}));
$('search').addEventListener('input',draw);$('sort').addEventListener('change',draw);$('menuToggle').addEventListener('click',()=>document.querySelector('.sidebar').classList.toggle('open'));

// Sound defaults on; browsers may require the first real interaction to unlock audio.
const alertPrefKey='renderStudioSoundEnabled';
function readAlertPref(){try{return localStorage.getItem(alertPrefKey)!=='off'}catch(e){return true}}
let alertAudio=null,alertEnabled=readAlertPref(),alertReady=false,seenRenderEvents=new Set();
const alertButton=$('alertToggle');
function paintAlertButton(){
 if(!alertButton)return;
 alertButton.textContent=alertEnabled?'🔊 Alertas ativados':'🔕 Ativar alertas';
 alertButton.classList.toggle('alerts-on',alertEnabled);
 alertButton.setAttribute('aria-pressed',String(alertEnabled));
 alertButton.title=alertEnabled?'Desativar aviso sonoro':'Ativar aviso sonoro';
}
async function unlockAlertAudio(){
 if(!alertEnabled)return;
 try{const Audio=window.AudioContext||window.webkitAudioContext;if(Audio){alertAudio=alertAudio||new Audio();if(alertAudio.state!=='running')await alertAudio.resume()}}catch(e){}
}
async function toggleAlerts(){
 alertEnabled=!alertEnabled;
 try{localStorage.setItem(alertPrefKey,alertEnabled?'on':'off')}catch(e){}
 paintAlertButton();
 if(alertEnabled){
  await unlockAlertAudio();
  if('Notification' in window&&Notification.permission==='default'){try{await Notification.requestPermission()}catch(e){}}
  toast('Aviso sonoro ativado.');beep();
 }else{toast('Som silenciado. Os avisos na tela continuam.')}
}
function unlockOnInteraction(e){if(e.target!==alertButton&&!alertButton?.contains(e.target))void unlockAlertAudio()}
document.addEventListener('pointerup',unlockOnInteraction,true);
document.addEventListener('keydown',unlockOnInteraction,true);
document.addEventListener('click',unlockOnInteraction,true);
paintAlertButton();
function beep(){if(!alertEnabled||!alertAudio||alertAudio.state!=='running')return;try{let t=alertAudio.currentTime;for(let i=0;i<2;i++){const o=alertAudio.createOscillator(),g=alertAudio.createGain();o.type='sine';o.frequency.value=i?880:660;g.gain.setValueAtTime(0,t+i*.18);g.gain.linearRampToValueAtTime(.12,t+i*.18+.02);g.gain.exponentialRampToValueAtTime(.001,t+i*.18+.16);o.connect(g).connect(alertAudio.destination);o.start(t+i*.18);o.stop(t+i*.18+.17)}}catch(e){}}
function checkRenderAlerts(events){events=events||[];if(!alertReady){events.forEach(e=>seenRenderEvents.add(e.id));alertReady=true;return}for(let e of events){if(seenRenderEvents.has(e.id))continue;seenRenderEvents.add(e.id);if(seenRenderEvents.size>600)seenRenderEvents=new Set(events.map(x=>x.id));const title=e.outcome==='success'?'Render concluído!':e.outcome==='error'?'Render apresentou erro':'Render saiu da fila';toast(title+' · '+e.name);const old=document.getElementById('renderNotice');if(old){old.hidden=false;old.textContent=title+' · '+e.name+' · '+(e.time||'').split('T').pop()}beep();if(alertEnabled&&'Notification' in window&&Notification.permission==='granted'){try{new Notification(title,{body:e.name+' · '+e.model,tag:'render-'+e.id,icon:'/covers/silas.png'})}catch(err){}}}}
alertButton?.addEventListener('click',toggleAlerts);

load();monitor();setInterval(monitor,15000);setInterval(load,30000);
// The selected file and loaded video share an immutable ID; refresh never changes a loaded player.
let renderList=[],selectedRender=null,playingRender=null,renderListPending=false;
const renderSelect=$('renderSelect'),renderPlay=$('renderPlay'),renderPlayer=$('renderPlayer'),renderVideoStatus=$('renderVideoStatus');
const renderLabel=v=>v.name.replaceAll('/',' · ')+' · '+new Date(v.created).toLocaleString('pt-BR');
const fileLabel=v=>v.model+' · '+v.name;
// Per-browser history. IDs identify each individual version, not only its scene number.
const openedRenderKey='render-studio.opened-renders.v1';
let openedRenderIds=new Set();
try{const saved=JSON.parse(localStorage.getItem(openedRenderKey)||'[]');if(Array.isArray(saved))openedRenderIds=new Set(saved.filter(id=>typeof id==='string'));}catch(e){}
function styleRenderOption(option){
 const id=option.value;if(!id)return;
 const opened=openedRenderIds.has(id);
 option.className=opened?'render-opened':'render-new';
 option.textContent=(opened?'[\u2713 ABERTO] ':'[NOVO] ')+option.dataset.renderLabel;
}
function makeRenderOption(v,suffix=''){
 const option=new Option('',v.id);
 option.dataset.renderLabel=renderLabel(v)+suffix;
 styleRenderOption(option);
 return option;
}
// Mobile uses an HTML picker because Android's native select ignores option colors.
const mobileRenderPicker=document.createElement('div');
mobileRenderPicker.className='mobile-render-picker';
const mobileRenderToggle=document.createElement('button');
mobileRenderToggle.type='button';
mobileRenderToggle.className='mobile-render-toggle';
mobileRenderToggle.setAttribute('aria-expanded','false');
mobileRenderToggle.setAttribute('aria-controls','mobileRenderChoices');
const mobileRenderChoices=document.createElement('div');
mobileRenderChoices.id='mobileRenderChoices';
mobileRenderChoices.className='mobile-render-choices';
mobileRenderChoices.hidden=true;
mobileRenderChoices.setAttribute('role','group');
mobileRenderChoices.setAttribute('aria-label','Renders concluídos');
mobileRenderPicker.append(mobileRenderToggle,mobileRenderChoices);
renderSelect.after(mobileRenderPicker);
renderSelect.parentElement.classList.add('has-mobile-render-picker');
function closeMobileRenderPicker(focus=false){
 mobileRenderChoices.hidden=true;mobileRenderToggle.setAttribute('aria-expanded','false');
 if(focus)mobileRenderToggle.focus();
}
mobileRenderToggle.addEventListener('click',()=>{
 const open=mobileRenderChoices.hidden;
 mobileRenderChoices.hidden=!open;
 mobileRenderToggle.setAttribute('aria-expanded',String(open));
});
document.addEventListener('click',event=>{
 if(!mobileRenderPicker.contains(event.target))closeMobileRenderPicker();
});
mobileRenderPicker.addEventListener('keydown',event=>{
 if(event.key==='Escape'){event.preventDefault();closeMobileRenderPicker(true);}
});
function mobileRenderText(button,option){
 const opened=openedRenderIds.has(option.value);
 button.classList.toggle('render-opened',!!option.value&&opened);
 button.classList.toggle('render-new',!!option.value&&!opened);
 const status=document.createElement('span');
 status.className='mobile-render-status';
 status.textContent=option.value?(opened?'\u2713 ABERTO':'NOVO'):'';
 const name=document.createElement('span');
 name.className='mobile-render-name';
 name.textContent=option.dataset.renderLabel||option.textContent;
 button.replaceChildren(status,name);
}
function refreshMobileRenderPicker(){
 const options=Array.from(renderSelect.options);
 const chosen=options.find(o=>o.value===renderSelect.value)||options[0];
 if(chosen)mobileRenderText(mobileRenderToggle,chosen);
 mobileRenderToggle.disabled=!options.some(o=>o.value);
 if(mobileRenderToggle.disabled)closeMobileRenderPicker();
 const focusedId=document.activeElement?.dataset?.renderId;
 const buttons=options.filter(o=>o.value).map(option=>{
  const button=document.createElement('button');
  button.type='button';button.className='mobile-render-choice';
  button.dataset.renderId=option.value;
  button.setAttribute('aria-pressed',String(option.value===renderSelect.value));
  mobileRenderText(button,option);
  button.addEventListener('click',()=>{
   renderSelect.value=option.value;
   renderSelect.dispatchEvent(new Event('change',{bubbles:true}));
   closeMobileRenderPicker(true);
  });
  return button;
 });
 mobileRenderChoices.replaceChildren(...buttons);
 if(focusedId&&!mobileRenderChoices.hidden)buttons.find(b=>b.dataset.renderId===focusedId)?.focus();
}
refreshMobileRenderPicker();
function refreshRenderHistory(){
 for(const option of renderSelect.options)styleRenderOption(option);
 renderSelect.classList.toggle('render-opened',openedRenderIds.has(renderSelect.value));
 renderSelect.classList.toggle('render-new',!!renderSelect.value&&!openedRenderIds.has(renderSelect.value));
 refreshMobileRenderPicker();
}
function markRenderOpened(id){
 if(!id||openedRenderIds.has(id))return;
 openedRenderIds.add(id);
 try{localStorage.setItem(openedRenderKey,JSON.stringify([...openedRenderIds]));}catch(e){}
 refreshRenderHistory();
}
window.addEventListener('storage',event=>{
 if(event.key!==openedRenderKey)return;
 try{const saved=JSON.parse(event.newValue||'[]');if(Array.isArray(saved)){openedRenderIds=new Set(saved);refreshRenderHistory();}}catch(e){}
});
function showSelectedRender(){
 refreshRenderHistory();
 const v=selectedRender;const available=!!v&&renderList.some(x=>x.id===v.id);
 renderPlay.disabled=!available;
 if(playingRender&&v?.id===playingRender.id)return;
 renderVideoStatus.textContent=v?(available?'Selecionado: '+fileLabel(v)+' — clique em Assistir.':'Fora dos renders recentes. Selecione outro arquivo.'):'Aguardando vídeos concluídos.';
}
function unloadRender(){
 playingRender=null;
 renderPlayer.pause();
 renderPlayer.removeAttribute('src');
 renderPlayer.load();
 renderPlayer.hidden=true;
}
async function loadRenders(){
 if(renderListPending)return;
 renderListPending=true;
 try{
  const r=await fetch('/api/renders',{cache:'no-store'});if(!r.ok)return;
  const x=await r.json(),list=Array.isArray(x.renders)?x.renders:[];
  const oldId=renderSelect.value;
  const oldRecord=selectedRender||renderList.find(v=>v.id===oldId)||playingRender;
  const key=list.map(v=>v.id).join(',');
  if(key===renderList.map(v=>v.id).join(',')&&renderSelect.options.length&&(!list.length||selectedRender))return;
  renderList=list;
  // Retain the exact previous selection even if it has dropped out of the newest-ten list.
  selectedRender=list.find(v=>v.id===oldId)||((oldId&&oldRecord?.id===oldId)?oldRecord:null)||list[0]||null;
  renderSelect.replaceChildren();
  for(const v of list)renderSelect.add(makeRenderOption(v));
  if(selectedRender&&!list.some(v=>v.id===selectedRender.id)){
   renderSelect.add(makeRenderOption(selectedRender,' (fora dos recentes)'));
  }
  if(!selectedRender)renderSelect.add(new Option('Aguardando vídeo...',''));
  renderSelect.value=selectedRender?.id||'';
  $('renderCount').textContent=list.length+' '+(list.length===1?'vídeo':'vídeos');
  // Never leave a different scene visible beneath the dropdown.
  if(playingRender&&playingRender.id!==selectedRender?.id)unloadRender();
  showSelectedRender();
 }catch(e){}finally{renderListPending=false}
}
renderSelect.addEventListener('change',()=>{
 const id=renderSelect.value;
 const next=renderList.find(v=>v.id===id)||(selectedRender?.id===id?selectedRender:null);
 if(playingRender&&id!==playingRender.id)unloadRender();
 selectedRender=next||null;
 showSelectedRender();
});
renderPlay.addEventListener('click',()=>{
 const id=renderSelect.value;
 const v=renderList.find(v=>v.id===id);if(!v)return;
 if(playingRender?.id!==id||renderPlayer.error){
  unloadRender();
  selectedRender=v;
  playingRender=v;
  renderPlayer.src='/api/render?id='+encodeURIComponent(id);
  renderPlayer.hidden=false;
 }
 if(!renderPlayer.paused){renderVideoStatus.textContent='Arquivo em reprodução: '+fileLabel(v);return;}
 renderVideoStatus.textContent='Carregando: '+fileLabel(v);
 renderPlayer.play().catch(()=>{
  if(playingRender?.id===id)renderVideoStatus.textContent='Arquivo: '+fileLabel(v)+' — pressione reproduzir no player.';
 });
});
renderPlayer.addEventListener('loadedmetadata',()=>{
 if(playingRender&&renderSelect.value===playingRender.id)markRenderOpened(playingRender.id);
 if(playingRender&&renderSelect.value===playingRender.id)renderVideoStatus.textContent='Arquivo em reprodução: '+fileLabel(playingRender);
});
renderPlayer.addEventListener('playing',()=>{
 if(playingRender&&renderSelect.value===playingRender.id)markRenderOpened(playingRender.id);
 if(playingRender&&renderSelect.value===playingRender.id)renderVideoStatus.textContent='Arquivo em reprodução: '+fileLabel(playingRender);
});
renderPlayer.addEventListener('error',()=>{
 if(playingRender&&renderSelect.value===playingRender.id&&renderPlayer.getAttribute('src'))renderVideoStatus.textContent='Não foi possível reproduzir: '+fileLabel(playingRender)+' — tente novamente ou selecione outro render.';
});
loadRenders();setInterval(loadRenders,15000);
