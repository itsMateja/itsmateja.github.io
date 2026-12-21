'use strict';
// The map, light direction, and flight camera share a projected orbital plane.
function makeSolarSystem(){
  const map=$('#system'), canvas=$('#paths'),ctx=canvas.getContext('2d'), sun=$('.sun'), moon=$('#satellite'), still=$('#still');
  const tau=Math.PI*2, degree=Math.PI/180;
  const config=[
    // relative radius, orbital longitude, apparent diameter, ring colour
    [1.06,148,.51,'#b6a5ff'],[.91,-136,.308,'#91e7da'],[1.15,-18,.367,'#ffcf8d'],
    [.655,38,.242,'#ffaad8'],[1.25,85,.276,'#9cdbff'],[.79,-83,.202,'#ffb287']
  ];
  const objects=worlds.map((a,i)=>({a,i,label:$('b',a),r:config[i][0],angle:config[i][1]*degree,size:config[i][2],tint:config[i][3]}));
  const reducedDefault=reduce.matches;
  let paused=reducedDefault,active=-1,clock=0,rotation=0,velocity=0,drag=null,suppress=false,reset=null;
  let w,h,cx,cy,ax,ay,bx,by,tiny,base,last=0,frameTime=0;
  let seed=8903;
  const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
  const belt=Array.from({length:630},()=>[.485+(rand()+rand()+rand()-1.5)*.09,rand()*tau,rand()**3+.2,rand()*.46+.08]);
  function project(a,r=1){
    const x=r*Math.cos(a),y=r*Math.sin(a);
    return [cx+x*ax+y*bx,cy+x*ay+y*by];
  }
  function orbitPath(r){
    const p=new Path2D();
    p.ellipse(0,0,r,r,0,0,tau);
    const q=new Path2D();q.addPath(p,new DOMMatrix([ax,ay,bx,by,cx,cy]));return q
  }
  function refresh(){
    if(home.hidden)return;
    w=map.clientWidth;h=map.clientHeight;
    if(!w||!h)return;
    tiny=matchMedia('(max-width:820px),(max-aspect-ratio:1/1)').matches;
    cx=w/2;cy=h/2;
    fit(canvas,ctx,w,h);
    const horizontal=tiny?Math.min(w*.307,h*.445):Math.min(w*.326,h*.58);
    const vertical=tiny?Math.min(w*.439,h*.305):Math.min(h*.293,horizontal*.71);
    ax=horizontal;bx=horizontal*(tiny?.08:.172);
    ay=-vertical*(tiny?.20:.43);by=vertical;
    base=tiny?Math.min(horizontal*1.19,vertical*1.1):Math.min(horizontal*1.15,vertical*2.15);
    sun.style.setProperty('--star',Math.round(base*(tiny?.85:.74))+'px');
    objects.forEach(o=>{
      o.track=orbitPath(o.r);o.half=o.label.offsetWidth/2+5;
      o.a.setAttribute('aria-label',labels[o.i+1]);
      o.baseSize=Math.max(tiny?36:42,base*o.size*(tiny&&o.i>0?1.1:1))
    });
    moon.style.width=base*.087+'px';render()
  }
  function ring(o){
    const on=active===o.i;
    const shade=ctx.createLinearGradient(cx-ax*1.33,cy-ay,cx+ax*1.25,cy+ay);
    shade.addColorStop(0,on?o.tint+'aa':'#898ada36');
    shade.addColorStop(.37,on?o.tint+'bf':'#e2d9ff5e');
    shade.addColorStop(.7,on?o.tint+'b3':'#b0bcef42');
    shade.addColorStop(1,on?o.tint+'ee':'#d8d4ff57');
    ctx.strokeStyle=shade;ctx.lineWidth=on?1.55:.9;ctx.stroke(o.track);
    if(on){
      ctx.strokeStyle=o.tint+'40';ctx.lineWidth=4;ctx.stroke(o.track);
      ctx.setLineDash([.5,6]);ctx.lineWidth=1.6;ctx.strokeStyle=o.tint;ctx.stroke(o.track);ctx.setLineDash([])
    }
    for(let j=0;j<2;j++){
      const a=o.a0+(1.2+o.i*.37+j*2.2)+(clock*.09)*(j?1:-1);
      const [x,y]=project(a,o.r);
      ctx.beginPath();ctx.fillStyle=on?o.tint:'#e5e7ffb0';ctx.arc(x,y,j?.95:1.23,0,tau);ctx.fill();
    }
  }
  function placeNames(){
    const reserved=[];
    const avoid=[...objects.map(o=>[o.x,o.y,o.d*.5]),[cx,cy,base*(tiny?.259:.229)]];
    for(const o of objects){
      const {x,y,d,half}=o;
      const sep=d*.5+(tiny?18:23),pad=half+d/2+9;
      const points=[[x,y+sep],[x,y-sep],[x+pad,y],[x-pad,y]];
      let best;
      for(let j=0;j<points.length;j++){
        const px=clamp(half+4,points[j][0],w-half-4),py=points[j][1];
        let score=[0,12,27,27][j]-(o.slot===j?4:0);
        if(py<14||py>h-20)score+=600;
        for(const [xx,yy,r] of avoid){
          const gap=Math.hypot(Math.max(0,Math.abs(px-xx)-half),Math.max(0,Math.abs(py-yy)-12))-r;
          if(gap<3)score+=Math.min(300,8*(3-gap))
        }
        for(const [xx,yy,r] of reserved)if(Math.abs(px-xx)<half+r&&Math.abs(py-yy)<30)score+=450;
        if(!best||score<best.score)best={score,px,py,j};
      }
      o.slot=best.j;reserved.push([best.px,best.py,half]);
      o.label.style.setProperty('--lx',(best.px-x)+'px');o.label.style.setProperty('--ly',(best.py-y)+'px');
    }
  }
  function render(){
    if(!w||!h)return;
    ctx.clearRect(0,0,w,h);
    // A narrow belt of rock and dust moves faster than the outer worlds.
    ctx.fillStyle='#f1dfdc';
    for(const [r,a,z,opacity] of belt){
      const [x,y]=project(a+rotation+clock*.073,r);
      ctx.globalAlpha=opacity;ctx.beginPath();ctx.arc(x,y,z*(tiny?.58:1),0,tau);ctx.fill()
    }
    ctx.globalAlpha=1;
    // Keep the six angular sectors apart while letting each world lead or lag.
    for(const o of objects){
      o.a0=o.angle+rotation+clock*.019+Math.sin(clock*.049+o.i)*.042;
      ring(o);
      const [x,y]=project(o.a0,o.r),depth=Math.sin(o.a0);
      const diameter=o.baseSize*(1+.13*depth);
      o.x=x;o.y=y;o.d=diameter;
      const el=o.a;
      el.style.setProperty('--diameter',diameter.toFixed(2)+'px');
      el.style.transform='translate3d('+(x-diameter/2).toFixed(2)+'px,'+(y-diameter/2).toFixed(2)+'px,0)';
      el.style.zIndex=o.i===active?30:Math.round(12+depth*10);
      // The bright limb always faces the central star.
      const light=Math.atan2(cy-y,cx-x)/degree+135;
      el.style.setProperty('--lit',light.toFixed(1)+'deg');
      if(o.i===2)el.style.setProperty('--obliquity',(-4+Math.sin(o.a0)*9)+'deg');
    }
    placeNames();
    const p=objects[0],a=clock*.115+rotation-.9;
    const m=base*.087;
    moon.style.transform='translate('+(p.x+Math.cos(a)*p.d*.71-m*.5)+'px,'+(p.y+Math.sin(a)*p.d*.58-m*.5)+'px) rotate(64deg)';
    moon.style.zIndex=Math.sin(a)>0?26:1;
    moon.style.opacity=Math.sin(a)>.4&&p.slot===0||Math.sin(a)<-.4&&p.slot===1?Math.min(1,Math.abs(Math.cos(a))*1.7):1;
  }
  function highlight(i){
    if(flying||drag)return;
    active=i;
    objects.forEach(o=>o.a.classList.toggle('target',i===o.i));render()
  }
  for(const o of objects){
    o.a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')highlight(o.i)});
    o.a.addEventListener('pointerleave',()=>{if(active===o.i)highlight(-1)});
    o.a.addEventListener('focus',()=>{if(o.a.matches(':focus-visible'))highlight(o.i)});
    o.a.addEventListener('blur',()=>highlight(-1));
    o.a.ondragstart=e=>e.preventDefault();
  }
  map.addEventListener('pointerdown',e=>{
    if(flying||e.button!==0||drag)return;
    reset=null;velocity=0;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),angle:rotation,moved:false,prev:e.clientX};
    suppress=false;
  });
  map.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const now=performance.now(),x=e.clientX-drag.x;
    if(!drag.moved&&Math.abs(x)<5)return;
    if(!drag.moved){
      map.setPointerCapture(e.pointerId);map.classList.add('dragging');drag.moved=true;suppress=true;
      active=-1;objects.forEach(o=>o.a.classList.remove('target'))
    }
    const rate=3.4/w;
    rotation=drag.angle+x*rate;
    velocity=clamp(-3,(e.clientX-drag.prev)*rate*1000/Math.max(10,now-drag.t),3);
    drag.prev=e.clientX;drag.t=now;render()
  });
  function release(e){
    if(!drag||e.pointerId!==drag.id)return;
    if(!drag.moved||performance.now()-drag.t>90||reduce.matches)velocity=0;
    if(drag.moved)chime(160,300,.28,.04);
    map.classList.remove('dragging');drag=null;
    setTimeout(()=>suppress=false,130);
  }
  window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
  map.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopPropagation()}},true);
  map.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||flying||tiny)return;
    const delta=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;
    if(!delta)return;e.preventDefault();reset=null;
    rotation+=clamp(-.26,delta*.0028,.26);velocity=0;render()
  },{passive:false});
  function setStill(v){
    paused=v;
    still.innerHTML=paused?icons.play:icons.pause;
    still.title=paused?'Resume orbits':'Pause orbits';still.setAttribute('aria-label',still.title);
    if(v)velocity=0
  }
  setStill(paused);
  still.onclick=()=>{setStill(!paused);chime(330,paused?210:495,.2)};
  reduce.addEventListener('change',e=>setStill(e.matches));
  $('#center').onclick=()=>{
    velocity=0;reset={angle:Math.atan2(Math.sin(rotation+.019*clock),Math.cos(rotation+.019*clock)),t:performance.now()};
    chime(500,760,.32);
    if(reduce.matches){reset=null;clock=0;rotation=0;render()}
  };
  function tick(now){
    const delta=clamp(0,(now-last)/1000,.06);last=now;
    if(!flying&&!page&&!drag&&!dialog.open&&!document.hidden){
      let dirty=false;
      if(reset){
        const f=clamp(0,(now-reset.t)/700,1);
        rotation=reset.angle*(1-f)**3;clock=0;dirty=true;if(f>=1)reset=null
      }else{
        if(Math.abs(velocity)>.003){rotation+=velocity*delta;velocity*=Math.exp(-4*delta);dirty=true}
        if(!paused&&active===-1){clock+=delta;dirty=true}
      }
      if(dirty&&(now-frameTime>=32||!reset&&paused)){render();frameTime=now}
    }
    requestAnimationFrame(tick)
  }
  const flecks=Array.from({length:525},()=>[rand()*tau,rand(),rand()*.9+.3]);
  function fly(n){
    const departing=n!==0,o=objects[(n||page)-1];
    const can=$('canvas',travel),g=can.getContext('2d'),heading=$('strong',travel);
    flying=true;velocity=0;reset=null;cursor.hidden=true;
    if(!departing)activate(0);
    document.body.classList.add('enroute');
    scene.style.setProperty('--px','0px');scene.style.setProperty('--py','0px');
    travel.hidden=false;travel.style.opacity='1';travel.classList.add('voyage');
    heading.textContent=departing?labels[n]:'Solar system';
    fit(can,g,width,height);
    const rect=scene.getBoundingClientRect();
    const tx=rect.left+o.x,ty=rect.top+o.y;
    const factor=scale*1.34/o.d;
    const duration=departing?1330:1020,start=performance.now();
    chime(departing?82:580,departing?660:66,.95,.1,'triangle');chime(52,155,.73,.11);
    let landed=false;
    function paint(now){
      const f=clamp(0,(now-start)/duration,1),u=departing?f:1-f;
      const sweep=clamp(0,u/.64,1),k=sweep*sweep*(3-2*sweep),z=Math.pow(factor,Math.pow(Math.min(1,u/.87),2.08));
      const x=tx+(width/2-tx)*k,y=ty+(height/2-ty)*k;
      // Move the camera through the actual selected body, preserving its current phase and angle.
      scene.style.transform='translate3d('+(x-rect.left-o.x*z)+'px,'+(y-rect.top-o.y*z)+'px,0) scale('+z+')';
      const power=Math.pow(Math.sin(Math.PI*u),1.5);
      g.clearRect(0,0,width,height);
      g.save();g.translate(x,y);
      for(const [a,d,weight] of flecks){
        const q=(d+u**2*1.65)%1,r=(q*q*.62+.036)*scale;
        g.strokeStyle='rgba(203,211,255,'+(power*q*.95)+')';g.lineWidth=weight;
        g.beginPath();g.moveTo(Math.cos(a)*r,Math.sin(a)*r);
        const len=r*(1+power*.89);
        g.lineTo(Math.cos(a)*len,Math.sin(a)*len);g.stroke();
      }
      g.restore();
      const veil=clamp(0,(u-.66)/.15,1);
      g.fillStyle=o.tint;g.globalAlpha=veil;g.fillRect(0,0,width,height);
      g.fillStyle='#14112d';g.globalAlpha=veil*.68;g.fillRect(0,0,width,height);g.globalAlpha=1;
      if(departing&&u>=.81&&!landed){activate(n);landed=true;chime(640,220,.36)}
      if(!departing&&f>.74)document.body.classList.remove('enroute');
      if(departing)travel.style.opacity=clamp(0,(1-u)/.185,1);
      if(f<1)requestAnimationFrame(paint);
      else{
        travel.hidden=true;travel.classList.remove('voyage');travel.style.opacity='';
        scene.style.transform='';document.body.classList.remove('enroute');
        flying=false;highlight(-1);
        if(page!==getPage())route()
      }
    }
    paint(start);
  }
  if('ResizeObserver' in window)new ResizeObserver(refresh).observe(map);
  window.addEventListener('resize',refresh);
  requestAnimationFrame(tick);
  return {fly,refresh}
}
