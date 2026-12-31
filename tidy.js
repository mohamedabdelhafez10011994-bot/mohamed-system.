/* Mohamed System v35: fewer pages in sight. Loaded after every section is registered, before boot.js.
   - Accounts: the pages are shown as four sets (income, spending, plan and debts, custody); ui.js draws them from WHSets.
   - Tasks sit beside Home.
   - Salary page: overtime owed for a finished month against what was received. */
(function(){
  Object.assign(T.ar,{gsIn:'الدخل',gsOut:'المصروفات',gsPl:'الخطة والديون'});
  Object.assign(T.en,{gsIn:'Income',gsOut:'Spending',gsPl:'Plan & debts'});
  window.WHSets={me:[{id:'s-in',k:'gsIn',ic:'sal',p:['sal','com']},{id:'s-out',k:'gsOut',ic:'mon',p:['mon','bud','fam']},{id:'s-pl',k:'gsPl',ic:'plan',p:['plan','acc']},{id:'s-cu',p:['cu']}]};
  try{const me=GROUPS.find(g=>g.id==='me'),hm=GROUPS.find(g=>g.id==='home');
    if(me&&hm&&me.items.indexOf('tk')>=0){['items','tabs'].forEach(k=>{if(me[k])me[k]=me[k].filter(x=>x!=='tk');hm[k]=(hm[k]||['dash']).filter(x=>x!=='tk').concat('tk');});}}catch(e){console.error(e);}
  const rs=renderSal;renderSal=function(){rs.apply(this,arguments);try{
    // the Month / Year switch is drawn once, before the language of the account is known
    const sg=document.querySelectorAll('#salSeg button');if(sg.length===2)(lang==='ar'?['الشهر','السنة']:['Month','Year']).forEach((x,i)=>{if(sg[i].textContent!==x)sg[i].textContent=x;});
    const c=$('#salCard'),b=c&&window.WHRev&&WHRev.otBox(month);if(!b)return;
    const tot=[...c.querySelectorAll('.sum')].find(e=>e.textContent.indexOf(t('payTot'))>=0);if(tot)(tot.nextElementSibling||tot).after(b);
  }catch(e){console.error(e);}};
})();
