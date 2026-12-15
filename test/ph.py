import sys
exec(open('shot.py').read().split("with sync_playwright")[0])
tag=sys.argv[1] if len(sys.argv)>1 else 'a'
with sync_playwright() as pw:
    br=pw.chromium.launch(); ctx,p=mk(br,390,800,True,'ar'); login(p,'ph@test.com')
    p.evaluate("""async()=>{const t=new Date();const y=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');for(let k=1;k<=5;k++){const d=new Date(t.getFullYear(),t.getMonth(),t.getDate()-k);if(d.getMonth()===t.getMonth())await save(y(d),[{i:540,o:1140}]);}}""")
    p.wait_for_timeout(1200)
    for s in ['dash','day','month','set']:
        p.evaluate("go('%s')"%s);p.wait_for_timeout(700);p.screenshot(path='shots/ph_%s_%s.png'%(tag,s))
    print(p.evaluate("[innerWidth, document.querySelector('main')&&document.querySelector('main').getBoundingClientRect().width, document.querySelector('#rnav')&&document.querySelector('#rnav').getBoundingClientRect().width]"))
    br.close()
