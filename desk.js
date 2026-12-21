'use strict';
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
const svg=(body,box='0 0 24 24',attr='')=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'" aria-hidden="true" fill="currentColor" '+attr+'>'+body+'</svg>';
const pix=d=>svg('<path d="'+d+'"/>','0 0 24 24','shape-rendering="crispEdges"');
const line=d=>svg('<path d="'+d+'" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>');
const icons={
  terminal:pix("M1 3h4v3h3v3h3v5H8v3H5v3H1v-4h3v-3h3v-3H4V7H1zM12 17h11v3H12z"),
  moon:pix("M10 1h5v2h-3v3h-2v6h2v2h2v2h6v-2h3v4h-2v2h-3v2H8v-2H5v-2H3v-3H1V8h2V5h3V3h4zM19 2h2v2h2v2h-2v2h-2V6h-2V4h2z"),
  sun:pix("M11 0h2v4h-2zM11 20h2v4h-2zM0 11h4v2H0zM20 11h4v2h-4zM3 3h3v3H3zM18 3h3v3h-3zM3 18h3v3H3zM18 18h3v3h-3zM9 6h6v2h2v2h1v5h-2v2h-2v1H9v-2H7v-2H6V9h2V8h1z"),
  mail:svg('<path fill-rule="evenodd" d="M1 4h22v16H1zm2 2v1h2v2h3v2h3v2h2v-2h3V9h3V7h2V6zm0 4v8h18v-8h-2v2h-3v2h-2v1h-4v-1H8v-2H5v-2z"/>'),
  folder:svg('<path d="M2 19V5a1 1 0 0 1 1-1h6l3 3h9v3M2 19l2.5-9H23l-2.5 9z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="none"/>'),
  bigfolder:svg('<path fill="#214fcd" d="M1 4h9v2h2v1h10v2h1v11H2v-1H1z"/><path fill="#79adff" d="M2 5h7v2h2v1h10v6H2z"/><path fill="#f2faff" d="M4 9h15v5H4z"/><path fill="#3166ff" d="M4 11h19v5h-1v3H2v-3h1v-3h1z"/><path fill="#538fff" d="M5 11h18v1H5zM4 12h1v2H4z"/>',"0 0 24 24",'shape-rendering="crispEdges"'),
  download:line('M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5'),
  menu:line('M3 5h18M3 12h18M3 19h18'),close:line('M5 5l14 14M19 5 5 19'),
  cursor:svg('<path d="M3 1v19h2v-2h3v-2h2v3h2v3h5v-4h-2v-3h-1v-1h7v-2h-3v-2h-3V8h-3V6H9V4H6V2H4V1z"/><path fill="white" d="M5 5v11h1v-2h3v-2h6v-1h-2V9h-3V7H7V5zM11 14v2h2v3h2v-1h-1v-2h-1v-2z"/>'),
  grid:svg('<rect x="2" y="2" width="8.5" height="8.5" rx="1.5"/><rect x="13.5" y="2" width="8.5" height="8.5" rx="1.5"/><rect x="2" y="13.5" width="8.5" height="8.5" rx="1.5"/><rect x="13.5" y="13.5" width="8.5" height="8.5" rx="1.5"/>'),
  list:line("M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13"),
  plus:line("M12 3v18M3 12h18"),
  user:pix("M8 2h8v2h2v8h-2v2H8v-2H6V4h2zM6 15h12v2h3v5H3v-5h3z"),
  case:svg('<path fill-rule="evenodd" d="M8 3h8v3h6v2h1v12h-1v1H2v-1H1V8h1V6h6zm2 2v1h4V5zM3 10v2h7v2h4v-2h7v-2h-8v2h-2v-2z"/>'),
  copy:line("M9 8h12v13H9zM5 16H3V3h12v1"),
  github:svg('<path d="M12 .5C5.6.5.4 5.7.4 12.2c0 5.1 3.3 9.5 7.9 11 .6.1.8-.2.8-.5v-2.2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.4-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.2-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0C17.2 4.9 18.2 5.2 18.2 5.2c.7 1.6.3 2.8.2 3.1.7.8 1.2 1.9 1.2 3.2 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.2c0 .3.2.6.8.5 4.6-1.5 7.9-5.9 7.9-11C23.8 5.7 18.5.5 12 .5z"/>'),
  linkedin:svg('<path d="M20.5 2h-17C2.7 2 2 2.7 2 3.5v17c0 .8.7 1.5 1.5 1.5h17c.8 0 1.5-.7 1.5-1.5v-17c0-.8-.7-1.5-1.5-1.5zM8 19H5V9h3zM6.5 7.7a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6zM19 19h-3v-4.9c0-1.2-.1-2.5-1.6-2.5s-1.9 1.1-1.9 2.4v5h-3V9h2.9v1.4h.1a3.2 3.2 0 0 1 2.9-1.6c3.1 0 3.6 2 3.6 4.6z"/>')
};

Object.assign(icons,{
  pad:line("M8 5h8c3.1 0 4 1.9 5 6.5l1 5.3c.5 3.5-2.3 4.2-4.1 2.2L15 16H9l-2.9 3c-1.8 2-4.6 1.3-4.1-2.2l1-5.3C4 6.9 4.9 5 8 5zM6 10.7h4M8 8.7v4m7-1h.1m2.5-2.4h.1"),
  orbit:line("M9 4a8.5 8.5 0 1 0 8 1M4 12c-2.4 2.4-3.5 4.2-2.8 5.5 1 1.8 6.5.4 12.8-3.1s10-7.5 8.5-9.1c-.6-.8-2.1-.8-4 0M13 3a1 1 0 1 0 2 0 1 1 0 1 0-2 0"),
  globe:line("M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z"),
  film:line("M2 4h4v16H2zM10 4h4v16h-4zM18 4h4v16h-4z"),
  rocket:line("M8.5 15.5 6 13c3.5-7 9-11 16-11 0 7-4 12.5-11 16zM9 8H5l-3 4 4 .5m10 2.5v4l-4 3-.5-4M6 17c-3 0-4 5-4 5s5-1 5-4M14.1 7.5a1.7 1.7 0 1 1 2.4 2.4 1.7 1.7 0 1 1-2.4-2.4"),
  mail:line("M2 5h20v14H2zM2 6l10 8L22 6"),
  prev:line("M15 5l-7 7 7 7"),forward:line("M9 5l7 7-7 7"),
  pause:line("M8 5v14M16 5v14"),play:line("M6 4l13 8-13 8z"),replay:line("M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6")
});
$$('[data-icon]').forEach(el=>el.innerHTML=icons[el.dataset.icon]);
const menu=$('#menu');
function toggleNav(open){
  $('#nav').classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.firstChild.innerHTML=open?icons.close:icons.menu;
}
menu.onclick=()=>toggleNav(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))toggleNav(false)});
const dialog=$('#modal'),inside=$('#inside');
function showModal(type,content){
  dialog.className=type;inside.innerHTML=content;dialog.showModal();dialog.scrollTop=0;
}
dialog.addEventListener('close',()=>{if(sound.owner==='demo')stopSound();inside.replaceChildren()});
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}};
let timer;
function notify(msg){
  const t=$('.toast');clearTimeout(timer);t.textContent=msg;t.classList.add('visible');timer=setTimeout(()=>t.classList.remove('visible'),3400);
}
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText('markomat@sheridancollege.ca');confirmCopy()}
  catch{const r=document.createRange();r.selectNodeContents($('.email a'));getSelection().removeAllRanges();getSelection().addRange(r);notify('Email selected. Use Copy to save it.')}
};
const desk=$('#desk'),hint=$('#discover');
function reveal(on){
  desk.classList.toggle('reveal',on);hint.setAttribute('aria-expanded',String(on));
  hint.lastElementChild.textContent=on?'Hide labels':'Click around my desk';
}
hint.onclick=()=>reveal(!desk.classList.contains('reveal'));
let hue=0,water=0,coffee=0;
function burst(x,y,symbol){
  for(let i=0;i<4;i++){
    const p=document.createElement('span');p.className='particle';p.textContent=symbol;p.ariaHidden=true;
    Object.assign(p.style,{left:(x+i*2-3)+'%',top:(y+Math.random()*4)+'%',animationDelay:i*.07+'s'});
    desk.append(p);setTimeout(()=>p.remove(),1900)
  }
}
// An original, synthesized loop. Only schedule notes following a visitor action.
const sound={owner:null,ctx:null,handle:null};
function stopSound(){
  clearInterval(sound.handle);sound.ctx?.close().catch(()=>{});sound.ctx=null;sound.owner=null;
  $('.phones').setAttribute('aria-pressed','false');$('.phones span').textContent='Play music';$('.phones').setAttribute('aria-label','Play music');
}
function playSound(owner,track=0){
  stopSound();
  const AudioEngine=window.AudioContext||window.webkitAudioContext;
  if(!AudioEngine){notify('Audio isn’t available in this browser.');return false}
  const ctx=sound.ctx=new AudioEngine();sound.owner=owner;ctx.resume();
  const bus=ctx.createGain();bus.gain.value=.13;bus.connect(ctx.destination);
  const notes=[[64,67,71,74,72,71,67,62,64,69,71,76,74,71,67,62],[57,60,64,67,69,67,64,60,59,62,66,69,71,69,66,62],[62,69,74,76,78,76,74,73,71,69,66,64,62,61,57,61]][track];
  const beat=[.218,.29,.175][track];let start=ctx.currentTime+.04,n=0;
  function tone(midi,t,d,vol,type){
    const osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type=type;osc.frequency.value=440*2**((midi-69)/12);osc.connect(gain);gain.connect(bus);
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.02);gain.gain.exponentialRampToValueAtTime(.0001,t+d);
    osc.start(t);osc.stop(t+d+.025);
  }
  function queue(){
    if(ctx.currentTime>start+.3)start=ctx.currentTime+.04;
    while(start<ctx.currentTime+.28){
      const offset=[0,-5,-3,-7][Math.floor(n/16)%4];
      tone(notes[n%16]+offset,start,beat*2.6,.32,'triangle');
      if(n%4===0)tone(notes[0]+offset-24,start,beat*5,.5,'sine');
      if(n%8===4)tone(notes[n%16]+offset+12,start,beat*3,.04,'square');
      n++;start+=beat;
    }
  }
  queue();sound.handle=setInterval(queue,100);
  if(owner==='desk'){
    $('.phones').setAttribute('aria-pressed','true');$('.phones span').textContent='Stop music';$('.phones').setAttribute('aria-label','Stop music')
  }
  return true;
}
window.addEventListener('pagehide',stopSound);
function openTerminal(){
  showModal('terminal-window','<div class="term-head"><span aria-hidden="true">● ● ●</span><h2 id="m-title">mateja@portfolio</h2></div><div class="terminal"><div id="log" aria-live="polite">Welcome to my desk. Type help or pick a command.</div><form id="cmd"><label for="command">~ $</label><input id="command" name="command" aria-label="Terminal command" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60"></form></div><div class="shortcuts"></div>');
  const input=$('#command'),log=$('#log');
  const commands={
    help:'about · skills · projects · contact · github · theme · clear · exit',
    about:'Mateja Markovic — developer and PC technician from Ontario. I study Mobile Computing at Sheridan College.',
    skills:'Kotlin / Swift / C# / JavaScript / Python / SQL',
    contact:'markomat@sheridancollege.ca',
    github:'github.com/itsMateja',
    theme:'Switched the sky.',
  };
  function run(value){
    const cmd=value.toLowerCase().trim();input.value='';
    if(cmd==='exit'||cmd==='projects'){dialog.close();if(cmd==='projects')location.hash='projects';return}
    if(cmd==='theme')document.body.classList.toggle('nebula');
    if(cmd==='clear')log.textContent='';
    else if(cmd){
      const row=document.createElement('div');row.textContent='~ $ '+cmd;
      log.append(row);
      const a=document.createElement(['github','contact'].includes(cmd)?'a':'div');
      if(cmd==='github'){a.href='https://github.com/itsMateja';a.target='_blank';a.rel='noopener'}
      if(cmd==='contact')a.href='mailto:markomat@sheridancollege.ca';
      a.textContent=Object.hasOwn(commands,cmd)?commands[cmd]:'Unknown command. Try help.';log.append(a);
    }
    input.focus();$('.terminal').scrollTop=$('.terminal').scrollHeight;
  }
  for(const name of commands.help.split(' · ')){
    const b=document.createElement('button');b.textContent=name;b.onclick=()=>run(name);$('.shortcuts').append(b);
  }
  $('#cmd').onsubmit=e=>{e.preventDefault();run(input.value)};input.focus();
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){toggleNav(false);reveal(false)}
  if(e.key==='\u0060'&&location.hash!=='#arcade'&&!dialog.open&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();openTerminal()}
});
$$('.hot').forEach(b=>b.onclick=()=>{
  reveal(false);
  switch(b.dataset.act){
    case 'lights':hue=(hue+72)%360;desk.style.setProperty('--hue',hue+'deg');break;
    case 'terminal':openTerminal();break;
    case 'projects':location.hash='projects';break;
    case 'water':water++;burst(10,35,'♥');notify(water===1?'Plant watered. Thanks for looking after it!':'That’s plenty of water for today.');break;
    case 'coffee':coffee++;burst(17,66,'+');notify(coffee===1?'Coffee break! +1 energy':coffee<4?'Energy level +'+coffee:'Switching to decaf.');break;
    case 'music':if(sound.owner==='desk'){stopSound();notify('Music off')}else if(playSound('desk')){notify('Now playing • Blue Hour')};break;
  }
});

