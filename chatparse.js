/* Mohamed System: understands what he types or says to the assistant (chat.js). Key words and numbers only: nothing is sent anywhere.
   Pure, works in node: ChatParse.parse(text, ctx) -> list of entries / questions. ctx = {today, ob, acc, debts, goals, learn, rate}. */
(function(root,make){if(typeof module==='object'&&module.exports)module.exports=make();else root.ChatParse=make();})(typeof self!=='undefined'?self:this,function(){
  const norm=x=>String(x==null?'':x).toLowerCase().replace(/[\u064b-\u065f\u0670\u0640\u200e\u200f]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/گ/g,'ك')
    .replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g,'.');
  const r3=v=>Math.round(v*1000)/1000,p2=n=>String(n).padStart(2,'0');
  const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),at=x=>new Date(x+'T12:00:00');
  const addD=(x,n)=>{const d=at(x);d.setDate(d.getDate()+n);return iso(d);};
  const addM=(m,n)=>{const d=new Date(+m.slice(0,4),+m.slice(5,7)-1+n,1);return d.getFullYear()+'-'+p2(d.getMonth()+1);};
  const dim=m=>new Date(+m.slice(0,4),+m.slice(5,7),0).getDate();

  /* ---------- numbers ---------- */
  const U={};const put=(v,s)=>s.split(' ').forEach(w=>{U[w]=v;});
  put(1,'واحد واحده one');put(2,'اتنين اثنين تنين two');put(3,'تلاته ثلاثه تلات ثلاث three');put(4,'اربعه اربع four');put(5,'خمسه خمس five');put(6,'سته ست six');put(7,'سبعه سبع seven');put(8,'تمانيه ثمانيه تمنيه تمن تمان ثمان eight');put(9,'تسعه تسع nine');
  put(10,'عشره عشر ten');put(11,'حداشر احداشر');put(12,'اتناشر اطناشر اثناشر');put(13,'تلتاشر تلاتاشر تلطاشر');put(14,'اربعتاشر اربعطاشر');put(15,'خمستاشر خمسطاشر');put(16,'ستاشر سطاشر');put(17,'سبعتاشر سبعطاشر');put(18,'تمنتاشر تمنطاشر');put(19,'تسعتاشر تسعطاشر');
  put(20,'عشرين twenty');put(30,'تلاتين ثلاثين thirty');put(40,'اربعين forty');put(50,'خمسين fifty');put(60,'ستين');put(70,'سبعين');put(80,'تمانين ثمانين');put(90,'تسعين');
  put(100,'ميه مايه مييه ميت مايت');put(200,'ميتين مايتين ميتان');put(300,'تلتميه تلاتميه ثلاثمايه ثلثمايه تلتمايه');put(400,'ربعميه اربعميه اربعمايه ربعمايه');put(500,'خمسميه خمسمايه');put(600,'ستميه ستمايه');put(700,'سبعميه سبعمايه');put(800,'تمنميه ثمانميه تمنمايه ثمانمايه');put(900,'تسعميه تسعمايه');put(1000,'الف');put(2000,'الفين');
  // short words that are also ordinary words: a number only with a currency or a multiplier after them
  const SHY='واحد واحده ست سبع تسع عشر خمس اربع تمن one'.split(' ');
  const OMR=/^(ريال|ريالات|ريالا|رع|ر\.ع\.?|عماني|omr|rial|rials|riyal|riyals)$/,EGP=/^(جنيه|جنيهات|جنيها|ج\.م\.?|جم|مصري|egp|pound|pounds)$/,BZ=/^(بيسه|بيسات|بيزه|baisa|baiza)$/;
  const isCur=w=>OMR.test(w)||EGP.test(w)||BZ.test(w)||w==='ريالين'||w==='جنيهين',MUL=/^(الف|الاف|تلاف|ميه|مايه|thousand)$/;
  const num=w=>/^\d+(\.\d+)?$/.test(w)?+w:null,un=w=>w.length>2&&w[0]==='و'?w.slice(1):w;
  // words of the text: o = as he wrote it, n = simplified
  function words(text){
    const t=String(text||'').replace(/(\d)[,٬](?=\d{3}(\D|$))/g,'$1').replace(/([٠-٩])[٬,](?=[٠-٩]{3})/g,'$1').replace(/([0-9٠-٩])\s*ر\.\s?ع\.?/g,'$1 ريال ').replace(/([0-9٠-٩])\s*ج\.\s?م\.?/g,'$1 جنيه ');
    const out=[];(t.match(/[0-9٠-٩۰-۹]+([.٫:\/-][0-9٠-٩۰-۹]+)*|[؟?،,\n;؛]|[^\s0-9٠-٩۰-۹؟?،,;؛!()"«»]+/g)||[]).forEach(w=>{
      let o=w.replace(/^[.:\-]+|[.:\-]+$/g,'');if(w==='\n')o='،';if(!o)return;let n=norm(o);if(n==='ر'||n==='ج'){const p=out[out.length-1];if(p&&num(p.n)!=null)n=n==='ر'?'ريال':'جنيه';}
      if(/^[,;؛]$/.test(n))n='،';if(n==='?')n='؟';out.push({o:o,n:n});});
    return out;
  }
  // replaces number words by figures: {v, cur, tok:[...]} ; every amount becomes one item
  function amounts(W){
    const out=[];let i=0;const figs=W.filter(w=>!w.x&&(num(w.n)!=null||num(un(w.n))!=null)).length;
    const wv=(k,first)=>{const w=W[k]&&!W[k].x?W[k].n:null;if(w==null)return null;const b=first?w:un(w);if(U[b]==null)return null;
      // "ميه" is water as well as a hundred
      if(first&&w==='ميه'&&!isCur(W[k+1]?W[k+1].n:'')&&(figs||(W[k-1]&&/^(علي|ازازه|ازايز|كرتونه)$/.test(W[k-1].n))))return null;
      if(first&&SHY.indexOf(b)>=0){const nx=W[k+1]?W[k+1].n:'';if(!isCur(nx)&&!MUL.test(nx)&&!/^و(عشرين|تلاتين|ثلاثين|اربعين|خمسين|ستين|سبعين|تمانين|ثمانين|تسعين)$/.test(nx)&&nx!=='ونص')return null;}
      return U[b];};
    while(i<W.length){
      const w=W[i];if(w.x){out.push(w);i++;continue;}
      const a0=i;let v=num(w.n),dig=v!=null,j=i+1,lead='';
      if(v==null&&w.n.length>1&&w.n[0]==='و'&&num(w.n.slice(1))!=null){v=num(w.n.slice(1));dig=true;lead='و';}
      if(v==null){let f=wv(i,true);if(f==null&&w.n[0]==='و'&&U[un(w.n)]!=null&&SHY.indexOf(un(w.n))<0){f=U[un(w.n)];lead='و';}if(f==null&&w.n[0]==='ب'&&w.n.length>3){const b=w.n.slice(1);if(U[b]!=null){f=U[b];lead='ب';}}v=f;}
      if(v==null){
        if(w.n==='ريالين'||w.n==='جنيهين'||w.n==='الريالين'){v=2;const c=w.n[0]==='ج'?'eg':'om';out.push({v:tail(2,c),cur:c,a:a0});continue;}
        const nx=W[i+1]?W[i+1].n:'',f=w.n==='نص'||w.n==='نصف'||w.n==='half'?0.5:w.n==='ربع'?0.25:null;
        if(f!=null&&isCur(nx)){out.push({v:BZ.test(nx)?r3(f/1000):f,cur:EGP.test(nx)?'eg':'om',a:a0});i+=2;continue;}
        // "a rial" with no figure
        if(/^[وب]?(ريال|جنيه)$/.test(w.n)&&a0>0){const c=/جنيه$/.test(w.n)?'eg':'om';i++;out.push({v:tail(1,c),cur:c,a:a0,lead:/^[وب]/.test(w.n)?w.n[0]:''});continue;}
        out.push(w);i++;continue;
      }
      // thousands after a figure, then the smaller parts: الف وميتين وخمسين
      const scale=x=>{while(W[j]&&/^(الف|الاف|تلاف|thousand)$/.test(W[j].n)&&x<1000){x*=1000;j++;}if(x<10&&x>=3&&W[j]&&/^(ميه|مايه)$/.test(W[j].n)){x*=100;j++;}return x;};
      let big=scale(v),last=big;const multi=big!==v;
      if(!dig||multi)for(;;){
        const k=W[j];if(!k||k.x||k.n[0]!=='و'||U[un(k.n)]==null)break;let nv=U[un(k.n)];const jj=j;j++;nv=nv<1000?scale(nv):nv;
        const low=last%10||last,ok=(last>=1000&&nv<1000)||(last>=100&&last<1000&&nv<100)||(last<10&&nv>=20&&nv<100);
        if(!ok){j=jj;break;}big+=nv;last=last<10?nv:(nv<last?nv:last);if(last<100&&nv>=20)break;
      }
      let fr=0;const half=k=>k==='ونص'||k==='ونصف'?0.5:k==='وربع'?0.25:0;
      if(W[j]&&half(W[j].n)){fr=half(W[j].n);if(big>=1000&&big%1000===0)fr*=1000;j++;}
      else if(W[j]&&W[j].n==='الا'&&W[j+1]&&W[j+1].n==='ربع'){fr=-0.25;j+=2;}
      big+=fr;let cur='';i=j;
      if(W[i]&&isCur(W[i].n)){const c=W[i].n;i++;if(BZ.test(c)){big=big/1000;cur='om';}else{cur=EGP.test(c)?'eg':'om';big=tail(big,cur);}if(W[i]&&(W[i].n==='عماني'||W[i].n==='مصري'))i++;}
      out.push({v:r3(big),cur:cur,a:a0,lead:lead});
    }
    // after the currency: "5 ريال ونص", "5 ريال و200 بيسه"
    function tail(x,c){
      const k=W[i]?W[i].n:'';if(/^(ريالين|جنيهين|الريالين)$/.test(k))i++;
      const q=W[i]?W[i].n:'';if(q==='عماني'||q==='مصري')i++;
      const z=W[i]?W[i].n:'';
      if(z==='ونص'||z==='ونصف'){i++;return x+0.5;}if(z==='وربع'){i++;return x+0.25;}
      if(c==='om'&&z[0]==='و'){const b=un(z),n1=z==='و'?null:(num(b)!=null?num(b):U[b]),nx=W[i+1]?W[i+1].n:'';if(n1!=null&&BZ.test(nx)){i+=2;return r3(x+n1/1000);}
        if(z==='و'&&W[i+1]&&num(W[i+1].n)!=null&&W[i+2]&&BZ.test(W[i+2].n)){const r=x+num(W[i+1].n)/1000;i+=3;return r3(r);}}
      return x;
    }
    return out;
  }

  /* ---------- dates: the words are taken out, so "يوم 5" is never an amount ---------- */
  const WD={'الحد':0,'الاحد':0,'حد':0,'الاتنين':1,'الاثنين':1,'التلات':2,'الثلاثاء':2,'التلاتاء':2,'الاربع':3,'الاربعاء':3,'الخميس':4,'الجمعه':5,'السبت':6,sunday:0,monday:1,tuesday:2,wednesday:3,thursday:4,friday:5,saturday:6};
  const MN={'يناير':1,'فبراير':2,'مارس':3,'ابريل':4,'مايو':5,'يونيو':6,'يونيه':6,'يوليو':7,'يوليه':7,'اغسطس':8,'سبتمبر':9,'اكتوبر':10,'نوفمبر':11,'ديسمبر':12,january:1,february:2,march:3,april:4,june:6,july:7,august:8,september:9,october:10,november:11,december:12};
  function dates(W,td,fut){
    const o={d:null,m:null,range:null,tm:null},kill=(i,n)=>{for(let k=i;k<i+n;k++)if(W[k]){W[k].x=1;if(k===i&&o.d)W[k].dt=o.d;}},N=i=>W[i]&&!W[i].x?W[i].n:'',cm=td.slice(0,7);
    const mon=n=>{const y=+td.slice(0,4);let m=y+'-'+p2(n);if(!fut&&m>cm)m=(y-1)+'-'+p2(n);if(fut&&m<cm)m=(y+1)+'-'+p2(n);return m;};
    const day=(m,n)=>m+'-'+p2(Math.min(n,dim(m)));
    for(let i=0;i<W.length;i++){const w=N(i),b=un(w);if(!w)continue;let x;
      if(/^(اول|اولت)$/.test(w)&&/^(امبارح|امس)$/.test(N(i+1))){o.d=addD(td,-2);o.range='day';kill(i,2);}
      else if(/^(امبارح|امس|yesterday)$/.test(b)){o.d=addD(td,-1);o.range='day';kill(i,1);}
      else if(/^(النهارده|النهاردا|انهارده|انهاردا|نهارده|today)$/.test(b)||(w==='اليوم')){o.d=td;o.range='day';kill(i,1);}
      else if((/^(بكره|بكرا|tomorrow)$/.test(b)||(fut&&b==='غدا'))){const af=/^بعد$/.test(N(i-1));o.d=addD(td,af?2:1);o.range='day';kill(af?i-1:i,af?2:1);}
      else if(/^(الاسبوع|week)$/.test(b)){o.range='week';o.wk=/^(اللي|الي|الماضي|السابق)$/.test(N(i+1))&&N(i+1)!==''?-1:(N(i-1)==='last'?-1:0);kill(i,1+(o.wk&&N(i+1)?(/^(اللي|الي)$/.test(N(i+1))?2:1):(/^(ده|دا|دي)$/.test(N(i+1))?1:0)));}
      else if(/^(السنه|سنه|العام|year)$/.test(b)){o.range='year';kill(i,1+(/^(دي|ده)$/.test(N(i+1))?1:0));}
      else if(/^(الشهر|month)$/.test(b)){const nx=N(i+1);o.range='month';if(/^(اللي|الي)$/.test(nx)&&/^(فات|عدي|قبله)$/.test(N(i+2))){o.m=addM(cm,-1);kill(i,3);}else if(/^(الماضي|السابق)$/.test(nx)){o.m=addM(cm,-1);kill(i,2);}else if(N(i-1)==='last'){o.m=addM(cm,-1);kill(i-1,2);}
        else if(/^(الجاي|القادم)$/.test(nx)||(/^(اللي|الي)$/.test(nx)&&N(i+2)==='جاي')){o.m=addM(cm,1);kill(i,nx[1]==='ل'&&nx.length<5?3:2);}else{o.m=cm;kill(i,1+(/^(ده|دا|دي|الحالي)$/.test(nx)?1:0));}}
      else if(/^(شهر|لشهر|بتاع)$/.test(b)&&(MN[N(i+1)]||(b!=='بتاع'&&/^\d{1,2}$/.test(N(i+1))&&+N(i+1)>=1&&+N(i+1)<=12))){o.m=mon(MN[N(i+1)]||+N(i+1));o.range=o.range||'month';kill(i,2);}
      else if(/^(الساعه|ساعه)$/.test(b)&&/^\d{1,2}(:\d{2})?$/.test(N(i+1))||(/^(الساعه)$/.test(b)&&U[N(i+1)]!=null&&U[N(i+1)]<=12)){
        const q=N(i+1).split(':');let hh=U[q[0]]!=null?U[q[0]]:+q[0],mm=+q[1]||0,n=2;const h0=N(i+2);if(h0==='ونص'){mm=30;n++;}else if(h0==='وربع'){mm=15;n++;}
        const ap=N(i+n);if(/^(مساء|بالليل|بليل|الليل|العصر|المغرب|العشا|الضهر|الظهر|م|pm)$/.test(ap)){if(hh<12&&!(hh>=1&&hh<=4&&/ليل/.test(ap)))hh+=12;n++;}else if(/^(الصبح|صباحا|الفجر|ص|am)$/.test(ap)){if(hh===12)hh=0;n++;}else if(hh>=1&&hh<=6&&!q[1])hh+=12;
        if(hh<24&&mm<60)o.tm=hh*60+mm;kill(i,n);}
      else if((x=/^(\d{1,2})[\/-](\d{1,2})([\/-](\d{2,4}))?$/.exec(b))&&+x[1]>=1&&+x[1]<=31&&+x[2]>=1&&+x[2]<=12){const m=x[4]?(x[4].length===2?'20':'')+x[4]+'-'+p2(+x[2]):mon(+x[2]);o.d=day(m,+x[1]);o.range='day';kill(i,1);if(/^(يوم|بتاريخ|في)$/.test(N(i-1)))kill(i-1,1);}
      else if(/^(يوم|بتاريخ)$/.test(b)){const n=N(i+1),f=n.replace(/^و/,'');
        if(WD[f]!=null){let k=at(td).getDay()-WD[f];if(fut){k=-k;if(k<=0)k+=7;o.d=addD(td,k);}else{if(k<0)k+=7;o.d=addD(td,-k);}o.range='day';kill(i,2);if(/^(اللي|الي)$/.test(N(i+2))&&N(i+3)==='فات')kill(i+2,2);}
        else if(/^\d{1,2}$/.test(f)&&+f>=1&&+f<=31&&!isCur(N(i+2))){let m=cm,k=2;const a=N(i+2);if(MN[a]){m=mon(MN[a]);k=3;}else if(a==='شهر'&&/^\d{1,2}$/.test(N(i+3))){m=mon(+N(i+3));k=4;}else if(!fut&&+f>+td.slice(8))m=addM(cm,-1);else if(fut&&+f<+td.slice(8))m=addM(cm,1);o.d=day(m,+f);o.range='day';kill(i,k);}}
      else if(/^\d{1,2}$/.test(b)&&MN[N(i+1)]&&+b>=1&&+b<=31){o.d=day(mon(MN[N(i+1)]),+b);o.range='day';kill(i,2);}
      else if(MN[w.replace(/^[لب]/,'')]&&w.length>3||MN[w]){const k=MN[w]||MN[w.replace(/^[لب]/,'')];o.m=mon(k);o.range=o.range||'month';kill(i,1);}
      else if(WD[w]!=null&&w.length>4&&/^ال/.test(w)&&!/^(الاربع)$/.test(w)){let k=at(td).getDay()-WD[w];if(fut){k=-k;if(k<=0)k+=7;o.d=addD(td,k);}else{if(k<0)k+=7;o.d=addD(td,-k);}o.range='day';kill(i,1);}
    }
    return o;
  }

  /* ---------- what it was spent on ---------- */
  const CAT={
    food:'ميه اكل الاكل غدا عشا فطار فطور غداء عشاء مطعم سوبرماركت ماركت بقاله بقال خضار فاكهه لحمه فراخ عيش خبز مياه ميه_شرب قهوه شاي كافيه كوفي ساندوتش شاورما بيتزا برجر عصير لبن جبنه حلويات طلبات طلابات هايبر لولو كارفور food lunch dinner breakfast coffee groceries restaurant supermarket',
    transport:'تاكسي تكسي مواصلات بنزين وقود بترول باص اتوبيس اوبر اوتاكسي انتاكسي موقف باركنج مشوار سواق غسيل_عربيه taxi petrol fuel bus uber parking transport',
    shopping:'هدوم ملابس لبس جزمه حذاء شنطه تسوق شوبينج قميص بنطلون تيشيرت ساعه_يد امازون نون شي_ان سماعه شاحن جراب موبايل clothes shoes shopping amazon',
    bills:'فاتوره فواتير كهربا كهرباء نت انترنت رصيد شحن اوريدو عمانتل فودافون اشتراك باقه غاز bill bills internet electricity recharge subscription',
    health:'دوا دواء ادويه علاج دكتور صيدليه مستشفي كشف تحاليل اسنان عياده medicine doctor pharmacy hospital clinic',
    fun:'خروجه فسحه سينما لعبه العاب سفريه رحله بلايستيشن نتفليكس جيم cinema game gym netflix trip',
    other:'حلاق حلاقه هديه صدقه تبرع مغسله مكوي سجاير barber gift'};
  const CW={};Object.keys(CAT).forEach(c=>CAT[c].split(' ').forEach(w=>{CW[w]=c;}));
  // the category's own names: "كام على الأكل" is the whole category, "كام على البنزين" only that word
  const OWN={food:/^(ال)?اكل$|^food$/,transport:/^(ال)?(مواصلات|نقل)$|^transport$/,shopping:/^(ال)?(تسوق|شوبينج)$|^shopping$/,bills:/^(ال)?(فواتير|فاتوره)$|^bills?$/,health:/^(ال)?(صحه|علاج)$|^health$/,fun:/^(ال)?(ترفيه|خروج|خروجات)$|^fun$/,other:/^(غيره|اخري)$|^other$/};
  const strip=w=>{let x=w;const a=[x];if(x[0]==='و'&&x.length>3)a.push(x=x.slice(1));if(/^(بال|كال|فال|لل)/.test(x))a.push(x.replace(/^(بال|كال|فال|لل)/,''));if(/^ال/.test(x)&&x.length>4)a.push(x.slice(2));if(/^[بلف]/.test(x)&&x.length>3)a.push(x.slice(1));return a;};
  const catOf=(w,learn)=>{for(const x of strip(w)){if(learn&&learn[x])return learn[x];if(CW[x])return CW[x];for(const c in OWN)if(OWN[c].test(x))return c;}return '';};

  /* ---------- the kind of sentence ---------- */
  const has=(s,re)=>re.test(' '+s+' ');
  const W1=x=>new RegExp('\\s(?:و|ف)?(?:'+x+')(?=\\s)');
  const V={
    spent:W1('صرفت|اشتريت|شريت|جبت|دافع|صارف|اتصرف|حاسبت|spent|bought|مصروف|شحنت|صرفنا|كلت|اتغديت|اتعشيت|فطرت'),
    pay:W1('دفعت|سددت|مدفوع|اتدفع|اتدفعت|خلصت|دفعنا|علم|علملي|paid'),
    got:W1('استلمت|قبضت|نزل|نزلي|نزللي|نزلت|نزلتلي|وصلني|وصلتني|جالي|جاتلي|جاني|اخدت|خدت|اتحولي|دخلي|كسبت|received|got'),
    send:W1('حولت|بعت|بعتت|ارسلت|رسلت|حولنا|sent|transferred'),
    lend:W1('سلفت|سلفته|سلفتها|استلف|اداينت|lent'),
    borrow:W1('استلفت|سلفني|سلفتني|تسلفت|اتسلفت|borrowed'),
    back:W1('رجعلي|رجعلى|رجعتلي|ردلي|ردتلي|سددلي|سددتلي|دفعلي'),
    give:W1('رجعت|رديت|وفيت|رجعتله|رجعتلها'),
    save:W1('حوشت|وفرت|ادخرت|شيلت|حطيت|saved'),
    task:W1('فكرني|ذكرني|فكريني|مهمه|ضيف مهمه|remind'),
    cus:/\s(?:و|لل|ل|ب|ف)?(?:ال)?عهد[هة]?(?=\s)|petty cash/
  };
  const K={sal:/\s(?:ال|لل|ب|و)*(?:راتب|مرتب|معاش|قبض|راتبي|مرتبي|salary)(?=\s)/,ot:/\s(?:ال|لل|و|ب)*(?:اوفر ?تايم|اوفر|اوفرتايم|overtime)(?=\s)/,com:/\s(?:ال|لل|و|ب)*(?:عموله|عمولات|عمولتي|عمولاتي|كوميشن|commissions?)(?=\s)/,bonus:/\s(?:ال)?(?:مكافاه|بونص|حافز|bonus)(?=\s)/,gift:/\s(?:ال)?(?:هديه|عيديه|gift)(?=\s)/};
  const ASK=/\s(?:ازاي|كيف|كام|بكام|قد ايه|اد ايه|how much|how many|فين|امتي|when|ايه|إيه|what|مين|who)(?=\s)|؟/;
  const ASK0=/^\s(?:فاضل|فاضلي|باقي|الباقي|رصيد|رصيدي|وريني|اعرض|هات|قولي|قوللي|اخر|ملخص|show|list|عليا|ليا)(?=\s)/;
  const EGW=/\s(?:ل|الي |علي |to )?(?:مصر|مراتي|مراتى|زوجتي|الاهل|اهلي|امي|ماما|ابويا|بابا|والدتي|والدي|حماتي|اخويا|اختي|egypt|family|wife)(?=\s)/;
  const STOP='على علي في من عن الى الي ب ل و يا ده دي دا كمان بس كده يعني ان اني انا انه انها بقي لو سمحت ممكن سجل سجلي سجللي اكتب اكتبلي ضيف ضيفلي حط حطلي عايز عاوز اسجل اني كنت قد كل مبلغ فلوس حاجه حاجات الشهر اللي a an the on for of to from my i and it'.split(' ').map(norm);
  const VERB='صرفت اشتريت شريت جبت دافع صارف اتصرف حاسبت مصروف دفعت سددت مدفوع اتدفع اتدفعت خلصت علم علملي استلمت قبضت نزل نزلي نزللي نزلت وصلني جالي جاني اخدت خدت كسبت حولت بعت بعتت ارسلت سلفت استلفت سلفني سلف سلفه رجعلي رجعت رديت سددلي حوشت وفرت ادخرت شيلت حطيت فكرني ذكرني مهمه spent bought paid received got sent lent borrowed saved remind صرفنا دفعنا شحنت كلت'.split(' ');

  // the words that are left after the amount, the date and the verbs: what the entry was for
  function rest(W){return W.filter(w=>w.n&&!w.x&&w.v==null&&w.n!=='،'&&w.n!=='؟'&&STOP.indexOf(w.n)<0&&VERB.indexOf(w.n)<0&&VERB.indexOf(un(w.n))<0&&!isCur(w.n));}
  const tidy=x=>x.replace(/^(علشان|عشان|على|علي)\s+/,'').trim();
  const noteOf=W=>{const a=rest(W);return tidy(a.map((w,i)=>{let o=w.o;if(i===0||true)o=o.replace(/^و(?=ال)/,'');if(i===0)o=o.replace(/^(?:بال|فال)(?=.{3,})/,'ال').replace(/^لل(?=.{3,})/,'ال');return o;}).join(' ')).slice(0,80);};
  const GEN='قسط القسط التزام الالتزام شهر شهري فاتوره الفاتوره'.split(' ');
  const keys=x=>norm(x).split(/[^0-9a-z\u0621-\u064a.]+/).map(w=>w.replace(/^(?:ال|لل|بال|وال)/,'')).filter(w=>w.length>1&&STOP.indexOf(w)<0);
  // entries whose name shares a word with the text, best first
  function match(W,list,name){
    const T=rest(W).map(w=>strip(w.n).concat([w.n]).map(x=>x.replace(/^ال/,'')));
    return (list||[]).map(x=>{let sc=0;keys(name(x)).forEach(k=>{if(T.some(a=>a.some(b=>b===k||(k.length>3&&b.length>3&&(b.indexOf(k)===0||k.indexOf(b)===0)))))sc+=GEN.indexOf(k)>=0?0.4:1;});return {x:x,sc:sc};}).filter(r=>r.sc>0).sort((a,b)=>b.sc-a.sc);
  }
  const best=(W,list,name)=>{const r=match(W,list,name);return r.length?r.filter(x=>x.sc===r[0].sc).map(x=>x.x):[];};

  function one(W,ctx,inh,D0){
    const S=' '+W.filter(w=>w.n&&!w.x).map(w=>w.n).join(' ')+' ',td=ctx.today,A=W.filter(w=>w.v!=null),a=A[0]||null;
    const D=D0,past=!D.d&&D.m&&D.m<td.slice(0,7)?D.m+'-'+p2(dim(D.m)):'',e={amt:a?a.v:null,cur:a?a.cur:'',date:D.d&&D.d<=td?D.d:td,dated:!!D.d,note:noteOf(W)};
    const ac=best(W.filter(w=>w.v==null),ctx.acc,x=>x.name);if(ac.length===1)e.acc=ac[0].id;
    const is=k=>V[k].test(S)||inh===k;
    const verb=Object.keys(V).find(k=>V[k].test(S))||'';
    const person=()=>tidy(rest(W).filter(w=>!/^(سلف|سلفه|دين|الدين|فلوس)$/.test(w.n)).map((w,i)=>i?w.o:w.o.replace(/^ل(?=.{3,})/,'')).join(' ')).slice(0,60);
    if(V.cus.test(S)||/\sالشركه(?=\s).*\s(?:رجعت|رجعتلي|ردت|ردتلي)(?=\s)|\s(?:رجعت|رجعتلي|ردت|ردتلي) الشركه(?=\s)/.test(S)){
      const back=/\s(?:الشركه|رجع|رجعت|رجعلي|رجعتلي|استلمت|نزل|جالي|back)(?=\s)/.test(S)&&!/\sسلمت(?=\s)/.test(S);
      return Object.assign(e,{t:'cus',back:back,given:/\s(?:سلمت|سلمته|سلمتها|handed)(?=\s)/.test(S),note:tidy(rest(W).filter(w=>!/عهد|^(سلمت|سلمته|سلمتها|الشركه|للشركه|فاتوره|رجع)$/.test(w.n)).map(w=>w.o).join(' '))});
    }
    if(V.borrow.test(S))return Object.assign(e,{t:'debt',dir:'they',who:person(),note:''});
    if(V.lend.test(S)||/\sاديت .*سلف/.test(S))return Object.assign(e,{t:'debt',dir:'me',who:person().replace(/ مني$/,''),note:''});
    if(V.back.test(S)&&!/راتب|مرتب/.test(S)){const d=best(W,(ctx.debts||[]).filter(x=>x.dir==='me'),x=>x.who);return Object.assign(e,{t:'debtpay',dir:'me',who:person(),list:d.length?d:(ctx.debts||[]).filter(x=>x.dir==='me')});}
    if(V.give.test(S)||V.pay.test(S)){const d=best(W,(ctx.debts||[]).filter(x=>x.dir==='they'),x=>x.who);if(d.length||V.give.test(S)||/\s(?:ال|من )?(?:دين|سلفه)(?=\s)/.test(S))return Object.assign(e,{t:'debtpay',dir:'they',who:person(),list:d.length?d:(ctx.debts||[]).filter(x=>x.dir==='they')});}
    if(is('save')&&!is('spent')){const g=best(W,ctx.goals,x=>x.title);return Object.assign(e,{t:'goal',list:g.length?g:(ctx.goals||[])});}
    if(is('send')){
      const ac2=match(W,ctx.acc,x=>x.name);
      if(ac2.length>1&&!EGW.test(S)){const pos=x=>{const k=keys(x.name)[0];return W.findIndex(w=>w.n&&w.n.indexOf(k)>=0);},p=ac2.slice(0,2).map(z=>z.x).sort((x,y)=>pos(x)-pos(y));return Object.assign(e,{t:'move',from:p[0].id,to:p[1].id,note:''});}
      if(EGW.test(S)){const m=EGW.exec(S)[0].trim(),w=W.find(z=>z.n&&(z.n===m||z.n===un(m)));let who=w?w.o.replace(/^ل(?=.{3,})/,''):'';if(/مصر|egypt/i.test(norm(who)))who='';return Object.assign(e,{t:'eg',who:who,note:''});}
      return Object.assign(e,{t:'pick',opts:['eg','spent']});
    }
    const ikind=K.ot.test(S)?'ot':K.com.test(S)?'com':K.sal.test(S)?'salary':K.bonus.test(S)?'bonus':K.gift.test(S)?'gift':'';
    const cw=W.filter(w=>w.n&&!w.x&&w.v==null&&w.n!=='،').map(w=>catOf(w.n,ctx.learn)).filter(Boolean),cat=cw.find(c=>c!=='bills')||cw[0]||'';
    if((is('got')&&(ikind||(!is('spent')&&!cat)))||(ikind&&/^(salary|ot|com|bonus)$/.test(ikind)&&!is('spent')&&!is('pay'))){
      // "قبضت" alone is the salary
      const cat=ikind||(/\sقبضت(?=\s)/.test(S)?'salary':'');const nt=rest(W).filter(w=>!/راتب|مرتب|معاش|^ال?قبض$|اوفر|تايم|عمول|مكاف|بونص|حافز|salary|overtime|commission|bonus/.test(w.n));
      return Object.assign(e,{t:'in',cat:cat,m:D.m||null,note:tidy(nt.map(w=>w.o).join(' ')).slice(0,80)});
    }
    const ob=best(W,ctx.ob,x=>x.title);
    if(ob.length){
      const near=x=>{if(e.amt==null)return true;const eg=x.eg>0&&(e.cur==='eg'||(!e.cur&&Math.abs(e.amt-x.eg)<Math.abs(e.amt-x.amt))),v=eg?x.eg:x.amt;return Math.abs(e.amt-v)<=v*0.15;};
      const nr=ob.filter(near);
      if(is('pay')&&nr.length)return Object.assign(e,{t:'ob',list:nr,m:D.m||null});
      if(is('pay'))return Object.assign(e,{t:'pick',opts:['ob','spent'],list:ob,cat:cat,m:D.m||null});
      if(is('spent')&&e.amt!=null&&nr.length&&!nr.every(x=>x.pd))return Object.assign(e,{t:'pick',opts:['spent','ob'],list:nr,cat:cat,m:D.m||null});
    }else if(is('pay')&&e.amt==null)return Object.assign(e,{t:'ob',list:[],m:D.m||null});
    if(is('spent')||is('pay')||(cat&&e.amt!=null))return Object.assign(e,past?{date:past,dated:true}:{},{t:'out',cat:cat||'',sure:!!cat});
    if(e.amt!=null)return Object.assign(e,{t:'pick',opts:['spent','in','ob'],list:[],cat:''});
    return {t:'none',verb:verb};
  }

  /* ---------- questions ---------- */
  function ask(W,S,D,ctx){
    const q={t:'ask',range:D.range||'month',d:D.d,m:D.m,wk:D.wk||0};
    const is=re=>re.test(S);
    if(is(/\s(?:ازاي|كيف|مساعده|ساعدني|بتعمل ايه|تعمل ايه|اعمل ايه|ادخل ايه|help|how do i|how to)(?=\s)/)){q.k='help';q.q=rest(W).map(w=>w.n).filter(w=>!/^(ازاي|كيف|اسجل|ادخل|اضيف|اعمل|ايه)$/.test(w)).join(' ');}
    else if(V.cus.test(S))q.k='cus';
    else if(is(/\s(?:ال)?(?:التزام|التزامات|التزاماتي|اقساط|اقساطي|obligations?)(?=\s)/))q.k='ob';
    else if(is(/\s(?:و)?(?:عليا|عليه|ليا|ال?ديون|ديوني|ال?سلف|الدين|debts?)(?=\s)/)&&!is(V.spent))q.k='debt';
    else if(is(K.ot)||is(/رصيد الساعات/))q.k='ot';
    else if(is(/\s(?:ال)?(?:شيفت|دوام|دوامي|شيفتي|شغلي|shift)(?=\s)/))q.k='shift';
    else if(is(/\s(?:ال)?(?:حوشت|ادخار|محوش|اهداف|هدف|الهدف|savings?)(?=\s)/))q.k='goal';
    else if(is(V.send)||(is(EGW)&&!is(V.spent)))q.k='eg';
    else if(is(/\s(?:اخر|last)\s/)&&is(/\s(?:حاجه|حاجات|مصروف|مصروفات|المصروفات|حركات|الحركات|صرفت|صرفتها|entries|expenses)(?=\s)/))q.k='last';
    else if(is(/\s(?:ال)?(?:ميزانيه|حد|budget)(?=\s)/))q.k='wb';
    else if(is(V.spent)||is(V.pay)||is(/\s(?:ال)?(?:مصروفات|مصاريف|مصروفاتي|مصاريفي|اصرف|بصرف|expenses|spend)(?=\s)/)){
      if(is(/\s(?:فاضل|باقي|اقدر اصرف|ينفع اصرف)(?=\s)/))q.k='wb';
      else{q.k='out';const w=rest(W).filter(x=>!/^(كام|بكام|ايه|مصروفات|المصروفات|مصاريف|المصاريف|قد|اد|اجمالي|مجموع|how|much|did|many|expenses|spend)$/.test(x.n)&&!/^(مصروفاتي|مصاريفي)$/.test(x.n));
        const g=w.map(x=>({w:x,c:catOf(x.n,ctx.learn)})).find(x=>x.c);
        if(g){q.cat=g.c;if(!strip(g.w.n).some(x=>OWN[g.c].test(x)))q.word=strip(g.w.n).slice(-1)[0];}
        else if(w.length)q.word=strip(w[w.length-1].n).slice(-1)[0];}}
    else if(is(K.sal))q.k=is(V.got)||is(/\s(?:فاضل|باقي)(?=\s)/)?'net':'sal';
    else if(is(K.com))q.k='in';
    else if(is(/\s(?:فاضل|فاضلي|باقي|اقدر اصرف)(?=\s)/)&&(D.range==='week'||rest(W).some(w=>catOf(w.n)==='food')))q.k='wb';
    else if(is(/\s(?:فاضل|فاضلي|باقي|الباقي|الصافي|معايا|معاي|رصيد|رصيدي|left|balance)(?=\s)/)){const a=best(W,ctx.acc,x=>x.name);if(a.length){q.k='acc';q.acc=a[0].id;}else q.k='net';}
    else if(is(V.got)||is(/\s(?:ال)?دخل(?:ي)?(?=\s)/))q.k='in';
    else if(is(/\s(?:عندي|مهام|المهام|ملخص|tasks)(?=\s)/))q.k='day';
    else q.k='';
    return q;
  }

  /* ---------- the whole message ---------- */
  function parse(text,ctx){
    ctx=Object.assign({ob:[],acc:[],debts:[],goals:[],learn:{}},ctx);
    const W0=words(text);if(!W0.length)return [];
    const S0=' '+W0.map(w=>w.n).join(' ')+' ';
    // a reminder keeps its words as they are
    if(V.task.test(S0)&&!ASK.test(S0)){
      const D=dates(W0,ctx.today,true);let i=W0.findIndex(w=>/^(فكرني|ذكرني|فكريني|مهمه|remind)$/.test(un(w.n)));
      const a=W0.slice(i+1).filter(w=>!w.x&&w.n!=='،');while(a.length&&/^(ان|اني|انا|me|to|جديده|ب|ف|في)$/.test(a[0].n))a.shift();while(a.length&&/^(في|يوم|علي)$/.test(a[a.length-1].n))a.pop();
      return [{t:'task',title:a.map(w=>w.o).join(' ').slice(0,120),date:D.d||ctx.today,tm:D.tm,daily:/\s(?:كل يوم|يوميا|every day)(?=\s)/.test(S0)}];
    }
    if(/^\s(?:افتح|افتحلي|روح|وديني|open)(?=\s)/.test(S0))return [{t:'open',q:W0.slice(1).map(w=>w.n).filter(w=>!/^(صفحه|قايمه|علي|ل|في)$/.test(w)).join(' ')}];
    if(/^\s(?:مساعده|ساعدني|help)\s$/.test(S0))return [{t:'ask',k:'help'}];
    const W1a=W0.map(w=>Object.assign({},w)),D=dates(W1a,ctx.today,false),N=amounts(W1a);
    // "تلات قمصان ب 12": the first figure is how many, not how much
    for(let i=0;i<N.length;i++){if(N[i].v==null||N[i].cur)continue;const j=N.findIndex((w,k)=>k>i&&w.v!=null);if(j<0)break;
      if((N[j].lead==='ب'||(N[j-1]&&N[j-1].n==='ب'))&&!N.slice(i+1,j).some(w=>w.n==='،'||(w.n&&w.n[0]==='و'))&&!(N[i-1]&&N[i-1].n==='ب')&&N[i].lead!=='ب'){const o=W0[N[i].a];N[i]={o:o.o,n:o.n};}}
    const figs=N.filter(w=>w.v!=null).length;
    if((ASK.test(S0)&&!(figs&&!/؟|\s(?:كام|بكام)\s/.test(S0)))||(ASK0.test(S0)&&!figs)){const q=ask(N,S0,D,ctx);return [q];}
    // one sentence with several amounts becomes several entries: split at commas, and at "و" when each side has its own amount
    if(figs>1){
      const parts=[[]];const cnt=p=>p.filter(w=>w.v!=null).length;
      N.forEach((w,i)=>{const cut=w.n==='،'||/^(وبعدين|وكمان|كمان|بعدين)$/.test(w.n||'');const cur=parts[parts.length-1];
        if(cut){if(cur.length)parts.push([]);return;}
        const later=N.slice(i).some(z=>z.v!=null);
        if(cnt(cur)>0&&later&&w.dt&&w.n[0]==='و')parts.push([]);
        else if(!w.x&&cnt(cur)>0&&later&&((w.v!=null&&w.lead)||(w.n&&w.n[0]==='و'&&w.n.length>2&&!/^(واحد|وقود|وجبه|وصلني|وصل|ورق|ورد|والد|والدتي|والدي)/.test(w.n))||w.n==='و'))parts.push([]);
        else if(w.v!=null&&cnt(cur)>0){const k=cur.length-1;// "اكل 5 تاكسي 2"
          const nm=[];while(cur.length&&cur[cur.length-1].v==null&&!cur[cur.length-1].x)nm.unshift(cur.pop());parts.push(nm);}
        parts[parts.length-1].push(w);});
      const P=parts.filter(p=>p.length);
      if(P.length>1&&P.every(p=>cnt(p)===1)){
        let inh='',dd=null;return P.map(p=>{if(p[0].n&&p[0].n[0]==='و'&&p[0].n.length>3)p[0]=Object.assign({},p[0],{o:p[0].o.replace(/^و/,''),n:p[0].n.slice(1)});const dt=p.filter(w=>w.dt).pop();if(dt)dd=dt.dt;const S=' '+p.filter(w=>w.n&&!w.x).map(w=>w.n).join(' ')+' ',own=Object.keys(V).find(k=>k!=='cus'&&V[k].test(S));
          // a date said inside one part belongs to it, else the whole message's date
          const q=p.map(w=>w);if(own)inh=own;return one(q,ctx,own?'':inh,dd?Object.assign({},D,{d:dd}):D);});
      }
    }
    // "دفعت الجمعية وأوريدو": two obligations in one sentence
    const e=one(N,ctx,'',D);
    if(e.t==='ob'&&e.amt==null&&e.list.length>1){const ps=[[]];N.forEach(w=>{if((w.n&&w.n[0]==='و'&&w.n.length>3)||w.n==='،')ps.push([]);ps[ps.length-1].push(w);});
      const hit=ps.map(p=>best(p,ctx.ob,x=>x.title)).filter(a=>a.length);if(hit.length>1&&hit.every(a=>a.length===1)&&new Set(hit.map(a=>a[0].id)).size===hit.length)return hit.map(a=>Object.assign({},e,{list:a,note:''}));}
    return [e];
  }
  const amountOf=text=>{const A=amounts(words(text)).filter(w=>w.v!=null);return A.length===1?A[0]:null;};
  return {parse:parse,amountOf:amountOf,norm:norm,catOf:catOf,strip:strip,addM:addM};
});
