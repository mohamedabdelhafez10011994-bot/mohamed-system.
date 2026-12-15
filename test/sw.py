from playwright.sync_api import sync_playwright
errs=[]
with sync_playwright() as pw:
    br=pw.chromium.launch(); ctx=br.new_context(viewport={'width':1280,'height':800})
    p=ctx.new_page(); p.on('pageerror',lambda e:errs.append(str(e)))
    p.goto('http://127.0.0.1:8124/'); p.wait_for_timeout(2500); p.reload(); p.wait_for_timeout(2500)
    print('controlled:',p.evaluate("!!navigator.serviceWorker.controller"))
    print(p.evaluate("caches.keys().then(async k=>{const c=await caches.open(k[0]);return [k,(await c.keys()).map(r=>new URL(r.url).pathname)]})"))
    print('fonts loaded:',p.evaluate("[...document.fonts].filter(f=>f.status==='loaded').length"))
    ctx.set_offline(True); p.reload(); p.wait_for_timeout(1500)
    print('offline shell:',p.evaluate("!!document.querySelector('#rnav .ri') || !!document.querySelector('#whlogin')"))
    br.close()
print('errors',errs)
