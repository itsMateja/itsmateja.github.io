'use strict';
// Orbital Run. Physics and drawing use CSS pixels, with a capped simulation step.
const arcade=(()=>{
  const game=$('#game'),can=$('#runway'),c=can.getContext('2d'),start=$('#start'),cover=$('#splash'),pause=$('#pause');
  const keys=new Set(),pi=Math.PI,rand=(a,b)=>a+Math.random()*(b-a);
  let gold=false,w,h,u,ship,items,dust,trails,stars,raf,last,state='off',pointer,points,lives,seconds,nextGem,nextRock,invincible,activePointer;
  function size(){
    const oldW=w,oldH=h;
    w=game.clientWidth;h=game.clientHeight;u=Math.min(1.3,Math.max(.78,Math.min(w/620,h/410)));
    fit(can,c,w,h);
    if(oldW&&oldH&&ship){
      [ship,...items,...trails].forEach(obj=>{obj.x*=w/oldW;obj.y*=h/oldH});
    }
    stars=Array.from({length:125},()=>({x:rand(0,w),y:rand(0,h),s:rand(.25,1.8)}))
  }
  function reset(){
    gold=visited.size===6;
    ship={x:w*.5,y:h-66*u,vx:0,vy:0};
    items=[];trails=[];dust=[];pointer=null;keys.clear();
    lives=3;points=0;seconds=0;nextGem=.15;nextRock=.7;invincible=0;
    update()
  }
  function update(){
    $('#lives').innerHTML=[1,2,3].map(n=>'<i class="'+(n<=lives?'full':'')+'"></i>').join('');
    $('#lives').setAttribute('aria-label',lives+' shields');
    $('#score').textContent=points+' / 20';$('.charge i').style.width=points*5+'%';
  }
  function overlay(mode){
    state=mode;pause.hidden=true;cover.hidden=false;keys.clear();pointer=null;
    const best=Number(recall('run-time'))||0;
    let title='Orbital Run',heading=gold?'Arcade · Gold ship':'Arcade',text='Collect 20 crystals and dodge the asteroids. You have three shields.',cta='Start game';
    if(mode==='paused'){heading='Flight paused';title='On hold';text=points+' of 20 crystals collected. '+lives+' shields left.';cta='Resume'}
    if(mode==='over'){heading='Shields depleted';title='Ship lost';text='You collected '+points+' of 20 crystals in '+seconds.toFixed(1)+' seconds.';cta='Try again'}
    if(mode==='won'){
      heading=!best||seconds<best?'New personal best':'Mission complete';title='Safe landing';
      text='You collected all 20 crystals in '+seconds.toFixed(1)+' seconds.';cta='Play again';
      if(!best||seconds<best)remember('run-time',seconds.toFixed(2))
    }
    $('#mission').textContent=heading;$('#gameText').textContent=text;$('#gameTitle').innerHTML=title+'<b>.</b>';start.lastElementChild.textContent=cta;
    $('#best').textContent=recall('run-time')?'Fastest run · '+Number(recall('run-time')).toFixed(1)+' s':'';
  }
  start.onclick=()=>{
    if(state!=='paused')reset();
    keys.clear();state='play';cover.hidden=true;pause.hidden=false;
    pause.innerHTML=icons.pause;start.blur();pointer=null;last=performance.now();chime(220,690,.42,.06)
  };
  pause.onclick=()=>{if(state==='play')overlay('paused')};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause.click()});
  window.addEventListener('blur',()=>{keys.clear();pause.click()});
  window.addEventListener('resize',()=>{if(state!=='off')size()});
  window.addEventListener('keydown',e=>{
    if(state==='off'||dialog.open||e.ctrlKey||e.altKey||e.metaKey)return;
    const k=e.key.toLowerCase();
    if(k==='p'&&!e.repeat){if(state==='play')pause.click();else if(state==='paused')start.click();return}
    if((k===' '||k==='enter')&&!e.repeat&&state!=='play'&&!e.target.closest('button,a')){e.preventDefault();start.click()}
    if(!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)||state!=='play')return;
    pointer=null;e.preventDefault();keys.add(k)
  });
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  function aim(e){
    if(state!=='play'||(e.pointerType!=='mouse'&&activePointer!==e.pointerId))return;
    const b=can.getBoundingClientRect();
    pointer={x:e.clientX-b.left,y:e.clientY-b.top-(e.pointerType==='touch'?48:0)}
  }
  can.onpointerdown=e=>{activePointer=e.pointerId;can.setPointerCapture(e.pointerId);aim(e)};
  can.onpointermove=aim;can.onpointercancel=can.onpointerup=()=>activePointer=null;
  function spawn(gem){
    const r=gem?13*u:rand(17,32)*u;
    let x=rand(r+4,w-r-4);
    for(let i=0;i<12&&items.some(o=>o.gem!==gem&&o.y<115*u&&Math.abs(o.x-x)<r+o.r+32*u);i++)x=rand(r+4,w-r-4);
    const pace=1+Math.min(seconds,65)*.008+points*.018;
    items.push({x,y:-r,r,gem,vy:(gem?.255:rand(.27,.39))*h*pace,vx:gem?0:rand(-30,30),a:rand(0,6),spin:rand(-1.8,1.8),rim:Array.from({length:11},()=>rand(.8,1.16))})
  }
  function burstAt(o){
    for(let j=0;j<23;j++){
      const a=rand(0,pi*2),r=rand(35,200)*u;
      trails.push({x:o.x,y:o.y,vx:r*Math.cos(a),vy:r*Math.sin(a),life:rand(.24,.68),col:o.gem?'#6cf6ff':'#ff8965'})
    }
  }
  function step(dt){
    seconds+=dt;invincible-=dt;nextGem-=dt;nextRock-=dt;
    if(nextGem<=0){spawn(true);nextGem=rand(.92,1.28)}
    if(nextRock<=0){spawn(false);nextRock=rand(.63,1.06)*Math.max(.48,1-points*.023)*(w<520?1.26:1)}
    let x=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
    let y=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
    const speed=Math.max(365,w*.68),len=Math.hypot(x,y)||1;
    let vx=pointer?clamp(-speed,(pointer.x-ship.x)*12,speed):x/len*speed;
    let vy=pointer?clamp(-speed,(pointer.y-ship.y)*12,speed):y/len*speed;
    ship.vx+=(vx-ship.vx)*(1-Math.exp(-dt*17));ship.vy+=(vy-ship.vy)*(1-Math.exp(-dt*17));
    ship.x=clamp(20*u,ship.x+ship.vx*dt,w-20*u);ship.y=clamp(58+18*u,ship.y+ship.vy*dt,h-26*u);
    dust.push({x:ship.x+rand(-3,3),y:ship.y+10*u,life:.34});
    for(const o of items){
      o.y+=o.vy*dt;o.x+=o.vx*dt;o.a+=o.spin*dt;
      if(o.x<o.r||o.x>w-o.r){o.vx*=-1;o.x=clamp(o.r,o.x,w-o.r)}
      const hit=Math.hypot(ship.x-o.x,ship.y-o.y)<(o.gem?o.r+17*u:o.r*.82+11*u);
      if(hit&&(o.gem||invincible<=0)){
        o.gone=true;burstAt(o);
        if(o.gem){points++;chime(450+points*18,940+points*22,.23,.06)}
        else{lives--;invincible=1.55;
          if(!reduce.matches)game.animate([{boxShadow:'inset 0 0 65px #ff6944bb'},{boxShadow:'inset 0 0 0 transparent'}],{duration:430});
          chime(170,36,.42,.12,'triangle')}
        update();
        if(points>=20||lives<=0){overlay(lives?'won':'over');break}
      }
    }
    items=items.filter(o=>!o.gone&&o.y-o.r<h);
    dust=dust.filter(o=>{o.y+=dt*170;o.life-=dt;return o.life>0});
    trails=trails.filter(o=>{o.x+=o.vx*dt;o.y+=o.vy*dt;o.life-=dt;return o.life>0})
  }
  function poly(pts,col,line){
    c.beginPath();for(let t of pts)c.lineTo(...t);c.closePath();c.fillStyle=col;c.fill();if(line){c.strokeStyle=line;c.stroke()}
  }
  function drawItem(o){
    c.save();c.translate(o.x,o.y);c.rotate(o.a);const r=o.r;
    if(o.gem){
      c.shadowColor='#40efff';c.shadowBlur=22;poly([[0,-r*1.36],[r*.85,0],[0,r*1.36],[-r*.85,0]],'#54f4ff','#bbfeff');c.shadowBlur=0;
      poly([[0,-r*1.32],[0,0],[-r*.85,0]],'white');poly([[0,0],[r*.85,0],[0,r*1.36]],'#1786ee')
    }else{
      const v=o.rim.map((n,i)=>[r*n*Math.cos(i*2*pi/11),r*n*Math.sin(i*2*pi/11)]);
      const g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#ffa886');g.addColorStop(.34,'#996a74');g.addColorStop(1,'#322a4e');
      poly(v,g,'#ef996b');
      for(let i=0;i<10;i+=2)poly([v[i],v[i+1],[v[i][0]*.4,v[i+1][1]*.55]],'#19122c55');
      for(let j=1;j<=3;j++){
        c.fillStyle='#30224199';c.beginPath();c.ellipse(r*.46*Math.sin(2*j),r*.45*Math.cos(j*2),r*.22,r*.15,j,0,pi*2);c.fill()
      }
    }
    c.restore()
  }
  function shipArt(t){
    c.save();c.translate(ship.x,ship.y);c.rotate(clamp(-.42,ship.vx*.00065,.42));c.scale(u,u);
    if(invincible>0){
      c.strokeStyle='#88ecff';c.fillStyle='#5bafff34';c.beginPath();c.arc(0,0,28,0,pi*2);c.fill();c.stroke();
      if(Math.floor(invincible*9)%2)c.globalAlpha=.48
    }
    c.shadowBlur=14;c.shadowColor=gold?'#ffae3c':'#73baff';poly([[-5,12],[0,25+6*Math.sin(t*.026)],[5,12]],'#61edff');c.shadowBlur=0;
    for(let s of [-1,1]){
      c.save();c.scale(s,1);
      poly([[0,-25],[8,-4],[20,10],[22,18],[5,12],[0,15]],gold?(s===1?'#d49139':'#fff1b1'):(s===1?'#a2b5f0':'#f4f6ff'));
      poly([[8,-4],[12,13],[20,16]],gold?'#a64f1e':'#7657db');poly([[15,6],[18,6],[20,17],[15,16]],'#eae7ff');c.restore()
    }
    poly([[0,-14],[5,2],[0,7],[-5,2]],'#1e255c','#7164c3');poly([[0,-11],[0,3],[-3,1]],'#87f6ff');c.restore()
  }
  function loop(t){
    if(state==='off')return;
    const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;
    if(state==='play')step(dt);
    c.clearRect(0,0,w,h);
    for(const s of stars){
      if(state==='play'||(!reduce.matches&&state==='ready'))s.y=(s.y+s.s*dt*(state==='play'?90:12))%h;
      c.fillStyle='#ebebff99';c.fillRect(s.x,s.y,s.s,s.s*(state==='play'?3:1))
    }
    if(state!=='ready'){
      items.forEach(drawItem);
      for(const part of [...dust,...trails]){c.fillStyle=part.col||(gold?'#ffcf74':'#93f8ff');c.globalAlpha=Math.min(part.life*1.8,1);c.fillRect(part.x-2,part.y,4,4)}
      c.globalAlpha=1;shipArt(t)
    }else{
      for(let i=0;i<4;i++)drawItem({gem:true,x:w*[.12,.88,.22,.78][i],y:h*[.34,.67,.84,.18][i],r:u*(i<2?13:7),a:reduce.matches?i:t*.0006+i})
    }
    raf=requestAnimationFrame(loop)
  }
  return {
    open(){cancelAnimationFrame(raf);ship=null;size();reset();overlay('ready');last=performance.now();raf=requestAnimationFrame(loop)},
    close(){state='off';keys.clear();cancelAnimationFrame(raf)}
  }
})();
