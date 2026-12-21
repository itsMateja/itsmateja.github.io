'use strict';
// Date-only keys always use the device's local time, including over DST changes.
const Planner=(()=>{
  const pad=v=>String(v).padStart(2,'0');
  const dateKey=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
  const clock=d=>pad(d.getHours())+':'+pad(d.getMinutes());
  const day=(k,time='12:00')=>new Date(k+'T'+time);
  const shift=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12);
  const fmt=(d,opt)=>d.toLocaleDateString('en-US',opt);
  const dayName=k=>fmt(day(k),{weekday:'short',month:'short',day:'numeric'});
  const display=t=>t?day('2000-01-01',t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):'Anytime';
  const at=r=>day(r.date,r.time||'23:59');
  const sorted=items=>items.slice().sort((a,b)=>at(a)-at(b));
  const agenda=(items,k)=>sorted(items.filter(r=>r.date===k));
  function parse(input,base=new Date(),focus=dateKey(base)){
    let raw=input.trim().replace(/^hey dayline[, ]+/i,'').replace(/[.?!]$/,'').replace(/\b([ap])\.\s*m\.?/ig,'$1m');
    const original=raw;
    let date=day(focus),time='',explicit=false,gotTime=false,warning='';
    const relative=raw.match(/\bin\s+(\d+|an?|one|two|three|four|five|ten|fifteen|twenty|thirty)\s*(min(?:ute)?s?|hours?|hrs?|days?|weeks?)\b/i);
    if(relative){
      const num=+relative[1]||({an:1,a:1,one:1,two:2,three:3,four:4,five:5,ten:10,fifteen:15,twenty:20,thirty:30})[relative[1].toLowerCase()];
      if(/^d|^w/i.test(relative[2]))date=shift(base,num*(/^w/i.test(relative[2])?7:1));
      else{date=new Date(base.getTime()+num*(/^m/i.test(relative[2])?60000:3600000));time=clock(date)}
      raw=raw.replace(relative[0],'');explicit=true;
    }
    const weekdays=['sun','mon','tue','wed','thu','fri','sat'];
    raw=raw.replace(/\b(?:on\s+)?(day after tomorrow|tomorrow|today|tonight|next week|(?:(?:this|next) )?(?:mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?))\b/i,(all,v)=>{
      v=v.toLowerCase();explicit=true;
      const idx=weekdays.indexOf(v.split(' ').pop().slice(0,3));
      const delta=idx<0?({'day after tomorrow':2,tomorrow:1,'next week':7}[v]||0):((idx-base.getDay()+7)%7||(v.startsWith('next')?7:0));
      date=shift(base,delta);if(v==='tonight')time='19:00';return '';
    });
    const months='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
    const stamped=raw.match(/\b(?:on )?(?:(\d{4})-(\d\d)-(\d\d)|(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?|(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,? (\d{4}))?)\b/i);
    if(stamped){
      const [,yr,m,d,mo,da,year,month,dd,yyyy]=stamped,y=+(yr||year||yyyy||base.getFullYear()),n=month?months.indexOf(month.slice(0,3).toLowerCase()):+(m||mo)-1,dom=+(d||da||dd);
      let val=new Date(y,n,dom,12);
      if(!yr&&!year&&!yyyy&&dateKey(val)<dateKey(base))val=new Date(y+1,n,dom,12);
      if(val.getMonth()===n&&val.getDate()===dom){date=val;explicit=true;raw=raw.replace(stamped[0],'')}
      else warning='Check the date before saving.';
    }
    raw=raw.replace(/\b(?:(?:this|in the|at)\s+)?(morning|afternoon|evening|noon|midnight)\b/i,(_,v)=>{
      time=({morning:'09:00',afternoon:'14:00',evening:'18:00',noon:'12:00',midnight:'00:00'})[v.toLowerCase()];return '';
    });
    raw=raw.replace(/\b(at|by|for|around)\s+(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/ig,(_,pre,num)=>pre+' '+('zero one two three four five six seven eight nine ten eleven twelve'.split(' ').indexOf(num.toLowerCase())));
    raw=raw.replace(/\b(?:(at|by|for|around)\s+)?(\d{1,2})(?::(\d{2}))?\s*([ap]\s?m)?\b/ig,(all,pre,h,m,ap,offset)=>{
      if(gotTime||!pre&&!m&&!ap||!m&&!ap&&/^\s*(hours?|mins?|minutes?|days?|weeks?)\b/i.test(raw.slice(offset+all.length)))return all;
      let hour=+h;
      if(hour>23||+(m||0)>59||ap&&(hour>12||hour===0)){warning='Check the time before saving.';return all}
      if(ap){hour=hour%12+(/^p/i.test(ap)?12:0);}
      else if(!m&&hour>0&&hour<12){
        if(time&&+time.slice(0,2)>=12||!time&&hour<=7)hour+=12;
        warning='Check AM or PM before saving.'
      }
      if(!ap&&m&&hour>0&&hour<=12)warning='Check AM or PM before saving.';
      gotTime=true;time=pad(hour)+':'+(m||'00');return ' ';
    });
    if(!explicit&&time&&dateKey(date)===dateKey(base)&&day(dateKey(date),time)<base)date=shift(base,1);
    const kind=/\b(meeting|meet|appointment|class|dentist|lunch|interview|event|call with|dinner|exam|lecture)\b/i.test(original)?'event':'task';
    let title=raw.replace(/^(?:please\s+)?(?:hey dayline[, ]+)?(?:remind me(?: to| that| about)?|add(?: a)?(?: task| reminder| event)?(?: to| for)?|schedule|i (?:need|have|want) to|put)\b/i,'').replace(/^[\s,.:;-]*(?:to |that |about )?/i,'').replace(/[\s,.:;-]+(?:due|by|on|at|for|is due)?[\s,.:;-]*$/i,'').replace(/\s+/g,' ').trim();
    title=title.replace(/^./,c=>c.toUpperCase());
    if(!title&&original)warning='Add a title before saving.';
    return {title:title.slice(0,160),date:dateKey(date),time,kind,warning};
  }
  function free(items,key,now=new Date(),minutes=25){
    const busy=agenda(items,key).filter(r=>!r.done&&r.time);
    let cursor=day(key,'08:00'),end=day(key,'22:00');
    if(cursor<now)cursor=new Date(Math.ceil(now.getTime()/900000)*900000);
    for(const item of busy){
      const start=at(item),stop=new Date(Math.max(+start+(item.minutes||30)*60000,item.end||0));
      if(+cursor+minutes*60000<=+start)break;
      if(cursor<stop)cursor=stop;
    }
    return +cursor+minutes*60000<=+end?clock(cursor):'';
  }
  function brainstorm(topic){
    const bank=[
      [/exam|stud(y|ies)|quiz|school|assignment|report|class|course|homework|capstone|project/i,['Turn the rubric into a checklist','Write a rough example before the introduction','Quiz yourself on five points without notes','Export a draft and check the submission link']],
      [/app|cod(e|ing)|swift|build|feature|website|program|debug/i,['Sketch the first screen on paper','Build one working flow with sample data','Test what happens with no internet','Ask a friend to try it without instructions']],
      [/repair|garage|car|motorcycle|bike|computer|laptop|parts/i,['Photograph the part and record its model number','List the tools and parts you already have','Compare two quotes for the missing parts','Set aside a clear workspace']],
      [/food|dinner|lunch|cook|meal|grocery/i,['Make a rice bowl with whatever vegetables are left','Try sheet-pan tacos with a quick lime slaw','Prep a second portion for tomorrow','Make a shopping list from three pantry staples']],
      [/workout|run|gym|fitness/i,['Pick a short walking route','Pack a water bottle and shoes','Choose a workout you can finish in 20 minutes']],
      [/weekend|trip|date night|travel|outing|fun/i,['Pick a waterfront walk and a nearby café','Save a new lookout on your map','Plan a rainy-day alternative','Check opening times before you leave']],
      [/gift|birthday|present/i,['Make a small photo book from a shared trip','Book a hands-on class together','Put together a kit for a hobby they love']]
    ];
    return (bank.find(([pattern])=>pattern.test(topic))||[null,['Write down what a good result would look like','List three ways to get started','Spend ten minutes on the easiest version','Ask someone for one specific piece of feedback']])[1]
  }
  function readICS(text){
    const rows=[],skipped=[];
    const blocks=text.replace(/\r?\n[ \t]/g,'').split(/BEGIN:V(?:EVENT|TODO)/i).slice(1);
    for(const b of blocks){
      const entry=b.split(/END:V(?:EVENT|TODO)/i)[0].split('BEGIN:VALARM')[0];
      const get=name=>entry.split(/\r?\n/).find(l=>l.startsWith(name+':')||l.startsWith(name+';'))||'';
      const val=name=>get(name).split(':').slice(1).join(':').replace(/\\n/ig,' ').replace(/\\([,;\\])/g,'$1').trim();
      const field=get('DUE')?'DUE':'DTSTART',fields=val(field).match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?$/);
      if(!fields||get('RRULE')||/CANCELLED|COMPLETED/.test(val('STATUS'))||!val('SUMMARY')){skipped.push(b);continue}
      const [,y,m,d,h,min,sec,z]=fields,local=`${y}-${m}-${d}T${h||'00'}:${min||'00'}:00`;
      let date=new Date(local+(z||''));
      const zone=get(field).match(/TZID="?([^";:]+)/)?.[1];
      if(zone&&!z&&h){
        try{
          const df=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
          const target=Date.parse(local+'Z');
          let stamp=target;
          for(let i=0;i<2;i++){
            const o=Object.fromEntries(df.formatToParts(new Date(stamp)).map(p=>[p.type,p.value]));
            stamp+=target-Date.UTC(+o.year,+o.month-1,+o.day,+o.hour,+o.minute);
          }
          date=new Date(stamp);
        }catch{skipped.push(b);continue}
      }
      if(!Number.isFinite(+date)){skipped.push(b);continue}
      const title=val('SUMMARY').slice(0,160);
      rows.push({title,date:dateKey(date),time:h?clock(date):'',kind:field==='DUE'||/\b(due|assignment|deadline|submit)\b/i.test(title)?'task':'event',source:'ICS',uid:val('UID')+val('RECURRENCE-ID')});
    }
    return {rows,skipped:skipped.length}
  }
  function exportICS(r,now=new Date()){
    const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z'),t=day(r.date,r.time||'09:00');
    const escape=s=>s.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/[,;]/g,'\\$&');
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Dayline//Organizer//EN','BEGIN:VEVENT','UID:'+r.id+'@dayline.local','DTSTAMP:'+stamp(now),'SUMMARY:'+escape(r.title),'DTSTART:'+stamp(t),'DTEND:'+stamp(new Date(+t+(r.minutes||30)*60000)),'BEGIN:VALARM','TRIGGER:-PT15M','ACTION:DISPLAY','DESCRIPTION:'+escape(r.title),'END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')
  }
  return {pad,dateKey,clock,day,shift,fmt,dayName,display,at,sorted,agenda,parse,free,brainstorm,readICS,exportICS};
})();
if(typeof module!=='undefined')module.exports=Planner;
