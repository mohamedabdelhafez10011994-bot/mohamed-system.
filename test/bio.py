exec(open('shot.py').read().split("with sync_playwright")[0])
SITE_OVERRIDE=True
SITE='http://localhost:8124/'
res=[]
def ck(n,c,x=''):
    res.append((n,bool(c)));print('OK  ' if c else 'FAIL',n,x)
with sync_playwright() as pw:
    br=pw.chromium.launch(); ctx,p=mk(br,390,800,True,'ar'); login(p,'bio@test.com')
    cdp=ctx.new_cdp_session(p);cdp.send('WebAuthn.enable')
    cdp.send('WebAuthn.addVirtualAuthenticator',{'options':{'protocol':'ctap2','transport':'internal','hasResidentKey':True,'hasUserVerification':True,'isUserVerified':True,'automaticPresenceSimulation':True}})
    p.evaluate("go('set')");p.wait_for_timeout(500);p.tap('.stab[data-t=sec]');p.wait_for_timeout(500)
    ck('needs pin message before pin',p.locator('#secBox:has-text("باسورد للقفل")').count()==1)
    p.fill('#secBox input[type=password]','MyLongPass2026!');p.locator('#secBox button').first.tap();p.wait_for_timeout(1500)
    ck('long password accepted',p.evaluate("!!pinHash"))
    ck('bio button shown',p.locator('#secBox button:has-text("فعّل البصمة")').count()==1)
    p.locator('#secBox button:has-text("فعّل البصمة")').tap();p.wait_for_timeout(1500)
    ck('bio enabled',p.evaluate("!!localStorage.getItem('whbio')"))
    p.screenshot(path='shots/bio_set.png',full_page=True)
    # lock now and auto biometric unlock
    p.evaluate("lockNow()");p.wait_for_timeout(2500)
    ck('unlocked by fingerprint',p.evaluate("unlocked===true") and p.locator('#lock').is_hidden())
    # lock again; wrong password stays locked; correct long password unlocks
    p.evaluate("localStorage.removeItem('whbio');lockNow()");p.wait_for_timeout(800)
    ck('locked',p.locator('#lock').is_visible())
    p.fill('#lock input','wrongpass');p.keyboard.press('Enter');p.wait_for_timeout(1200)
    ck('wrong stays locked',p.locator('#lock').is_visible())
    p.fill('#lock input','MyLongPass2026!');p.keyboard.press('Enter');p.wait_for_timeout(2500)
    ck('password unlocks',p.locator('#lock').is_hidden())
    print('errors',[e for e in errs if 'vibrate' not in e])
    br.close()
print('FAILS',[n for n,c in res if not c])
