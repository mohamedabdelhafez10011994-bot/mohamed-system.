/* Mohamed System v25: the app reviews the month by itself.
   - The fingerprint table (Attendance > Shift by shift, own rows only, doc sp.fp / sp.po) is compared with the extra-time list:
     time worked before or after a shift, or on a day off, that no item covers is shown with its minutes.
   - The company's balance is checked item by item, as of the day its photo was taken.
   - A month is closed inside the app (sp.cl): the figures are kept, then compared with the amount received.
   Loaded after shift.js; uses window.WHSP.kit. */
(function(){
  const K=window.WHSP&&WHSP.kit;if(!K)return;
  const {hmm,toMin,chip,t12,dLbl,bandsOf,kindOf,planOf,xtList,grace,realDay,fpRows}=K,SP=()=>WHSP.get();
  const L={ar:{
    rvT:'مراجعة شهر {m}',rvS:'الأبلكيشن بيقارن البصمة بالوقت الإضافي، وأرقام السيستم ببنودها. ده بيتحدث لوحده بعد كل رفع صور.',
    upT:'الصور',upR:'جدول الدوام',upB:'الوقت الإضافي والرصيد',upF:'البصمة (Shift by shift)',upTo:'لحد {d}',upNo:'لسه مفيش',upOld:'محتاج صورة جديدة',
    unT:'وقت اشتغلته ومش محسوب',unNone:'مفيش وقت ضايع: كل زيادة في البصمة ليها بند ✓',unNoFp:'ارفع صور البصمة (Attendance ← Shift by shift) عشان أعرف لو فيه وقت مش محسوب.',unTot:'الإجمالي {h}',
    unIn:'جيت بدري عن الدوام',unOut:'فضلت بعد الدوام',unOff:'بصمة في يوم مفيهوش دوام',unDn:'منهم {m} ليلي',unAdd:'+ ضيفه كطلب',unIg:'مش شغل',unQ:'لو كنت بتشتغل، قدّمه في السيستم كطلب وقت إضافي.',unIgn:'{n} اتعلّم عليهم «مش شغل»',unBack:'رجّعهم',
    odd:'بصمة واحدة بس يوم {d} الساعة {t}، من غير بصمة تانية.',
    cmT:'أرقام السيستم قدام بنودها',cmNo:'لسه مفيش صورة رصيد للشهر ده.',cmAt:'حسب صورة الرصيد يوم {d}',cSys:'السيستم',cApp:'البنود',cOk:'مطابق',cOnly:'من السيستم بس',
    cSum:'التغطية + الطلبات + المطار + اليدوي − اللي اترد',cUp:'السيستم أعلى بـ {h} (لصالحك، وممكن يتعدل)',cDn:'السيستم أقل بـ {h}: اسأل عليها',cDeepN:'ليلي الجدول {a} + البنود الليلية {b}',
    cAirN:'فيه رحلات ليلية {h} بتتدفع أوفر تايم ليلي',
    exT:'المتوقع آخر الشهر',exA:'على حساب السيستم',exB:'على حساب البنود',exS:'لو ما اترجعلكش وقت ومفيش بنود جديدة',
    ckT:'حاجات محتاجة منك خطوة',ckNone:'مفيش حاجة معلقة ✓',
    kWait:'{n} بند مستني موافقة ({h})',kTodo:'{n} بند لسه ما اتقدمش على السيستم ({h})',kNo:'{n} بند مرفوض ({h})',kMiss:'أيام ناقصة في البصمة: {x}',kRost:'الجدول المحفوظ مختلف عن البصمة: {x}. ارفع My schedule للأسبوع ده تاني.',kChk:'رقم مش متطابق في صف البصمة: {x}. صوّره تاني أو عدّل اليوم من التقويم.',kUnc:'{n} يوم لسه مش متأكد: {x}',kPun:'بصمة ناقصة: {x}',kPlan:'{n} يوم محسوبين من الجدول من غير بصمة',
    wzT:'قفلة شهر {m}',wzS:'أربع خطوات بالترتيب. الخطوة اللي عليك دلوقتي مفتوحة.',wz1:'ارفع آخر الصور',wz1n:'ناقص أو قديم: {x}. صوّر بعد ما آخر دوام يخلص عشان الرصيد يبقى نهائي.',wz1b:'📷 ارفع الصور',wzSk:'كمّل من غيرها',wz2:'راجع الملاحظات',wz2n:'فيه {n} ملاحظة محتاجة نظرة.',wz2b:'افتح الملاحظات',wzSk2:'راجعتها',wz3:'اقفل الشهر',wz3n:'الأوفر المستحق دلوقتي {h}.',wz4:'التقرير',wz4n:'تقرير الدوام والأوفر تايم للطباعة أو PDF.',wz4b:'📄 افتح التقرير',
    clT:'قفل الشهر',clS:'لما الشهر يخلص وترفع آخر صور، اقفله هنا. الأرقام بتتحفظ زي ما هي، وبعدها تكتب المبلغ اللي استلمته وأقارنه.',clWait:'يتقفل من آخر يوم في الشهر ({d}).',clBad:'لسه فيه {n} حاجة محتاجة مراجعة فوق. تقدر تقفل برضه.',clB:'اقفل شهر {m}',clD:'اتقفل يوم {d}',clH:'الأوفر المستحق',clA:'المبلغ',clW:'ساعات العمل',clR:'المبلغ اللي استلمته',clOk:'استلمت المستحق بالكامل ✓',clLess:'ناقصلك {v}',clMore:'استلمت زيادة {v}',clOpen:'افتح الشهر تاني',clCh:'الأرقام اتغيرت بعد القفل: دلوقتي {h}. افتح الشهر واقفله تاني لو عايز تحدّثها.',clDet:'ليلي {a} + الرصيد {b}',
    fpT:'البصمة (Shift by shift)',fpS:'صفوفك إنت بس من جدول البصمة، زي ما هي في السيستم.',fpNo:'لسه مفيش بصمة محفوظة للشهر ده. ارفع صور Attendance ← Shift by shift.',fpOff:'خارج الجدول',fpTot:'{n} دوام • {h} ساعة',
    ok:'في المعاد',late:'متأخر',early:'خرج بدري',lateearly:'متأخر وخرج بدري',noin:'من غير بصمة دخول',noout:'من غير بصمة خروج',on:'لسه في الدوام',wait:'لسه ما بدأش',out:'استدعاء برا',abs:'غياب',
    alUn:'{h} اشتغلتها ومش محسوبة',alCl:'شهر {m} خلص ولسه ما اتقفلش',alLast:'النهارده آخر يوم في الشهر: ارفع الصور واقفل الشهر',alUp:'بقالك {n} يوم ما رفعتش صور السيستم',alGo:'راجع',
    lnUn:'{d}: {h} اشتغلتها ومش محسوبة ({t})',lnCl:'الشهر اتقفل يوم {d}: المستحق {h}'
  },en:{
    rvT:'Review of {m}',rvS:'The app compares the fingerprint with the extra-time list, and the system figures with their items. It updates after every upload.',
    upT:'Photos',upR:'Work schedule',upB:'Extra time and balance',upF:'Fingerprint (Shift by shift)',upTo:'up to {d}',upNo:'none yet',upOld:'needs a new photo',
    unT:'Time worked but not counted',unNone:'Nothing lost: every extra minute on the fingerprint has an item ✓',unNoFp:'Upload the fingerprint photos (Attendance > Shift by shift) so I can tell whether any time was not counted.',unTot:'Total {h}',
    unIn:'Came before the shift',unOut:'Stayed after the shift',unOff:'Punches on a day with no shift',unDn:'{m} of it deep night',unAdd:'+ Add as a request',unIg:'Not work',unQ:'If you were working, file it in the work system as extra time.',unIgn:'{n} marked "not work"',unBack:'Show them again',
    odd:'Only one punch on {d} at {t}, with no second one.',
    cmT:'System figures against their items',cmNo:'No balance photo for this month yet.',cmAt:'As of the balance photo of {d}',cSys:'System',cApp:'Items',cOk:'Match',cOnly:'System only',
    cSum:'Coverage + requests + airport + by hand − given back',cUp:'The system is {h} higher (in your favour, it may be corrected)',cDn:'The system is {h} lower: ask about it',cDeepN:'Roster deep night {a} + deep-night items {b}',
    cAirN:'{h} of night trips are paid as deep-night overtime',
    exT:'Expected at month end',exA:'By the system figures',exB:'By the items',exS:'if no time is given back and no new items come',
    ckT:'Needs a step from you',ckNone:'Nothing pending ✓',
    kWait:'{n} item(s) awaiting approval ({h})',kTodo:'{n} item(s) not filed in the system yet ({h})',kNo:'{n} item(s) rejected ({h})',kMiss:'Days missing from the fingerprint: {x}',kRost:'The saved schedule differs from the fingerprint: {x}. Upload My schedule for that week again.',kChk:'A fingerprint row does not add up: {x}. Take it again or edit the day in the calendar.',kUnc:'{n} day(s) not confirmed yet: {x}',kPun:'Missing punch: {x}',kPlan:'{n} day(s) counted from the roster, with no fingerprint',
    wzT:'Closing {m}',wzS:'Four steps in order. The one you are on is open.',wz1:'Upload the last photos',wz1n:'Missing or old: {x}. Take them after the last shift ends so the balance is final.',wz1b:'📷 Upload photos',wzSk:'Continue without them',wz2:'Check the notes',wz2n:'{n} note(s) need a look.',wz2b:'Open the notes',wzSk2:'Checked',wz3:'Close the month',wz3n:'Overtime owed now: {h}.',wz4:'Report',wz4n:'Shifts and overtime report, to print or save as PDF.',wz4b:'📄 Open the report',
    clT:'Close the month',clS:'When the month is over and the last photos are in, close it here. The figures are kept as they are; then enter the amount you received and I compare it.',clWait:'Can be closed from the last day of the month ({d}).',clBad:'{n} thing(s) above still need a look. You can close anyway.',clB:'Close {m}',clD:'Closed on {d}',clH:'Overtime owed',clA:'Amount',clW:'Hours worked',clR:'Amount received',clOk:'Paid in full ✓',clLess:'{v} short',clMore:'{v} over',clOpen:'Reopen the month',clCh:'The figures changed after closing: now {h}. Reopen and close again to update them.',clDet:'deep night {a} + balance {b}',
    fpT:'Fingerprint (Shift by shift)',fpS:'Only your own rows of the fingerprint table, as the system shows them.',fpNo:'No fingerprint saved for this month yet. Upload Attendance > Shift by shift.',fpOff:'Outside the roster',fpTot:'{n} shifts • {h} hours',
    ok:'On time',late:'Late',early:'Left early',lateearly:'Late and left early',noin:'No punch-in',noout:'No punch-out',on:'On shift',wait:'Not started',out:'Called out',abs:'Absent',
    alUn:'{h} worked and not counted',alCl:'{m} is over and not closed yet',alLast:'Last day of the month: upload the photos and close the month',alUp:'No system photos for {n} days',alGo:'Review',
    lnUn:'{d}: {h} worked and not counted ({t})',lnCl:'Month closed on {d}: owed {h}'
  }};
  const s=(k,v)=>{let x=(L[lang]||L.ar)[k];if(x==null)x=L.ar[k]||k;if(v)Object.keys(v).forEach(n=>{x=x.split('{'+n+'}').join(v[n]);});return x;};
  const dd=d=>d.slice(8)+'/'+d.slice(5,7),sep=()=>lang==='ar'?'، ':', ',lastD=mk=>monthDates(mk).slice(-1)[0];
  const list=a=>a.length>8?a.slice(0,8).join(sep())+' +'+(a.length-8):a.join(sep());
  const fpDays=mk=>[...new Set(Object.values(SP().fp).map(f=>f.d).filter(d=>d.slice(0,7)===mk))].sort();

  /* ---------- time on the fingerprint that no extra-time item covers ---------- */
  // his fingerprint counts from this day: the machine was not working from 1 to 11 December 2026
  const FP0='2026-12-12';
  function covered(d,i,o){
    // work after midnight belongs to the day the shift began, but a request for it can carry the date of the next day:
    // on the day before or after, the clock times must meet on the same real night
    const near=x=>{const n=diffD(d,x.d)*1440;if(Math.abs(n)!==1440)return false;
      return x.i!=null&&x.o!=null?Math.min(o,x.o+n)-Math.max(i,x.i+n)>0:(n>0&&i>=1440&&x.k!=='air'&&Math.abs((+x.m||0)-(o-i))<=2);};
    const m=o-i,hit=x=>[-1440,0,1440].some(k=>Math.min(o,x.o+k)-Math.max(i,x.i+k)>0);
    return Object.values(SP().xt).some(x=>x.k!=='back'&&(x.d===d?(x.i!=null&&x.o!=null?hit(x):(x.k!=='air'&&Math.abs((+x.m||0)-m)<=2)):near(x)));
  }
  function unclaimed(mk,withIg){
    const S=SP(),out=[],add=(id,d,kind,i,o)=>{if(o-i<grace()||covered(d,i,o)||(!withIg&&S.ig[id]))return;out.push({id:id,d:d,kind:kind,i:i,o:o,m:o-i,deep:bandsOf([{i:i,o:o}]).deep});};
    fpDays(mk).forEach(d=>{const rs=fpRows(d);rs.forEach((f,n)=>{if(f.chk||f.st==='out'||f.st==='abs')return;
      // two pieces that touch: the time between them belongs to the piece it was worked in, once
      if(f.i!=null&&f.o!=null){const pv=rs[n-1],nx=rs[n+1];
        if(f.i<f.a)add(f.id+'_in',d,'unIn',Math.max(f.i,pv&&pv.o!=null?pv.o:-1e9),f.a);
        if(f.o>f.b)add(f.id+'_out',d,'unOut',f.b,Math.min(f.o,nx&&nx.i!=null?nx.i:1e9));}});});
    poDays(mk).forEach(([d,ts])=>{for(let k=0;k+1<ts.length;k+=2)add(d+'_'+ts[k]+'_'+ts[k+1],d,'unOff',ts[k],ts[k+1]);});
    return out.sort((a,b)=>a.d<b.d?-1:(a.d>b.d?1:a.i-b.i));
  }
  function poDays(mk){const by={};Object.values(SP().po).forEach(p=>{if(p.d.slice(0,7)===mk)(by[p.d]=by[p.d]||[]).push(toMin(p.t));});return Object.keys(by).sort().map(d=>[d,by[d].sort((a,b)=>a-b)]);}

  /* ---------- the company's figures, item by item, as of the day of the photo ---------- */
  function figures(mk){
    const c=WHSP.co(mk),b=SP().bal[mk];if(!b)return null;
    const at=b.at||today(),v=k=>b[k]!=null?toMin(b[k]):null,deepOf=d=>{const p=planOf(d);return p&&!p.off&&p.p&&kindOf(p)==='core'?bandsOf(p.p).deep:0;};
    let past=0,rest=0;monthDates(mk).forEach(d=>{if(d<at)past+=deepOf(d);else rest+=deepOf(d);});
    // a photo taken after the month ended already has all of it
    const airOt=c.xs.filter(x=>x.k==='air'&&x.st==='ok'&&x.to==='ot').reduce((n,x)=>n+(+x.m||0),0);
    const deep=past+c.deepX,rows=[['deep','bDeep',v('deep'),deep],['req','bReq',v('req'),c.req],['air','bAir',v('air'),c.air],['back','bBack',v('back'),c.xs.some(x=>x.k==='back')?c.back:null],['cov','bCov',v('cov'),null],['hand','bHand',v('hand'),c.hand||null]].filter(r=>r[2]!=null);
    const need=['cov','req','air','hand','back','left'].every(k=>v(k)!=null),sum=need?v('cov')+v('req')+v('air')+v('hand')-v('back'):null;
    const left=v('left')!=null?v('left'):c.left,ot=v('ot')||0;
    return {at:at,c:c,airOt:airOt,rows:rows,sum:sum,left:left,deepR:past,deepX:c.deepX,rest:rest,expA:(v('deep')!=null?v('deep'):deep)+rest+Math.max(0,left)+ot,expB:deep+rest+Math.max(0,left)+ot};
  }

  /* ---------- what still needs a step ---------- */
  function steps(mk){
    const c=WHSP.co(mk),S=SP(),td=today(),out=[],put=(t,sv)=>out.push({t:t,sv:sv||'wait'});
    const sum=a=>hmm(a.reduce((n,x)=>n+(+x.m||0),0)),by=st=>c.xs.filter(x=>x.st===st&&x.k!=='back');
    [['todo','kTodo','no'],['wait','kWait','wait']].forEach(([st,k,sv])=>{const a=by(st);if(a.length)put(s(k,{n:a.length,h:sum(a)}),sv);});
    const fd=fpDays(mk),R=monthDates(mk).filter(d=>d<td&&planOf(d)&&!planOf(d).off&&(planOf(d).p||[]).length);
    const man=d=>(S.att[d]||{}).src==='man'||leaves[d];
    if(fd.length){
      const miss=R.filter(d=>d>=fd[0]&&d>=FP0&&!man(d)&&fpRows(d).length<planOf(d).p.length);if(miss.length)put(s('kMiss',{x:list(miss.map(dd))}));
      const diff=fd.filter(d=>{const p=planOf(d),rs=fpRows(d);if(!p)return false;if(p.off||!(p.p||[]).length)return true;return rs.some(f=>!p.p.some(q=>q.i%1440===f.a%1440&&q.o%1440===f.b%1440));});if(diff.length)put(s('kRost',{x:list(diff.map(dd))}));
      const chk=fd.filter(d=>!man(d)&&fpRows(d).some(f=>f.chk));if(chk.length)put(s('kChk',{x:list(chk.map(dd))}),'no');
      const pun=fd.filter(d=>d>=FP0&&d<td&&!man(d)&&fpRows(d).some(f=>f.st==='noin'||f.st==='noout'));if(pun.length)put(s('kPun',{x:list(pun.map(dd))}));
    }
    const unc=R.filter(d=>!realDay(d)&&!S.att[d]&&!leaves[d]);if(unc.length)put(s('kUnc',{n:unc.length,x:list(unc.map(dd))}));
    poDays(mk).forEach(([d,ts])=>{if(ts.length%2&&!S.ig[d+'_odd'])put(s('odd',{d:dd(d),t:t12(ts[ts.length-1])}));});
    return out;
  }
  function fresh(mk){
    const S=SP(),td=today(),end=lastD(mk),past=mk<td.slice(0,7),ds=monthDates(mk),pl=ds.filter(d=>planOf(d)),fd=fpDays(mk),b=S.bal[mk];
    const gap=(a,n)=>!a||diffD(a,past?end:td)>n,work=ds.filter(d=>planOf(d)&&!planOf(d).off),lw=work[work.length-1];
    return [['upR',pl[pl.length-1],!pl.length||pl[pl.length-1]<(past?end:td)],['upB',b?(b.at||null):null,!b||(past?!(b.at>=end):gap(b.at,7))],['upF',fd[fd.length-1]||null,!fd.length||(past?!(fd[fd.length-1]>=(lw||end)):gap(fd[fd.length-1],8))]];
  }

  /* ---------- screens ---------- */
  const sv=async()=>{await WHSP.save();K.render();try{renderDash();}catch(e){}try{renderAll();}catch(e){}};
  const rng=x=>t12(x.i)+' - '+t12(x.o);
  async function claim(x){
    const o={d:x.d,k:'req',i:x.i,o:x.o,m:x.m,st:'todo',to:x.deep===x.m?'ot':'bal',n:'',src:'me'};if(o.to==='bal'&&x.deep)o.dn=x.deep;
    SP().xt[K.xid()]=o;try{WHok();}catch(e){}await sv();
  }
  function unBox(mk){
    const box=h('div',{class:'xsec',id:'rvUn'},h('h3',{class:'dx-h',textContent:'⏳ '+s('unT')})),a=unclaimed(mk),ig=unclaimed(mk,true).length-a.length;
    if(!fpDays(mk).length&&!poDays(mk).length){box.append(h('div',{class:'sub',textContent:s('unNoFp')}));return box;}
    if(!a.length)box.append(h('div',{class:'sub ok',textContent:s('unNone')}));
    else{box.append(h('div',{class:'warn',textContent:s('unTot',{h:hmm(a.reduce((n,x)=>n+x.m,0))})+'. '+s('unQ')}));
      a.forEach(x=>box.append(h('div',{class:'spx xc',style:'cursor:default'},
        h('div',{class:'xhd'},h('span',{class:'xls'},chip(s(x.kind),'wait'),h('b',{textContent:hmm(x.m)})),h('span',{class:'xdt',textContent:dLbl(x.d)})),
        h('div',{class:'xn'},h('bdi',{textContent:rng(x)}),x.deep?' — '+s('unDn',{m:hmm(x.deep)}):''),
        h('div',{class:'row',style:'margin-top:6px'},h('button',{class:'pri',textContent:s('unAdd'),onclick:()=>claim(x)}),h('button',{textContent:s('unIg'),onclick:async()=>{SP().ig[x.id]=1;await sv();}})))));}
    if(ig)box.append(h('div',{class:'sub',style:'margin-top:6px'},s('unIgn',{n:ig})+' ',h('button',{textContent:s('unBack'),onclick:async()=>{unclaimed(mk,true).forEach(x=>{delete SP().ig[x.id];});await sv();}})));
    return box;
  }
  function figBox(mk){
    const box=h('div',{class:'xsec spdiff',id:'rvFig'},h('h3',{class:'dx-h',textContent:'🔍 '+s('cmT')})),f=figures(mk);
    if(!f){box.append(h('div',{class:'sub',textContent:s('cmNo')}));return box;}
    box.append(h('div',{class:'sub',textContent:s('cmAt',{d:dLbl(f.at)})}));
    const row=(l,a,b,note,cls)=>h('div',{class:'rvr'},h('div',{class:'row sp'},h('span',{textContent:l}),h('span',{class:'row',style:'gap:6px'},h('b',{class:'ltr',textContent:hmm(a)}),chip(b==null?s('cOnly'):(a===b?s('cOk')+' ✓':s('cApp')+' '+hmm(b)),b==null?'rev':(a===b?'ok':cls||'wait')))),note?h('div',{class:'sub',textContent:note}):'');
    f.rows.forEach(([k,l,a,b])=>{const n=[];if(k==='deep')n.push(s('cDeepN',{a:hmm(f.deepR),b:hmm(f.deepX)}));if(k==='air'&&f.airOt)n.push(s('cAirN',{h:hmm(f.airOt)}));if(b!=null&&a>b)n.push(s('cUp',{h:hmm(a-b)}));if(b!=null&&a<b)n.push(s('cDn',{h:hmm(b-a)}));box.append(row(K.s(l),a,b,n.join(' — '),a<b?'no':'wait'));});
    if(f.sum!=null)box.append(row(K.s('bLeft'),f.left,f.sum,s('cSum'),f.left<f.sum?'no':'wait'));
    const rate=hasPay()?m=>' = '+money(m/60*P.otRate):()=>'';
    if(mk>=today().slice(0,7)||f.at<lastD(mk))box.append(h('div',{class:'spt deep',style:'margin-top:10px'},h('small',{textContent:s('exT')}),h('b',{textContent:hmm(f.expA)}),h('span',{class:'sub',textContent:s('exA')+rate(f.expA)}),f.expB!==f.expA?h('span',{class:'sub',textContent:s('exB')+' '+hmm(f.expB)+rate(f.expB)}):'',h('span',{class:'sub',textContent:s('exS')})));
    return box;
  }
  const shut=async mk=>{const S=SP(),c=WHSP.co(mk);S.cl[mk]={at:today(),paid:c.paidMin,deep:c.deepPay,left:Math.max(0,c.leftPay)+c.ot,worked:c.worked,rate:+P.otRate||0};try{WHok();}catch(e){}await sv();};
  // what was received lives in money flow (WHOtGot), so the month close, the salary page and the cash flow show one figure
  const recOf=mk=>{const g=window.WHOtGot&&WHOtGot.get(mk),x=SP().cl[mk];return g!=null?g:(x&&x.rec!=null?x.rec:null);};
  const recSet=async(mk,v)=>{const x=SP().cl[mk],n=v===''?null:Math.max(0,+v||0);if(x){if(n==null)delete x.rec;else x.rec=n;await WHSP.save();}if(window.WHOtGot)await WHOtGot.set(mk,n);K.render();try{renderAll();}catch(e){}};
  const diffEl=(rec,due)=>{const df=+(rec-due).toFixed(3),z=Math.abs(df)<0.0015;return h('div',{class:z||df>0?'ok':'warn',textContent:z?s('clOk'):s(df<0?'clLess':'clMore',{v:money(Math.abs(df))})});};
  function recIn(mk,due){const r=recOf(mk),own=window.WHOtGot&&WHOtGot.own(mk),lock=r!=null&&!own&&WHOtGot&&WHOtGot.get(mk)!=null;
    return [h('div',{class:'fld',style:'margin-top:8px;max-width:260px'},h('label',{textContent:s('clR')}),priv&&r!=null?h('b',{textContent:money(r)}):h('input',{type:'number',step:'0.001',min:0,inputmode:'decimal',disabled:lock,value:r==null?'':r,onchange:e=>recSet(mk,e.target.value)})),r==null?'':diffEl(r,due)];}
  const wzS={};
  function wizBox(mk){
    if(today()<lastD(mk))return '';const S=SP(),x=S.cl[mk],w=wzS[mk]||(wzS[mk]={}),old=fresh(mk).filter(q=>q[2]||(q[0]==='upB'&&q[1]<lastD(mk))),n=steps(mk).length+unclaimed(mk).length;
    const done=[!!x||!old.length||!!w.a,!!x||!n||!!w.b,!!x,false],cur=done.indexOf(false),b=(k,fn,p)=>h('button',{type:'button',class:p?'pri':'',textContent:s(k),onclick:fn});
    const body=[()=>[h('div',{class:'sub',textContent:s('wz1n',{x:old.map(q=>s(q[0])).join(sep())})}),h('div',{class:'row',style:'margin-top:8px'},b('wz1b',()=>K.pick('o'),1),b('wzSk',()=>{w.a=1;K.render();}))],
      ()=>[h('div',{class:'sub',textContent:s('wz2n',{n:n})}),h('div',{class:'row',style:'margin-top:8px'},b('wz2b',()=>{const e=document.getElementById(unclaimed(mk).length?'rvUn':'rvSt');if(e)e.scrollIntoView({behavior:'smooth',block:'start'});},1),b('wzSk2',()=>{w.b=1;K.render();}))],
      ()=>[h('div',{class:'sub',textContent:s('wz3n',{h:hmm(WHSP.co(mk).paidMin)})}),h('div',{class:'row',style:'margin-top:8px'},h('button',{type:'button',class:'pri',textContent:s('clB',{m:K.monTxt(mk)}),onclick:ev=>cf2(ev.currentTarget,()=>shut(mk))}))],
      ()=>[h('div',{class:'sub',textContent:s('wz4n')}),h('div',{class:'row',style:'margin-top:8px'},b('wz4b',()=>WHOpenRep('sp',mk),1))]];
    return h('div',{class:'wz',id:'rvWz'},h('h3',{class:'dx-h',style:'margin:0',textContent:'🔒 '+s('wzT',{m:K.monTxt(mk)})}),h('div',{class:'sub',style:'margin:4px 0 8px',textContent:s('wzS')}),
      ['wz1','wz2','wz3','wz4'].map((k,i)=>h('div',{class:'wzR '+(done[i]?'ok':(i===cur?'now':'next'))},h('i',{textContent:done[i]?'✓':String(i+1)}),h('div',{},h('b',{textContent:s(k)}),i===cur?body[i]():''))));
  }
  // salary page: overtime owed for a finished month against what was received
  function otBox(mk){
    if(!hasPay()||mk>today().slice(0,7)||(mk===today().slice(0,7)&&today()<lastD(mk)))return null;
    const x=SP().cl[mk],due=x?x.paid/60*(x.rate||0):monthPay(mk).otPay,r=recOf(mk);if(!(due>0)&&r==null)return null;
    return h('div',{class:'otGot',id:'otGot'},h('div',{class:'sum'},h('b',{textContent:'⏱ '+s('clH')}),h('b',{class:'ot',textContent:money(due)})),recIn(mk,due));
  }
  function closeBox(mk){
    const S=SP(),box=h('div',{class:'xsec',id:'rvCl'},h('h3',{class:'dx-h',textContent:'🔒 '+s('clT')})),c=WHSP.co(mk),x=S.cl[mk],mt=K.monTxt(mk);
    if(!x){
      box.append(h('div',{class:'sub',textContent:s('clS')}));
      if(today()<lastD(mk)){box.append(h('div',{class:'sub',style:'margin-top:6px',textContent:s('clWait',{d:dLbl(lastD(mk))})}));return box;}
      const n=steps(mk).length+unclaimed(mk).length+fresh(mk).filter(q=>q[2]).length;if(n)box.append(h('div',{class:'warn',textContent:s('clBad',{n:n})}));
      box.append(h('button',{class:'pri',style:'margin-top:8px',textContent:s('clB',{m:mt}),onclick:ev=>cf2(ev.currentTarget,()=>shut(mk))}));
      return box;}
    const amt=x.paid/60*(x.rate||0),it=(l,v,u)=>h('div',{class:'spt'},h('small',{textContent:l}),h('b',{textContent:v}),u?h('span',{class:'sub',textContent:u}):'');
    box.append(h('div',{class:'sub ok',textContent:'✓ '+s('clD',{d:dLbl(x.at)})}),h('div',{class:'spg',style:'margin-top:8px'},it(s('clH'),hmm(x.paid),s('clDet',{a:hmm(x.deep),b:hmm(x.left)})),x.rate?it(s('clA'),money(amt)):'',it(s('clW'),hmm(x.worked))));
    if(c.paidMin!==x.paid)box.append(h('div',{class:'warn',textContent:s('clCh',{h:hmm(c.paidMin)})}));
    if(x.rate)box.append(...recIn(mk,amt));
    box.append(h('button',{style:'margin-top:8px',textContent:s('clOpen'),onclick:ev=>cf2(ev.currentTarget,async()=>{delete S.cl[mk];await sv();})}));
    return box;
  }
  function box(mk){
    const st=steps(mk),fr=fresh(mk);
    return h('div',{id:'rvBox'},h('h3',{class:'dx-h',style:'margin-top:14px',textContent:'✅ '+s('rvT',{m:K.monTxt(mk)})}),h('div',{class:'sub',textContent:s('rvS')}),wizBox(mk),
      h('div',{class:'rvup'},fr.map(([k,d,old])=>h('div',{class:'rvu'+(old?' old':'')},h('small',{textContent:s(k)}),h('b',{textContent:d?s('upTo',{d:dd(d)}):s('upNo')}),h('span',{class:'sub',textContent:old?'⚠ '+s('upOld'):'✓'})))),
      unBox(mk),
      h('div',{class:'xsec',id:'rvSt'},h('h3',{class:'dx-h',textContent:'📌 '+s('ckT')}),st.length?st.map(x=>h('div',{class:'rvr'},h('span',{textContent:(x.sv==='no'?'⚠ ':'• ')+x.t}))):h('div',{class:'sub ok',textContent:s('ckNone')})),
      figBox(mk),closeBox(mk));
  }
  /* own fingerprint rows, as the system's table shows them */
  let tOpen=false;
  function table(mk){
    const ds=fpDays(mk),po=poDays(mk),b=h('details',{class:'spwk',style:'margin-top:14px',id:'fpTab',ontoggle:e=>{tOpen=e.target.open;}});if(tOpen)b.open=true;
    let n=0,tot=0;const rows=[];
    const row=(d,sh,i,o,st,cls,w)=>h('div',{class:'fpr'},h('b',{textContent:dLbl(d)}),h('bdi',{textContent:sh}),h('span',{},h('small',{textContent:K.s('rcI')+' '}),h('bdi',{textContent:i})),h('span',{},h('small',{textContent:K.s('rcO')+' '}),h('bdi',{textContent:o})),chip(st,cls),h('b',{textContent:w}));
    ds.slice().reverse().forEach(d=>fpRows(d).slice().reverse().forEach(f=>{const w=f.i!=null&&f.o!=null?f.o-f.i:0;n++;tot+=w;
      rows.push([d,row(d,t12(f.a)+' - '+t12(f.b),f.i!=null?t12(f.i):'—',f.o!=null?t12(f.o):'—',s(f.st||'ok')+(f.chk?' ⚠':''),f.chk?'no':({ok:'ok',on:'bal',wait:'rev',out:'k'}[f.st]||'wait'),w?hmm(w):'—')]);}));
    po.slice().reverse().forEach(([d,ts])=>rows.push([d,row(d,s('fpOff'),t12(ts[0]),ts.length>1?t12(ts[ts.length-1]):'—',s('fpOff'),'wait',ts.length===2?hmm(ts[1]-ts[0]):'—')]));
    rows.sort((x,y)=>x[0]<y[0]?1:(x[0]>y[0]?-1:0));
    b.append(h('summary',{},h('b',{textContent:'🖐 '+s('fpT')+' '}),n?h('span',{class:'sub',textContent:'• '+s('fpTot',{n:n,h:hmm(tot)})}):''),h('div',{class:'sub',style:'margin:6px 0',textContent:rows.length?s('fpS'):s('fpNo')}),...rows.map(x=>x[1]));
    return b;
  }
  /* Home: only what needs attention now */
  function alerts(){
    const S=SP(),td=today(),mk=td.slice(0,7),pm=addM(mk,-1),out=[],go1=m=>()=>{K.month(m);go('sps');K.render();K.jump('rvBox');};
    const add=(ic,t,m)=>out.push(h('button',{type:'button',class:'rval',onclick:go1(m)},h('span',{textContent:ic}),h('span',{textContent:t}),h('b',{textContent:s('alGo')})));
    [pm,mk].forEach(m=>{if(S.cl[m])return;const u=unclaimed(m);if(u.length)add('⏳',s('alUn',{h:hmm(u.reduce((n,x)=>n+x.m,0))}),m);});
    if(S.bal[pm]&&!S.cl[pm])add('🔒',s('alCl',{m:K.monTxt(pm)}),pm);
    if(td===lastD(mk)&&!S.cl[mk])add('🔒',s('alLast'),mk);
    const last=Math.max(0,...S.img.map(x=>x.at||0));if(last){const n=Math.floor((Date.now()-last)/864e5);if(n>=8)add('📷',s('alUp',{n:n}),mk);}
    return out.length?h('div',{class:'rvals'},out):null;
  }
  // lines for the printed report
  function lines(mk){
    const x=SP().cl[mk],o=unclaimed(mk).map(u=>s('lnUn',{d:dd(u.d),h:hmm(u.m),t:rng(u)})).concat(steps(mk).filter(q=>q.t.indexOf('/')>=0).map(q=>q.t));
    if(x)o.unshift(s('lnCl',{d:dd(x.at),h:hmm(x.paid)}));return o;
  }
  const safe=(f,d)=>function(){try{return f.apply(this,arguments);}catch(e){console.error(e);return d();}};
  window.WHRev={otBox:safe(otBox,()=>null),box:safe(box,()=>h('div',{})),table:safe(table,()=>h('div',{})),alerts:safe(alerts,()=>null),lines:safe(lines,()=>[]),unclaimed:unclaimed,figures:figures,steps:steps,fresh:fresh};
  try{K.render();}catch(e){}
})();
