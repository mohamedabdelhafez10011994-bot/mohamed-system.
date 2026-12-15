import sys
from playwright.sync_api import sync_playwright
SITE='http://127.0.0.1:8124/'; MOCK=open('/home/claude/wh/cloud/test/mocksb.js').read()
errs=[]
def mk(br,vw,vh,mobile=False,lang='en',scheme='dark'):
    ctx=br.new_context(viewport={'width':vw,'height':vh},service_workers='block',is_mobile=mobile,has_touch=mobile,device_scale_factor=2 if mobile else 1,color_scheme=scheme)
    ctx.add_init_script("localStorage.setItem('whlang','%s')"%lang)
    p=ctx.new_page(); p.on('pageerror',lambda e:errs.append(str(e))); p.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    p.route('**/supabase.js',lambda r:r.fulfill(body=MOCK,content_type='application/javascript'))
    return ctx,p
def login(p,em):
    p.goto(SITE); p.wait_for_selector('#whlogin'); p.click('#whlogin .lk'); p.fill('#whem',em); p.fill('#whpw','secret123'); p.click('#whlogin .go')
    p.wait_for_function("!document.getElementById('whlogin')"); p.wait_for_timeout(900)
with sync_playwright() as pw:
    br=pw.chromium.launch()
    ctx,p=mk(br,1280,800); login(p,'s1@test.com')
    p.screenshot(path='shots/d_dash_en.png'); p.click('#rnav .rh[data-g="me"]'); p.wait_for_timeout(700); p.screenshot(path='shots/d_me_open.png')
    p.click('#rnav .rh[data-g="work"]'); p.wait_for_timeout(500); p.click('#rnav .ri[data-id="month"]'); p.wait_for_timeout(900); p.screenshot(path='shots/d_month_en.png')
    ctx2,m=mk(br,400,860,True); login(m,'s2@test.com')
    m.screenshot(path='shots/m_dash_en.png')
    m.tap('#rnav .ri[data-id="exp"]'); m.wait_for_timeout(900); m.screenshot(path='shots/m_me_en.png')
    ctx3,a=mk(br,1280,800,False,'ar'); login(a,'s3@test.com'); a.click('#rnav .ri[data-id="month"]'); a.wait_for_timeout(900); a.screenshot(path='shots/d_exp_ar.png')
    ctx4,b=mk(br,400,860,True,'ar'); login(b,'s4@test.com'); b.screenshot(path='shots/m_dash_ar.png')
    br.close()
print('errors:',errs)
