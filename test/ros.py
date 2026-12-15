import json,copy
exec(open('shot.py').read().split("with sync_playwright")[0])
from PIL import Image
Image.new('RGB',(900,300),(20,30,50)).save('/tmp/r1.png');Image.new('RGB',(900,300),(21,30,50)).save('/tmp/r2.png')
W1=json.load(open('/tmp/tj/w2.json'))
# second version: change Saturday 13:40-23:40 -> 09:00-17:00 ; Monday 05:00 AM -> 06:00 AM
W2=copy.deepcopy(W1)
def setw(ws,old,new):
    for w in ws:
        if w['text']==old: w['text']=new;return True
    return False
# Sat range tokens: first "1:40" -> "9:00" , "PM" after -> "AM" ; end "11:40" -> "5:00"
for w in W2:
    if w['text']=='1:40': w['text']='9:00'
    if w['text']=='11:40': w['text']='5:00'
    if w['text']=='5:00' and 1100<w['x0']<1200: w['text']='6:00'
for w in W2:
    if abs(w['x0']-497)<3 and w['y0']>250 and w['y0']<260: w['text']='AM'
res=[]
def ck(n,c,x=''):
    res.append((n,bool(c)));print('OK  ' if c else 'FAIL',n,x)
with sync_playwright() as pw:
    br=pw.chromium.launch(); ctx,p=mk(br,1280,900,False,'ar'); login(p,'ro@test.com')
    p.evaluate("window.__W=%s;window.Tesseract={createWorker:async()=>({setParameters:async()=>{},recognize:async()=>({data:{words:window.__W.map(w=>({text:w.text,bbox:{x0:w.x0,y0:w.y0,x1:w.x1,y1:w.y1},confidence:w.conf}))}}),terminate:async()=>{}})}"%json.dumps(W1))
    p.evaluate("go('rost')");p.wait_for_timeout(700)
    p.evaluate("(()=>{const i=document.querySelector('#rostCard input[type=file]');})()")
    p.evaluate("(()=>{const i=document.querySelector('#rostCard input[type=date]');i.value='2026-12-22';i.dispatchEvent(new Event('change'));})()");p.wait_for_timeout(300)
    p.set_input_files('#rostCard input[type=file]','/tmp/r1.png');p.wait_for_timeout(3500)
    txt=p.locator('#rostCard').inner_text()
    ck('week read',('13:40' in txt) and ('11:30' in txt),txt[txt.find('مواعيد الأسبوع'):][:200].replace('\n',' | '))
    plan=p.evaluate("(()=>{const o={};for(const k of Object.keys(RS_PLAN()))o[k]=1;return Object.keys(o).length})()") if False else None
    ck('7 week rows',p.locator('#rostCard .rsd').count()==7,str(p.locator('#rostCard .rsd').count()))
    ck('no change marks first time',p.locator('#rostCard .rsd.chg').count()==0)
    ck('off day',p.locator('#rostCard .rsd.off').count()==1)
    p.screenshot(path='shots/ros1.png',full_page=True)
    # second upload with modifications
    p.evaluate("window.__W=%s"%json.dumps(W2))
    p.set_input_files('#rostCard input[type=file]','/tmp/r2.png');p.wait_for_timeout(3500)
    n=p.locator('#rostCard .rsd.chg').count()
    ck('changed days highlighted',n>=1,str(n))
    t2=p.locator('#rostCard .rsd.chg').first.inner_text() if n else ''
    ck('shows old schedule',('كان' in t2) and ('13:40' in t2),t2.replace('\n',' | '))
    ck('two images kept',p.locator('#rostCard .rsi').count()==2,str(p.locator('#rostCard .rsi').count()))
    p.evaluate("(()=>{const R=WHX.rs(),d=new Date(Date.now()+864e5*2),k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');R.plan[k]={off:0,p:[{i:600,o:1000}],hist:[{off:0,p:[{i:540,o:1080}],at:1}],chg:Date.now()};})()");
    p.evaluate("go('dash')");p.wait_for_timeout(900)
    p.evaluate('WHX.bar()');p.wait_for_timeout(300)
    bar=p.locator('#rsBar').inner_text()
    ck('home alert for change',('اتعدّل' in bar) and ('كان' in bar),bar.replace('\n',' | ')[:220])
    p.screenshot(path='shots/ros2.png')
    p.evaluate("go('rost')");p.wait_for_timeout(500)
    p.locator('#rostCard .rsd.chg button:has-text("ارجع للقديم")').first.click();p.wait_for_timeout(800)
    ck('restore old works',p.locator('#rostCard .rsd.chg').count()>=1)
    t3=p.locator('#rostCard').inner_text();ck('old time back','13:40' in t3)
    print('errors',[e for e in errs if 'vibrate' not in e])
    br.close()
print('FAILS',[n for n,c in res if not c])
