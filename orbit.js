'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const worlds=$$('#planets a'),ids=['home',...worlds.map(a=>a.hash.slice(1))],labels=['Home',...worlds.map(a=>a.textContent.trim())];
const home=$('#home'),world=$('#world'),travel=$('#travel'),stars=$('#stars'),space=stars.getContext('2d');
const clamp=(a,b,c)=>Math.min(c,Math.max(a,b));
const remember=(k,v)=>{try{localStorage.setItem('orbit-'+k,String(v))}catch{}};
const recall=k=>{try{return localStorage.getItem('orbit-'+k)}catch{return null}};
let visited=new Set((recall('visits')||'').split(',').filter(i=>ids.includes(i)&&i!=='home'));
let page=0,flying=false,originating=null,engine=null;
const soundBtn=$('#audio');
function chime(n=330,end=540,length=.2,volume=.035,type='sine'){
  if(!engine||engine.state!=='running')return;
  const t=engine.currentTime,o=engine.createOscillator(),g=engine.createGain();
  o.type=type;o.connect(g);g.connect(engine.destination);
  o.frequency.setValueAtTime(n,t);o.frequency.exponentialRampToValueAtTime(end,t+length);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+length);
  o.start(t);o.stop(t+length+.01);
}
soundBtn.onclick=async()=>{
  if(engine){engine.close();engine=null}
  else try{engine=new (window.AudioContext||window.webkitAudioContext)();await engine.resume();chime(320,760,.45)}catch{engine=null;notify('Sound is unavailable in this browser.')}
  soundBtn.setAttribute('aria-pressed',String(!!engine));
  soundBtn.title=engine?'Turn sound off':'Turn sound on';soundBtn.setAttribute('aria-label',soundBtn.title);
};
function time(){
  $('#time').textContent=new Date().toLocaleTimeString('en-US',{timeZone:'America/Toronto',hour:'2-digit',minute:'2-digit',hour12:true});
}
time();setInterval(time,15000);
let copyTimer;
function confirmCopy(){
  const el=$('#copy');el.classList.add('done');el.firstElementChild.innerHTML=line('M4 13l5 5L21 6');el.setAttribute('aria-label','Email copied');
  clearTimeout(copyTimer);copyTimer=setTimeout(()=>{el.classList.remove('done');el.firstElementChild.innerHTML=icons.copy;el.setAttribute('aria-label','Copy email address')},2100)
}
function rolls(text){return '<span class="roll" aria-hidden="true">'+[...text].map((c,i)=>'<i style="--i:'+i+'">'+(c===' '?'&nbsp;':c)+'</i>').join('')+'</span>'}
$$('#nav a').forEach(a=>{const name=a.textContent;a.setAttribute('aria-label',name);a.innerHTML=rolls(name)});
worlds.forEach((a,i)=>{
  a.style.setProperty('--color',a.dataset.color);
  a.onpointerenter=()=>chime(350+i*45,550+i*45,.22,.018);
});
function scramble(el,target){
  if(reduce.matches){el.textContent=target;return}
  const alphabet='*+/{MAJETX9001}';const start=performance.now();
  function tick(now){
    const f=(now-start)/550;
    el.textContent=[...target].map((c,i)=>i/target.length<f||c===' '?c:alphabet[Math.floor(Math.random()*alphabet.length)]).join('');
    if(f<1)requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
$('#profession').onmouseenter=()=>scramble($('#profession'),'Software Developer');
let particles=[],width,height,scale;
function fit(canvas,c,w,h){
  const s=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(w*s);canvas.height=Math.round(h*s);c.setTransform(s,0,0,s,0,0);
}
function sizeSky(){
  width=window.innerWidth;height=window.innerHeight;scale=Math.hypot(width,height);
  fit(stars,space,width,height);
  particles=Array.from({length:Math.min(570,Math.round(width*height/3050))},()=>[Math.random()*width,Math.random()*height,Math.random()**4*1.1+.23,Math.random()*6.28]);
  drawSky(2000);
}
let dx=0,dy=0,lastSky=0;
function drawSky(now){
  space.clearRect(0,0,width,height);
  for(let [x,y,r,a] of particles){
    space.fillStyle=a<3?'#dfd7ff':'#afccff';space.globalAlpha=.36+.28*Math.sin(a+now*.0011);
    x+=dx*r*6;y+=dy*r*6;
    space.beginPath();space.arc(x,y,r,0,Math.PI*2);space.fill();
    if(r>1.24&&a<1.8){
      space.globalAlpha*=.62;
      space.fillRect(x-5,y-.35,10,.7);space.fillRect(x-.35,y-5,.7,10)
    }
  }
  space.globalAlpha=1;
  if(!reduce.matches)for(let i=0;i<3;i++){
    const t=(now+i*4500)%13500/1400;
    if(t>1)continue;
    const x=width*[.55,1.02,.38][i]-230*t,y=height*[.05,.36,.52][i]+124*t;
    const g=space.createLinearGradient(x,y,x+108,y-58);
    g.addColorStop(0,'#efeaff');g.addColorStop(.15,'#adaaffab');g.addColorStop(1,'#978fff00');
    space.globalAlpha=Math.sin(t*Math.PI)*.75;space.strokeStyle=g;space.beginPath();space.moveTo(x,y);space.lineTo(x+108,y-58);space.stroke();space.globalAlpha=1;
  }
}
function twinkle(t){
  if(!reduce.matches&&!dialog.open&&!flying&&page!==5&&t-lastSky>40){drawSky(t);lastSky=t}
  requestAnimationFrame(twinkle)
}
sizeSky();requestAnimationFrame(twinkle);addEventListener('resize',sizeSky);
const cursor=$('#reticle'),scene=$('.scene');
let mouseX,mouseY,cx,cy,ringFrame;
function cursorMove(){
  cx+=(mouseX-cx)*.28;cy+=(mouseY-cy)*.28;
  const settled=Math.abs(mouseX-cx)+Math.abs(mouseY-cy)<=.6;
  if(settled){cx=mouseX;cy=mouseY}
  // Apply position outside the ring's hover scale so its center stays on the pointer.
  cursor.style.translate=cx+'px '+cy+'px';
  ringFrame=settled?0:requestAnimationFrame(cursorMove);
}
document.addEventListener('pointermove',e=>{
  if(reduce.matches||e.pointerType!=='mouse'||page===5||dialog.open){cursor.hidden=true;return}
  mouseX=e.clientX;mouseY=e.clientY;
  if(cursor.hidden){cx=mouseX;cy=mouseY;cursor.hidden=false}
  cursor.classList.toggle('big',!!e.target.closest('button,a,summary'));
  if(!ringFrame)cursorMove();
  if(!page){
    dx=mouseX/width-.5;dy=mouseY/height-.5;
    scene.style.setProperty('--px',(-dx*19)+'px');scene.style.setProperty('--py',(-dy*16)+'px')
  }
},{passive:true});
document.addEventListener('pointerleave',()=>cursor.hidden=true);
dialog.addEventListener('focusin',()=>cursor.hidden=true);
// Project planets are an alternate gallery, each with its own close-up.
$$('#gallery .card').forEach((b,i)=>{
  const orb=$('img',worlds[i]).cloneNode();
  orb.className='mini '+(i===2?'ringed':i===0?'earth':'sphere');
  b.prepend(orb);
  b.style.setProperty('--dw',String([.68,-.6,.8,-.64,.33,-.8][i]));
  b.style.setProperty('--spin',[-5,3,-3,4,-3,6][i]+'deg');
  b.onpointermove=e=>{
    if(reduce.matches||!gallery.classList.contains('galaxy'))return;
    const r=b.getBoundingClientRect();
    b.style.setProperty('--tilt',((e.clientX-r.left)/r.width-.5)*28+'deg');
    b.style.setProperty('--pitch',((e.clientY-r.top)/r.height-.5)*-25+'deg');
  };
  b.onpointerleave=()=>{b.style.removeProperty('--tilt');b.style.removeProperty('--pitch')};
});
function activate(n,initial=false){
  const id=ids[n];page=n;

  home.hidden=n!==0;world.hidden=n===0;cursor.hidden=true;
  if(n){const next=n%worlds.length+1;
    $('#nextPort').href='#'+ids[next];
    $('#nextPort').lastElementChild.textContent='Jump to '+labels[next];
  }else solar.refresh();
  $$('#world>section').forEach(s=>s.hidden=s.id!==id);
  document.title='Mateja Markovic — '+(n?labels[n]:'Software Developer');
  document.body.dataset.page=id;
  if(n){
    const complete=visited.size===5&&!visited.has(id);
    visited.add(id);remember('visits',[...visited].join(','));
    if(complete)setTimeout(()=>notify('All six planets explored. Gold ship unlocked in Arcade.'),450);
    const a=worlds[n-1];document.body.style.setProperty('--accent',a.dataset.color);
    $('.horizon').style.backgroundImage='url("'+$('img',a).src+'")';
    $('#visited').textContent=visited.size+' / 6 explored';
  }else document.body.style.removeProperty('--accent');
  $$('#nav a,.arcade-link').forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  worlds.forEach((a,i)=>a.classList.toggle('visited',visited.has(ids[i+1])));
  if(n===4)motionLab.open();else motionLab.close();
  if(n===5)arcade.open();else arcade.close();
  window.scrollTo(0,0);
  if(!initial){
    let title=n?$('#'+id+' h2'):$('#name');
    title.tabIndex=-1;title.focus({preventScroll:true});
  }
  if(id==='projects')syncProject();
}
function warp(n,from,landing=null){
  if(flying)return;
  const item=n?worlds[n-1]:worlds[page-1];
  if(!landing&&(!page||!n)&&!reduce.matches){solar.fly(n);return}
  if(reduce.matches){if(landing)landing();else activate(n);return}
  const img=$('img',travel),can=$('canvas',travel),c=can.getContext('2d');
  const square=from?.getBoundingClientRect(),x=square?square.left+square.width/2:width/2,y=square?square.top+square.height/2:height/2;
  const diameter=Math.min(.76*width,.78*height),base=clamp(.1,(square?.width||70)/diameter,.89);
  const rays=Array.from({length:490},()=>[Math.random()*Math.PI*2,Math.random(),Math.random()*.9+.3]);
  fit(can,c,width,height);travel.hidden=false;img.src=$('img',item).src;
  $('strong',travel).textContent=landing?from.closest('button').querySelector('strong').textContent:labels[n];flying=true;cursor.hidden=true;
  img.className=n===3?'ringed':n===1?'earth':'sphere';const t0=performance.now();let loaded=false;
  chime(82,620,.86,.085,'triangle');chime(52,145,.63,.11);
  function frame(t){
    const u=clamp(0,(t-t0)/1090,1),ease=(1-Math.min(1,u/.53))**3;
    const size=base+(.59-base)*(1-ease)+Math.pow(u,5)*6;
    const ox=(x-width/2)*ease,oy=(y-height/2)*ease;
    img.style.transform='translate(-50%,-50%) translate('+ox+'px,'+oy+'px) scale('+size+') rotate('+(u*11-6)+'deg)';
    const power=Math.pow(Math.sin(Math.PI*u),1.4);
    c.clearRect(0,0,width,height);
    c.save();c.translate(width/2+ox,height/2+oy);
    for(const [a,d,w] of rays){
      const q=(d+u**2*1.65)%1,r=(q*q*.62+.034)*scale;
      c.strokeStyle='rgba(192,202,255,'+(power*q*.92)+')';c.lineWidth=w;
      c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r);
      const len=r*(1+power*.75);
      c.lineTo(Math.cos(a)*len,Math.sin(a)*len);c.stroke();
    }
    c.restore();
    const fade=clamp(0,(u-.65)*5,1);
    c.fillStyle='rgba(202,203,255,'+fade*.63+')';c.fillRect(0,0,width,height);
    if(u>.76&&!loaded){if(!landing)activate(n);loaded=true;chime(640,220,.36)}
    travel.style.opacity=String(clamp(0,(1-u)*5.5,1));
    if(u<1)requestAnimationFrame(frame);
    else{travel.hidden=true;travel.style.opacity='';flying=false;if(getPage()!==page)route();else if(landing)landing()}
  }
  requestAnimationFrame(frame)
}
const getPage=()=>Math.max(0,ids.indexOf(location.hash.slice(1).split('/')[0]));
// Keep hash links shareable while avoiding native fragment jumps to the middle of the artwork.
function gotoWorld(n){
  try{history.pushState(null,'','#'+ids[n]);route()}
  catch{location.hash=ids[n]}
}
function route(){
  if(flying)return;
  const n=getPage();if(n===page){if(ids[n]==='projects')syncProject();return}
  if(dialog.open)dialog.close();
  if(page===5)arcade.close();
  toggleNav(false);warp(n,originating);originating=null
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const n=ids.indexOf(a.hash.slice(1));if(n<0)return;
  e.preventDefault();
  if(flying)return;
  if(n===page){window.scrollTo(0,0);if(!page)$('#center').click();return}
  originating=a.querySelector('img')||a;
  gotoWorld(n);
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('hashchange',route);
document.addEventListener('keydown',e=>{
  if(dialog.open||flying||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea,select'))return;
  if(e.key==='Escape'&&page){gotoWorld(0);return}
  if(page===5)return;
  if(!page&&['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();const dir=e.key==='ArrowRight'?1:-1,idx=worlds.indexOf(document.activeElement);worlds[idx<0?(dir===1?0:5):(idx+dir+6)%6].focus();
  }
  if(page===4&&e.key==='ArrowRight')$('#nextFx').click();
  if(page===4&&e.key==='ArrowLeft')$('#prev').click();
});
const solar=makeSolarSystem();
activate(getPage(),true);
