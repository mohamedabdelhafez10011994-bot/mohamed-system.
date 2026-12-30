/* Roster reader: turns OCR words (with boxes) of a weekly work-schedule screenshot into days and shifts.
   Works on the layout of the company system: one row per person, one column per day,
   green boxes = shifts, dashed boxes = the part of the previous day's shift after midnight. */
(function(root){
  const DAY={SUN:0,MON:1,TUE:2,WED:3,THU:4,FRI:5,SAT:6};
  const pad=n=>String(n).padStart(2,'0');
  const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const addDays=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return iso(d);};
  const toMin=(t,ap)=>{const m=t.match(/^(\d{1,2}):(\d{2})$/);if(!m)return null;let h=+m[1];const mi=+m[2];if(h>12||mi>59)return null;h=h%12;if(/^p/i.test(ap))h+=12;return h*60+mi;};
  // the work system's week starts on Saturday, also when the photo shows only a part of it
  const satOf=s=>addDays(s,-((new Date(s+'T12:00:00').getDay()+1)%7));
  const cx=w=>(w.x0+w.x1)/2;
  const clean=s=>String(s||'').trim();

  const MON={JAN:0,FEB:1,MAR:2,APR:3,MAY:4,JUN:5,JUL:6,AUG:7,SEP:8,OCT:9,NOV:10,DEC:11};
  /* the date of the first column: the day that fits the most day numbers and month names of the header, the nearest one when
     several fit. A header with no readable day number is refused (null) unless the person chose the week. */
  function firstDate(cols,near,pick){
    let best=null,bs=0,bd=1e9;
    for(let k=-200;k<=200;k++){
      const d=addDays(near,k);if(new Date(d+'T12:00:00').getDay()!==cols[0].dow)continue;
      let sc=0,hit=0;
      cols.forEach((c,i)=>{const o=new Date(addDays(d,i)+'T12:00:00');
        if(c.dom!=null){if(o.getDate()===c.dom){sc+=2;hit++;}else sc-=2;}
        if(c.mon!=null)sc+=o.getMonth()===c.mon?1:-1;});
      if(!hit&&!(pick&&Math.abs(k)<7&&cols.every(c=>c.dom==null)))continue;
      if(best==null||sc>bs||(sc===bs&&Math.abs(k)<bd)){best=d;bs=sc;bd=Math.abs(k);}
    }
    return best;
  }

  function parse(wordsIn,opt){
    opt=opt||{};
    const near=opt.near||iso(new Date());
    let words=[];
    (wordsIn||[]).forEach(w=>{
      const t0=clean(w.text);if(!t0)return;
      if(/\d{1,2}:\d{2}/.test(t0)&&!/^\d{1,2}:\d{2}$/.test(t0)){
        const parts=t0.match(/\d{1,2}:\d{2}|[AaPp]\.?[Mm]\.?|[-–—]/g)||[];
        if(parts.length>1){const W=(w.x1-w.x0)/parts.length;parts.forEach((q,i)=>words.push({text:q.replace(/\./g,''),x0:w.x0+W*i,y0:w.y0,x1:w.x0+W*(i+1),y1:w.y1,conf:w.conf}));return;}
      }
      words.push({text:t0,x0:w.x0,y0:w.y0,x1:w.x1,y1:w.y1,conf:w.conf});
    });
    const warnings=[];
    // 1. header row (day names)
    let heads=words.filter(w=>DAY[w.text.toUpperCase()]!=null);
    if(heads.length<3)return {ok:false,error:'headers',days:[],warnings:warnings};
    const topY=Math.min(...heads.map(w=>w.y0));
    heads=heads.filter(w=>Math.abs(w.y0-topY)<40);
    const seen={};heads=heads.filter(w=>{const k=w.text.toUpperCase();if(seen[k])return false;seen[k]=1;return true;}).sort((a,b)=>cx(a)-cx(b));
    if(heads.length<3)return {ok:false,error:'headers',days:[],warnings:warnings};
    // a day name the reader missed between two others: put its column back, or every day after it would move
    {const dw=w=>DAY[w.text.toUpperCase()],full=[heads[0]];
      for(let i=1;i<heads.length;i++){const a=heads[i-1],b=heads[i],n=(dw(b)-dw(a)+7)%7;
        for(let k=1;k<n;k++){const c=cx(a)+(cx(b)-cx(a))*k/n,nm=Object.keys(DAY).find(x=>DAY[x]===(dw(a)+k)%7);full.push({text:nm,x0:c-10,x1:c+10,y0:a.y0,y1:a.y1});}
        full.push(b);}
      if(full.length<=7)heads=full;}
    const centers=heads.map(cx),gaps=[];for(let i=1;i<centers.length;i++)gaps.push(centers[i]-centers[i-1]);
    const avg=gaps.reduce((a,b)=>a+b,0)/gaps.length;
    const bounds=centers.map((c,i)=>({lo:i===0?c-avg/2:(centers[i-1]+c)/2,hi:i===centers.length-1?c+avg/2:(c+centers[i+1])/2}));
    const colOf=w=>{const c=cx(w);for(let i=0;i<bounds.length;i++)if(c>=bounds[i].lo&&c<bounds[i].hi)return i;return -1;};
    // 2. dates
    const hdrBottom=Math.max(...heads.map(w=>w.y1));
    const numWords=words.filter(w=>/^\d{1,2}$/.test(w.text)&&w.y0>topY&&w.y0<hdrBottom+60);
    // "27 Dec" is read as two words or as one ("31Dec")
    const inHdr=w=>w.y0>topY&&w.y0<hdrBottom+60;
    const monWords=words.filter(w=>inHdr(w)&&/^\d{0,2}(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?$/i.test(w.text));
    monWords.forEach(w=>{const m=w.text.match(/^(\d{1,2})[A-Za-z]/);if(m)numWords.push(Object.assign({},w,{text:m[1]}));});
    const cols=heads.map((h,i)=>{
      const dow=DAY[h.text.toUpperCase()];
      const nw=numWords.filter(w=>colOf(w)===i).sort((a,b)=>a.y0-b.y0)[0];
      const mw=monWords.find(w=>colOf(w)===i);
      return {name:h.text.toUpperCase(),dow:dow,dom:nw?+nw.text:null,mon:mw?MON[mw.text.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase()]:null,date:null,ranges:[],labels:[],off:false};
    });
    const d0=firstDate(cols,near,opt.pick);
    if(!d0)return {ok:false,error:'dates',days:[],warnings:warnings};
    cols.forEach((c,i)=>{c.date=addDays(d0,i);});
    // 3. body words per column
    const bodyTop=Math.max(hdrBottom,...numWords.map(w=>w.y1))+8;
    const body=words.filter(w=>w.y0>=bodyTop);
    cols.forEach((c,i)=>{
      const ws=body.filter(w=>colOf(w)===i).sort((a,b)=>(Math.abs(a.y0-b.y0)<8?a.x0-b.x0:a.y0-b.y0));
      const toks=ws.map(w=>w.text);
      for(let k=0;k<ws.length;k++){
        const w=ws[k],tx=w.text;
        if(/^off$/i.test(tx))c.off=true;
        if(/^(core|sp[il1|!]{0,3}t?|call\W*in\W*|on\W*call)$/i.test(tx)||/^\d+h$/i.test(tx)||/^\d+min$/i.test(tx))c.labels.push({y:w.y0,text:tx});
        // time range: t1 ap1 [-] t2 ap2
        if(/^\d{1,2}:\d{2}$/.test(tx)){
          let j=k+1,ap1=null,t2=null,ap2=null,skip=0;
          if(j<ws.length&&/^[ap]\.?m?\.?$/i.test(ws[j].text)){ap1=ws[j].text;j++;}
          while(j<ws.length&&skip<2&&!/^\d{1,2}:\d{2}$/.test(ws[j].text)){j++;skip++;}
          if(j<ws.length&&/^\d{1,2}:\d{2}$/.test(ws[j].text)){t2=ws[j].text;j++;if(j<ws.length&&/^[ap]\.?m?\.?$/i.test(ws[j].text)){ap2=ws[j].text;j++;}}
          if(ap1&&t2&&ap2){
            const a=toMin(tx,ap1),b=toMin(t2,ap2);
            if(a!=null&&b!=null){c.ranges.push({i:a,o:b,y:w.y0});k=j-1;}
          }
        }
      }
      c.ranges.sort((a,b)=>a.y-b.y);
      c.anyTime=ws.some(w=>/\d{1,2}:\d{2}/.test(w.text));
      const all=toks.join(' ');c.kind=/ca[l1i]{1,2}\W*[-–]?\W*[il1]n\b|calkin|call-?in/i.test(all)?(/taken|office/i.test(all)?'callin_off':'callin'):(/on\W*call/i.test(all)?'oncall':null);
    });
    // a day column with no times at all while the other days have shifts is a day off (the grey "Off" is often missed by OCR)
    const busy=cols.filter(c=>c.ranges.length).length;
    cols.forEach(c=>{if(!c.anyTime&&busy>=3)c.off=true;});
    // 4. main vs continuation
    cols.forEach(c=>{
      c.main=[];c.cont=[];c.exp=null;
      const lastIdx=c.ranges.length-1;
      c.ranges.forEach((r,k)=>{
        const nextY=k<lastIdx?c.ranges[k+1].y:r.y+200;
        const below=c.labels.filter(l=>l.y>r.y&&l.y<nextY);
        // the part of yesterday's shift after midnight sits at the top of the cell, starts before 06:00 and has no Core/Split line under it
        const isMain=!(k===0&&r.i<360&&!below.length&&(c.ranges.length>1||!c.labels.length));
        const o=r.o<=r.i?r.o+1440:r.o;
        if(isMain){
          c.main.push({i:r.i,o:o});
          let h=null,m=0;below.forEach(l=>{const a=l.text.match(/^(\d+)h$/i),b=l.text.match(/^(\d+)min$/i);if(a)h=+a[1];if(b)m=+b[1];});
          if(h!=null||m)c.exp=(c.exp||0)+(h||0)*60+m;
        }else c.cont.push({i:r.i,o:o});
      });
    });
    // 5. assemble days (continuations belong to the day before)
    const out=cols.map(c=>({date:c.date,off:c.off&&!c.main.length,p:c.main.map(x=>({i:x.i,o:x.o})),k:c.kind,expMin:c.exp,missing:0,warn:''}));
    const before=[];
    cols.forEach((c,i)=>{
      c.cont.forEach(x=>{const seg={i:x.i+1440,o:x.o+1440};if(i===0)before.push(seg);else out[i-1].p.push(seg);});
    });
    out.forEach((d,i)=>{
      d.p.sort((a,b)=>a.i-b.i);
      const m=[];d.p.forEach(x=>{const l=m[m.length-1];if(l&&x.i<=l.o)l.o=Math.max(l.o,x.o);else m.push({i:x.i,o:x.o});});
      d.p=m;
      const sum=d.p.reduce((a,x)=>a+x.o-x.i,0);
      if(d.expMin!=null&&d.expMin>sum+4){d.missing=d.expMin-sum;d.warn='missing';}
      if(!d.off&&!d.p.length){d.warn='none';}
    });
    // 6. totals
    let totalMin=null,otMin=null;
    const lastHi=bounds[bounds.length-1].hi;
    const tw=body.filter(w=>cx(w)>=lastHi).sort((a,b)=>a.y0-b.y0||a.x0-b.x0);
    let tm=0,th=null,seenOT=false,oh=null,om=0;
    tw.forEach(w=>{
      if(/^OT$/i.test(w.text)){seenOT=true;return;}
      const a=w.text.match(/^(\d+)h$/i),b=w.text.match(/^(\d+)min$/i);
      if(!seenOT){if(a)th=+a[1];if(b)tm=+b[1];}else{if(a)oh=+a[1];if(b)om=+b[1];}
    });
    if(th!=null)totalMin=th*60+tm;if(oh!=null)otMin=oh*60+om;
    const parsedMin=out.reduce((a,d)=>a+d.p.reduce((x,y)=>x+y.o-y.i,0),0);
    return {ok:true,days:out,ws:satOf(out[0].date),cols:cols.length,totalMin:totalMin,otMin:otMin,parsedMin:parsedMin,before:before,warnings:warnings};
  }
  const api={parse:parse};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.RosterParse=api;
})(typeof window!=='undefined'?window:globalThis);
