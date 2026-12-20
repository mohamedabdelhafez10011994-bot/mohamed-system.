/* Company-system screenshot reader: turns OCR words (with boxes) of ShiftPilot pages
   "My balance", "My extra time" and "My attendance: send the reason" into an update code
   (the same shape the "Update from the company system" box takes). */
(function(root){
  const MON={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
  const pad=n=>String(n).padStart(2,'0');
  const T12=/(\d{1,2}):(\d{2})\s*([AaPp])\.?\s*[Mm]\.?/;
  const to24=(h,m,ap)=>{h=+h%12;if(/p/i.test(ap))h+=12;return pad(h)+':'+pad(+m);};
  const t24=s=>{const m=String(s).match(T12);return m?to24(m[1],m[2],m[3]):null;};
  const mins=s=>{const m=String(s).match(/^(\d{1,3}):(\d{2})$/);return m?(+m[1])*60+(+m[2]):null;};

  /* OCR sometimes drops the colon of a time or reads it as a digit: 233 PM -> 2:33 PM, 12208 PM -> 12:08 PM */
  function fixT(s){
    return String(s).replace(/\b(\d{3,5})(\s*[AaPp]\.?\s*[Mm]\b)/g,(all,dg,ap)=>{
      const mm=dg.slice(-2);let h=dg.slice(0,-2);
      if(h.length===3)h=h.slice(0,2);else if(h.length===2&&+h>12)h=h[0];
      if(+mm>59||+h<1||+h>12)return all;return h+':'+mm+ap;});
  }
  /* words -> lines of text, top to bottom */
  function lines(words){
    const ws=(words||[]).filter(w=>w&&String(w.text||'').trim()).map(w=>({t:String(w.text).trim(),x0:w.x0,x1:w.x1,y0:w.y0,y1:w.y1,c:(w.y0+w.y1)/2,h:Math.max(4,w.y1-w.y0)}));
    ws.sort((a,b)=>a.c-b.c);
    const L=[];
    ws.forEach(w=>{let l=null;for(let i=L.length-1;i>=0&&i>=L.length-4;i--){if(Math.abs(L[i].c-w.c)<Math.max(6,Math.min(L[i].h,w.h)*0.55)){l=L[i];break;}}
      if(!l){l={c:w.c,h:w.h,ws:[]};L.push(l);}l.ws.push(w);});
    L.forEach(l=>{l.ws.sort((a,b)=>a.x0-b.x0);l.text=fixT(l.ws.map(w=>w.t).join(' '));l.x1=Math.max(...l.ws.map(w=>w.x1));});
    return L.sort((a,b)=>a.c-b.c);
  }
  /* "Wed 9 Dec" -> ISO date, picking the year that puts it closest to `near` */
  function dateOf(text,near){
    const m=String(text).match(/\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat)\w*\.?\s+(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*/i);
    if(!m){
      // month cut off (e.g. by a notification badge): use the weekday to find the date near today
      const w=String(text).match(/\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat)\w*\.?\s+([0-9tlI|]{1,2})(?:\s+D\w{0,2})?\s*\W*$/i);if(!w)return null;
      const dn=+w[2].replace(/[tlI|]/g,'1');if(!(dn>=1&&dn<=31))return null;
      const wd=['sun','mon','tue','wed','thu','fri','sat'].indexOf(w[1].slice(0,3).toLowerCase()),n0=new Date((near||new Date().toISOString().slice(0,10))+'T12:00:00');
      for(let k=0;k<=45;k++){const t=new Date(n0.getTime()-k*864e5);if(t.getDate()===dn&&t.getDay()===wd)return t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(dn);}
      return null;}
    const mo=MON[m[3].slice(0,3).toLowerCase()],d=+m[2],n=new Date((near||new Date().toISOString().slice(0,10))+'T12:00:00');
    let best=null,bd=1e15;
    [n.getFullYear()-1,n.getFullYear(),n.getFullYear()+1].forEach(y=>{const t=new Date(y,mo-1,d,12);const df=Math.abs(t-n);if(df<bd){bd=df;best=y+'-'+pad(mo)+'-'+pad(d);}});
    return best;
  }
  const BAL=[['left',/still\s*to\s*be\s*given/i],['cov',/coverage\s*in/i],['req',/took\s*longer/i],['air',/airport\s*trips?/i],['hand',/by\s*hand/i],['back',/given\s*back$|^given\s*back|given\s*back(?!\s*$)/i],['ot',/^overtime$/i],['deep',/deep\s*night\s*overtime/i]];
  function balance(L,near,out){
    const mi=L.findIndex(l=>/my\s*balance/i.test(l.text));
    if(mi<0)return;
    const mk=(L[mi].text.match(/(\d{4})\s*[-–]\s*(\d{1,2})/)||[]);
    const key=mk[1]?mk[1]+'-'+pad(mk[2]):String(near||'').slice(0,7);
    const o={};
    for(let i=mi+1;i<L.length;i++){
      const l=L[i];
      if(!/[a-z]/i.test(l.text)||/this\s*month/i.test(l.text))continue;
      // label line: split into phrases by gaps between words
      const ph=[];l.ws.forEach(w=>{const p=ph[ph.length-1];if(p&&w.x0-p.x1<w.h*1.2){p.t+=' '+w.t;p.x1=w.x1;}else ph.push({t:w.t,x0:w.x0,x1:w.x1});});
      const vl=L.slice(i+1,i+3).find(v=>/^\s*\d{1,3}:\d{2}(\s+\d{1,3}:\d{2})*\s*$/.test(v.text)||(v.ws.filter(w=>/^\d{1,3}:\d{2}$/.test(w.t)).length>=2&&!/[AaPp]\.?[Mm]\b/.test(v.text)));
      if(!vl)continue;
      ph.forEach(p=>{
        let k=null;
        if(/still\s*to\s*be/i.test(p.t))k='left';else if(/coverage/i.test(p.t))k='cov';else if(/took\s*longer|requests/i.test(p.t))k='req';
        else if(/airport/i.test(p.t))k='air';else if(/by\s*hand/i.test(p.t))k='hand';else if(/given\s*back/i.test(p.t))k='back';
        else if(/deep\s*night/i.test(p.t))k='deep';else if(/^overtime$/i.test(p.t.trim()))k='ot';
        if(!k)return;
        let best=null,bd=1e9;vl.ws.forEach(w=>{if(!/^\d{1,3}:\d{2}$/.test(w.t))return;const d=Math.abs(w.x0-p.x0);if(d<bd){bd=d;best=w;}});
        if(best&&bd<Math.max(200,(p.x1-p.x0)*2))o[k]=best.t;
      });
    }
    if(Object.keys(o).length>=3){o.at=new Date().toISOString().slice(0,10);out.bal[key]=o;}
  }
  const ST=/\b(Approved|Awaiting\s*approval|Pending|Rejected|Declined)\b/i;
  function kindOf(t){if(/\b(airport|aiport|airpot|arport|airprt|alrport|airporl)\b|port\s+tr[il1]p/i.test(t))return 'air';if(/given\s*back|time\s*back/i.test(t))return 'back';if(/by\s*hand/i.test(t))return 'hand';if(/meeting/i.test(t))return 'meet';return 'req';}
  function extra(L,near,out){
    for(let i=0;i<L.length;i++){
      const l=L[i],sm=l.text.match(ST);if(!sm)continue;
      const am=l.text.match(/(\d{1,2}:\d{2})\s*(requested|outside|took|given|by|extra)/i)||l.text.match(/\b(\d{1,2}:\d{2})\b/);
      const d=dateOf(l.text,near);if(!am||!d)continue;
      const st=/approved/i.test(sm[1])?'ok':(/reject|declin/i.test(sm[1])?'no':'wait');
      const x={d:d,k:kindOf(l.text),m:am[1],st:st,to:/\bovertime\b/i.test(l.text.replace(/deep\s*night\s*overtime/i,''))?'ot':'bal'};
      for(let j=i+1;j<L.length&&j<=i+7;j++){
        const n=L[j].text;if((ST.test(n)&&dateOf(n,near))||/\b(sent|reviewed)\b.*\bmin\b/i.test(n))break;
        const tr=n.match(/(\d{1,2}:\d{2}\s*[AaPp]\.?\s*[Mm]\.?)\s*[-–—]+\s*(\d{1,2}:\d{2}\s*[AaPp]\.?\s*[Mm]\.?)/);
        if(tr&&!x.t)x.t=t24(tr[1])+'-'+t24(tr[2]);
        const pd=n.match(/(\d{1,3})\s*min\s*of\s*deep\s*night\s*paid\s*as\s*overtime/i);
        if(pd){if(x.to!=='ot')x.dn=+pd[1];}
        else if(/deep\s*night\s*:?\s*paid\s*as\s*overtime/i.test(n)){x.to='ot';}
      }
      out.xt.push(x);
    }
  }
  function attendance(L,near,out){
    for(let i=0;i<L.length;i++){
      const l=L[i];if(!/\b(sent|reviewed)\b/i.test(l.text)||!/\bmin\b|missing|punch/i.test(l.text))continue;
      const d=dateOf(l.text,near);if(!d)continue;
      const kind=/missing\s*punch/i.test(l.text)?'miss':(/stayed\s*late/i.test(l.text)?'late_out':(/late/i.test(l.text)?'late_in':(/early/i.test(l.text)?'early':'other')));
      const mm=l.text.match(/(\d{1,4})\s*min/i);
      const c={d:d,kind:kind,min:mm?+mm[1]:null};
      for(let j=i+1;j<L.length&&j<=i+3;j++){
        const n=L[j].text;if(/\b(sent|reviewed)\b/i.test(n)&&dateOf(n,near))break;
        const pl=n.match(/planned\s*:?\s*(\d{1,2}:\d{2}\s*[AaPp]\.?\s*[Mm]\.?)\s*[-–—]+\s*(\d{1,2}:\d{2}\s*[AaPp]\.?\s*[Mm]\.?)/i);
        if(pl){c.pi=t24(pl[1]);c.po=t24(pl[2]);
          const rest=n.slice(n.indexOf(pl[0])+pl[0].length);
          const im=rest.match(/\b[Il1|][nm]?\s*:?\s*(not\s*recorded|\d{1,2}:\d{2}\s*[AaPp]\.?\s*[Mm]\.?)/i),om=rest.match(/\bout\s*:?\s*(not\s*recorded|\d{1,2}:\d{2}\s*[AaPp]\.?\s*[Mm]\.?)/i);
          c.ai=im&&!/not/i.test(im[1])?t24(im[1]):null;c.ao=om&&!/not/i.test(om[1])?t24(om[1]):null;
          c.noIn=!!(im&&/not/i.test(im[1]));c.noOut=!!(om&&/not/i.test(om[1]));break;}
      }
      if(c.pi)out.cards.push(c);
    }
  }
  /* cards -> att per day: one piece per planned period, the actual punches where they exist */
  function attOf(cards){
    const by={};
    cards.forEach(c=>{const k=c.d+'|'+c.pi+'|'+c.po;const o=by[k]||(by[k]={d:c.d,pi:c.pi,po:c.po,ai:null,ao:null,noIn:false,noOut:false,kinds:[]});
      if(c.ai)o.ai=c.ai;if(c.ao)o.ao=c.ao;if(c.noIn)o.noIn=true;if(c.noOut)o.noOut=true;o.kinds.push(c.kind);});
    const days={};
    Object.values(by).forEach(o=>{(days[o.d]=days[o.d]||[]).push(o);});
    const att={};
    Object.keys(days).forEach(d=>{
      const ps=days[d],key=t=>{const m=mins(t);return m;};
      // the day's pieces in shift order: pieces starting before 06:00 come after the ones starting later (after midnight)
      const hasDay=ps.some(p=>key(p.pi)>=360);
      ps.sort((a,b)=>{const ka=key(a.pi)+(hasDay&&key(a.pi)<360?1440:0),kb=key(b.pi)+(hasDay&&key(b.pi)<360?1440:0);return ka-kb;});
      const p=[],miss=[];
      ps.forEach(o=>{
        const i=o.ai||o.pi,u=o.ao||o.po;if(!o.ai)miss.push('in');if(!o.ao)miss.push('out');
        p.push(i+'-'+u);
      });
      const a={p:p,sent:1};if(miss.length)a.miss=miss.indexOf('in')>=0&&miss.indexOf('out')>=0?'both':miss[0];
      att[d]=a;
    });
    return att;
  }
  function parse(wordsIn,opt){
    opt=opt||{};const near=opt.near||new Date().toISOString().slice(0,10);
    const L=lines(wordsIn),out={bal:{},xt:[],cards:[]};
    balance(L,near,out);extra(L,near,out);attendance(L,near,out);
    const kinds=[];if(Object.keys(out.bal).length)kinds.push('bal');if(out.xt.length)kinds.push('xt');if(out.cards.length)kinds.push('att');
    return {kinds:kinds,bal:out.bal,xt:out.xt,cards:out.cards,attSeen:L.some(l=>/my\s*attendance/i.test(l.text)),xtSeen:L.some(l=>/my\s*extra\s*time/i.test(l.text)),lines:L.map(l=>l.text)};
  }
  /* several screenshots -> one update code (duplicates across overlapping screenshots removed) */
  function merge(results){
    const code={sp:1,src:'screenshots',att:{},xt:[],bal:{}},cards=[],seen={};
    results.forEach(r=>{
      Object.assign(code.bal,r.bal);
      r.xt.forEach(x=>{const k=[x.d,x.k,x.m,x.st,x.to,x.t||''].join('|');seen[k]=(seen[k]||0);(r._c=r._c||{})[k]=(r._c[k]||0)+1;});
      r.cards.forEach(c=>cards.push(c));
    });
    // the same card can be in two overlapping screenshots: keep the highest count of each item seen in any one screenshot
    const best={},sample={};
    results.forEach(r=>{Object.keys(r._c||{}).forEach(k=>{best[k]=Math.max(best[k]||0,r._c[k]);});r.xt.forEach(x=>{sample[[x.d,x.k,x.m,x.st,x.to,x.t||''].join('|')]=x;});});
    Object.keys(best).sort().forEach(k=>{for(let n=0;n<best[k];n++)code.xt.push(Object.assign({},sample[k]));});
    const uc={};cards.forEach(c=>{uc[[c.d,c.kind,c.pi,c.po,c.ai,c.ao].join('|')]=c;});
    code.att=attOf(Object.values(uc));
    code.xt.sort((a,b)=>a.d<b.d?-1:(a.d>b.d?1:0));
    return code;
  }
  const api={parse:parse,merge:merge,lines:lines,dateOf:dateOf};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ShotParse=api;
})(typeof window!=='undefined'?window:globalThis);
