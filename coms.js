/* Mohamed System — commissions and the work system (v29).
   1. ComParse: OCR words of the work system's commission pages -> rows, checked by the person before anything is saved.
   2. The rows the work system's "Add commission entries > Paste or import" box takes:
      agreement,type,category,billed days,daily rate,eligible charge[,notes]                                             */
(function(root){
  const MON={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12},pad=n=>String(n).padStart(2,'0');
  const PCT={up:10,fc:10,ad:10,bs:10,wf:10,yd:5,sd:5,oz:5,cb:5};
  const TYPES=[['bs',/\b(baby|booster|child)([\s_-]*seat)?\b/i],['fc',/\bfull[\s_-]*cover(age)?\b/i],['ad',/\b(additional|extra)[\s_-]*driver\b/i],['yd',/\byoung[\s_-]*driver\b/i],['sd',/\bsen[il1]ou?r[\s_-]*driver\b/i],
    ['wf',/\bwi[\s_-]*-?f[il1]\b/i],['oz',/\bout[\s_-]*of[\s_-]*zone\b/i],['cb',/\bcross[\s_-]*boa?rder\b/i],['up',/\bupgrade\b/i],['rn',/\brental\b/i]];
  const STS=[['bad',/\b(not\s*verified|rejected|needs?\s*(attention|clarification|correction))\b/i],['void',/\bvoid(ed)?\b/i],['draft',/\bdrafts?\b/i],['ok',/\b(approved|verified)\b/i],['sub',/\b(submitted|pending|awaiting|under\s*review|in\s*review|processing)\b/i],['paid',/\bpaid\b/i]];
  const REF=/\b(R[NM]T|RES)\s*[-–—_:#]?\s*(\d{3,6})\b/i;
  const r3=v=>Math.round(v*1000)/1000;

  function lines(words){
    const ws=(words||[]).filter(w=>w&&String(w.text||'').trim()&&!/^[|_\[\]]+$/.test(String(w.text).trim())).map(w=>({t:String(w.text).trim(),x0:w.x0,x1:w.x1,c:(w.y0+w.y1)/2,h:Math.max(4,w.y1-w.y0)})).sort((a,b)=>a.c-b.c);
    const L=[];
    ws.forEach(w=>{let l=null,ld=1e9;for(let i=L.length-1;i>=0&&i>=L.length-4;i--){const q=Math.abs(L[i].c-w.c);if(q<ld&&q<Math.max(6,Math.min(L[i].h,w.h)*0.6)){l=L[i];ld=q;}}
      if(l)l.ws.push(w);else L.push({c:w.c,h:w.h,ws:[w]});});
    L.forEach(l=>{l.ws.sort((a,b)=>a.x0-b.x0);l.text=l.ws.map(w=>w.t).join(' ');});
    return L.sort((a,b)=>a.c-b.c);
  }
  function dateIn(x){
    let m=x.match(/\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/);if(m)return m[1]+'-'+pad(+m[2])+'-'+pad(+m[3]);
    m=x.match(/\b(\d{1,2})\s*(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?,?\s*(20\d{2})\b/i);if(m)return m[3]+'-'+pad(MON[m[2].toLowerCase()])+'-'+pad(+m[1]);
    m=x.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*(\d{1,2}),?\s*(20\d{2})\b/i);if(m)return m[3]+'-'+pad(MON[m[1].toLowerCase()])+'-'+pad(+m[2]);
    m=x.match(/\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/);if(m&&+m[2]<=12)return m[3]+'-'+pad(+m[2])+'-'+pad(+m[1]);
    return '';
  }
  const HEAD=[['type',/^type$/i],['days',/^days$/i],['rate',/^rate$/i],['chg',/^(charge|eligible)$/i],['com',/^commissions?$/i],['cat',/^category$/i],['amt',/^amount$/i]];
  /* title of each column, from a line above the rows that names at least two of them */
  function heads(L,top){
    let best=null;
    L.forEach(l=>{if(l.c>=top)return;const o={};let n=0;l.ws.forEach((w,i)=>{const q=HEAD.find(x=>x[1].test(w.t.replace(/[^a-z]/gi,'')));if(!q)return;
      const nx=l.ws[i+1];if(q[0]==='com'&&nx&&/^type$/i.test(nx.t))return;
      if(!(q[0] in o)){o[q[0]]={x0:w.x0,x1:w.x1};n++;}});if(n>=2)best=o;});
    return best;
  }
  function parse(words){
    const L=lines(words),A=[],out={rows:[],batch:'',skipped:0,total:null};
    const bl=L.map(l=>l.text).join('\n').match(/batch\W{0,6}(?:\w+\W{1,3})?(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*(20\d{2})/i)||L.map(l=>l.text).join('\n').match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*(20\d{2})\W{0,3}batch/i);
    if(bl)out.batch=bl[2]+'-'+pad(MON[bl[1].slice(0,3).toLowerCase()]);
    const tl=L.map(l=>l.text.match(/batch\s*total\D{0,8}(\d{1,5}[.,]\d{3})\b/i)).find(Boolean);if(tl)out.total=+tl[1].replace(',','.');
    const mons={};
    L.forEach((l,i)=>{const m=l.text.match(REF);
      // a browser tab or the address bar can name an agreement too
      if(m&&!/review\s*rental|https?:|\.com\b/i.test(l.text))A.push({i:i,c:l.c,ref:/res/i.test(m[1])?'RES':'RNT',no:m[2],raw:m[0]});});
    if(!A.length)return out;
    const H=heads(L,A[0].c);
    // a table keeps the type on the same line as the agreement; a card writes it below
    const table=A.filter(a=>TYPES.some(t=>t[1].test(L[a.i].text))).length*2>=A.length;
    const gaps=A.slice(1).map((a,k)=>a.c-A[k].c).sort((a,b)=>a-b),gap=gaps.length?gaps[gaps.length>>1]:L[A[0].i].h*6;
    const offs=[];
    A.forEach((a,k)=>{
      const p=A[k-1],n=A[k+1],lo=table?(p?(p.c+a.c)/2:a.c-gap/2):a.c-L[a.i].h*0.8,hi=table?(n?(a.c+n.c)/2:a.c+gap/2):(n?n.c-L[n.i].h*0.8:a.c+gap-L[a.i].h*0.8);
      const B=L.filter(l=>l.c>=lo&&l.c<hi),own=L[a.i],x0=table?Math.min(...own.ws.filter(w=>/R[NM]T|RES/i.test(w.t)).map(w=>w.x0)):0;
      const ws=[].concat(...B.map(l=>l.ws)).filter(w=>w.x1>=x0-4),tx=B.map(l=>l.ws.filter(w=>w.x1>=x0-4).map(w=>w.t).join(' ')).join(' ').replace(a.raw,' ');
      const e={ref:a.ref,no:a.no,type:'',chg:0,amt:0,com:null,cat:'',days:0,rate:0,disc:false,st:'',pay:'',chk:false};
      const ty=TYPES.find(q=>q[1].test(tx));if(ty)e.type=ty[0];
      // "Not paid" / "Unpaid" is not a payment
      const sx=tx.replace(/\b(not\s+paid|unpaid|customer\s+paid|paid\s+by)\b/gi,' '),st=STS.find(q=>q[1].test(sx));if(st)e.st=st[0];
      if(e.st==='void'){out.skipped++;return;}
      e.pay=dateIn(tx);
      // "Processing month" of the row
      const pm=tx.replace(/\d{1,2}\s*(?=[A-Z][a-z]{2})/g,'').match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s*(20\d{2})\b/i);
      if(pm){const q=pm[2]+'-'+pad(MON[pm[1].slice(0,3).toLowerCase()]);mons[q]=(mons[q]||0)+1;}
      const cm=tx.match(/\b(Haval|Jeep|Pajero|Sportage|Economy|SUV|Sedan|Prado|Patrol|Land\s*Cruiser|Luxury|Standard|Compact|Pickup|4x4)\b/i);if(cm)e.cat=cm[0];
      // figures, with the place they stand in
      const N=[];ws.forEach((w,i)=>{const v=w.t.replace(/^(OMR|RO)/i,'').replace(/(OMR|RO)$/i,'').replace(/,(?=\d{3}(\D|$))/g,'').replace(',', '.');if(/^\d{1,5}(\.\d{1,3})?$/.test(v)&&!/^20[2-4]\d$/.test(v))N.push({v:+v,d:/\./.test(v),c:w.c,h:w.h,x:(w.x0+w.x1)/2,x0:w.x0,x1:w.x1});});
      if(H){const near=k2=>{const q=H[k2];if(!q)return null;let b=null,bd=1e9;N.forEach(z=>{
          // the title this figure is closest to must be this one
          const own2=Object.keys(H).map(z2=>[z2,Math.min(Math.abs(z.x0-H[z2].x0),Math.abs(z.x1-H[z2].x1))]).sort((m1,m2)=>m1[1]-m2[1])[0];
          if(own2[0]===k2&&own2[1]<bd){bd=own2[1];b=z;}});hit0[k2]=b;return b?b.v:null;},hit0={};
        const c1=near('chg'),c2=near('com'),c3=near('days'),c4=near('rate'),c5=near('amt');
        if(c3)e.days=c3;if(c4&&(e.type==='rn'||!e.type))e.rate=c4;if(c1)e.chg=c1;
        // money has three decimals: "2625" under Commission is 2.625 with the point lost
        if(c2!=null){e.com=!hit0.com.d&&c2>=1000?r3(c2/1000):c2;if(hit0.com.d)offs.push([hit0.com.c-a.c,hit0.com.h]);}
        if(H.com&&!c1&&(c2==null||!hit0.com.d))e.bx=1;if(c5!=null){if(e.com==null&&c1)e.com=c5;else if(!c1&&e.type!=='rn')e.chg=c5;else if(e.com==null)e.com=c5;}}
      const ds=tx.match(/\b(\d{1,3})\s*days?\b/i),dr=tx.match(/\b(\d{1,3})\s*(?:days?)?\s*[x×]\s*(?:OMR\s*)?(\d{1,4}(?:\.\d{1,3})?)/i);
      if(!e.days&&dr)e.days=+dr[1];if(!e.days&&ds)e.days=+ds[1];if(!e.rate&&dr)e.rate=+dr[2];
      if(e.type&&e.type!=='rn'){
        // charge x rate = commission settles which figure is which
        const ps=e.type==='up'?[10,5]:[PCT[e.type]];let hit=null;
        if(!(e.chg>0&&e.com!=null&&ps.some(p2=>Math.abs(e.chg*p2/100-e.com)<0.006)))
          ps.forEach(p2=>N.forEach(q=>N.forEach(z=>{if(!hit&&q!==z&&q.v>z.v&&z.v>0&&Math.abs(q.v*p2/100-z.v)<0.0051)hit=[q.v,z.v,p2];})));
        else hit=[e.chg,e.com,ps.find(p2=>Math.abs(e.chg*p2/100-e.com)<0.006)];
        if(hit){e.chg=hit[0];e.com=hit[1];if(e.type==='up')e.disc=hit[2]===5;}
        else if(!e.chg&&e.com>0){e.der=true;e.chg=r3(e.com*100/ps[0]);} // the list shows the commission only: the charge follows from the rate
        else{if(!e.chg){const dN=N.filter(q=>q.d);if(dN.length===1)e.chg=dN[0].v;}e.chk=true;}
        e.days=0;e.rate=0;
      }else if(e.type==='rn'){
        if(e.com==null){const dN=N.filter(q=>q.d&&q.v!==e.rate&&q.v!==r3(e.days*e.rate));if(dN.length)e.com=dN[dN.length-1].v;}
        e.amt=e.com||0;e.chg=0;e.chk=!e.amt;
      }
      if(!e.type)e.chk=true;
      e.c=a.c;out.rows.push(e);
    });
    // where the commission of a row stands, from the rows that were read well: that spot is read again on its own
    if(offs.length){const md=q=>q.sort((x,y)=>x-y)[q.length>>1],o=md(offs.map(q=>q[0])),hh=md(offs.map(q=>q[1])),w=(H.com.x1-H.com.x0)*0.75;
      out.rows.forEach(e=>{if(e.bx)e.bx={x0:H.com.x1-w,x1:H.com.x1-12,y0:e.c+o-hh/2,y1:e.c+o+hh/2};});}
    out.rows.forEach(e=>{if(e.bx===1)delete e.bx;delete e.c;});
    // a voided row is struck out and loses its status: the odd one out is not taken as normal
    const un=out.rows.filter(e=>!e.st);if(un.length&&un.length*2<out.rows.length)un.forEach(e=>{e.un=true;});
    if(!out.batch)out.batch=Object.keys(mons).sort((a,b)=>mons[b]-mons[a])[0]||'';
    return out;
  }
  /* a commission read again on its own */
  function setCom(e,x){
    const m=String(x).replace(/[^\d.,]/g,'').match(/^(\d{1,4}?)[.,]?(\d{3})$/);if(!m)return false;
    const v=+(m[1]+'.'+m[2]);if(!(v>0))return false;e.com=v;
    if(e.type==='rn')e.amt=v;else if(e.type){e.der=true;e.chg=r3(v*100/(e.disc?5:PCT[e.type]));}
    e.chk=!e.type;return true;
  }
  /* rows whose status was lost: the total of the page tells if they count; without it, a repeated entry does not */
  function decide(rows,total){
    const un=rows.filter(e=>e.un),v=e=>e.com||0,sum=a=>r3(a.reduce((q,e)=>q+v(e),0));if(!un.length)return;
    const rest=rows.filter(e=>!e.un);
    un.forEach(e=>{e.off=total!=null&&sum(rest)===total?true:total!=null&&sum(rows)===total?false:rest.some(o=>key(o)===key(e));if(!e.off)e.chk=true;});
  }
  const key=e=>[e.ref,String(e.no).trim(),e.type].join('|');
  /* photos of the same list overlap: a row seen in two photos is one row, two equal rows in one photo stay two */
  function join(lists){
    const out=[];
    lists.forEach(rows=>{const used=new Set();rows.forEach(e=>{const i=out.findIndex((o,j)=>!used.has(j)&&key(o)===key(e)&&(o.chk||e.chk||(r3(o.chg)===r3(e.chg)&&r3(o.amt)===r3(e.amt))));
      if(i<0){out.push(e);used.add(out.length-1);}else{used.add(i);if(out[i].chk&&!e.chk)out[i]=e;}});});
    return out;
  }
  /* the saved entry each row is about: same agreement and type, the one with the same amount first */
  function match(rows,list){
    const used=new Set(),val=e=>r3(e.type==='rn'?+e.amt||0:+e.chg||0);
    const take=(e,f)=>{const o=list.find(x=>!used.has(x.id)&&key(x)===key(e)&&f(x));if(o)used.add(o.id);return o?o.id:'';};
    const ids=rows.map(e=>take(e,x=>val(x)===val(e)));
    return rows.map((e,i)=>ids[i]||take(e,()=>true));
  }
  /* rows for "Paste or import" */
  const CODES={rn:'rental',bs:'baby_seat',up:'upgrade',fc:'full_coverage',ad:'additional_driver',wf:'wifi',yd:'young_driver',sd:'senior_driver',oz:'out_of_zone',cb:'cross_border'},SURE=['rn','bs'];
  const cell=v=>String(v==null?'':v).replace(/[\r\n\t]+/g,' ').replace(/,/g,'،').replace(/"/g,"'").trim(),num=v=>+v>0?String(r3(+v)):'';
  function row(e,codes){
    const rn=e.type==='rn',c=['RNT-'+cell(e.no),(codes&&codes[e.type])||CODES[e.type],rn?cell(e.cat):'',rn?num(e.days):'',rn?num(e.rate):'',rn?'':num(e.chg)];
    if(cell(e.note))c.push(cell(e.note));return c.join(',');
  }
  /* what stops an entry from being pasted */
  const lack=e=>e.ref==='RES'?'res':!/^\d+$/.test(String(e.no).trim())?'no':e.type==='rn'?(!cell(e.cat)?'cat':!(+e.days>0)?'days':!(+e.rate>0)?'rate':''):(+e.chg>0?'':'chg');
  const CP={parse,setCom,decide,join,match,row,lack,key,CODES,SURE};
  if(typeof module!=='undefined'&&module.exports){module.exports=CP;return;}
  root.ComParse=CP;

  /* ================= the page ================= */
  const L={
    ar:{rd:'📷 اقرا صورة العمولات',rdS:'ارفع صورة صفحة My commissions من سيستم الشغل (ينفع أكتر من صورة). بتراجع الأول وبعدها تحفظ.',busy:'بيقرا الصورة {i} من {n}…',none:'ملقتش أرقام عقود في الصورة. خد الصورة للجدول كله وواضح، وجرّب تاني.',fail:'القراءة ما كملتش. اتأكد من الإنترنت وجرّب تاني.',kept:'الصورة اتحفظت.',
      rv:'راجع اللي اتقرا',for:'عمولة شهر',due:'مستحقة في {m}',nw:'جديدة',up:'موجودة، هتتحدّث',ck:'راجعها',dp:'ملغية أو مكررة',okT:'إجمالي العمولة {a}، مطابق لإجمالي السيستم ✓',noT:'إجمالي اللي اتقرا {a} والسيستم كاتب {b}. راجع الصفوف قبل الحفظ.',der:'السيستم بيعرض العمولة بس، فالمبلغ المستحق محسوب منها حسب نسبة كل نوع.',ty:'النوع',no:'رقم العقد',chg:'المبلغ المستحق',com:'العمولة',st:'الحالة',cat:'الفئة',days:'الأيام',rate:'سعر اليوم',sum:'إجمالي العمولة: {a}. قارنه بإجمالي السيستم.',save:'حفظ {n}',cancel:'إلغاء',need:'في {n} محتاجة نوع أو مبلغ. كمّلها أو شيل العلامة من عليها.',saved:'اتحفظت: {a} جديدة، {b} اتحدّثت ✓',disc:'خصم (5%)',ph:'صور العمولات',photo:'صورة',
      out:'📋 انقل لسيستم الشغل',outN:'{n} عمولة لسه ما دخلتش سيستم الشغل',o1:'افتح في سيستم الشغل: My commissions ثم Add entries ثم Paste or import.',o2:'انسخ الصفوف والزقها في المربع، ودوس Load rows.',o3:'راجع الصفوف، علّم Paid (و Finished للعقود اللي خلصت)، ودوس Save to batch.',copy:'نسخ الصفوف ({n})',copied:'اتنسخت ✓ الزقها في سيستم الشغل',nocopy:'النسخ ما اشتغلش. حدد الصفوف وانسخها بإيدك.',open:'افتح سيستم الشغل',done:'لصقتها وحفظتها ✓',close:'إغلاق',warn:'احفظ أي صفوف مكتوبة هناك الأول، لأن Load rows بيمسح الصفوف اللي تحته.',fin:'علّم Finished على: {l}',guess:'أسماء الأنواع دي متوقعة ولسه ما اتأكدتش: {l}. لو السيستم رفض صف، عدّل الاسم من تحت.',codes:'أسماء الأنواع في سيستم الشغل',ask:'مش جاهزة للنقل',in:'✓ في سيستم الشغل',back:'رجّعها للنقل',subm:'قدّمت الدفعة ({n})',submN:'الصفوف بتتحفظ هناك كمسودة. بعد ما تقدّم الدفعة من My commissions دوس هنا.',
      l_res:'رقم حجز، والسيستم عاوز رقم عقد RNT',l_no:'رقم العقد لازم يكون أرقام',l_cat:'ناقص فئة السيارة',l_days:'ناقص عدد الأيام',l_rate:'ناقص سعر اليوم',l_chg:'ناقص المبلغ',qk:'صورة عمولات'},
    en:{rd:'📷 Read a commissions photo',rdS:'Upload a photo of My commissions from the work system (several are fine). You check it first, then save.',busy:'Reading photo {i} of {n}…',none:'No agreement numbers found in the photo. Capture the whole table clearly and try again.',fail:'The reading did not finish. Check the internet and try again.',kept:'The photo was kept.',
      rv:'Check what was read',for:'Commission for',due:'due in {m}',nw:'New',up:'Exists, will be updated',ck:'Check it',dp:'Voided or repeated',okT:'Total commission {a}, same as the system total ✓',noT:'The rows add up to {a} but the system shows {b}. Check them before saving.',der:'The system shows the commission only, so the charge is worked out from the rate of each type.',ty:'Type',no:'Agreement',chg:'Eligible charge',com:'Commission',st:'Status',cat:'Category',days:'Days',rate:'Daily rate',sum:'Total commission: {a}. Compare it with the system total.',save:'Save {n}',cancel:'Cancel',need:'{n} need a type or an amount. Complete or untick them.',saved:'Saved: {a} new, {b} updated ✓',disc:'Discount (5%)',ph:'Commission photos',photo:'Photo',
      out:'📋 Move to the work system',outN:'{n} commission(s) not in the work system yet',o1:'In the work system open My commissions, Add entries, then Paste or import.',o2:'Copy the rows, paste them in the box and press Load rows.',o3:'Check the rows, tick Paid (and Finished for ended rentals), then press Save to batch.',copy:'Copy rows ({n})',copied:'Copied ✓ Paste them in the work system',nocopy:'Copying failed. Select the rows and copy them by hand.',open:'Open the work system',done:'Pasted and saved ✓',close:'Close',warn:'Save any rows already typed there first: Load rows replaces the rows below it.',fin:'Tick Finished on: {l}',guess:'These type names are expected, not confirmed yet: {l}. If the system refuses a row, change the name below.',codes:'Type names in the work system',ask:'Not ready to move',in:'✓ In the work system',back:'Move again',subm:'I submitted the batch ({n})',submN:'Rows are saved there as drafts. After you submit the batch from My commissions, press here.',
      l_res:'Reservation number; the system needs an RNT agreement',l_no:'The agreement must be digits',l_cat:'Car category missing',l_days:'Billed days missing',l_rate:'Daily rate missing',l_chg:'Charge missing',qk:'Commissions photo'}};
  const s=(k,v)=>{let x=(L[lang]||L.ar)[k]||k;if(v)Object.keys(v).forEach(n=>{x=x.split('{'+n+'}').join(v[n]);});return x;};
  const SITE='https://admin.mahdcars.com/commissions/new';
  const mName=m=>new Date(+m.slice(0,4),+m.slice(5,7)-1,1).toLocaleDateString(t('loc2'),{month:'long',year:'numeric'});
  const omr=v=>r3(+v||0).toFixed(3)+' '+curL();
  const C=()=>window.WHCom;
  let rv=null,msg='',busy=false,ov=null,oMsg='';
  const isOut=e=>(e.st||'draft')==='draft'&&!e.wk;

  async function sha(f){try{const x=await crypto.subtle.digest('SHA-256',await f.arrayBuffer());return Array.from(new Uint8Array(x).slice(0,12)).map(q=>pad(q.toString(16))).join('');}catch(e){return '';}}
  async function read(files){
    if(busy||!files.length)return;busy=true;rv=null;
    const lists=[],ph=[];let batch='',err=false,total=null;
    for(let i=0;i<files.length;i++){
      msg=s('busy',{i:i+1,n:files.length});C().redraw();
      // kept before it is read, so the photo stays even when the reading fails
      try{const hs=await sha(files[i]);if(!hs||!C().photos().concat(ph).some(x=>x.hs===hs)){let b=files[i];try{b=await WHRS.shrink(b);}catch(e){}const A=await claude.use('assets');ph.push({id:(await A.upload(b)).id,hs:hs,at:Date.now()});}}catch(e){}
      try{const r=parse(await WHRS.ocr(files[i])),z=r.rows.filter(e=>e.bx);
        if(z.length)try{(await WHRS.ocrLines(files[i],z.map(e=>e.bx),'eng')).forEach((q,j)=>setCom(z[j],q.text));}catch(e){}
        r.rows.forEach(e=>{delete e.bx;});decide(r.rows,r.total);lists.push(r.rows);batch=batch||r.batch;if(r.total!=null)total=r.total;}catch(e){err=true;}
    }
    const rows=join(lists),bm=batch||C().batch();
    ph.forEach(x=>{x.bm=bm;});if(ph.length)await C().addPhotos(ph);
    busy=false;
    if(!rows.length)msg='!'+s(err?'fail':'none')+(ph.length?' '+s('kept'):'');
    else{msg=err?'!'+s('fail'):'';rv={bm:bm,total:total,rows:rows.map(e=>Object.assign(e,{on:!e.off}))};}
    C().redraw();
  }
  const bad=e=>!e.type||!String(e.no).trim()||(e.type==='rn'?!(+e.amt>0||(+e.days>0&&+e.rate>0)):!(+e.chg>0));
  async function save(){
    const rows=rv.rows.filter(e=>e.on),nb=rows.filter(bad).length;if(nb){msg='!'+s('need',{n:nb});C().redraw();return;}
    const list=C().list(),ids=match(rows,list),td=today();let a=0,b=0;
    rows.forEach((e,i)=>{
      let o=ids[i]&&list.find(x=>x.id===ids[i]);
      if(o)b++;else{a++;o={id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),ref:e.ref,no:String(e.no).trim(),type:e.type,note:'',fin:false,mk:td,pay:''};list.push(o);}
      if(e.type==='rn'){o.chg=0;if(+e.amt>0||!o.amt)o.amt=r3(+e.amt||0);if(e.cat)o.cat=e.cat;if(+e.days)o.days=+e.days;if(+e.rate)o.rate=r3(e.rate);}
      else if(!(e.der&&r3(C().com(o))===r3(C().com(e)))){o.chg=r3(e.chg);o.amt=0;o.disc=e.type==='up'&&!!e.disc;}
      if(e.pay&&!o.pay)o.pay=e.pay;
      o.wk=1;o.bm=rv.bm; // it is in the work system already
      const st=e.st||o.st||'draft';
      if(st!==o.st){o.st=st;o.stAt=td;if(st!=='draft'&&!o.sub)o.sub=td;if(st==='paid'&&!o.paidOn)o.paidOn=td;}
    });
    C().show(rv.bm);rv=null;msg=s('saved',{a:a,b:b});await C().save();
  }
  function review(){
    const list=C().list(),ids=match(rv.rows,list),on=rv.rows.filter(e=>e.on),re=()=>C().redraw();
    const inp=(e,k,ty)=>h('input',{type:ty||'number',step:'0.001',min:'0',inputMode:ty?'text':'decimal',value:e[k]||'',ariaLabel:s(k==='amt'?'com':k),onchange:x=>{if(k==='chg')e.der=false;e[k]=ty?x.target.value.trim():parseFloat(x.target.value)||0;e.chk=false;re();}});
    const f=(k,el)=>h('div',{class:'fld'},h('label',{textContent:s(k)}),el);
    return h('div',{id:'cmRv',class:'cmRv'},h('h3',{textContent:s('rv')}),
      h('div',{class:'row'},h('span',{textContent:s('for')}),h('input',{type:'month',ariaLabel:s('for'),value:rv.bm,onchange:e=>{if(e.target.value){rv.bm=e.target.value;re();}}}),h('span',{class:'sub',textContent:s('due',{m:mName(C().due(rv.bm))})})),
      ...rv.rows.map((e,i)=>{
        const ty=h('select',{ariaLabel:s('ty'),onchange:x=>{e.type=x.target.value;e.chk=false;re();}},h('option',{value:'',textContent:'—'}),C().types.map(x=>h('option',{value:x[0],textContent:x[1]})));ty.value=e.type;
        const st=h('select',{ariaLabel:s('st'),onchange:x=>{e.st=x.target.value;}},C().states().map(x=>h('option',{value:x[0],textContent:x[1]})));st.value=e.st||'draft';if(!e.st)e.st='draft';
        const w=e.chk||bad(e);
        return h('div',{class:'cmr'+(e.on?'':' off')+(w?' st-sub':'')},
          h('label',{class:'row sp'},h('span',{class:'row'},h('input',{type:'checkbox',checked:e.on,onchange:x=>{e.on=x.target.checked;re();}}),h('b',{dir:'ltr',textContent:e.ref+'-'+e.no})),
            h('span',{class:'cmT '+(w?'w':ids[i]?'':'g'),textContent:e.un&&!e.on?s('dp'):w?s('ck'):ids[i]?s('up'):s('nw')})),
          e.on?h('div',{class:'grid2',style:'margin-top:8px'},f('no',inp(e,'no','text')),f('ty',ty),...(e.type==='rn'?[f('cat',inp(e,'cat','text')),f('days',inp(e,'days')),f('rate',inp(e,'rate')),f('com',inp(e,'amt'))]:[f('chg',inp(e,'chg')),f('com',h('b',{textContent:omr(C().com(e))}))]),f('st',st)):'',
          e.on&&e.type==='up'?h('label',{class:'row'},h('input',{type:'checkbox',checked:!!e.disc,onchange:x=>{e.disc=x.target.checked;if(e.der)e.chg=r3(e.com*100/(e.disc?5:10));re();}}),h('span',{textContent:s('disc')})):'');}),
      rv.rows.some(e=>e.on&&e.der)?h('div',{class:'sub',style:'margin-top:10px',textContent:s('der')}):'',
      (()=>{const a=r3(on.reduce((q,e)=>q+C().com(e),0)),b=rv.total;return b==null?h('div',{class:'sub',style:'margin-top:10px',textContent:s('sum',{a:omr(a)})}):h('div',{id:'cmTotC',class:a===b?'lfMsg ok':'warn',style:'margin-top:10px',textContent:s(a===b?'okT':'noT',{a:omr(a),b:omr(b)})});})(),
      h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'pri',type:'button',disabled:!on.length,textContent:s('save',{n:on.length}),onclick:save}),h('button',{type:'button',textContent:s('cancel'),onclick:()=>{rv=null;msg='';re();}})));
  }

  /* ---- moving entries to the work system ---- */
  function close(){if(ov){ov.remove();ov=null;document.removeEventListener('keydown',esc);}}
  function esc(e){if(e.key==='Escape')close();}
  let bmO='';
  function openOut(bm){close();bmO=bm;oMsg='';ov=h('div',{id:'qsBg',onclick:e=>{if(e.target===ov)close();}},h('div',{id:'qs',role:'dialog',ariaModal:'true',ariaLabel:s('out')}));document.body.append(ov);document.addEventListener('keydown',esc);drawOut();}
  async function copy(x,ta){try{await navigator.clipboard.writeText(x);return true;}catch(e){try{ta.focus();ta.select();return document.execCommand('copy');}catch(_){return false;}}}
  function drawOut(){
    const b=ov&&ov.querySelector('#qs');if(!b)return;
    const all=C().list().filter(e=>isOut(e)&&C().bmOf(e)===bmO),go2=all.filter(e=>!lack(e)),no=all.filter(lack),cd=C().codes();
    const txt=go2.map(e=>row(e,cd)).join('\n'),fin=go2.filter(e=>e.fin),used=Array.from(new Set(go2.map(e=>e.type))),gs=used.filter(k=>!SURE.includes(k)&&!cd[k]);
    const ta=h('textarea',{id:'cmRows',readOnly:true,dir:'ltr',rows:Math.min(8,Math.max(2,go2.length)),ariaLabel:s('copy',{n:go2.length})});ta.value=txt;
    const m=h('div',{class:'lfMsg '+(oMsg[0]==='!'?'bad':'ok'),role:'status',textContent:oMsg.replace(/^!/,'')});
    b.replaceChildren(h('h3',{textContent:s('out')}),
      ...(go2.length?[h('ol',{class:'cmSt'},h('li',{textContent:s('o1')}),h('li',{textContent:s('o2')}),h('li',{textContent:s('o3')})),ta,
        h('div',{class:'row',style:'margin-top:8px'},h('button',{type:'button',class:'pri',id:'cmCopy',textContent:s('copy',{n:go2.length}),onclick:async()=>{oMsg=await copy(txt,ta)?s('copied'):'!'+s('nocopy');m.textContent=oMsg.replace(/^!/,'');m.className='lfMsg '+(oMsg[0]==='!'?'bad':'ok');}}),
          h('a',{class:'cmA',href:SITE,target:'_blank',rel:'noopener',textContent:s('open')})),m,
        h('div',{class:'sub',textContent:s('warn')}),
        fin.length?h('div',{class:'sub',textContent:s('fin',{l:fin.map(e=>'RNT-'+e.no).join('، ')})}):'',
        gs.length?h('div',{class:'warn',style:'margin-top:6px',textContent:s('guess',{l:gs.map(k=>CODES[k]).join('، ')})}):'',
        h('details',{style:'margin-top:8px'},h('summary',{textContent:s('codes')}),h('div',{class:'grid2',style:'margin-top:8px'},...C().types.map(x=>h('div',{class:'fld'},h('label',{textContent:x[1]}),h('input',{type:'text',dir:'ltr',value:cd[x[0]]||CODES[x[0]],onchange:async e=>{await C().setCode(x[0],e.target.value.replace(/[,"\s]+/g,'_').replace(/^_+|_+$/g,''));drawOut();}})))))]:[]),
      no.length?h('div',{style:'margin-top:12px'},h('b',{textContent:s('ask')}),...no.map(e=>h('div',{class:'sub',textContent:e.ref+'-'+e.no+': '+s('l_'+lack(e))}))):'',
      h('div',{class:'row',style:'margin-top:14px'},go2.length?h('button',{type:'button',class:'pri',id:'cmDone',textContent:s('done'),onclick:async()=>{for(const k of gs)await C().setCode(k,CODES[k]);go2.forEach(e=>{e.wk=1;e.bm=C().bmOf(e);});close();await C().save();}}):'',h('button',{type:'button',textContent:s('close'),onclick:close})));
  }

  /* what features.js puts on the commissions page, above the add form */
  root.WHComUI={
    open:openOut,
    top(bm,list){
      const out=list.filter(isOut),dr=list.filter(e=>(e.st||'draft')==='draft'&&e.wk);
      const inF=h('input',{type:'file',accept:'image/*',multiple:true,hidden:true,id:'cmFile',onchange:e=>{const f=[...e.target.files];e.target.value='';read(f);}});
      const pm=h('div',{class:'lfMsg '+(msg[0]==='!'?'bad':'ok'),role:'status',textContent:msg.replace(/^!/,'')});
      const ph=C().photos().filter(x=>x.bm===bm);
      return [h('div',{class:'cmBar'},h('button',{type:'button',class:'pri',disabled:busy,textContent:s('rd'),onclick:()=>inF.click()}),inF,out.length?h('button',{type:'button',id:'cmOut',textContent:s('out')+' ('+out.length+')',onclick:()=>openOut(bm)}):''),
        h('div',{class:'sub',textContent:s('rdS')}),pm,rv?review():'',
        out.length?h('div',{class:'warn',style:'margin-top:6px',textContent:s('outN',{n:out.length})}):'',
        dr.length?h('div',{class:'cmSb'},h('span',{class:'sub',textContent:s('submN')}),h('button',{type:'button',id:'cmSub',textContent:s('subm',{n:dr.length}),onclick:async()=>{dr.forEach(e=>{e.bm=bm;e.st='sub';e.stAt=today();if(!e.sub)e.sub=today();});await C().save();}})):'',
        ph.length?h('details',{style:'margin-top:8px'},h('summary',{textContent:s('ph')+' ('+ph.length+')'}),h('div',{class:'row',style:'margin-top:6px'},...ph.map((x,i)=>h('button',{type:'button',textContent:'📷 '+s('photo')+' '+(i+1),onclick:()=>WHImg(x.id)})))):''].filter(Boolean);
    },
    tag:e=>e.wk?h('span',{class:'cmT g',title:s('back'),textContent:s('in')}):'',
    back:e=>e.wk&&(e.st||'draft')==='draft'?h('button',{type:'button',textContent:s('back'),onclick:async()=>{e.bm=C().bmOf(e);delete e.wk;await C().save();}}):'',
    due:bm=>s('for')+' '+mName(bm)+'، '+s('due',{m:mName(C().due(bm))})
  };
  window.WHQuickX=(window.WHQuickX||[]).concat([['💼',()=>s('qk'),()=>{go('com');setTimeout(()=>{const f=document.getElementById('cmFile');if(f)f.click();},60);}]]);
})(typeof window!=='undefined'?window:globalThis);
