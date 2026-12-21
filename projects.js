'use strict';
const projects=[
  {id:'eyesopen',name:'EyesOpen',stack:'Kotlin · Node.js · MongoDB',type:'Android · Team capstone',summary:'A city guide that keeps resident and visitor reviews separate.',description:'A visitor might care about a weekend itinerary. Someone moving to the same city needs to know about everyday costs and the commute. Our app separates those perspectives. My part is the admin workflow for reviewing flagged content, warning users, and recording decisions.',demo:'Review moderation',setup:moderation},
  {id:'infotainment',name:'Android Infotainment',stack:'Kotlin · Jetpack Compose',type:'Android',repo:'itsMateja/InfotainmentAndroid',summary:'A dashboard with media controls and simulated vehicle data.',description:'I built an Android dashboard that brings media playback, settings, and driving information into one interface. Simulated vehicle data lets me test how the display responds to changes in speed without connecting to a car.',demo:'Dashboard simulator',setup:dashboard},
  {id:'service',name:'Service Tracker',stack:'C# · ASP.NET Core',type:'Web application',repo:'itsMateja/ServiceTracker',summary:'A job tracker for small service businesses, from quote to invoice.',description:'I built a web app to track clients, service requests, appointments, and invoices. The dashboard shows what’s scheduled today and which jobs need attention. ASP.NET Identity manages access for admins and users.',demo:'Service workflow',setup:service},
  {id:'trip',name:'PinMyTrip',stack:'SwiftUI · Core Data · WidgetKit',type:'iOS · Team project',repo:'Youstina1811/PinMyTrip',summary:'A travel map for saving and organizing places to visit.',description:'Our iOS app lets travellers save a place with a category, title, and note. I built the Core Data model and pin editing views, connected them to the view model, and helped configure the map. A widget shows the number of places saved in each category.',demo:'Trip planner',setup:pinDemo},
  {id:'inventory',name:'Inventory Automation',stack:'TypeScript · Excel Office Scripts',type:'Automation · Maxxim Motorsports',repo:'itsMateja/Maxxim_Macros',summary:'Excel scripts that clean inventory exports and flag duplicate SKUs.',description:'At Maxxim Motorsports, I wrote Office Scripts to clean MicroBiz exports, check vendor lists, and prepare imports. The scripts look up columns by name so a changed column order won’t break the workflow. The team saved about 15 hours a week on loading and searching.',demo:'Inventory cleanup',setup:cleaner},
  {id:'bikes',name:'Bike Rental Forecast',stack:'Python · PyCaret · Random Forest',type:'Machine learning',repo:'itsMateja/Bike-Sharing-AI-Model-Regression',video:'https://youtu.be/X0IgtdmV958',summary:'A model that predicts hourly bike rentals from weather and time.',description:'I compared linear regression, ridge regression, and random forest on 17,379 hourly records from Washington, D.C. I used five-fold cross-validation and kept 20% of the data separate for testing. Random forest performed best on that test set.',demo:'Random forest results',setup:results}
];
const scenes=['assets/eyesopen.webp','assets/infotainment.webp','assets/service.webp','assets/trip.webp','assets/inventory.webp','assets/bikes.webp'];
function cover(i){
  return '<span class="cover" aria-hidden="true" style="--scene:url('+scenes[i]+')"></span>';
}
const gallery=$('#gallery');
gallery.innerHTML=projects.map((p,i)=>'<button class="card" data-project="'+p.id+'" aria-haspopup="dialog">'+cover(i)+'<span class="card-info"><span><strong>'+p.name+'</strong><span class="tags">'+p.stack+'</span></span><span class="plus">'+icons.plus+'</span></span><span class="summary">'+p.summary+'</span></button>').join('');
$$('[data-view]').forEach(b=>b.onclick=()=>{
  gallery.className=b.dataset.view;
  if(!reduce.matches){
    $$('.card',gallery).forEach((card,i)=>card.animate([{opacity:.35,transform:'translateY(26px) rotateX(22deg)'},{opacity:1,transform:'none'}],{duration:480,delay:i*40,easing:'cubic-bezier(.17,.7,.18,1)'}));
  }
  $$('[data-view]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
});
$$('[data-project]').forEach(b=>b.onclick=()=>openProject(b,projects.find(p=>p.id===b.dataset.project)));
function openProject(b,p){
  if(b.closest('.galaxy')){warp(projects.indexOf(p)+1,$('.mini',b),()=>projectDetails(p));return}
  if(b.classList.contains('card')&&!reduce.matches){
    b.animate([{filter:'brightness(1)'},{filter:'brightness(1.6)',transform:'scale(1.03)'},{filter:'brightness(1)'}],{duration:350})
  }
  projectDetails(p)
}

const chapters=[
  ['#ffb697','A weekend in Toronto looks different from a year living there. I built the moderation flow for a city guide that lets you read both.','Compare perspectives, then report a review and handle it as an admin.','A complaint about the last bus might sound negative and still be useful. Clearing the report leaves the review visible. Removing it takes it out of the feed. The decision log makes it possible to trace what happened.'],
  ['#9ddaff','I built a dashboard for Android that puts vehicle data and a music player within reach of the driver.','Change the speed, refresh the sensors or play one of three synth tracks.','The simulated inputs cover 0–129 km/h, 700–6,199 RPM and 70–109°C. I can test the layout at both ends of those ranges, including the moment a two-digit speed becomes three digits.'],
  ['#ffc077','When I take in a repair, I want the estimate, appointment and final bill tied to the same job. That’s what I built Service Tracker around.','Pick a repair, book a time and take it all the way to a paid invoice.','Follow the battery replacement from quote to payment. Booked slots disappear from other jobs. Parts and labour stay editable until you issue the invoice, which keeps the final total fixed.'],
  ['#89f5d5','I built the data model and pin editor for our iOS travel map. A saved pin carries the details that make a place worth going back to.','Tap the lake map to drop a pin. Add a note, then filter the places you’ve saved.','The map and the edit view both need to reflect the same saved place. I connected the views through a view model backed by Core Data. Edit a category here and watch the category counts change.'],
  ['#82efb4','I wrote Excel scripts for the parts counter at Maxxim Motorsports. Cleaning vendor lists and inventory exports saved the team about 15 hours a week.','Run the scripts, adjust the markup and choose which duplicate to keep before exporting.','The pricing script only raises prices. It compares cost plus markup against the minimum advertised price (MAP), rounds to a .99 ending and keeps any higher current price. A separate check flags slow stock.'],
  ['#ffb7d5','I trained three models to predict bike rentals across Washington, D.C. The best one missed by about 24 rentals per hour on average.','Select a test hour to see the prediction error, or compare the models across five validation folds.','The casual and registered rider counts add up to the target, so I excluded both. The test split samples hours from the same two years. The result measures performance on unseen hours in this dataset. Forecasting another year would need a separate test.']
];
const roomArrow=line('M5 12h14m-6-6 6 6-6 6'), roomBack=line('M19 12H5m6-6-6 6 6 6');
const safeText=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const projectFromUrl=()=>projects.find(p=>location.hash==='#projects/'+p.id);
function syncProject(){
  const p=projectFromUrl();
  if(!p){if(dialog.open&&dialog.classList.contains('showcase'))dialog.close();return}
  if(!dialog.open||dialog.dataset.projectId!==p.id)projectDetails(p,'url');
}
dialog.addEventListener('close',()=>{
  if(!dialog.classList.contains('showcase'))return;
  delete dialog.dataset.projectId;
  if(projectFromUrl()){try{history.replaceState(null,'','#projects')}catch{location.hash='projects'}}
  if(location.hash==='#projects')document.title='Mateja Markovic — Projects';
});
function projectDetails(p,mode='push'){
  const i=projects.indexOf(p),[tint,lead,hint,note]=chapters[i],prev=projects[(i+5)%6],next=projects[(i+1)%6];
  if(sound.owner==='demo')stopSound();
  if(mode!=='url'){
    if(ids[page]!=='projects')activate(ids.indexOf('projects'),true);
    try{history[mode+'State']({project:p.id},'','#projects/'+p.id)}
    catch{location.hash='projects/'+p.id}
  }
  dialog.dataset.projectId=p.id;
  const link=(url,label,icon)=>`<a href="${url}" target="_blank" rel="noopener">${icon}${label}</a>`;
  const code=p.repo?link('https://github.com/'+p.repo,'View code',icons.github):'';
  const movie=p.video?link(p.video,'Walkthrough',line('M7 4v16l12-8z')):'';
  document.title=p.name+' — Mateja Markovic';
  const content=`<div class="room" data-room="${p.id}" style="--scene:url(${scenes[i]});--tone:${tint}">
    <div class="scenery" aria-hidden="true"></div>
    <div class="roomnav"><button id="allProjects">${roomBack} All projects</button>
      <div class="jumpers"><button aria-label="Previous project" title="${prev.name}" id="prevProject">${roomBack}</button>
      <span>0${i+1} <i>/</i> 06</span>
      <button aria-label="Next project" title="${next.name}" id="nextProject">Next ${roomArrow}</button></div>
    </div>
    <div class="stageRoom">
      <div class="story">
       <div class="typeLine"><i></i>${p.type}</div>
       <h2 id="m-title" tabindex="-1">${p.name}<b>.</b></h2>
       <p>${lead}</p>
       <div class="hintRoom">${icons.cursor}<span>${hint}</span></div>
      </div>
      <div class="machine">
       <div class="device"><div id="play"></div></div>
       <div class="simline"><span>${p.id==='bikes'?'Notebook results · 2011–12':'Interactive demo · Sample data'}</span><button id="resetRoom">${line('M3 11a9 9 0 1 1 2 7M3 4v7h7')}Reset</button></div>
      </div>
      <div class="behind">
       <div class="roomActions"><button id="notesBtn" aria-expanded="false" aria-controls="notesRoom">${icons.plus}Build notes</button>${code}${movie}
       ${location.protocol==='file:'?'':`<button id="shareRoom" title="Copy project link">${icons.copy}<span>Copy link</span></button>`}</div>
       <div id="notesRoom" hidden><strong>${p.stack}</strong><p>${p.description}</p><p>${note}</p></div>
      </div>
    </div>
  </div>`;
  if(dialog.open){dialog.className='showcase';inside.innerHTML=content;dialog.scrollTop=0}
  else showModal('showcase',content);
  $('#m-title').focus({preventScroll:true});
  $('#prevProject').onclick=()=>projectDetails(prev,'replace');
  $('#nextProject').onclick=()=>projectDetails(next,'replace');
  $('#allProjects').onclick=()=>dialog.close();
  $('#notesBtn').onclick=e=>{
    const body=$('#notesRoom');body.hidden=!body.hidden;
    e.currentTarget.setAttribute('aria-expanded',String(!body.hidden));
    if(!body.hidden)body.scrollIntoView({block:'nearest',behavior:reduce.matches?'instant':'smooth'});
  };
  const share=$('#shareRoom');
  if(share)share.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(location.href);
      $('span',share).textContent='Copied!';
      setTimeout(()=>$('span',share).textContent='Copy link',1800);
    }catch{window.prompt('Copy project link',location.href)}
  };
  $('#resetRoom').onclick=()=>{
    if(sound.owner==='demo')stopSound();
    p.setup($('#play'));chime(350,560,.12)
  };
  p.setup($('#play'));
}
function choice(labels,active,group){
  return `<div class="segmented" role="group" aria-label="${group}">${labels.map((txt,i)=>`<button type="button" aria-pressed="${i===active}">${txt}</button>`).join('')}</div>`
}
function buttonsOn(root,selector,fn){
  $$(selector,root).forEach((b,i)=>b.onclick=()=>fn(i,b))
}
function moderation(el){
  const cities=['Toronto','Hamilton','Ottawa'];
  const posts=[
   ['Mira','I take the streetcar to work. On game nights, walking the last few blocks is usually faster.'],
   ['Leo','The ferry gave me my favourite view of the skyline. I’d catch the last bit of daylight again.'],
   ['Ari','The bus after my evening shift runs so rarely that I check the schedule before leaving work.'],
   ['Ana','We brought lunch to Bayfront Park and watched sailboats from the trail.'],
   ['Finn','The canal path is my favourite way to get to work once the snow melts.'],
   ['Lee','I only planned an hour at the gallery and ended up staying for three.'],
   ['Alex','Best hotel in town! Book now with my promo code for a huge discount.']
  ].map(([name,body],i)=>({name,body,city:i===6?0:Math.floor(i/2),visitor:i%2||i===6}));
  let city=0,view=0,tab=0;
  const queue=[{post:posts[6],reason:'Possible advertising'},{post:posts[2],reason:'Reported as inappropriate'}],historyLog=[];
  const review=post=>`<div class="byline"><b>${post.name[0]}</b><div><strong>${post.name}</strong><small>${post.visitor?'Visitor':'Verified resident'} · ${cities[post.city]}</small></div></div><p>“${post.body}”</p>`;
  function render(){
    const top=queue[0],visible=posts.filter(r=>r.city===city&&+r.visitor===view&&!r.hidden);
    let body='';
    if(tab===0){
      body=`<div class="cityHero" data-city="${city}"><small>Ontario, Canada</small><select aria-label="City">${cities.map((c,i)=>`<option ${i===city?'selected':''}>${c}</option>`).join('')}</select></div>
        ${choice(['Residents','Visitors'],view,'Review type')}
        ${visible.map(r=>`<div class="reviewCard">${review(r)}<button class="reportPost" ${queue.some(j=>j.post===r)?'disabled':''}>${line('M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0')}${queue.some(j=>j.post===r)?'In admin queue':'Report review'}</button></div>`).join('')||'<p>No published reviews in this view.</p>'}`;
    }else if(tab===1){
      body=`<h3>Moderation</h3>${top?`<div class="flagged">${top.reason}</div><div class="reviewCard">${review(top.post)}</div>
       <div class="reviewActions"><button class="primaryRoom">Clear report</button><button>Warn user</button><button>Remove review</button></div>`:'<p>All caught up. You can report a review in the city guide.</p>'}
       <div class="statusRoom" role="status">${historyLog[0]?'Last decision · '+historyLog[0].post.name+' · '+historyLog[0].text:''}</div>`;
    }else{
      body=`<h3>Decision log</h3>${historyLog.map((item,i)=>`<div class="logEntry"><strong>${item.text}</strong><small>${item.post.name} · ${cities[item.post.city]} · ${item.reason}</small>${i===0?'<button id="undoReview">Undo last decision</button>':''}</div>`).join('')||'<p>No decisions yet. Open Admin to review a report.</p>'}`
    }
    el.innerHTML=`<div class="phoneBar"><b>9:41</b><i></i> ▂▄▆ ▰</div><div class="guideApp">
      <div class="guideBrand">${line('M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0')} EyesOpen</div>
      <div class="guideTabs">${choice(['Explore','Admin ('+queue.length+')','Log'],tab,'EyesOpen screens')}</div>
      <div class="guideScreen">${body}</div></div>`;
    buttonsOn(el,'.guideTabs button',i=>{tab=i;render()});
    if(!tab){
      $('select',el).onchange=e=>{city=e.target.selectedIndex;render()};
      buttonsOn(el,'.guideScreen .segmented button',i=>{view=i;render()});
      buttonsOn(el,'.reportPost',i=>{queue.unshift({post:visible[i],reason:'Reported by a reader'});tab=1;render()});
    }
    buttonsOn(el,'.reviewActions button',i=>{
      const item=queue.shift();
      item.post.hidden=i===2;
      historyLog.unshift({...item,text:['Report cleared','Warning issued','Review removed'][i]});render();
    });
    buttonsOn(el,'#undoReview',()=>{const item=historyLog.shift();item.post.hidden=false;queue.unshift(item);tab=1;render()});
  }
  render()
}

function dashboard(el){
  let km=65,rpm=2270,temp=88,tab=0,track=0;
  const tracks=['Blue Hour','Late Shift','Overdrive'],settings=[['Night mode',true],['Bluetooth',true],['Wi-Fi',false]];
  const control=()=>`<div class="playerControls"><button aria-label="Previous track">${line('M5 5v14M18 5 8 12l10 7z')}</button><button id="music" aria-label="${sound.owner==='demo'?'Stop music':'Play music'}">${svg(sound.owner==='demo'?'<path d="M5 5H19V19H5Z"/>':'<path d="M7 3v18l14-9z"/>')}</button><button aria-label="Next track">${line('M19 5v14M6 5l10 7-10 7z')}</button></div>`;
  const wave=()=>`<span class="eq ${sound.owner==='demo'?'eqOn':''}">${Array.from({length:24},(_,i)=>`<i style="--delay:-${i*97}ms;height:${20+Math.abs(Math.sin(i*13.5)*78)}%"></i>`).join('')}</span>`;
  function render(){
    let face=`<div class="dials">
        <div><small>Engine</small><strong id="rpmRoom"></strong>RPM</div>
        <div class="meter">
        <svg viewBox="0 0 218 184" fill="none" aria-hidden="true">
          <path d="M35 169a94 94 0 1 1 148 0" stroke="#7a91ba44" stroke-width="9" stroke-linecap="round" pathLength="130"/>
          <path d="M35 169a94 94 0 1 1 148 0" pathLength="130" id="dialArc" style="stroke:var(--tone);stroke-dasharray:130;stroke-dashoffset:65;stroke-width:9;stroke-linecap:round"/>
          ${Array.from({length:33},(_,i)=>`<path d="M109 24v${i%4===0?10:4}" stroke="currentColor" stroke-opacity=".7" stroke-width="2" transform="rotate(${-128+i*8} 109 110)"/>`).join('')}
        </svg><div><output id="kmRoom"></output>km/h</div></div>
        <div><small>Coolant</small><strong id="coolRoom"></strong>°C</div>
      </div>
      <div class="driveSlider"><label for="gasRoom">Speed</label><input type="range" min="0" max="129" value="${km}" id="gasRoom"><button id="refreshRoom">Refresh</button></div>`;
    if(tab===1)face=`<div class="libraryRoom"><div class="albumRoom" style="--hue:${track*75}deg"></div><div><small>Drive playlist</small>${tracks.map((s,i)=>`<button aria-pressed="${track===i}">0${i+1} &nbsp; ${s}</button>`).join('')}</div></div>`;
    if(tab===2)face=`<div class="settingsRoom">${settings.map(([s,on])=>`<button role="switch" aria-checked="${on}">${s}<span>${on?'On':'Off'}</span></button>`).join('')}<small>Simulated vehicle settings</small></div>`;
    el.innerHTML=`<div class="dashboardRoom ${settings[0][1]?'':'daylight'}">
      <div class="trimRoom"><b>DRIVE &nbsp; / &nbsp; ${km===0?'P':'D'}</b><span>${settings[1][1]?'BT &nbsp; ':''}${settings[2][1]?'Wi-Fi &nbsp; ':''} 21°C</span></div>
      ${choice(['Vehicle','Media','Settings'],tab,'Dashboard mode')}
      <div class="dashScreen">${face}</div>
      <div class="playerRoom"><div><small>${sound.owner==='demo'?'Now playing':'Selected track'}</small><h3>${tracks[track]}</h3></div>${wave()}${control()}</div>
    </div>`;
    function readings(){
      $('#kmRoom').textContent=km;$('#rpmRoom').textContent=rpm.toLocaleString('en-US');$('#coolRoom').textContent=temp;
      $('#dialArc').style.strokeDashoffset=130-km;
      $('.trimRoom b').textContent='DRIVE  /  '+(km?'D':'P');
      $('#gasRoom').value=km
    }
    if(tab===0){
      readings();
      $('#gasRoom').oninput=e=>{km=+e.target.value;rpm=700+km*40;temp=70+Math.round(km*.28);readings()};
      $('#refreshRoom').onclick=()=>{km=Math.floor(Math.random()*130);rpm=700+Math.floor(Math.random()*5500);temp=70+Math.floor(Math.random()*40);readings()};
    }
    buttonsOn(el,'.segmented button',i=>{tab=i;render()});
    buttonsOn(el,'.settingsRoom button',i=>{settings[i][1]=!settings[i][1];render()});
    buttonsOn(el,'.libraryRoom button',i=>{track=i;playSound('demo',track);render()});
    buttonsOn(el,'.playerControls button',i=>{
      if(i!==1){track=(track+i+2)%3;if(sound.owner==='demo')playSound('demo',track)}
      else if(sound.owner==='demo')stopSound();else playSound('demo',track);
      render();$$('.playerControls button',el)[i].focus({preventScroll:true})
    });
  }
  render()
}
function service(el){
  const jobs=[
    {title:'Battery replacement',client:'Sam Lee',parts:85,labour:45,state:0},
    {title:'Oil & filter change',client:'Avery Park',parts:52,labour:60,state:1,time:'11 AM'},
    {title:'Brake inspection',client:'Riley Hall',parts:0,labour:75,state:3,time:'9 AM'}
  ];
  const states=['Quote','Scheduled','In progress','Complete','Invoiced','Paid'];
  const advance=['Schedule job','Start service','Finish service','Create invoice','Mark as paid'];
  const slots=['9 AM','10 AM','11 AM','12 PM','1 PM','2 PM','3 PM','4 PM'];
  const money=n=>'$'+n.toFixed(2);
  let current=0;
  function render(){
    const job=jobs[current],bookable=slots.filter(hour=>!jobs.some(b=>b.time===hour));
    const field=(key,label)=>`<label>${label}<input name="${key}" required maxlength="34" pattern=".*\\S.*" autocomplete="off"></label>`;
    const price=(key,label)=>`<label>${label}<input type="number" min="0" max="99999" step=".01" name="${key}" required value="${job?job[key]:0}" ${job?.state>=4?'readonly':''}></label>`;
    el.innerHTML=`<div class="workRoom"><div class="workHeader"><div><small>Today’s workshop</small><h3>Service desk</h3></div><button id="addJob">+ New job</button></div>
      <div class="workBody"><div class="jobList">${jobs.map((j,i)=>`<button aria-pressed="${i===current}"><small>#${104+i} · ${states[j.state]}</small><b>${safeText(j.title)}</b>${safeText(j.client)}</button>`).join('')}</div>
      <form id="billRoom">${job?`<div class="billHead"><small>${job.state>=4?'Invoice':'Work order'} #${104+current} · ${job.time||'Unscheduled'}</small><h3>${safeText(job.title)}</h3><span>${safeText(job.client)}</span></div>
      <div class="jobProgress">${states.map((_,i)=>`<i class="${i<=job.state?'filled':''}"></i>`).join('')}</div>
      <strong role="status">${states[job.state]}</strong>
      ${job.state?'':`<label>Available time<select name="slot" required>${bookable.map(hour=>`<option>${hour}</option>`).join('')||'<option value="">Day fully booked</option>'}</select></label>`}`:field('title','Repair')+field('client','Client')}
      <div class="charges">${price('parts','Parts ($)')}${price('labour','Labour ($)')}</div>
      <div class="billTotal">Total <output></output></div>
      ${job?.state===5?'<b class="paid">Payment recorded ✓</b>':`<button class="primaryRoom" ${job?.state===0&&!bookable.length?'disabled':''}>${job?advance[job.state]:'Save quote'}</button>`}</form></div></div>`;
    $('#addJob').onclick=()=>{current=-1;render();$('#billRoom input').focus()};
    buttonsOn(el,'.jobList button',i=>{current=i;render()});
    const f=$('#billRoom'),inputs=f.elements;
    f.oninput=()=>{
      const parts=+inputs.parts.value,labour=+inputs.labour.value;
      $('output',f).textContent=money(parts+labour);
      if(job&&job.state<4&&inputs.parts.validity.valid&&inputs.labour.validity.valid)Object.assign(job,{parts,labour});
    };f.oninput();
    f.onsubmit=e=>{
      e.preventDefault();
      if(!job){
        jobs.push({client:inputs.client.value.trim(),title:inputs.title.value.trim(),parts:+inputs.parts.value,labour:+inputs.labour.value,state:0});current=jobs.length-1;
      }else if(job.state<5){
        if(!job.state)job.time=inputs.slot.value;
        job.state++;
      }
      render();chime(450,720,.12);
      const list=$('.jobList',el),active=$('[aria-pressed=true]',list);
      if(active){list.scrollTop=active.offsetTop-list.offsetTop;list.scrollLeft=active.offsetLeft-list.offsetLeft}
    };
  }
  render()
}

function pinDemo(el){
  const categories=['Food','Activity','Sites','Other'];
  const spots=[
   {x:24,y:52,name:'Pine café',category:0,note:'Stop for coffee before the hike.'},
   {x:67,y:67,name:'Canoe dock',category:1,note:'Rent a canoe before the afternoon wind.'},
   {x:74,y:22,name:'Ridge lookout',category:2,note:'West-facing view for sunset.'}
  ];
  const blank=(x=50,y=48)=>({x,y,name:'',category:Math.max(0,filter-1),note:''});
  let filter=0,active=spots[0],status='';
  const map=`<svg viewBox="0 0 540 240" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <pattern id="woodsRoom" width="33" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(9)">
        <path d="M4 10l4-8 4 8zm16 10 5-10 5 10z" fill="#689a6c" opacity=".37"/>
      </pattern>
      <pattern id="townRoom" width="32" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
        <rect width="29" height="19" fill="#f5eacb"/><path d="M5 3h12v6H5zm14 7h6v5h-6z" fill="#d5c7aa"/>
      </pattern>
    </defs>
    <path fill="#accfa9" d="M0 0h540v240H0z"/><path fill="url(#woodsRoom)" d="M0 0h540v240H0z"/>
    <path d="M0 89 120 65 189 120 190 185 85 230 0 208z" fill="url(#townRoom)"/>
    <path d="M-10 167Q110 180 178 224T357 217T576 224" stroke="#7dcbd9" stroke-width="18" fill="none"/>
    <path d="M298 -10C312 68 215 12 183 71S248 102 208 174 293 193 346 161 402 179 431 155 389 95 415 56 522 77 586 13V-20Z" fill="#7bc9df" stroke="#e5ebc4" stroke-width="5"/>
    <g fill="none" stroke-linecap="round">
      <path d="M-15 12Q175 76 156 130T145 260M-10 167L159 111M6 109 109 229M0 192 165 142Q222 115 193 208T354 190T470 120L541 73" stroke="#fff8d9" stroke-width="8"/>
      <path d="M-4 28C90 -14 132 175 159 111S169 11 257 18 M316 162Q375 180 451 154T470 83T521 40M370 180Q504 235 553 136" stroke="#7a6043" stroke-width="2.4" stroke-dasharray="6 5"/>
    </g><g font-size="13" font-family="system-ui" font-weight="600"><text x="247" y="102" fill="#276a8c" transform="rotate(-12 247 102)">Mirror Lake</text><text x="25" y="146" fill="#7b674e">West End</text><text x="433" y="30" fill="#386144">Pine Ridge</text></g></svg>`;
  function render(){
    const shown=spots.filter(s=>!filter||s.category===filter-1),fresh=!spots.includes(active);
    el.innerHTML=`<div class="tripRoom">
      <div class="workHeader"><h3>Mirror Lake</h3><button id="newPin">+ Drop pin</button></div>
      <div class="mapRoom">${map}${shown.map(s=>`<button aria-pressed="${active===s}" aria-label="Edit ${safeText(s.name)}" title="${safeText(s.name)}" style="left:${s.x}%;top:${s.y}%"><b>${spots.indexOf(s)+1}</b></button>`).join('')}
        ${fresh?`<i style="left:${active.x}%;top:${active.y}%"><b>+</b></i>`:''}</div>
      ${choice(['All '+spots.length,...categories.map((c,i)=>c+' '+spots.filter(s=>s.category===i).length)],filter,'Saved places by category')}
      <form id="pinRoom"><div class="placeFields"><label>Place name<input name="place" maxlength="36" pattern=".*\\S.*" placeholder="New place" required value="${safeText(active.name)}"></label>
      <label>Category<select name="kind">${categories.map((c,i)=>`<option ${active.category===i?'selected':''}>${c}</option>`).join('')}</select></label></div>
      <label>Travel note<input name="note" maxlength="110" placeholder="What should you remember?" value="${safeText(active.note)}"></label>
      <div class="workHeader"><button class="primaryRoom">Save pin</button>${fresh?'':'<button type="button" id="removePin">Delete</button>'}<small role="status">${status}</small></div></form>
    </div>`;
    function start(pin){active=pin;status='';render()}
    $('.mapRoom').onclick=e=>{
      if(e.target.closest('button'))return;
      const r=e.currentTarget.getBoundingClientRect();
      start(blank(clamp(6,100*(e.clientX-r.left)/r.width,94),clamp(21,100*(e.clientY-r.top)/r.height,98)));
    };
    buttonsOn(el,'.mapRoom button',i=>start(shown[i]));
    buttonsOn(el,'.segmented button',i=>{filter=i;start(spots.find(s=>!i||s.category===i-1)||blank())});
    $('#newPin').onclick=()=>{start(blank());$('#pinRoom input').focus()};
    buttonsOn(el,'#removePin',()=>{spots.splice(spots.indexOf(active),1);filter=0;active=spots[0]||blank();status='Deleted';render()});
    $('#pinRoom').onsubmit=e=>{
      e.preventDefault();const f=e.target.elements;
      Object.assign(active,{name:f.place.value.trim(),category:f.kind.selectedIndex,note:f.note.value.trim()});
      if(fresh)spots.push(active);
      if(filter&&filter!==active.category+1)filter=0;
      status='Pin saved';chime(430,820,.15);render();
    };
  }
  render()
}
function cleaner(el){
  const rows=[
    [' bk-31','Brake pads',39,45,55,6,0,132],
    ['AC-78 ','Drive chain',58,89,74,4,11,8],
    ['BK-31','Brake pads',40,48,55,6,0,132],
    ['hf-89','Air filter',12,14,0,12,3,14],
    ['SL-12','Spark plug',8,9,0,21,1,66],
    ['rk-60','Rear sprocket',46,52,65,0,0,130]
  ].map(([sku,item,cost,retail,map,stock,sold,age],id)=>({id,sku,item,cost,retail,map,stock,sold,age}));
  let run=false,keep=null,markup=35,selected=0;
  const sku=r=>r.sku.trim().toUpperCase();
  const duplicate=r=>rows.some(s=>s!==r&&sku(r)===sku(s));
  const slow=r=>r.stock>0&&(r.sold<=1||r.age>=120);
  function price(r){
    const goal=r.cost*(1+markup/100);
    let target=Math.floor(Math.max(goal,r.map))+.99;
    if(target<goal)target++;
    return Math.max(r.retail,r.map,target)
  }
  function update(){
    const visible=rows.filter(r=>!run||keep===null||!duplicate(r)||keep===r.id);
    const r=rows[selected],ready=run&&keep!==null;
    el.innerHTML=`<div class="warehouse">
      <div class="workHeader"><h3>Parts inventory</h3><small>${run?'Pricing preview':'Vendor export'}</small></div>
      <div class="markupRoom"><label for="markup">Markup &nbsp;<output>${markup}%</output></label><input type="range" id="markup" min="15" max="65" value="${markup}"></div>
      <div class="sheetRoom"><table><thead><tr><th>SKU</th><th>Part</th><th>Cost</th><th>Retail</th><th>${run?'New':'Stock'}</th></tr></thead>
      <tbody>${visible.map(s=>`<tr data-row="${s.id}" class="${selected===s.id?'rowChosen':''}"><td><button aria-label="Inspect row ${s.id+1}">${run?sku(s):s.sku}</button></td><td>${s.item}</td><td>$${s.cost}</td><td>$${s.retail}</td><td>${run?'$'+price(s).toFixed(2):s.stock}</td></tr>`).join('')}</tbody></table></div>
      <div class="inspection"><strong>${r.item} · ${r.stock} in stock</strong><small>${r.sold} sold in 90 days · Last sale ${r.age} days ago · MAP ${r.map?'$'+r.map:'—'}</small>
      ${run?`<small>${slow(r)?'Slow mover · ':''}${price(r)===r.retail?'Kept higher retail price':r.map>r.cost*(1+markup/100)?'MAP sets the floor':'Markup applied'}</small>`:''}</div>
      ${run&&keep===null?`<div class="resolveRoom"><b>Duplicate BK-31</b><button>Keep $39 cost</button><button>Keep $40 cost</button></div>`:''}
      <div class="workHeader"><button id="runRoom" class="primaryRoom">${run?'View original':'Run cleanup'}</button>
      ${ready?`<button id="exportRoom">${icons.download}Export CSV</button>`:`<small role="status">${run?'Resolve the duplicate to export':'Select any row to inspect it'}</small>`}</div>
      ${ready?`<small role="status">${visible.length} parts ready · ${visible.filter(slow).length} slow movers · ${visible.filter(s=>price(s)>s.retail).length} prices raised</small>`:''}
    </div>`;
    $('#markup').oninput=e=>{
      markup=+e.target.value;
      $('.markupRoom output').textContent=markup+'%';
      if(run){
        $$('tbody tr',el).forEach((tr,i)=>tr.lastElementChild.textContent='$'+price(visible[i]).toFixed(2));
        $('.inspection small:last-child').textContent=(slow(r)?'Slow mover · ':'')+(price(r)===r.retail?'Kept higher retail price':r.map>r.cost*(1+markup/100)?'MAP sets the floor':'Markup applied')
      }
    };
    $('#markup').onchange=()=>{update();$('#markup').focus({preventScroll:true})};
    buttonsOn(el,'tbody tr',i=>{selected=visible[i].id;update()});
    $('#runRoom').onclick=()=>{run=!run;keep=null;selected=0;update();chime(325,630,.15)};
    buttonsOn(el,'.resolveRoom button',i=>{keep=i*2;selected=keep;update()});
    buttonsOn(el,'#exportRoom',()=>{
      const csv=['SKU,Part,Cost,Retail,Stock,SlowMover',...visible.map(s=>[sku(s),s.item,s.cost,price(s).toFixed(2),s.stock,slow(s)?'Yes':'No'].join(','))].join('\r\n');
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='parts-preview.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
    });
  }
  update()
}

function results(el){
  // Five individual predictions from the saved test output. The bars are independent samples.
  const samples=[
    [12830,'Jun 2012','19:00',425,379.70],[8688,'Jan 2012','20:00',88,97.23],
    [7091,'Oct 2011','02:00',4,12.54],[12230,'May 2012','19:00',526,530.30],[431,'Jan 2011','00:00',13,14.79]
  ];
  const scores=[['Random forest',.9406,26.7994,44.2809],['Ridge',.3187,113.5029,150.2696],['Linear regression',.3186,113.5120,150.2784]];
  const names=['R²','MAE','RMSE'],test=['0.9488','24.35','40.28'];
  const descriptions=['Share of variation in hourly rentals explained by the model. Higher is better.','Average absolute error in rentals per hour. Lower is better.','Error in rentals per hour, with extra weight on larger misses. Lower is better.'];
  let tab=0,index=0,metric=1;
  function draw(){
    const [id,month,time,actual,forecast]=samples[index],diff=forecast-actual;
    const high=Math.max(...scores.map(row=>row[metric+1]));
    el.innerHTML=`<div class="forecastRoom">
      <div class="workHeader"><h3>DC bike share</h3><small>17,379 hours</small></div>
      ${choice(['Test hours','Model comparison'],tab,'Results view')}
      ${tab===0?`<div class="legendRoom"><span>Actual</span><span>Predicted</span><small>Rentals / hour</small></div>
        <div class="chartRoom">${samples.map(([n,date,hour,count,pred],i)=>`<button aria-label="${date}, ${hour}, ${count} actual rentals" aria-pressed="${i===index}">
          <div><i style="height:${count/5.7}%"></i><i style="height:${pred/5.7}%"></i></div><small>${hour}</small></button>`).join('')}</div>
        <div class="resultLine" role="status"><small>#${id} · ${month} · ${time}</small>
          <div><b>${actual}<small>Actual</small></b><b>${forecast.toFixed(2)}<small>Predicted</small></b><b>${diff>0?'+':''}${diff.toFixed(2)}<small>Error</small></b></div></div>
        <small>Five test samples from the random forest notebook. Each pair shows a separate hour.</small>`:
        `<div class="scoresRoom"><small>Five-fold cross-validation · ${names[metric]}</small>
         ${scores.map(row=>`<div class="rowScore"><div>${row[0]}<b>${row[metric+1].toFixed(4)}</b></div><i style="width:${100*row[metric+1]/high}%"></i></div>`).join('')}</div>`}
      <div class="holdoutRoom"><small>Random forest · 20% held out for testing</small>
        <div class="metricRoom">${names.map((m,i)=>`<button aria-pressed="${metric===i}">${m}<strong>${test[i]}</strong></button>`).join('')}</div>
        <small role="status">${descriptions[metric]}</small></div>
    </div>`;
    buttonsOn(el,'.segmented button',i=>{tab=i;draw()});
    buttonsOn(el,'.chartRoom button',i=>{index=i;draw()});
    buttonsOn(el,'.metricRoom button',i=>{metric=i;draw()});
  }
  draw()
}
