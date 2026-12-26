/* Company-system screenshot reader: turns OCR words (with boxes) of ShiftPilot pages
   "My balance", "My extra time", "My attendance: send the reason" and Attendance "Shift by shift" (own rows only) into an update code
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
    const ws=(words||[]).filter(w=>w&&String(w.text||'').trim()&&!/^[|_\[\]]+$/.test(String(w.text).trim())).map(w=>({t:String(w.text).trim(),x0:w.x0,x1:w.x1,y0:w.y0,y1:w.y1,c:(w.y0+w.y1)/2,h:Math.max(4,w.y1-w.y0)}));
    ws.sort((a,b)=>a.c-b.c);
    const L=[];
    ws.forEach(w=>{let l=null,ld=1e9;for(let i=L.length-1;i>=0&&i>=L.length-4;i--){const q=Math.abs(L[i].c-w.c);if(q<ld&&q<Math.max(6,Math.min(L[i].h,w.h)*0.55,Math.min(9,Math.max(L[i].h,w.h)*0.5))){l=L[i];ld=q;}}
      if(!l){l={c:w.c,h:w.h,ws:[]};L.push(l);}l.ws.push(w);});
    // a side-menu word a few pixels off can split one line in two: join the halves when none of their words overlap
    L.sort((a,b)=>a.c-b.c);
    for(let i=L.length-1;i>0;i--){const a=L[i-1],b=L[i];
      if(b.c-a.c<Math.min(a.h,b.h)*0.75&&!a.ws.some(p=>b.ws.some(q=>p.x0<q.x1&&q.x0<p.x1))){a.ws=a.ws.concat(b.ws);L.splice(i,1);}}
    L.forEach(l=>{l.ws.sort((a,b)=>a.x0-b.x0);l.text=fixT(l.ws.map(w=>w.t).join(' '));l.x1=Math.max(...l.ws.map(w=>w.x1));});
    return L.sort((a,b)=>a.c-b.c);
  }
  /* "Wed 9 Dec" -> ISO date, picking the year that puts it closest to `near` */
  function dateOf(text,near){
    const m=String(text).match(/\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat)\w*\.?\s+(\d{1,2})\s*(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*/i);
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
  /* the day written on a card, checked against its weekday. When a digit is lost ("Fri 1 Dec" for Fri 11 Dec) or the
     bell button hides the day, the cards around it settle it: the lists go from the newest day to the oldest. */
  const WD=['sun','mon','tue','wed','thu','fri','sat'];
  const iso=t=>t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(t.getDate());
  const wdOf=d=>new Date(d+'T12:00:00').getDay();
  function cardDate(text,near){
    const m=String(text).match(/\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat)\w*\.?(?=\s|$)(?!.*\b(?:Sun|Mon|Tue|Wed|Thu|Fri|Sat)\b)/i),wd=m?WD.indexOf(m[1].slice(0,3).toLowerCase()):null;
    let d=dateOf(text,near);
    if(!d){const q=String(text).match(/\b(\d{1,2})\s*(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w{0,6}\W*$/i);
      if(q&&wd==null)['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].some(w=>{const x=dateOf(w+' '+q[1]+' '+q[2],near);if(x)d=x;return !!x;});}
    if(d&&wd!=null&&wdOf(d)!==wd)d=null;
    return {d:d,wd:wd};
  }
  function settle(list,lost){
    const add=(d,n)=>iso(new Date(new Date(d+'T12:00:00').getTime()+n*864e5));
    list.forEach((x,i)=>{
      if(x.d)return;
      let up=null,dn=null;for(let j=i-1;j>=0&&!up;j--)up=list[j].d;for(let j=i+1;j<list.length&&!dn;j++)dn=list[j].d;
      const c=[];
      if(up&&dn){if(up>=dn)for(let d=dn;d<=up;d=add(d,1))if(x.wd==null||wdOf(d)===x.wd)c.push(d);}
      else if(x.wd!=null&&(up||dn))for(let n=0;n<7;n++){const d=up?add(up,-n):add(dn,n);if(wdOf(d)===x.wd)c.push(d);}
      if(c.length===1)x.d=c[0];
    });
    const ok=[];list.forEach(x=>{delete x.wd;if(x.d)ok.push(x);else if(lost)lost.push({k:x.k,m:x.m,fa:x.fa});});
    return ok;
  }
  const BAL=[['left',/still\s*to\s*be\s*given/i],['cov',/coverage\s*in/i],['req',/took\s*longer/i],['air',/airport\s*trips?/i],['hand',/by\s*hand/i],['back',/given\s*back$|^given\s*back|given\s*back(?!\s*$)/i],['ot',/^overtime$/i],['deep',/deep\s*night\s*overtime/i]];
  function balance(L,near,out){
    const mi=L.findIndex(l=>/my\s*balance/i.test(l.text));
    if(mi<0)return;
    const mk=(L[mi].text.match(/(\d{4})\s*[-–]\s*(\d{1,2})/)||[]);
    const mn=L[mi].text.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\W+(\d{4})\b/i);
    const key=mk[1]?mk[1]+'-'+pad(mk[2]):(mn?mn[2]+'-'+pad(MON[mn[1].slice(0,3).toLowerCase()]):String(near||'').slice(0,7));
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
  const TR=/(\d{1,2}:\d{2}\s*[AaPp]\.?\s*[Mm]\.?)\s*[-–—=~]*\s*(\d{1,2}:\d{2}\s*[AaPp]\.?\s*[Mm]\.?)/;
  /* where the reason is written on its line (after "6:10 AM - 6:25 AM —"), so it can be read again in Arabic */
  function noteBox(l){
    let n=0,k=-1;for(let i=0;i<l.ws.length;i++){if(/[AaPp]\.?[Mm]\.?$/.test(l.ws[i].t)){n++;if(n===2){k=i;break;}}}
    if(k<0)return null;
    const tm=l.ws.slice(0,k+1);let r=l.ws.slice(k+1);if(r.length&&/^[-—–]+$/.test(r[0].t))r=r.slice(1);
    if(!r.length)return null;
    return {x0:r[0].x0,x1:Math.max(...r.map(w=>w.x1)),y0:Math.min(...tm.map(w=>w.y0)),y1:Math.max(...tm.map(w=>w.y1))};
  }
  /* the length on the card came out cut ("1 outside the roster" for 0:31). Work it out from the rest of the card, and only
     when the digits that were read agree: a fingerprint item lasts from its start to its end, and an airport trip that went
     to the balance is its break, which the system rounds up to 10 minutes. */
  function lenOf(x,tail){
    const fits=n=>n>0&&n<960&&!!tail&&(Math.floor(n/60)+':'+pad(n%60)).replace(':','').endsWith(tail),hm=n=>Math.floor(n/60)+':'+pad(n%60);
    if(x.fa&&x.t){const q=x.t.split('-'),n=(mins(q[1])-mins(q[0])+1440)%1440;return fits(n)?hm(n):null;}
    if(x.k==='air'&&x.br&&!x.dn){const c=[];for(let n=x.br[0]-9;n<=x.br[0];n++)if(fits(n))c.push(n);return c.length===1?hm(c[0]):null;}
    return null;
  }
  function extra(L,near,out){
    const pos={},all=[];
    for(let i=0;i<L.length;i++){
      const l=L[i],sm=l.text.match(ST);if(!sm)continue;
      const am=l.text.match(/(\d{1,2}:\d{2})\s*(requested|outside|took|given|by|extra)/i)||l.text.match(/\b(\d{1,2}:\d{2})\b/);
      const cut=!am&&l.text.match(/([\d:]*)\s*\b(requested|outside)\b/i);if(cut){const c=cardDate(l.text,near);if(!c.d&&c.wd==null)continue;}
      if((!am&&!cut)||(am&&!am[2]&&!dateOf(l.text,near))||/into\s*the\s*balance\s*:/i.test(l.text))continue;
      const cd0=cardDate(l.text,near);
      const st=/approved/i.test(sm[1])?'ok':(/reject|declin/i.test(sm[1])?'no':'wait');
      const x={d:cd0.d,wd:cd0.wd,k:kindOf(l.text),m:am?am[1]:null,st:st,to:/\bovertime\b/i.test(l.text.replace(/deep\s*night\s*overtime/i,''))?'ot':'bal'};
      if(/from\s*my\s*att/i.test(l.text))x.fa=1;
      for(let j=i+1;j<L.length&&j<=i+7;j++){
        const n=L[j].text;if((ST.test(n)&&/\b(requested|outside)\b/i.test(n))||/\b(sent|reviewed)\b.*\bmin\b/i.test(n)||/my\s*balance/i.test(n))break;
        const tr=n.match(TR);
        if(tr&&!x.t){x.t=t24(tr[1])+'-'+t24(tr[2]);const b=noteBox(L[j]);if(b)x.nb=b;const cd=n.match(/\bR(?:NT|ES)-?\d{3,5}\b/g);if(cd)x.cd=cd;}
        // why it went to the balance: the break it would leave, or hours that are already worked
        const br=n.match(/breaks?\s+(\d{1,4})\b.*?between\s+(\d{4}-\d{2}-\d{2})\s+(\d{2}):?(\d{2})\s+and\s+(\d{4}-\d{2}-\d{2})\s+(\d{2}):?(\d{2})/i);
        if(br){const sh=n.slice(br.index+br[0].length).match(/break\s*(?:is)?\s*(\d{2,4})\b/i);x.br=[+br[1],br[2]+' '+br[3]+':'+br[4],br[5]+' '+br[6]+':'+br[7],sh?+sh[1]:180];}
        const hw=n.match(/on\s+(\d{4}-\d{2}-\d{2})\s*:?\s*hours\s*already/i);if(hw)x.hw=hw[1];
        const pd=n.match(/(\d{1,3})\s*(?:min\s*)?of\s*deep\b/i);
        if(pd){if(x.to!=='ot')x.dn=+pd[1];}
        else if(/deep\s*night\s*:?\s*paid\s*as\s*overtime/i.test(n)){x.to='ot';}
      }
      // an item from the fingerprint lasts exactly from its start to its end: a misread start is worked back from the end
      if(!x.m)x.m=lenOf(x,cut[1].replace(/\D/g,''));
      if(x.m&&x.fa&&x.t){const q=x.t.split('-'),e=mins(q[1]),m=mins(x.m),b=((e-m)%1440+1440)%1440;x.t=pad(Math.floor(b/60))+':'+pad(b%60)+'-'+q[1];}
      all.push(x);
    }
    out.xt=settle(all,out.lost);
    out.xt.forEach(x=>{x.q=pos[x.d]=(pos[x.d]==null?0:pos[x.d]+1);});
    // still no length: say so instead of dropping the card without a word
    out.xt=out.xt.filter(x=>{if(x.m)return true;out.lost.push({k:x.k,m:null,d:x.d,fa:x.fa});return false;});
  }
  function attendance(L,near,out){
    const all=[],hd=t=>/\b(sent|reviewed)\b/i.test(t)&&/\bmin\b|missing|punch|\blate\b|early|outside/i.test(t);
    for(let i=0;i<L.length;i++){
      const l=L[i];if(!hd(l.text)||ST.test(l.text))continue;
      const T=l.text,kind=/punch|missing/i.test(T)?'miss':(/stayed\s*late/i.test(T)?'late_out':(/came\s*early/i.test(T)?'early_in':(/left\s*early/i.test(T)?'early':(/outside/i.test(T)?'out':(/late/i.test(T)?'late_in':(/early/i.test(T)?'early':'other'))))));
      const mm=T.match(/(\d{1,4})\s*min/i),cd=cardDate(T,near);
      const c={d:cd.d,wd:cd.wd,kind:kind,min:mm?+mm[1]:null,st:/reviewed/i.test(T)?'rev':'sent'};
      let px=null;
      for(let j=i+1;j<L.length&&j<=i+8;j++){
        const n=L[j].text;if(hd(n)||ST.test(n)||/my\s*(extra\s*time\s*this|balance)/i.test(n))break;
        const pl=!c.pi&&n.match(/planned\s*:?\s*(\d{1,2}:\d{2}\s*[AaPp]\.?\s*[Mm]\.?)\s*[-–—]+\s*(\d{1,2}:\d{2}\s*[AaPp]\.?\s*[Mm]\.?)/i);
        if(pl){c.pi=t24(pl[1]);c.po=t24(pl[2]);
          const rest=n.slice(n.indexOf(pl[0])+pl[0].length);
          const im=rest.match(/\b[Il1|][nm]?\s*:?\s*(not\s*recorded|\d{1,2}:\d{2}\s*[AaPp]\.?\s*[Mm]\.?)/i),om=rest.match(/\bout\s*:?\s*(not\s*recorded|\d{1,2}:\d{2}\s*[AaPp]\.?\s*[Mm]\.?)/i);
          c.ai=im&&!/not/i.test(im[1])?t24(im[1]):null;c.ao=om&&!/not/i.test(om[1])?t24(om[1]):null;
          c.noIn=!!(im&&/not/i.test(im[1]));c.noOut=!!(om&&/not/i.test(om[1]));
          const w=L[j].ws.find(w=>/planned/i.test(w.t));px=w?w.x0:null;continue;}
        if(!c.pi)continue;
        const ac=n.match(/accepted\s*:?\s*(\d{1,2}:\d{2})/i);if(ac){c.acc=ac[1];break;}
        if(/withdraw/i.test(n))break;
        // what is left between the times and "Accepted"/"Withdraw" is the reason (one or two lines)
        const r=px==null?[]:L[j].ws.filter(w=>w.x0>=px-6);
        if(r.length>1&&(c.nb||[]).length<2){const h=r.map(w=>w.h).sort((a,b)=>a-b)[r.length>>1],cc=r.map(w=>w.c).sort((a,b)=>a-b)[r.length>>1];
          (c.nb=c.nb||[]).push({x0:Math.min(...r.map(w=>w.x0)),x1:Math.max(...r.map(w=>w.x1)),y0:cc-Math.max(7,h/2),y1:cc+Math.max(7,h/2)});
          const k=r.map(w=>w.t).join(' ').match(/\bR(?:NT|ES)-?\d{3,5}\b/g);if(k)c.cd=k;}
      }
      if(c.pi)all.push(c);
    }
    out.cards=settle(all,null);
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
  /* ---- Attendance > "Shift by shift": the whole team's fingerprint table. Only the account owner's rows are taken. ---- */
  const lets=t=>String(t||'').toLowerCase().replace(/[^a-z\u0600-\u06ff]/g,'');
  function dist(a,b){
    let p=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q;}
    return p[b.length];
  }
  const sameName=(a,b)=>{a=lets(a);b=lets(b);return b.length>3&&a.length>3&&dist(a,b)<=Math.max(1,Math.floor(b.length*0.15));};
  /* the signed-in person: the name written above "My account" in the side menu */
  function ownerOf(words){
    const ws=(words||[]).filter(w=>w&&String(w.text||'').trim()).map(w=>({t:String(w.text).trim(),x0:w.x0,x1:w.x1,c:(w.y0+w.y1)/2,h:Math.max(4,w.y1-w.y0)}));
    for(const a of ws){
      if(!/^my$/i.test(a.t)||!ws.some(b=>/^account$/i.test(b.t)&&Math.abs(b.c-a.c)<a.h&&b.x0>a.x1-2&&b.x0-a.x1<a.h*1.5))continue;
      const up=ws.filter(w=>w.c<a.c-a.h*0.6&&w.c>a.c-a.h*3.2&&w.x0>=a.x0-a.h&&/[a-z\u0600-\u06ff]{2}/i.test(w.t)).sort((p,q)=>p.x0-q.x0);
      const out=[];up.forEach(w=>{const l=out[out.length-1];if(!l?Math.abs(w.x0-a.x0)<=a.h:w.x0-l.x1<a.h)out.push(w);});
      const n=out.map(w=>w.t).join(' ').replace(/[^A-Za-z\u0600-\u06ff .'-]/g,'').trim();
      if(lets(n).length>4)return n;
    }
    return '';
  }
  const STF=[['lateearly',/late\s*and\s*left/i],['early',/left\s*early|\bleft\b/i],['noin',/no\s*punch\W*in/i],['noout',/no\s*punch\W*out/i],['on',/on\s*shift/i],['wait',/not\s*started/i],['out',/called\s*out/i],['abs',/absent|no\s*show|did\s*not/i],['ok',/on\s*time/i],['late',/\blate\b/i]];
  const spanM=(a,b)=>(mins(b)-mins(a)+1440)%1440;
  function shiftRows(L,near,me,out){
    const TS='(\\d{1,2}:\\d{2}\\s*[AaPp]\\.?\\s*[Mm]\\.?)',RG=new RegExp(TS+'\\s*[-–—=~]+\\s*'+TS),DAY=/\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat)\w*\.?\s+\d{1,2}\b/i;
    const all=[],nW=String(me||'').split(/\s+/).filter(Boolean).length,sec=L.findIndex(l=>/punches\s*outside/i.test(l.text));
    L.forEach((l,i)=>{
      const T=l.text,g=T.match(RG),t1=T.match(new RegExp(TS));if(!t1)return;
      const at=g?g.index:t1.index,head=T.slice(0,at).trim(),w=head.split(/\s+/);
      const mine=nW&&sameName(w.slice(-nW).join(' '),me);
      if(g){
        const tail=T.slice(g.index+g[0].length),st=(STF.find(x=>x[1].test(tail))||[''])[0],times=(tail.match(new RegExp(TS,'g'))||[]).map(t24);
        // a row of the table has a day and a person before the shift; the cards of the other page have neither
        const dm=head.match(DAY);if(!mine&&!dm)return;if(!st&&!times.length&&!mine)return;
        const cd=dm?(()=>{const q=head.slice(dm.index).match(/^(\w+\.?\s+\d{1,2}(?:\s+D\w{0,3}|\s+[A-Z][a-z]{2}\w*)?)/);return cardDate(q?q[1]:head,near);})():{d:null,wd:null};
        const r={d:cd.d,wd:cd.wd,mine:!!mine,i:i};all.push(r);if(!mine)return;
        r.pi=t24(g[1]);r.po=t24(g[2]);r.st=st||'';
        if(times.length>1){r.ai=times[0];r.ao=times[1];}
        else if(times.length===1){if(st==='noin'||(!st&&/^\s*[-–—]/.test(tail)))r.ao=times[0];else r.ai=times[0];}
        const dl=(tail.match(/[+−–-]\s*\d{1,2}:\d{2}/g)||[]).map(x=>[x[0]==='+'?1:-1,mins(x.slice(1).trim())]),wk=tail.match(/(?:^|\s)(\d{1,2}:?[0-5]\d)\s*\W*$/);
        // the length and the lateness written on the row must agree with the two times, or one of them was misread
        if(r.ai&&r.ao){let n=spanM(r.ai,r.ao);
          if(wk&&!/[+−–-]\s*$/.test(tail.slice(0,wk.index+1)))r.w=mins(wk[1].replace(/:?(\d\d)$/,':$1')); // the colon can be lost: 1217 is 12:17
          // "11:27 AM" read as "1:27 AM": put the lost 1 back only when the worked length of the row then agrees exactly
          if(r.w!=null&&Math.abs(r.w-n)>1)for(const k of ['ai','ao']){
            const x=mins(r[k]),p=x%720;if(p<60||p>=180)continue; // only 1:xx (from 11:xx) and 2:xx (from 12:xx)
            const y=p<120?x+600:x-120,c=String(Math.floor(y/60)).padStart(2,'0')+':'+String(y%60).padStart(2,'0'),m=k==='ai'?spanM(c,r.ao):spanM(r.ai,c);
            if(m===r.w){r[k]=c;n=m;break;}}
          const wOk=r.w==null||Math.abs(r.w-n)<=1,dOk=dl.every(x=>x[0]>0?Math.abs(spanM(r.pi,r.ai)-x[1])<=1:Math.abs(spanM(r.ao,r.po)-x[1])<=1);
          if(!wOk||!dOk||n>20*60)r.chk=1;delete r.w;}
      }else if(mine&&sec>=0&&i>sec){
        const dm=head.match(DAY);if(!dm)return;const cd=cardDate(head.slice(dm.index).split(/\s+/).slice(0,3).join(' '),near);
        if(cd.d)out.po.push({d:cd.d,t:t24(t1[1])});else out.fpLost.push(t1[1]);
      }
    });
    // the table goes from the oldest day to the newest: an unreadable day is the one its neighbours agree on
    all.forEach((r,i)=>{if(r.d)return;let up=null,dn=null;for(let j=i-1;j>=0&&!up;j--)up=all[j].d;for(let j=i+1;j<all.length&&!dn;j++)dn=all[j].d;
      if(up&&up===dn&&(r.wd==null||wdOf(up)===r.wd))r.d=up;});
    out.fpSeen=all.length;
    all.forEach(r=>{if(!r.mine)return;if(!r.d){out.fpLost.push(r.pi+'-'+r.po);return;}const o={d:r.d,pi:r.pi,po:r.po,ai:r.ai||null,ao:r.ao||null,st:r.st};if(r.chk)o.chk=1;out.fp.push(o);});
  }
  function parse(wordsIn,opt){
    opt=opt||{};const near=opt.near||new Date().toISOString().slice(0,10);
    const L=lines(wordsIn),out={bal:{},xt:[],cards:[],lost:[],fp:[],po:[],fpLost:[],fpSeen:0};
    const own=ownerOf(wordsIn),me=opt.me||own;
    balance(L,near,out);extra(L,near,out);attendance(L,near,out);
    if(!out.cards.length&&!out.xt.length)shiftRows(L,near,me,out);
    const kinds=[];if(Object.keys(out.bal).length)kinds.push('bal');if(out.xt.length||out.lost.length)kinds.push('xt');if(out.cards.length)kinds.push('att');if(out.fpSeen||out.po.length)kinds.push('fp');
    return {kinds:kinds,bal:out.bal,xt:out.xt,cards:out.cards,lost:out.lost,fp:out.fp,po:out.po,fpLost:out.fpLost,fpSeen:out.fpSeen,me:me,own:own,attSeen:L.some(l=>/my\s*attendance/i.test(l.text)),xtSeen:L.some(l=>/my\s*extra\s*time/i.test(l.text)),lines:L.map(l=>l.text)};
  }
  /* several screenshots -> one update code (duplicates across overlapping screenshots removed) */
  function merge(results){
    const code={sp:1,src:'screenshots',att:{},xt:[],bal:{},cards:[],fp:[],po:[]},cards=[];
    /* the same card can be in two overlapping screenshots, once whole and once cut at the edge: items with the same
       day, kind and minutes are one item unless one screenshot shows them twice or their times differ */
    results.forEach(r=>{
      Object.assign(code.bal,r.bal);
      const used=new Set();
      r.xt.forEach(x=>{
        const o=code.xt.find(y=>!used.has(y)&&y.d===x.d&&y.k===x.k&&y.m===x.m&&(!y.t||!x.t||y.t===x.t)&&(!y.br||!x.br||String(y.br)===String(x.br)));
        if(!o){const c=Object.assign({},x);code.xt.push(c);used.add(c);return;}
        used.add(o);
        Object.keys(x).forEach(k=>{if(o[k]==null)o[k]=x[k];});
        if(o.st==='wait'&&x.st!=='wait'){o.st=x.st;o.to=x.to;}else if(x.st===o.st&&x.to==='ot')o.to='ot';
        o.q=Math.max(o.q||0,x.q||0);
      });
      r.cards.forEach(c=>cards.push(c));
      (r.fp||[]).forEach(f=>{const o=code.fp.find(y=>y.d===f.d&&y.pi===f.pi&&y.po===f.po);if(!o){code.fp.push(Object.assign({},f));return;}
        // the same row in two photos: the one whose figures agree, or the one with more in it
        const v=x=>(x.ai?1:0)+(x.ao?1:0)+(x.chk?-0.5:0);if(v(f)>v(o)){Object.keys(o).forEach(k=>delete o[k]);Object.assign(o,f);}});
      (r.po||[]).forEach(f=>{if(!code.po.some(y=>y.d===f.d&&y.t===f.t))code.po.push({d:f.d,t:f.t});});
    });
    const uc={};cards.forEach(c=>{const k=[c.d,c.kind,c.pi,c.po].join('|'),o=uc[k];if(!o){uc[k]=Object.assign({},c);return;}
      Object.keys(c).forEach(f=>{if(o[f]==null)o[f]=c[f];});if(c.st==='rev')o.st='rev';});
    code.cards=Object.values(uc);
    code.att=attOf(code.cards);
    code.xt.sort((a,b)=>a.d<b.d?-1:(a.d>b.d?1:0));
    return code;
  }
  const api={sameName:sameName,parse:parse,merge:merge,lines:lines,dateOf:dateOf};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ShotParse=api;
})(typeof window!=='undefined'?window:globalThis);
