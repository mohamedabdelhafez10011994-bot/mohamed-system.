import sys,json,datetime
sys.argv=['x']
exec(open('shot.py').read().split("with sync_playwright")[0])
import shutil,os
os.makedirs('shots',exist_ok=True)
res=[]
def ck(n,c,extra=''):
    res.append((n,bool(c))); print(('OK  ' if c else 'FAIL'),n,extra)
def run():
  with sync_playwright() as pw:
    br=pw.chromium.launch()
    ctx,p=mk(br,1280,800,False,'ar'); login(p,'f1@test.com')
    today=datetime.date.today()
    # seed days: last 8 days 9-19 (10h) etc.
    p.evaluate("""async()=>{const t=new Date();const ymdf=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
      for(let k=1;k<=6;k++){const d=new Date(t.getFullYear(),t.getMonth(),t.getDate()-k);if(d.getMonth()!==t.getMonth())continue;await save(ymdf(d),[{i:540,o:1140}]);}
      const pm=new Date(t.getFullYear(),t.getMonth()-1,3);await save(ymdf(pm),[{i:540,o:1080}]);}""")
    p.wait_for_timeout(1500)
    p.evaluate("go('dash')");p.wait_for_timeout(500)
    ck('forecast card',p.locator('#dash .fc').count()==1, p.locator('#dash .fc').inner_text()[:200].replace('\n',' | ') if p.locator('#dash .fc').count() else '')
    p.screenshot(path='shots/f_dash.png')
    # floating punch
    p.evaluate("go('month')");p.wait_for_timeout(400)
    p.wait_for_timeout(1200);ck('qp visible off-dash',p.locator('#qp:not([hidden])').count()==1)
    p.click('#qp .pri');p.wait_for_timeout(1200)
    ck('qp shows timer after punch-in',p.locator('#qp .qt').count()==1, p.locator('#qp .qt').inner_text() if p.locator('#qp .qt').count() else '')
    p.screenshot(path='shots/f_qp.png')
    p.click('#qp .out');p.wait_for_timeout(1200)
    ck('qp back to in-button',p.locator('#qp .pri').count()==1)
    # undo toast
    ck('undo logged',p.evaluate("JSON.parse(localStorage.whundo||'[]').length")>=1, str(p.evaluate("JSON.parse(localStorage.whundo||'[]').map(x=>x.label)")))
    # bulk edit
    p.evaluate("go('day')");p.wait_for_timeout(500)
    ck('bulk card present',p.locator('#bulkCard').count()==1 and p.locator('#bulkCard').is_visible())
    p.screenshot(path='shots/f_bulk.png',full_page=True)
    # set range in future: next 6 days
    p.evaluate("""()=>{const f=document.querySelectorAll('#bulkCard input[type=date]');const t=new Date();const y=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
      const a=new Date(t.getFullYear(),t.getMonth()+1,1),b=new Date(t.getFullYear(),t.getMonth()+1,14);
      f[0].value=y(a);f[0].dispatchEvent(new Event('change'));
      const g=document.querySelectorAll('#bulkCard input[type=date]');g[1].value=y(b);g[1].dispatchEvent(new Event('change'));}""")
    p.wait_for_timeout(300)
    pv=p.locator('#bulkPv').inner_text();print(pv.replace('\n',' | '))
    ck('preview count',any(c.isdigit() for c in pv))
    before=p.evaluate("Object.keys(days).length")
    p.click('#bulkPv button');p.wait_for_timeout(2500)
    after=p.evaluate("Object.keys(days).length")
    ck('bulk applied',after>before,f'{before}->{after}')
    # undo that
    p.evaluate("go('set')");p.wait_for_timeout(300);p.click('.stab[data-t=data]');p.wait_for_timeout(600)
    ck('undo list shows entries',p.locator('#undoBox .dx-li').count()>=1,str(p.locator('#undoBox .dx-li').count()))
    p.screenshot(path='shots/f_data.png',full_page=True)
    ent=p.evaluate("JSON.parse(localStorage.whundo)[0]");print(ent['label'],ent['n'],ent['big'])
    p.locator('#undoBox .dx-li button').first.click();p.wait_for_timeout(2500)
    ck('undo restored',p.evaluate("Object.keys(days).length")<=before+0,str(p.evaluate("Object.keys(days).length")))
    # snapshot
    p.click('#snapBox .pri');p.wait_for_timeout(2500)
    print(p.locator('#snapBox').inner_text());ck('snapshot listed',p.locator('#snapBox .dx-li').count()>=1,p.locator('#snapBox').inner_text()[:150].replace('\n',' | '))
    # restore snapshot opens preview
    p.locator('#snapBox .dx-li button').first.click();p.wait_for_timeout(2500)
    ck('restore feeds import preview',p.locator('#dxImp').inner_text().strip()!='' ,p.locator('#dxImp').inner_text()[:120].replace('\n',' | '))
    p.screenshot(path='shots/f_snap_restore.png',full_page=True)
    # lock option
    p.click('.stab[data-t=sec]');p.wait_for_timeout(400)
    # yearly
    p.evaluate("go('yr')") if p.evaluate("SECTIONS.some(s=>s.id==='yr')") else None
    p.evaluate("(SECTIONS.find(s=>s.cards.includes('yrCard'))||{}).id&&go(SECTIONS.find(s=>s.cards.includes('yrCard')).id)");p.wait_for_timeout(600)
    ck('year chart',p.locator('#yrCard .xbars').count()==1)
    p.screenshot(path='shots/f_yr.png',full_page=True)
    p.locator('#yrCard .bseg').nth(0).click();p.wait_for_timeout(300)
    ck('metric toggle',p.locator('#yrCard .bseg.sel').count()==1)
    # print buttons
    ck('pdf buttons',p.locator('#yrCard button:has-text("PDF")').count()==1)
    p.evaluate("go('rep')");p.wait_for_timeout(500)
    ck('report pdf btn',p.locator('#report button:has-text("PDF")').count()==1)
    # forgot alert limit
    r=p.evaluate("(()=>{P.warnH=3;const t=today();days[t]=[{i:Math.max(0,nowMin()-240),o:null}];const r=fgFindOpen().length;delete days[t];P.warnH=14;return r})()")
    ck('forgot uses warnH',r==1,str(r))
    m_ctx,m=mk(br,400,860,True,'ar'); login(m,'f2@test.com')
    m.evaluate("go('month')");m.wait_for_timeout(500);m.screenshot(path='shots/f_m_qp.png')
    ov=m.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
    ck('phone no overflow',ov<=1,str(ov))
    br.close()
run()
print('errors:',[e for e in errs if 'vibrate' not in e])
print('FAILS',[n for n,c in res if not c])
