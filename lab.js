'use strict';
const motionLab=(()=>{
  const effects=['Shatter','Exploded view','Text scramble','Pixelate','Page curl','Wave text','Cube transition','Kaleidoscope','Text mask','Push transition','Variable font animation','Motion path','Blinds transition','Repeater','Text on a path','Stop-motion style','Wiggle','Ping-pong loop','Line boil','Split screen'];
  const interactions=['Arrow relay','Letter roll','Square fill','Tracing line','Lift and tilt','Brackets','To Sent','Selection hop','Plus to cross','Pen underline','Cursor ring'];
  const stage=$('#stage'),library=$('#library'),pause=$('#freeze'),replay=$('#replay');
  const images=[$('#planets img'),...$$('#planets img').slice(1),$('#satellite'),$('#pilot img')];
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
  canvas.width=1440;canvas.height=900;canvas.setAttribute('aria-hidden','true');
  const pix=document.createElement('canvas'),p=pix.getContext('2d');
  let idx=0,micro=false,running=false,raf,clock=0,last=0,shown=false;
  const pi=Math.PI,TAU=pi*2,cos=Math.cos,sin=Math.sin,lilac='#c4aeff',ice='#93e4ff';
  const colors=[lilac,ice,'#ff90cd','#ffb181'];
  const smooth=x=>{const a=Math.min(1,Math.max(x,0));return a*a*(3-2*a)};
  const noise=n=>Math.abs(sin(n*13.34+4.71)*947.11)%1;
  function disk(k,x=0,y=0,s=285,turn=0){
    if(!images[k]?.naturalWidth)return;
    c.save();c.translate(x,y);c.rotate(turn);c.globalCompositeOperation='screen';c.drawImage(images[k],-s/2,-s/2,s,s);c.restore()
  }
  function circle(x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()
  }
  function text(word,x,y,size=75,col='white',weight=750){
    c.font=weight+' '+size+'px system-ui,sans-serif';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(word,x,y)
  }
  function path(points,close=true){
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);if(close)c.closePath()
  }
  function frame(t){
    c.setTransform(2,0,0,2,720,450);c.clearRect(-360,-225,720,450);
    const a=t*TAU,b=.5-.5*cos(a),s=smooth(b*1.5-.23);
    c.save();c.lineJoin='round';c.lineWidth=2;c.strokeStyle=lilac;
    switch(idx){
      case 0:{
        const f=smooth((b-.12)*1.5);
        for(let i=0;i<24;i++){
          const angle=i*TAU/24,end=(i+1)*TAU/24,vert=(a,r)=>[r*cos(a),r*sin(a)];
          const pts=[[0,0],vert(angle,84+noise(i)*52),vert(end,84+noise((i+1)%24)*52),vert(angle,215),vert(end,215)];
          for(let j=0;j<3;j++){
            const u=i*3+j,rad=f*(70+noise(u)*230);
            c.save();c.translate(cos(angle)*rad,sin(angle)*rad+45*f*f);c.rotate((noise(u*2)-.5)*f*2.7);
            path([[pts[0],pts[1],pts[2]],[pts[1],pts[2],pts[4]],[pts[1],pts[3],pts[4]]][j]);c.clip();disk(0,0,0,365);c.restore()
          }
        }break
      }
      case 1:{
        const dy=13+s*64;
        for(let i=0;i<4;i++){
          c.save();c.translate(0,(1.5-i)*dy);
          c.transform(1,.31,-1,.31,0,0);
          const z=70-i*4;
          for(let j=14;j>=0;j-=2){
            c.fillStyle=j?'#343365':colors[i];c.beginPath();c.roundRect(-z+j,-z+j,z*2,z*2,13);c.fill()
          }
          c.strokeStyle='#252046';c.lineWidth=3;
          for(let j=0;j<5;j++)c.strokeRect(-48+j*6,-48+j*6,96-j*12,96-j*12);
          c.restore()
        }break
      }
      case 2:{
        const word='MARKOVIC',chars='MMX0#*+/?78',phase=smooth((t-.09)*1.8);
        for(let i=0;i<word.length;i++){
          const resolved=i/word.length<=phase&&t<.92;
          text(resolved?word[i]:chars[Math.floor(noise(Math.floor(t*44)*8+i)*chars.length)],(i-3.5)*72,0,77,resolved?'white':lilac);
        }break
      }
      case 3:{
        const n=Math.floor(8+495*(1-b)**4);pix.width=n;pix.height=n;
        if(images[2].naturalWidth)p.drawImage(images[2],0,0,n,n);
        c.globalCompositeOperation='screen';c.imageSmoothingEnabled=false;c.drawImage(pix,-202,-202,404,404);break
      }
      case 4:{
        const x=180-s*360,y=-166+s*332;
        c.fillStyle='#46338b';c.fillRect(-180,-166,360,332);disk(5,0,0,297);
        c.save();path([[-180,-166],[x,-166],[x+Math.sin(s*pi)*90,y],[x,166],[-180,166]]);c.clip();
        c.fillStyle='#19152f';c.fillRect(-180,-166,360,332);disk(4,0,0,300);c.restore();
        c.save();path([[x,-166],[x+Math.sin(s*pi)*90,y],[x,166],[x-84*Math.sin(s*pi),166-40*Math.sin(s*pi)]]);c.shadowColor='#03021a';c.shadowBlur=48;
        const g=c.createLinearGradient(x+25,166,x-70*Math.sin(s*pi)-1,166);g.addColorStop(0,'#77769c');g.addColorStop(.26,'#fff');g.addColorStop(1,'#bfa8ff');c.fillStyle=g;c.fill();c.restore();break
      }
      case 5:[...'LIFTOFF'].forEach((ch,i)=>text(ch,(i-3)*82,sin(a+i*.8)*66,95,colors[i%4]));break;
      case 6:{
        const angle=s*pi*.5;
        for(let face=0;face<2;face++){
          const rot=angle-face*pi/2,src=images[face?1:4];
          if(!src.naturalWidth||cos(rot)<.01)continue;
          const perspective=u=>{
            const x=cos(rot)*u-sin(rot),z=sin(rot)*u+cos(rot);
            return [x*151*5/(6-z),151*5/(6-z)]
          };
          for(let i=0;i<300;i++){
            const [x,h]=perspective(i/150-1),[next]=perspective((i+1)/150-1);
            c.drawImage(src,i*src.naturalWidth/300,0,src.naturalWidth/300,src.naturalHeight,x,-h,next-x+.8,2*h);
          }
          const [x,h]=perspective(-1),[y,j]=perspective(1);
          path([[x,-h],[y,-j],[y,j],[x,h]]);c.strokeStyle='#b7c9ff';c.stroke()
        }break
      }
      case 7:{
        for(let i=0;i<16;i++){
          c.save();c.rotate(i*pi/8);if(i%2)c.scale(1,-1);
          path([[0,0],[365,0],[365,152]]);c.clip();
          disk(4,129+30*sin(a),0,275,a);disk(5,239,40,130,-a);c.restore()
        }break
      }
      case 8:{
        text('SPACE',0,0,197,'white',970);
        c.globalCompositeOperation='source-in';
        if(images[0].naturalWidth)c.drawImage(images[0],-486,-357+b*125,971,971);
        break
      }
      case 9:{
        c.fillStyle='#64265a';c.fillRect(-360,-225,720,450);
        c.save();c.translate(-s*720,0);c.fillStyle='#15234b';c.fillRect(-360,-225,720,450);
        disk(5,0,0,413);disk(4,720,0,410);c.restore();break
      }
      case 10:{
        c.scale(.71+b*.31,1);
        c.strokeStyle=lilac;c.lineWidth=.4+b*8;
        text('ORBIT',0,0,172,lilac,Math.round(100+800*b));c.strokeText('ORBIT',0,0);break
      }
      case 11:{
        c.beginPath();c.moveTo(-400,147);c.bezierCurveTo(-135,147,-55,-228,362,-94);c.setLineDash([6,9]);c.stroke();
        const u=t,at=t=>[-400*(1-t)**3-405*t*(1-t)**2-165*t*t*(1-t)+362*t**3,147*(1-t)**3+441*t*(1-t)**2-684*t*t*(1-t)-94*t**3];
        const [x,y]=at(u);disk(7,x,y,125,.5*sin(a));break
      }
      case 12:{
        disk(5,0,0,398);
        for(let i=0;i<12;i++){
          c.save();c.beginPath();c.rect(-360,-225+i*37.5,720,38*smooth(1.45*b-i*.04));c.clip();
          c.fillStyle='#12172e';c.fillRect(-360,-225,720,450);disk(2,0,0,398);c.restore()
        }break
      }
      case 13:{
        for(let i=0;i<23;i++){
          c.rotate(.08+.13*b);c.strokeStyle=colors[i%4];c.beginPath();c.ellipse(0,0,30+i*9,18+i*3,0,0,TAU);c.stroke()
        }break
      }
      case 14:{
        const chars=[...' MATEJA MARKOVIC  ✦  IN ORBIT  ✦ '];
        disk(0,0,0,248);c.rotate(a);
        chars.forEach(ch=>{c.rotate(TAU/chars.length);text(ch,0,-164,28,lilac,600)});break
      }
      case 15:{
        const phase=Math.floor(t*18)/18*TAU;
        disk(7,196*sin(phase),64*cos(phase*2),214,.62*sin(phase));break
      }
      case 16:{
        c.rotate(.105*sin(a*5));c.translate(10*cos(a*8),7*sin(a*4));text('WIGGLE',0,0,130,lilac,900);break
      }
      case 17:{
        for(let i=15;i>=0;i--){const j=a-i*.035;c.globalAlpha=1-i/16;circle(-255*cos(j),88*sin(2*j),33-i,lilac)}
        break
      }
      case 18:{
        c.lineWidth=3;
        for(let j=0;j<3;j++){
          c.strokeStyle=colors[j];c.beginPath();
          for(let i=0;i<109;i++){
            const f=i/108*TAU,r=132+noise(i+j*109+Math.floor(t*32)*320)*10;
            c.lineTo(cos(f)*r,sin(f)*r)
          }c.closePath();c.stroke()
        }
        text('MM',0,0,89);break
      }
      case 19:{
        const x=360*sin(a)*.68;
        c.fillStyle='#20375a';c.fillRect(-360,-225,720,450);disk(5,0,0,453);
        c.beginPath();c.rect(-360,-225,x+360,450);c.clip();c.fillStyle='#4a1c26';c.fillRect(-360,-225,720,450);disk(1,0,0,460);c.fillStyle='white';c.fillRect(x-3,-225,3,450);break
      }
    }
    c.restore();
  }
  function draw(now){
    if(!running)return;
    clock+=Math.min(80,now-last);last=now;frame((clock%3800)/3800);raf=requestAnimationFrame(draw);
  }
  function setPlay(on){
    if(raf)cancelAnimationFrame(raf);running=on;pause.innerHTML=on?icons.pause:icons.play;
    pause.setAttribute('aria-label',on?'Pause effect':'Play effect');
    if(on){last=performance.now();raf=requestAnimationFrame(draw)}
  }
  function buttonTest(){
    const arrow='<span class="handoff">'+line('M3 12h18M14 5l7 7-7 7')+'</span>';
    const html=[
      '<button class="test relay">Contact '+arrow+'</button>',
      '<button class="test" aria-label="Explore">'+rolls('Explore')+'</button>',
      '<button class="test fill">Book a call <i></i></button>',
      '<button class="test trace">Start free</button>',
      '<button class="test lift">Book a visit <span class="tilt">'+arrow+'</span></button>',
      '<button class="test brackets">Shop now</button>',
      '<button class="test sent">Send signal</button>',
      '<div class="pick">'+[1,2,3].map(i=>'<button class="test" aria-label="Select planet '+i+'" aria-pressed="'+(i===2)+'"><img alt="" src="'+images[i].src+'"></button>').join('')+'</div>',
      '<button class="test cross">Flight details '+icons.plus+'</button>',
      '<button class="underline">Stockists</button>',
      '<button class="test ring">Start free</button>'
    ];
    stage.innerHTML='<div class="example">'+html[idx]+'</div><small>Interactive example · Hover or tap</small>';
    const sample=$('.example',stage);
    $$('button',sample).forEach(b=>b.onclick=()=>{
      chime();sample.classList.remove('firing');void sample.offsetWidth;
      if(idx===6){b.classList.toggle('ok');b.textContent=b.classList.contains('ok')?'✓ Sent':'Send signal'}
      else if(idx===7)$$('button',sample).forEach(v=>v.setAttribute('aria-pressed',v===b));
      else if(idx===8){b.classList.toggle('turned');b.firstChild.textContent=b.classList.contains('turned')?'Hide details ':'Flight details '}
      else{sample.classList.add('firing');setTimeout(()=>sample.classList.remove('firing'),850)}
    });
  }
  function choose(value){
    const list=micro?interactions:effects;idx=(value+list.length)%list.length;
    $('#effectName').textContent=list[idx];$('#effectIndex').textContent=String(idx+1).padStart(2,'0')+' / '+list.length;
    $$('#library button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===idx)));
    setPlay(false);pause.hidden=micro;
    if(micro)buttonTest();
    else{stage.replaceChildren(canvas);clock=0;frame(reduce.matches?.24:0);if(!reduce.matches)setPlay(true)}
  }
  function switchTab(alt){
    micro=alt;$('#effects').setAttribute('aria-pressed',!alt);$('#micro').setAttribute('aria-pressed',alt);
    library.replaceChildren();
    (alt?interactions:effects).forEach((name,i)=>{
      const b=document.createElement('button');b.textContent=name;b.onclick=()=>{chime();choose(i)};library.append(b);
    });
    choose(0)
  }
  $('#effects').onclick=()=>switchTab(false);$('#micro').onclick=()=>switchTab(true);
  $('#nextFx').onclick=()=>choose(idx+1);$('#prev').onclick=()=>choose(idx-1);
  pause.onclick=()=>setPlay(!running);
  replay.onclick=()=>{choose(idx);if(!micro)setPlay(true)};
  return {open(){if(!shown)switchTab(false);else choose(idx);shown=true},close(){setPlay(false)}}
})();
