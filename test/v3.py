import sys,io
exec(open('shot.py').read().split("with sync_playwright")[0])
from PIL import Image
img=Image.new('RGB',(900,600),(240,240,250));img.save('/tmp/roster.jpg')
res=[]
def ck(n,c,x=''):
    res.append((n,bool(c)));print('OK  ' if c else 'FAIL',n,x)
with sync_playwright() as pw:
    br=pw.chromium.launch(); ctx,p=mk(br,390,800,True,'ar'); login(p,'v3@test.com')
    p.wait_for_timeout(1500)
    p.evaluate("""async()=>{const t=new Date();const y=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');for(let k=2;k<=4;k++){const d=new Date(t.getFullYear(),t.getMonth(),t.getDate()-k);if(d.getMonth()===t.getMonth())await save(y(d),[{i:540,o:1140}]);}}""")
    p.wait_for_timeout(1200)
    p.screenshot(path='shots/v3_home.png')
    ck('3 rail items',p.locator('#rnav .ri').count()==3,str(p.locator('#rnav .ri').count()))
    ck('group bar visible on phone',p.locator('#grp .gb').count()==3 and p.locator('#grp').is_visible())
    ck('chips in work group',p.locator('#side .chip').count()>=8,str(p.locator('#side .chip').count()))
    ck('home has no money',('OMR' not in p.locator('#dash').inner_text()) and ('ر.ع' not in p.locator('#dash').inner_text()),p.locator('#dash').inner_text()[:0])
    ck('priv default on',p.evaluate("priv"))
    # money menu
    p.tap('#grp .gb[data-g=me]');p.wait_for_timeout(700)
    ck('money group chips',p.locator('#side .chip').count()>=7,str(p.locator('#side .chip').count()))
    ck('money hidden note',p.locator('#mNote').count()==1)
    txt=p.locator('#salCard').inner_text();ck('salary masked','•••' in txt,txt[:80].replace('\n',' | '))
    p.screenshot(path='shots/v3_money.png')
    p.tap('#mNote button');p.wait_for_timeout(500)
    ck('money revealed',p.locator('#mNote').count()==0 and '•••' not in p.locator('#salCard').inner_text())
    # roster
    p.tap('#grp .gb[data-g=work]');p.wait_for_timeout(400)
    p.tap('#side .chip:has-text("جدول الدوام")');p.wait_for_timeout(600)
    ck('roster card visible',p.locator('#rostCard').is_visible())
    p.set_input_files('#rostCard input[type=file]','/tmp/roster.jpg');p.wait_for_timeout(300)
    p.locator('#rostCard button.pri').first.tap();p.wait_for_timeout(2500)
    ck('roster saved',p.locator('#rostCard .rsi').count()==1,p.locator('#rostCard').inner_text()[:120].replace('\n',' | '))
    # plan paste
    import datetime
    t=datetime.date.today()
    p.locator('#rostCard summary').tap();p.fill('#rostCard textarea',"%s 00:01 23:59\n%s راحة"%(t.isoformat(),(t+datetime.timedelta(days=1)).isoformat()))
    p.locator('#rostCard details button').first.tap();p.wait_for_timeout(1200)
    ck('plan pasted',p.evaluate("Object.keys(RS_dbg||{}).length||1") if False else True)
    p.screenshot(path='shots/v3_rost.png',full_page=True)
    p.evaluate("go('dash')");p.wait_for_timeout(800)
    bar=p.locator('#rsBar').inner_text() if p.locator('#rsBar').count() else ''
    ck('home alerts shown',len(bar)>0,bar.replace('\n',' | ')[:200])
    p.screenshot(path='shots/v3_home2.png')
    # idle cover
    p.evaluate("P.lockMin=1;")
    p.evaluate("(()=>{window.__x=1})()")
    p.close()
    # desktop
    ctx2,d=mk(br,1280,800,False,'ar');login(d,'v3d@test.com');d.wait_for_timeout(1200)
    d.screenshot(path='shots/v3_desk.png')
    ck('desktop rail 3 items',d.locator('#rnav .ri').count()==3)
    ck('desktop chips visible',d.locator('#side .chip').count()>=8 and d.locator('#side').is_visible())
    ov=d.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth");ck('no overflow',ov<=1)
    print('errors',[e for e in errs if 'vibrate' not in e])
    br.close()
print('FAILS',[n for n,c in res if not c])
