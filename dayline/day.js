'use strict';
const {pad,dateKey,clock,day,shift,fmt,dayName,display,at,sorted,agenda,parse,free,brainstorm,readICS,exportICS}=Planner;
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icon=(name)=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="'+({
  mic:'M9 5a3 3 0 016 0v7a3 3 0 01-6 0zM5 10v2a7 7 0 0014 0v-2M12 19v3M9 22h6',
  check:'M5 12l5 5L20 6',add:'M5 12h14M12 5v14',close:'M6 6l12 12M6 18L18 6',prev:'M15 6l-6 6 6 6',next:'M9 6l6 6-6 6',
  Today:'M4 16a8 8 0 0116 0M2 17h20M7 21h10M12 2v2M3 6l1 1M21 6l-1 1',
  Month:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1',
  Pickups:'M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5m-9 5v9M7 5l9 5v4',
  Tasks:'M3 5l2 2 3-4m3 3h10M3 12l2 2 3-4m3 3h10M3 19l2 2 3-4m3 3h10',
  Ideas:'M11 4c1.2 6 2.5 7.5 9 9-6.5 1.5-7.8 3-9 9-1.2-6-2.5-7.5-9-9 6.5-1.5 7.8-3 9-9zM19 2v6m-3-3h6',
  settings:'M3 6h8m5 0h5M3 12h3m5 0h10M3 18h10m5 0h3M16 6a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0M11 12a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0M18 18a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0',
  send:'M12 20V4m-7 7 7-7 7 7', clock:'M21 12a9 9 0 11-18 0 9 9 0 0118 0M12 7v5l3 2',
  stop:'M6 6h12v12H6z',upload:'M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6',bell:'M5 10a7 7 0 0114 0v5l2 2H3l2-2zM10 20q2 3 4 0'
})[name]+'"/></svg>';
const listen=(s,fn)=>all(s).forEach(b=>b.onclick=()=>fn(b));
const today=()=>dateKey(new Date()),uuid=()=>crypto.randomUUID?.()||String(Date.now())+Math.random();
const native=window.webkit?.messageHandlers?.dayline,preview=window.self!==window.top||location.search.includes('demo');
const send=(action,value={})=>native?.postMessage({action,...value});
let key=today(),lastDay=key,view='Today',items=[],external=[],settings={read:true},noticeTimer,record=null,voiceMode=false,replyId=0,showDone=false;
const sheet=$('#sheet'),db='dayline.local.v1';
const loadState=()=>{
  if(preview){document.body.classList.add('preview');items=[['Finish project slides','09:30','task'],['Lunch with Alex','12:00','event'],['Submit lab report','18:00','task']].map(([title,time,kind])=>({title,time,kind,id:uuid(),date:key}));return}
  try{const state=native?(window.daylineData||{}):JSON.parse(localStorage.getItem(db)||'{}');items=state.items||[];settings=state.settings||settings}catch{toast('Storage unavailable. Export a backup before closing.')}
};
function toast(text,undo=null){
  clearTimeout(noticeTimer);const m=$('#message');m.hidden=false;m.textContent=text;
  if(undo){const b=document.createElement('button');b.textContent='Undo';b.onclick=()=>{undo();m.hidden=true};m.append(b)}
  noticeTimer=setTimeout(()=>m.hidden=true,4300)
}
function persist(){
  if(preview)return;
  if(native)send('store',{items,settings});
  else try{localStorage.setItem(db,JSON.stringify({items,settings}))}catch{toast('Storage full. Export your list to keep a copy.')}
}
function allRows(){
  if(!external.length)return items;
  const label=r=>[r.date,r.time,r.title].join('|'),keys=new Set(items.map(label));
  return items.concat(external.filter(r=>!keys.has(label(r))))
}
const missing=r=>!r.done&&r.kind==='task'&&at(r)<new Date();
const rowById=id=>allRows().find(r=>r.id===id);
function paint(){
  const date=day(key),isToday=key===today();
  $('#heading').textContent=view==='Pickups'?'Pickups':view==='Tasks'?'Tasks':view==='Ideas'?'Ideas':isToday?'Today':fmt(date,{weekday:'long'});
  $('#stamp').textContent=fmt(date,{weekday:isToday?'long':undefined,month:'long',day:'numeric'});
  $('nav').innerHTML=['Today','Month','mic','Tasks','Pickups'].map(n=>`<button data-page="${n}" aria-label="${n==='mic'?'Speak to Dayline':n}" ${n==='mic'?'class="voice"':'aria-pressed="'+(view===n)+'"'}>${icon(n)}${n==='mic'?'':'<span>'+n+'</span>'}</button>`).join('');
  listen('[data-page]',b=>{
    const n=b.dataset.page;
    if(n==='mic')return capture(true);
    if(n==='Today')key=today();
    view=n;paint();scrollTo(0,0);
  });
  drawCalendar(date);
  const rows=allRows(),dayItems=agenda(rows,key);
  const unfinished=sorted(rows.filter(r=>r.kind==='task'&&!r.done)),done=sorted(rows.filter(r=>r.kind==='task'&&r.done));
  const overdue=unfinished.filter(r=>r.date<today());
  const list=$('#list');
  const add=`<button id="smallAdd" class="link">${icon('add')} Add</button>`;
  const heading=(label,extra='')=>`<div class="between"><h2>${esc(label)}</h2>${extra}</div>`;
  const quick=`<form id="quick"><input id="quickText" autocomplete="off" aria-label="Talk or type" maxlength="300" placeholder="Add a task or ask Dayline…"><button aria-label="Send">${icon('send')}</button></form>`;
  if(view==='Pickups'){
    const sales=sorted(items.filter(x=>x.kind==='pickup'));
    const current=sales.filter(x=>!x.done),history=sales.filter(x=>x.done);
    list.innerHTML=heading('Marketplace',add)+'<p class="sub">Keep proposed times separate from confirmed pickups.</p>'+
    (current.length?renderRows(current,true):empty('No upcoming pickups','Add a buyer or paste their message below.'))+
    '<button class="action" id="pastePickup">'+icon('mic')+'<span>Add from a message</span>'+icon('next')+'</button>'+
    '<a class="action" href="https://www.facebook.com/marketplace/inbox/" target="_blank" rel="noopener">'+icon('Pickups')+'<span>Open Marketplace inbox</span>↗</a>'+
    (history.length?'<h3>Past pickups</h3>'+renderRows(history,true):'');
    $('#pastePickup').onclick=()=>{
      modal('Buyer message','<form id="pasteForm"><textarea rows="4" aria-label="Buyer message" maxlength="600" required placeholder="I can pick it up tomorrow at 6 pm"></textarea><p class="sub">Paste or dictate the pickup message. Check the proposed time before saving.</p><button class="primary wide">Review pickup</button></form>');
      $('#pasteForm').onsubmit=e=>{e.preventDefault();const note=$('#pasteForm textarea').value;pickup({...parse(note),title:'',kind:'pickup',note})}
    };
  }else if(view==='Ideas'){
    list.innerHTML=heading('What could I do?')+`<p class="sub">Get a small next step, find a break or brainstorm something new.</p>${quick}<div class="choices">
      <button data-ask="Plan my day">Plan my day</button><button data-ask="When am I free?">Find 25 minutes</button><button data-ask="Give me weekend ideas">Weekend ideas</button></div>`+
      (unfinished.length?'<h3>Break down a task</h3>'+unfinished.slice(0,6).map(r=>`<button class="action" data-idea="${esc(r.id)}">${icon('Ideas')}<span>${esc(r.title)}</span>${icon('next')}</button>`).join(''):'<h3>Try asking</h3><button class="action" data-ask="Give me ideas for a new app">Ideas for a new app '+icon('next')+'</button>');
  }else if(view==='Tasks'){
    list.innerHTML=heading('To do',add)+quick+`<div class="between"><span class="sub">${unfinished.length} open</span><button class="link" id="doneToggle">${showDone?'Hide completed':'Completed ('+done.length+')'}</button></div>`+
    (unfinished.length?renderRows(unfinished,true):empty('No open tasks','Add something you want to remember.'))+(showDone&&done.length?'<h3>Completed</h3>'+renderRows(done,true):'');
    $('#doneToggle').onclick=()=>{showDone=!showDone;paint()}
  }else{
    const other=sorted(rows.filter(r=>!r.done&&r.date>key)).slice(0,3);
    list.innerHTML=heading(isToday?'Your day':dayName(key),add)+quick+
      (isToday&&overdue.length?`<button id="late" class="late">${overdue.length} overdue task${overdue.length===1?'':'s'} ${icon('next')}</button>`:'')+
      (dayItems.length?renderRows(dayItems):empty('A little breathing room',isToday?'Nothing scheduled for today.':'Nothing scheduled for this day.'))+
      (other.length?'<h3>Coming up</h3>'+renderRows(other,true):
      !rows.length?`<div id="first"><button data-ask="Remind me to call Alex tomorrow at 5 pm">${icon('clock')}<span>Try “Call Alex tomorrow at 5 PM”</span>${icon('next')}</button><button id="firstImport">${icon('Month')}<span>Bring in deadlines</span>${icon('next')}</button></div>`:'');
    listen('#late',()=>{view='Tasks';paint()});listen('#firstImport',preferences)
  }
  if(view!=='Ideas'&&view!=='Pickups'){
    const more=document.createElement('button');more.className='ideaLink';more.innerHTML=icon('Ideas')+' Ideas';more.onclick=()=>{view='Ideas';paint()};$('#smallAdd').before(more)
  }
  listen('#smallAdd',()=>view==='Pickups'?pickup():capture(false));
  listen('[data-ask]',b=>respond(b.dataset.ask,false));
  listen('[data-idea]',b=>ideas(rowById(b.dataset.idea).title,false,true));
  listen('[data-edit]',b=>edit(rowById(b.dataset.edit)));
  listen('[data-tick]',b=>{
    const r=rowById(b.dataset.tick);r.done=!r.done;persist();paint();
    if(r.done)toast('Task complete',()=>{r.done=false;persist();paint()})
  });
  if($('#quick'))$('#quick').onsubmit=e=>{e.preventDefault();const q=$('#quickText').value.trim();if(q)respond(q,false);else capture(false)};
}
function empty(title,caption){return `<div class="empty">${icon('Today')}<strong>${title}</strong><p>${caption}</p></div>`}
function renderRows(rows,dates=false){
  return rows.map(r=>`<div class="row ${r.done?'done':''} ${missing(r)?'over':''}">
    ${r.kind==='task'&&!r.external?`<button class="tick" data-tick="${esc(r.id)}" aria-label="${r.done?'Reopen':'Complete'} ${esc(r.title)}"><i>${r.done?icon('check'):''}</i></button>`:`<span class="eventMark">${icon(r.kind==='task'?'bell':'Month')}</span>`}
    <button class="edit" data-edit="${esc(r.id)}"><span><b>${esc(r.title)}</b><small>${[dates?dayName(r.date):'',missing(r)?'Overdue':'',r.source||(r.kind==='task'?'Task':'Event')].filter(Boolean).map(esc).join(' · ')}</small></span><time>${r.kind==='pickup'&&!r.time?'Time pending':display(r.time)}</time></button></div>`).join('')
}
function drawCalendar(date){
  const box=$('#calendar'),month=view==='Month'||matchMedia('(min-width:840px)').matches;
  box.hidden=!month&&['Tasks','Ideas','Pickups'].includes(view);if(box.hidden)return;
  const start=month?new Date(date.getFullYear(),date.getMonth(),1,12):date;
  const first=shift(start,-start.getDay()),days=month?Math.ceil((start.getDay()+new Date(date.getFullYear(),date.getMonth()+1,0).getDate())/7)*7:7;
  const marked=new Set(allRows().filter(r=>!r.done).map(r=>r.date));
  box.innerHTML=`<div class="between"><button id="calendarMode">${fmt(date,{month:'long',year:'numeric'})} ${icon('next')}</button><div class="line"><button id="prev" aria-label="Previous ${month?'month':'week'}">${icon('prev')}</button><button id="next" aria-label="Next ${month?'month':'week'}">${icon('next')}</button></div></div>
  <div class="days">${[...'SMTWTFS'].map(s=>'<small>'+s+'</small>').join('')}${Array.from({length:days},(_,i)=>{
    const d=shift(first,i),k=dateKey(d);
    return `<button class="${month&&d.getMonth()!==date.getMonth()?'outside':''} ${k===today()?'now':''} ${marked.has(k)?'marked':''}" data-date="${k}" aria-pressed="${k===key}" aria-label="${dayName(k)}">${d.getDate()}</button>`
  }).join('')}</div>`;
  listen('[data-date]',b=>{key=b.dataset.date;if(view!=='Month')view='Today';paint()});
  $('#calendarMode').onclick=()=>{view=view==='Month'?'Today':'Month';paint()};
  for(const n of [-1,1])$(n<0?'#prev':'#next').onclick=()=>{key=dateKey(month?new Date(date.getFullYear(),date.getMonth()+n,1,12):shift(date,n*7));paint()}
}
function modal(title,body){
  if(record)stopVoice(true);replyId++;
  sheet.innerHTML=`<div class="between"><h2 id="sheetTitle">${esc(title)}</h2><button class="close" aria-label="Close">${icon('close')}</button></div><div class="body">${body}</div>`;
  if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
  $('.close').onclick=()=>sheet.close();
}
sheet.onclose=()=>{stopVoice(true);replyId++};
sheet.onclick=e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)sheet.close()};
function capture(voice){
  modal('Talk to Dayline',`<form id="ask"><textarea id="askText" rows="3" maxlength="300" placeholder="Remind me to submit my assignment Friday at 4 PM" aria-label="Your request"></textarea>
  <div class="between"><button type="button" id="listen" class="pill">${icon('mic')}Speak</button><button class="primary">Continue ${icon('send')}</button></div><p id="micState" class="sub" role="status"></p></form>
  <div class="examples"><h3>Try a phrase</h3>${['What’s due this week?','Find 25 minutes tomorrow','Give me project ideas'].map(q=>`<button data-q="${q}">${q}${icon('next')}</button>`).join('')}</div>`);
  $('#ask').onsubmit=e=>{e.preventDefault();const q=$('#askText').value.trim();if(q){stopVoice(true);respond(q,voiceMode)}else $('#askText').focus()};
  listen('[data-q]',b=>respond(b.dataset.q,false));
  $('#listen').onclick=()=>record?stopVoice(false):hear();
  voiceMode=false;
  if(voice)hear();else $('#askText').focus()
}

function speak(text){
  if(!settings.read)return;
  if(native){send('say',{text});return}
  if(window.speechSynthesis){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(text))}
}
function heard(text,final,error){
  if(!$('#askText')||!sheet.open||!record)return;
  if(text)$('#askText').value=text;
  if(final||error){
    record=null;$('#listen').innerHTML=icon('mic')+'Speak';
    $('#micState').textContent=error||'';
    if(!error&&text.trim())respond(text.trim(),true);
  }
}
function stopVoice(cancel){
  if(!record)return;
  const r=record;if(cancel)record=null;
  if(native)send('stop',{cancel});else if(cancel)r.abort();else r.stop()
}
function hear(){
  voiceMode=true;
  $('#micState').textContent='Listening… Tap Stop when you’re done.';
  $('#listen').innerHTML=icon('stop')+'Stop';
  if(native){record=true;send('listen');return}
  const Voice=window.SpeechRecognition||window.webkitSpeechRecognition;
  const fallback='Use the microphone on your keyboard to dictate, then tap Continue.';
  if(!Voice){record=true;heard('',true,fallback);$('#askText').focus();return}
  window.speechSynthesis?.cancel();
  const rec=record=new Voice();rec.lang='en-CA';rec.interimResults=true;
  rec.onresult=e=>{if(record===rec)heard(Array.from(e.results).map(v=>v[0].transcript).join(' '),e.results[e.results.length-1].isFinal)};
  rec.onend=()=>{if(record===rec)heard($('#askText')?.value||'',true)};
  rec.onerror=()=>{if(record===rec)heard('',true,fallback)};
  try{rec.start()}catch{heard('',true,fallback)}
}
function respond(q,voiced){
  const r=parse(q,new Date(),/^(plan my day|what.*today)/i.test(q)?today():key),rows=sorted(allRows().filter(x=>!x.done)),week=/week|upcoming|next seven/i.test(q);
  if(/\b(marketplace|buyer|selling|sell|pickup|pick[ -]up (?:with|for)|coming (?:by|over))\b/i.test(q)&&!/\b(what|who|when|show|any|list)\b/i.test(q)){
    const line=r.title.replace(/^(?:marketplace )?(?:pickup|pick up|buyer)(?: for)?\s*/i,'').trim();
    const pair=line.split(/\s+with\s+/i);
    pickup({...r,kind:'pickup',title:'',item:pair[0]||'',buyer:pair[1]||'',note:q});return
  }
  if(/\b(ideas?|brainstorm|suggest|inspir\w+|break down|what could i|what should i (make|build))\b/i.test(q)){ideas(q,voiced);return}
  if(/\b(free|spare time|find (?:me )?\d+|open slot|available time|gap)\b/i.test(q)){
    const mins=Math.min(240,Math.max(5,+(q.match(/(\d+)\s*min/i)?.[1]||25)));
    const time=free(rows,r.date,new Date(),mins);
    const line=time?`You have ${mins} minutes free on ${dayName(r.date)} at ${display(time)}.`:'I couldn’t find a gap of that length between 8 AM and 10 PM.';
    modal('Free time',`<p>${line}</p><p class="sub">Based on timed entries in Dayline.</p>${time?'<button id="block" class="primary">Schedule this time</button>':''}`);
    listen('#block',()=>edit({title:'Focus time',date:r.date,time,kind:'event',minutes:mins}));if(voiced)speak(line);return;
  }
  if(/^(what|when|who|which|how|show|list|read|do i|any|tell me|plan my|check my|am i|are there|is anything)\b/i.test(q)||/\bwhat[’']?s\b/i.test(q)){
    const due=/due|deadline|tasks?|to[ -]?dos?/i.test(q),buyers=/buyer|pick[ -]?up|marketplace/i.test(q),next=/next|upcoming/i.test(q)&&!week&&!/next (mon|tue|wed|thu|fri|sat|sun)/i.test(q);
    const end=dateKey(shift(day(r.date),6));
    const relevant=rows.filter(x=>(buyers?x.kind==='pickup':!due||x.kind==='task'||x.source==='ICS')&&(next?at(x)>=new Date():week?x.date>=r.date&&x.date<=end:x.date===r.date)).slice(0,next?1:40);
    const line=relevant.length?relevant.map(x=>x.title+', '+dayName(x.date)+' '+display(x.time)).slice(0,4).join('. '):'Nothing scheduled for that period.';
    modal(buyers?'Pickups':next?'Up next':week?'Next seven days':dayName(r.date),relevant.length?renderRows(relevant,true):'<p>'+esc(line)+'</p>');
    listen('[data-edit]',b=>edit(rowById(b.dataset.edit)));
    listen('[data-tick]',b=>{const row=rowById(b.dataset.tick);row.done=!row.done;persist();paint();respond(q,false)});
    if(voiced)speak(line);return;
  }
  edit(r,voiced);
}
function ideas(topic,voiced,split=false){
  const show=(suggestions,label)=>{
    modal(split?'Next steps':'Ideas',`<p class="sub">${esc(topic)}</p><div id="ideasList">${suggestions.map((v,i)=>`<button class="action" data-pick="${i}">${icon('add')}<span>${esc(v)}</span></button>`).join('')}</div><p class="sub">${esc(label)} · Tap an idea to schedule it.</p><button id="another" class="pill">Ask something else</button>`);
    listen('[data-pick]',b=>edit({title:(split?topic+' · ':'')+suggestions[+b.dataset.pick],date:key,time:'',kind:'task'}));
    $('#another').onclick=()=>capture(false);
    if(voiced)speak(suggestions.join('. '))
  };
  if(native&&window.aiAvailable){
    modal('Ideas','<p>Thinking on your iPhone…</p><button class="pill" id="instant">Use quick ideas</button>');
    const token=replyId;
    const fallback=()=>{if(sheet.open&&token===replyId)show(brainstorm(topic),'Quick suggestions')};
    $('#instant').onclick=fallback;setTimeout(fallback,10000);
    window.ideaResult=(id,list)=>{
      if(id!==token||token!==replyId||!sheet.open)return;
      if(list.length)show(list,'Apple Intelligence');else fallback()
    };
    send('ideas',{topic,split,id:token});return;
  }
  show(brainstorm(topic),'Quick suggestions')
}
function writeItem(row){
  const idx=items.findIndex(i=>i.id===row.id);
  if(idx<0){row.id=uuid();items.push(row)}else items[idx]=row;
  key=row.date;view=row.kind==='pickup'?'Pickups':'Today';sheet.close();persist();paint();
  toast(idx<0?'Saved to Dayline':'Changes saved');
}
function drop(r){
  const prior=items.indexOf(r);
  if(prior<0)return;
  items.splice(prior,1);sheet.close();persist();paint();
  toast('Removed',()=>{items.splice(prior,0,r);persist();paint()})
}
function scheduleFields(r){
  return `<div class="pair"><label>Date<input type="date" required name="date" value="${r.date}"></label><label>Time<input type="time" name="time" value="${r.time||''}"></label></div>
  <div id="dateTip" class="sub">${esc(r.warning||'')}</div>
  <div class="choices"><button type="button" data-day="0">Today</button><button type="button" data-day="1">Tomorrow</button><button type="button" id="noTime">No time</button></div>`
}
function wireSchedule(r){
  const f=$('#editor').elements;
  const check=()=>{
    const t=f.time.value,k=f.date.value;if(!k)return;
    const start=day(k,t||'23:59');
    const hit=t&&allRows().find(row=>!row.done&&row.time&&row.id!==r.id&&+at(row)<+start+1800000&&Math.max(row.end||0,+at(row)+(row.minutes||30)*60000)>+start);
    $('#dateTip').textContent=hit?'Overlaps '+hit.title+' at '+display(hit.time):start<new Date()?'This is in the past.':!t?'No time selected.':dayName(k)+' · '+display(t);
  };
  f.time.onchange=f.date.onchange=check;
  listen('[data-day]',b=>{f.date.value=dateKey(shift(new Date(),+b.dataset.day));check()});
  $('#noTime').onclick=()=>{f.time.value='';check()};check();
  if(r.warning)$('#dateTip').textContent+=' '+r.warning;
  listen('#delete',()=>drop(r));
  listen('#export',()=>native?send('calendar',{title:r.title,timestamp:+day(r.date,r.time||'09:00'),minutes:r.minutes||30}):saveFile('dayline.ics',exportICS(r),'text/calendar'))
}
function bottomActions(r){
  return `<button class="primary wide">Save</button>${r.id?`<div class="between"><button type="button" id="delete" class="danger">Delete</button><button type="button" id="export" class="link">Export to Calendar</button></div>${!r.time?'<small>Calendar export uses 9 AM for untimed entries.</small>':''}`:''}`
}
function edit(r,voiced=false){
  if(r.external){
    modal(r.title,`<p>${dayName(r.date)} · ${display(r.time)}</p><p class="sub">From ${esc(r.source)}. Edit the original in its app.</p><button id="copyTask" class="primary">Create follow-up</button>`);
    $('#copyTask').onclick=()=>edit({title:'Follow up · '+r.title,date:r.date,time:r.time,kind:'task'});return;
  }
  if(r.kind==='pickup')return pickup(r);
  modal(r.id?'Edit item':'New item',`<form id="editor"><div class="kind"><label><input type="radio" name="kind" value="task" ${r.kind!=='event'?'checked':''}>Task</label><label><input type="radio" name="kind" value="event" ${r.kind==='event'?'checked':''}>Event</label></div>
    <label>Title<input name="title" required maxlength="160" value="${esc(r.title)}" placeholder="What do you want to remember?"></label>
    ${scheduleFields(r)}<label>Notes<textarea name="note" rows="2" maxlength="1200" placeholder="Optional">${esc(r.note)}</textarea></label>
    ${native?'<small>Enable alerts in Settings to be notified at the selected time.</small>':'<small>Saved on this device. Export a saved item to Calendar for an alert.</small>'}
    ${bottomActions(r)}</form>`);
  wireSchedule(r);
  $('#editor').onsubmit=e=>{
    e.preventDefault();const values=Object.fromEntries(new FormData(e.target));values.title=values.title.trim();
    if(!values.title)return e.target.elements.title.focus();
    const copy={...r,...values,warning:''};
    writeItem(copy);if(voiced)speak('Saved '+copy.title+' for '+dayName(copy.date)+' '+display(copy.time))
  }
  if(!r.title)$('#editor').elements.title.focus();
}
function pickup(r={date:key,time:'',kind:'pickup'}){
  modal(r.id?'Pickup details':'New pickup',`<form id="editor"><label>Item<input name="item" maxlength="100" required placeholder="Monitor" value="${esc(r.item)}"></label>
  <label>Buyer’s first name<input name="buyer" maxlength="40" placeholder="Optional" value="${esc(r.buyer)}"></label>
  <label>Pickup status<select name="stage">${['Proposed','Confirmed','Picked up','Cancelled'].map(v=>`<option ${r.stage===v?'selected':''}>${v}</option>`).join('')}</select></label>
  ${scheduleFields(r)}<label>Pickup notes<textarea name="note" rows="2" maxlength="600" placeholder="Time or details to confirm">${esc(r.note)}</textarea></label>
  ${bottomActions(r)}</form>
  <div class="draft"><h3>Draft reply</h3><textarea rows="2" aria-label="Reply draft" id="draft"></textarea>
  <div class="between"><button class="pill" id="copyReply">Copy reply</button><a href="https://www.facebook.com/marketplace/inbox/" target="_blank" rel="noopener">Open inbox ↗</a></div><small>Review before sending in Messenger. Each device keeps its own list. Import a pickup file in Settings to move updates from your Mac.</small></div>`);
  wireSchedule(r);
  const f=$('#editor').elements;
  function draft(){
    const when=f.date.value?dayName(f.date.value)+(f.time.value?' at '+display(f.time.value):''):'';
    $('#draft').value=({Proposed:'Does '+(when||'that time')+' still work for pickup?',Confirmed:'Sounds good. Please message me when you’re on your way.', 'Picked up':'Thanks for coming by!',Cancelled:'Thanks for letting me know.'})[f.stage.value]
  }
  $('#editor').addEventListener('change',e=>{if(['date','time','stage'].includes(e.target.name))draft()});draft();
  $('#copyReply').onclick=async e=>{
    const t=$('#draft');try{if(native)send('copy',{text:t.value});else await navigator.clipboard.writeText(t.value);e.target.textContent='Copied'}catch{t.select();e.target.textContent='Select and copy'}
  };
  $('#editor').onsubmit=e=>{
    e.preventDefault();const data=Object.fromEntries(new FormData(e.target));if(!data.item.trim())return f.item.focus();
    if(data.stage==='Confirmed'&&!data.time){$('#dateTip').textContent='Add the agreed time to confirm a pickup.';return f.time.focus()}
    writeItem({...r,...data,kind:'pickup',source:data.stage,done:['Picked up','Cancelled'].includes(data.stage),title:[data.item,data.buyer].filter(Boolean).join(' · ')})
  }
}

function preferences(){
  const opt=(id,name,desc,on)=>`<label class="option"><span>${name}<small>${desc}</small></span><input type="checkbox" id="${id}" ${on?'checked':''}></label>`;
  modal('Settings',`<h3>Voice</h3>${opt('read','Speak answers','Read replies when you use the microphone.',settings.read)}
  <h3>Calendar and deadlines</h3>
  ${native?`${opt('events','Apple Calendar','Show events from 30 days ago to 180 days ahead.',settings.events)}
  ${opt('reminders','Apple Reminders','Show open reminders with due dates.',settings.reminders)}
  ${opt('alerts','Dayline alerts','Notify me for timed items and 15 minutes before pickups.',settings.alerts)}
  <button class="action" id="refresh">${icon('Month')}Refresh connected calendars</button>`:''}
  <button class="action" id="file">${icon('upload')}Import calendar or backup</button>
  <details><summary>How to add SLATE deadlines</summary><p>In SLATE, open Calendar → Settings. Enable Calendar Feeds and save. Under Subscribe, choose all courses. Keep the feed address private.</p>
  <p>${native?'Subscribe in Apple Calendar using Add Calendar → Add Subscription Calendar, then turn on Apple Calendar above.':'Download the calendar as an .ics file and import it here. Import a new copy to see changes. For automatic updates, subscribe to the private feed in Apple Calendar.'}</p>
  <p>Only published events appear. Check the course for missing deadlines.</p></details>
  <h3>Your data</h3><p class="sub">${preview?'Portfolio demo. Changes disappear on reset.':'Saved on this device. Use a backup to move your list between devices.'}</p>
  <button class="action" id="backup">${icon('upload')}Export Dayline backup</button>
  ${native?'':'<details><summary>Install on iPhone</summary><p>Open Dayline in Safari. Tap Share, then Add to Home Screen. If offered, choose Open as Web App. Open the new icon before adding your first items.</p></details>'}`);
  for(const id of ['read','events','reminders','alerts']){
    const el=$('#'+id);if(!el)continue;
    el.onchange=()=>{settings[id]=el.checked;persist();if(id!=='read')send('permission',{name:id,on:el.checked})}
  }
  listen('#refresh',()=>{send('sync');sheet.close()});
  $('#file').onclick=()=>$('#fileInput').click();
  $('#backup').onclick=()=>saveFile('Dayline-backup.json',JSON.stringify({dayline:1,items},null,2),'application/json');
}
function saveFile(name,data,type){
  if(native){send('share',{name,data});return}
  const link=document.createElement('a');link.download=name;link.href=URL.createObjectURL(new Blob([data],{type}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),20000)
}
function cleanRecord(r){
  if(!r||!['event','task','pickup'].includes(r.kind)||typeof r.title!=='string'||!r.title.trim()||
   !/^\d{4}-\d\d-\d\d$/.test(r.date)||dateKey(day(r.date))!==r.date||
   (r.time!==''&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time)))throw Error('Bad record');
  const s={id:uuid(),title:r.title.slice(0,160),date:r.date,time:r.time,kind:r.kind,done:!!r.done};
  for(const prop of ['note','stage','item','buyer','source','uid'])if(typeof r[prop]==='string')s[prop]=r[prop].slice(0,1200);
  if(s.kind==='pickup'){
    if(!s.item)s.item=s.title;
    if(!['Proposed','Confirmed','Picked up','Cancelled'].includes(s.stage)||s.stage==='Confirmed'&&!s.time)s.stage='Proposed';
    s.source=s.stage;s.done=['Picked up','Cancelled'].includes(s.stage);
  }
  if(r.minutes>0&&r.minutes<=1440)s.minutes=+r.minutes;
  return s;
}
$('#fileInput').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;e.target.value='';
  try{
    if(file.size>5000000)throw Error('File too large');
    const body=await file.text();let records,skipped=0;
    if(/^\s*\{/.test(body)){const obj=JSON.parse(body);if(obj.dayline!==1)throw Error('Wrong backup');records=obj.items}
    else{const parsed=readICS(body);records=parsed.rows;skipped=parsed.skipped}
    if(!Array.isArray(records)||records.length>3500)throw Error('Too many');
    const updates=[],fresh=[],seen=new Set();
    for(const r of records.map(cleanRecord)){
      const id=r.uid||[r.title,r.date,r.time,r.kind].join('|');
      if(seen.has(id))continue;seen.add(id);
      const old=items.find(i=>r.uid&&i.uid===r.uid||i.title===r.title&&i.date===r.date&&i.time===r.time&&i.kind===r.kind);
      if(!old)fresh.push(r);
      else if(r.uid&&(r.date!==old.date||r.time!==old.time||r.title!==old.title||r.stage!==old.stage)){
        updates.push({...r,id:old.id,done:r.kind==='pickup'?r.done:old.done,note:old.note||r.note});
      }
    }
    modal('Review import',`<p>${fresh.length} new · ${updates.length} updated · ${records.length-fresh.length-updates.length} unchanged</p>
    <p class="sub">${skipped} skipped. Use Apple Calendar sync for recurring events. Importing keeps existing entries, including those removed from the source.</p>
    ${sorted(fresh.concat(updates)).slice(0,6).map(r=>`<p>${esc(r.title)}<small>${dayName(r.date)} · ${display(r.time)}</small></p>`).join('')}
    ${fresh.length+updates.length?'<button class="primary wide" id="finishImport">Import items</button>':''}`);
    listen('#finishImport',()=>{
      for(const r of updates)items[items.findIndex(i=>i.id===r.id)]=r;
      items.push(...fresh);persist();sheet.close();
      const next=sorted(fresh.concat(updates)).find(r=>r.date>=today())||fresh[0]||updates[0];
      key=next.date;view=next.kind==='pickup'?'Pickups':'Today';paint();toast('Import complete')
    })
  }catch{modal('Import unavailable','<p>Choose a calendar (.ics) or Dayline backup under 5 MB with up to 3,500 items.</p>')}
};
window.daylineEvent=(event,payload)=>{
  if(event==='shortcut'){
    if(sheet.open){return}
    if(payload==='pickups'){view='Pickups';paint();scrollTo(0,0)}else capture(true)
  }
  if(event==='speech')heard(payload.text,payload.final,payload.error);
  if(event==='external'){external=payload;if(!$('#quickText')?.value&&document.activeElement!==$('#quickText'))paint()}
  if(event==='ai')window.aiAvailable=payload;
  if(event==='ideas')window.ideaResult?.(payload.id,payload.list);
  if(event==='message'){if(sheet.open){const status=document.createElement('p');status.textContent=payload;status.className='sub';$('.body').prepend(status)}else toast(payload)}
  if(event==='denied'){settings[payload]=false;if($('#'+payload))$('#'+payload).checked=false;persist()}
};
$('#create').innerHTML=icon('add')+'<span>New</span>';$('#create').onclick=()=>view==='Pickups'?pickup():capture(false);
$('#prefs').innerHTML=icon('settings');$('#prefs').onclick=preferences;
loadState();paint();
if(native)send('sync');
if(!native&&!preview&&'serviceWorker' in navigator)navigator.serviceWorker.register('worker.js').catch(()=>{});
function checkDay(){const t=today();if(lastDay!==t){if(key===lastDay)key=t;lastDay=t;if(!sheet.open)paint()}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){checkDay();if(native)send('sync')}else stopVoice(true)});
setInterval(checkDay,60000);
matchMedia('(min-width:840px)').addEventListener('change',()=>drawCalendar(day(key)));
window.addEventListener('storage',e=>{if(!preview&&e.key===db){loadState();if(!sheet.open)paint()}})
