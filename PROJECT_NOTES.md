# Mohamed System - project notes (handoff)

Personal work-hours / overtime / salary / expense tracker. PWA + Supabase sync, wrapped as Android TWA.
Live: https://superlative-pegasus-4abb59.netlify.app (Netlify auto-deploys from GitHub main).
No secrets are stored here. Supabase publishable key in config.js is public. NEVER commit service_role key, OAuth client secret, keystore or its password.

## Rules of the app
10 basic hours/day; overtime = total - 10h; work on an off day = all overtime; salary 253 OMR; overtime 1 OMR/h; 5 off days/month; agreed off day Tuesday; split shifts and 24h+ entries allowed; week starts Saturday.

## Files
- index.html: main app (state, helpers, sections, GROUPS = 3 menus: work / money / settings)
- ui.js, ui.css: navigation (group rail, phone group bar, chips), styles
- settings.js: Settings tabs, Data center, `window.WHS`
- features.js: quick punch, forecast, bulk edit, undo log, weekly snapshots, Drive backup (daily), idle cover/privacy, roster (OCR + change tracking), fingerprint (WebAuthn)
- rosterparse.js: parses OCR words of the company roster screenshot (UMD `RosterParse.parse`)
- sw.js: service worker; bump cache name (now wh-v40) and list every new file in FILES
- .well-known/assetlinks.json: Android TWA verification (public fingerprint)
- cloud.js / config.js: Supabase sync runtime

## Key design facts
- Docs synced to Supabase table `docs`. Any doc id not in the known prefixes and holding a `date` field is treated as a day, so special docs (`bkreg`, `roster`) must NOT have a `date` field.
- Roster doc: `{weeks:[{ws,img,at,size}], plan:{date:{off,p:[{i,o}],hist:[...max 5],chg}}}`. Re-uploading a photo re-reads it; changed days are orange, the old version stays in `hist` (restore button).
- OCR: tesseract.js 5.1.1 from jsDelivr, needs internet at first use. Fallback: manual edit or paste lines `2026-12-16 09:00 18:00`.
- Fingerprint: WebAuthn platform authenticator per device (localStorage `whbio`); a convenience lock only, data is protected by the account login. Lock password 6-32 chars; lock time `P.lockMin` synced across devices.
- Drive backup: Google Identity Services, scope drive.file, folder "Mohamed System Backups" (last 12), roster images in "Weekly Schedules". Client ID is stored in the synced setting `P.gClient`.
- v6 tabs: work = dash / day (calendar+forgot+editor+extra) / rost (schedule+leaves+tasks) / month (summary+reports); money = sal (+slip+year) / mon (+expenses+custody) / acc (+debts+goals). Old ids are aliases in `go()` (ALIAS in features.js). Phone: ☰ drawer lists every menu with its tabs; #grp bar hidden on phone.
- v6 overtime: a past day with a schedule, no punches and no leave is filled from the schedule in memory only (`days[d].__plan`, `fillPlan()`); never saved unless the user edits that day. Decided by MOHAMED 2026-12-16.
- v7: work tabs = dash / day / rost / tk / month. Leaves card hidden (#leaves CSS; data still used). Forgot card shows only via fgPrefill; bulk edit lives in Settings. Report rewritten in features.js (repData/repHTML/repFile/renderReport overridden): every day of the period with scheduled shift, actual punches, status chips (present / per schedule / rest / leave / not recorded), employee fields P.empName/empId/empPos/empCo, amounts only if P.repPay. Salary tab has a Month/Year switch (#salSeg); history table moved to the year view.
- v8: commissions tab `com` (money group, doc `coms` {list}, no `date` field; types/rates from MAHD policy, batch 16th-15th named by start month, 60-day and 3-working-day warnings, >5 rejected warning). Paid commissions add to payParts(mk).total in the month of `paidOn`. v9: the obligations card was a duplicate of the existing Expenses (recurring items, due day, reminders via checkExpDue), so it is hidden and anything in doc `oblig` is migrated into recurring `e-` expenses. Home 'next obligation' tile reads expItems(). Home 'This month' tiles (#lifeBox). ShiftPilot reminder: actual minus scheduled >=15 min on today/yesterday. Company rules summary lives in project memory, not here.
- v10: money-flow tab has a 3-way switch (#mvSeg: transactions / fixed expenses / petty cash); go('exp'|'cus') opens the right view. Expenses already feed the cash flow (mvMonth adds paid expenses), so no data merge was needed. Home hides the ring and the Today tile (Today card covers it); week chart + 6-month comparison sit in a <details>. Schedule card has an .ics export (next 15 days of shifts, unpaid fixed expenses, commission deadlines) because the app cannot notify while closed. Drive backup also uploads last month's attendance report, salary statement and commission CSV to 'Monthly Reports/YYYY-MM' once (localStorage whgmon) plus a manual button.
- Money hidden by default (`setPriv(true)`), idle cover `#idleCv`.

## Test procedure (local, mocks)
Run `bash test/up.sh` first (servers die between runs), then t1_pro.py (34 checks), feat.py, v3.py, ros.py, bio.py, idle.py, sw.py, ph.py. feat.py "forgot uses warnH" can fail only when run just after midnight (test artifact).

## Deploy
git pull; commit; `git push origin main` -> Netlify. Commit trailers: Co-Authored-By + Claude-Session.

## Open / user-only
Restore old data via Settings > Data > Import; keep the Android keystore safe (backup it yourself); Drive upload may need a Google confirmation click; fingerprint in the Android app not tested on a real phone.

## v14 (2026-12-18): shifts and overtime like the company system (shift.js)
- New file `shift.js` (loaded after features.js, listed in sw.js). features.js exposes `window.WHRS` (roster get/save/apply) and `window.WHRep` (month files, print, report CSS).
- Special doc `sp` (no `date` field, included in backups): `{att:{date:{src:'me'|'sp',a,l,p,ab,miss,why,sent,sg}}, xt:{id:{d,k,i,o,m,st,to,n,lk,src}}, bal:{'YYYY-MM':{cov,req,air,hand,back,ot,deep,left,at}}}`.
  - att: `a`/`l` = minutes late/early at arrival and stayed/left early at leaving (src 'me', from the question card); `p` = actual pieces (src 'sp', from the company fingerprint). Confirming writes the day's punches (`d-` doc), so all older totals keep working. A day answered from the roster follows later roster changes (`sg`).
  - xt: k = req/air/meet/hand/back, st = ok/wait/no/todo (todo = not filed in ShiftPilot yet), to = bal/ot, lk = linked to a stayed-late answer (already inside the punches, not added twice).
- Periods: deep 01-05, early 05-08, office 08-22, late 22-01; pieces after midnight belong to the start date. Plan days may carry `k` (core/callin/callin_off/oncall).
- Company method (P.otMode 'co', default): paid OT = roster deep minutes of core days up to today + approved xt to 'ot'; balance = coverage (official figure from bal, else call-in estimate) + approved req/meet + all approved airport trips + hand − given back; month pay = (deep + balance) × otRate. P.otMode 'ten' keeps the old 10 h/day rule. P.attMode 'ask' (default) hides punching; 'punch' brings it back. P.spGrace = minutes that need a reason (15).
- Actual hours = confirmed punches + approved xt (not back, not linked).
- Weekly update code (pasted or file) on the "Shifts & overtime" page:
  `{"sp":1,"plan":{"YYYY-MM-DD":{"k":"core","p":["13:00-21:30","00:30-04:40"]}|"off"},"att":{"YYYY-MM-DD":"plan"|"absent"|{"p":["13:34-00:04"],"miss":"in|out","why":"..","sent":1}},"xt":[{"id":"..","d":"YYYY-MM-DD","k":"req|air|meet|hand|back","t":"HH:MM-HH:MM","m":"h:mm","st":"ok|wait|no|todo","to":"bal|ot","n":".."}],"bal":{"YYYY-MM":{"cov":"h:mm",...}}}`
  Pieces are read in order; a piece earlier than the previous end moves to the next day; "+HH:MM-.." forces next day. Preview shows changes before applying; applying again is a no-op.
- Reports: "Summary & reports" page has a reports hub (shifts & OT, attendance, salary, commissions, money flow, accounts & debts); every page ends with a "report for this page" button.

## v14.1 (2026-12-18)
- Nav: group "me" renamed "Personal accounts" (sal, com, mon, acc, tk; tk moved out of the work group). `window.WHNavKids` adds a third menu level (back-office style): sp (confirm, balance, extra time, attendance, weeks, photos, update), sal, mon, acc, month. On >=900px a group click opens/closes it instead of navigating.
- Home (ask mode): "Confirm attendance" button opens the ask card for today (forceAsk) even before the shift ends; minutes stayed late create a linked extra-time request.
- Company photos: doc `sp.img` = [{id, ws (week start), sl 's'|'e' (start/end of week), c 'r'|'x'|'a'|'b'|'o' (roster/extra time/attendance/balance/other), at, n}]; files stored via cloud assets (WHRS.shrink). 📷 buttons on balance, extra time, attendance and roster headers; gallery per week shows missing categories.
- The "week roster not added" alert clears once the update code (or roster) covers that week.

## v15 (2026-12-18): the app reads company screenshots by itself
- shotparse.js (window.ShotParse): OCR words -> update code. Reads "My balance" tiles, "My extra time" cards (status, kind, h:mm, Into the balance/Overtime, date, time range, "Deep night: paid as overtime") and "My attendance: send the reason" cards (Planned/In/Out per piece). OCR time fixes (233 PM -> 2:33 PM).
- shift.js readShots(files): every photo uploaded in "Company system photos" (or the 📷 buttons / "Read company screenshots") is stored, then read: roster photos go to the roster reader (WHRS.run), the rest are merged into one code and shown in the update preview. Past roster days of that month with no attendance card become "as rostered" (the company page only lists days with remarks). Extra-time items matching an existing one (date, kind, minutes) keep its id, note and times, so re-reading the same photos changes nothing.
- rosterparse.js returns the shift kind per day (call-in / call-in taken off the office), kept in RS.plan[d].k (call-in deep hours go to the balance).
- Test with his real Dec screenshots (thread uploads): deep 17:05, still to give back 15:00, paid 32:05, pending 2:10 = company figures.

## v15.1 (2026-12-19)
- Private data link: `<site>/#imp=<base64url(deflate-raw(update code JSON))>`. shift.js stores it in localStorage 'whimp', clears the hash, waits for the account (col), then previews + applies it and shows the result on the Shifts page. Used to load his data without him importing files; never commit the data, send the link in chat only. Build: python zlib.compressobj(9, DEFLATED, -15) + urlsafe_b64encode, no padding.
- preview() maps an incoming extra-time item onto an existing one with the same day, kind and minutes (keeps id/notes), so link + screenshots never double items.
- Opening without flicker: head script sets data-theme, dir, lang and the saved background (localStorage 'whbg') before first paint, adds html.boot (app hidden) until the first renders settle (max 2.5 s). Amounts start hidden (priv=true) instead of a re-render at 900 ms.
- Language: "company system/ShiftPilot" wording now "السيستم" / "the work system"; list separators follow the language (SEPc()); currency shows ر.ع in Arabic.

## v16 (2026-12-20)
- Work area split into separate pages (each its own SECTIONS entry/card): spa الحضور (spAttCard: confirm questions + attendance list), spx الوقت الإضافي (spXtCard), sp الأوفر تايم والرصيد (spCard: month summary, balance, week table), sps المطابقة مع السيستم (spSyncCard: upload button, last result, differences app vs system, photos gallery, advanced update code, how it counts). Work group order: dash, spa, spx, sp, sps, rost, day, month. Each page opens with one line explaining it.
- Screenshots now apply automatically after reading (no preview/apply step); result line lists new/updated items. The manual code under "Advanced" still previews first.
- Sidebar sub-items (salary, accounts, reports) show only their own card; the parent item shows the whole page.
- Gallery button "ابعت" (opened Windows share) renamed "⬇ تنزيل".
- shotparse: handles full browser-window screenshots (sidebar text on the same line), "Reviewed" attendance cards, "I:2:18PM" OCR, "Aiport" OCR, "N min of Deep night paid as overtime" (x.dn: part of a balance item paid as deep-night OT), weekday-only dates when the month is cut, balance values line with sidebar text.
- Paid overtime uses the system's own deep/left figures when its balance screenshot was read (deepPay/leftPay in co()); the app's own numbers stay for the differences list.

## v17 (2026-12-21) navigation + look redesign (his 8 agreed points)
- GROUPS: home ['dash'] | work ['spa','spx','sp','sps','rost','day'] (tabs omit day; day's cards are merged into spa, WHNavParent maps day->spa) | me ['sal','com','mon','acc','tk'] | rep ['reps','month'] (repHub is its own section 'reps') | set. g.tabs = visible tabs.
- Side menu (wide): the four sections flat, settings alone at the bottom (.rbot). Pages inside a section = tabs (#side) on every screen; WHNavKids with a card id (k[3], only 'acc' now) show as a second row (#side2) and filter the cards (kidSel in ui.js).
- Phone: #grp is a fixed bottom bar (☰ drawer hidden).
- Home: #homeCard (greeting, today's shift, six tiles that open their pages, numbers count up).
- Quick add: #qFab + #qMenu (log today's attendance, upload system screenshots, add expense, add extra time).
- Themes added first in THEMES: jade, amoled, violet (fx gradient), glass (fx blur); data-fx on <html> (whfx in localStorage for first paint). Per-section accent --acc via html[data-g].
- Motion: page slide (existing), countUp, tile scale on touch, WHok() animated check (attendance confirm, extra time save, screenshots applied, any single add via the undo log), boot skeleton (html.boot body::before).

## v18 (2026-12-21) life.js: all the ideas he approved
- New file life.js (after shift.js, in sw.js FILES). Doc `life` (no date field, in backups) = {fam:{<mny id>:{omr,fee,egp,rate,to,via}}}. Family transfers are also normal `ou` money entries with cat `fam` (added to MCATS.out), so every total counts them.
- New pages: work: cal2 (colored calendar + day details), lvb (leave: types annual=“إجازة شهرية” and sick, P.sickYr default 5/yr, per-month table); me: bud (budget per category P.budC, donut, receipt OCR via WHRS.ocr + rcParse), fam; rep: ana (forecast, compare vs last month, what-if), wky (weekly summary Sat-Fri + yearly report).
- shift.js hooks: window.WHRepX (extra reports in hub: yr2, lv2, fam2), WHPageRep, WHQuickX (quick-add items), WHRepKit {doc,head,kk,E,B}.
- Notifications: P.nf {sh,shM,ob,ph,phD,phH,wk,bud,wid}; fire log localStorage whnf; tick every 30s while open; sw.js notificationclick opens #go=<page>. .ics with alarms from Settings > General. No real widget in a PWA: manifest shortcuts (#go=spa|mon|bud&q=rc|cal2) + pinned notification.
- Font per device: localStorage whff (plex|cairo|tajawal|kufi), whfz (body zoom), whtn (tabular nums); applied in the head boot script. Font files in fonts/ (Cairo/Kufi variable).
- PIN: 4+ digits or 6+ char password.
- Local test note: local mode still has a db (claude.use('db')), so seed leaves via col.doc('v-'+d), not leaves[d] alone.

## v19 (2026-12-22) day editing in the calendar, automatic leave count, monthly photo lists
- The "edit a day / manual entry" card (#editor, renderEditor, shift templates UI) is removed at his request. `go('dayed')` with selDate now opens the calendar on that day (`WHDay(d, kind)` in life.js).
- Calendar day box edits in place: work (periods; a period earlier than the previous one is after midnight), rest, monthly leave (`annual`), annual leave (`yearly`, new type), sick, absent; leave can span to a date. `window.WHDayAtt` (shift.js) writes the times: `sp.att[d]={src:'man',p,pv,pn}` (pv/pn = attendance and note before the edit, used by undo).
- Hand edits win: preview() drops incoming attendance for days with src 'man' or a leave; readShots never fills a leave day "as rostered"; a day marked rest by hand is not asked about.
- Leave page has no form: counted from the calendar (leave docs + att.ab).
- "Extra overtime (past dates)" card (#extra) moved from Attendance to the Extra time page; `go('extra')` opens spx.
- Photos: one list per month (galBox), titled "حفظ صور شهر ديسمبر 2026". sp.img items carry `m` (month most of the photo's days belong to, else upload month) and `rw` (week of a roster photo). Older items use their upload month. Roster photos added from the Work schedule page are listed read-only.

## v20 (2026-12-22) his three leave kinds
- Weekly: 5 a month (P.offQuota) on Tuesday (P.offDay). Counted by isWeekly(): roster off (or P.offDay with no roster) and not worked, or marked by hand. Type `off`; old `annual` docs mean the same and count as weekly. "Taken" counts up to today, later ones show as dashed chips. Only months since P.startDate or with data are filled automatically.
- Annual (`yearly`): P.annQuota (30) paid days per two years; period starts at P.annFrom (default 2026-01-01, rolls every 2 years; set it to the contract start). P.annPre[period start] = days taken with no date in the calendar. Replaces P.annYr.
- Sick: P.sickYr (5) a year; P.sickPre[year] = days taken with no date in the calendar.
- The private link code accepts `"set":{"sickPre":{"YYYY":n},"annFrom":"YYYY-MM-DD","annPre":{"<period start>":n}}`; waits for the account's settings doc before writing.


## v21 (2026-12-22) Adhkar section (zikr.js + adhkar-data.js)
- New group `zk` before settings: zkm (morning/evening, auto by hour, 15:00 to 03:00 = evening), zkw (well-known but graded weak, reason shown), zkd (Quran / Sunnah supplications), zkr (ruqyah).
- adhkar-data.js = window.WHADK {am,weak,q,s,rq}. Texts were taken verbatim from a hadith database and a Quran text file: do not retype or "fix" them by hand. Fields: k key, t title, n target (0 = no fixed number), x rows [isQuran,text] (or a/p for morning/evening), f note, m source, g grade, i chain, ix which book the chain is from, w am|pm|day|sihr.
- Doc `zikr` {day,c:{key:n}} (field is `day`, not `date`), restarts daily, synced, in backups, left out of the undo log (idKind). Morning and evening keys are am.<k> / pm.<k>.
- Reading fonts: ZkQ (Amiri Quran) for verses, ZkN (Noto Naskh) for the rest; text size per device in localStorage whzksz.

## v22 (2026-12-22) My plan (plan.js)
- New page `plan` (خطتي) in the accounts group: what to do this month, a deposit box that splits money in order, ordered steps, month-by-month projection, monthly obligations by country, plan numbers. Report `plan2`.
- Nothing is stored twice: obligations = fixed expenses `e-*` with extra fields `loc` (om|eg), `fam` (sent to family), `eco` (amount while saving mode is on, plan only); steps = savings goals `gl` and debts I owe `db`; money put aside = `gd` / `dp`.
- Doc `plan` (no date field, in backups, not in the undo log): {ord, inc, ext, from, eco, ecoTo, m:{<id>:{mx per month, by, n, kp (keep, not a purchase), done, exp}}}.
- `fam` obligation: a transfer logged on the family page in that month marks it paid; mvMonth drops the obligation so the money counts once.
- calc(): income (inc+ext, or what was really logged this month if higher) minus obligations goes down the list; a shortfall carries over. `need` = extra per month for every dated step to hold.
- Private link: update code accepts `"fin":{inc,ext,from,ecoTo,exp:[],it:[]}` with fixed keys, so opening it twice adds nothing; a matching debt/expense already logged by hand is reused.

## v23 (2026-12-25) Options inside a plan step
- plan doc m[<goal>].op = up to 6 alternatives {t name, a price, n note, u https link}, .o = index of the chosen one. pick() writes the chosen price into the goal's target, so the plan counts one price only. Typing another price by hand clears the choice.
- Link code: an `it` entry takes `o:[...]` (options; the one whose price equals `a` is chosen) and `up:1` (change a step that already exists: name, price, options; place, date and savings stay). A later link no longer reorders the list.
- Fixed (was in v22): right after opening, before the account's data arrived, load() counted the plan as loaded and empty, so an early edit or an import could overwrite the saved plan. src()/isR() now block every write until the account has answered.

## v24 (2026-12-25) Extra time page = the work system's "My extra time and attendance"
- Page `spx` shows the system page in its order: attendance cards (`rcBox`, "send the reason"), extra time cards (`xtCard`), balance tiles (`sysBal`, the system's own figures when read). Upload button on the page itself; it stays there while reading.
- New in doc `sp`: `rc:{<d_kind_pi_po>:{d,kind,min,pi,po,ai,ao,st:'sent'|'rev',acc,n,q}}` (kind: late_out late_in early early_in miss out other). `xt` items also carry `fa` (from my attendance), `rn` (manager's reply), `br` [min, from, to, shortest] and `hw` (date) = why it went to the balance, `q` (place inside the day).
- Update code accepts `cards:[...]` and the new xt fields.
- shotparse: dates are checked against their weekday and settled from the cards around them (`settle`), "My balance - December 2026" heading, misread start of an attendance item worked back from its end, cards with an unreadable day reported (`lost`) instead of dropped.
- Reasons are read by a second Arabic pass (`WHRS.ocrLines`, tesseract `ara`), only for items without a saved reason and only when confidence >= 75; contract numbers come from the English pass.
- Matching (preview): same item never doubles; details missing from a photo are kept; approved/rejected never goes back to waiting; a hand-logged request is replaced by the system's record; an older balance never replaces a newer one.
- "From my attendance" items are already inside the day's punches, so they no longer count twice in actual hours worked.

## v24.1 (2026-12-26) A private link can no longer wipe the saved schedule
- Bug since v15.1: `linkImport` could run before the `roster` doc was read, so its save replaced the whole schedule with the link's days. Now it waits for the account's settings and schedule; `rsSave` merges with the stored doc if it was not read yet.
- Update code (link only): `fill:{date:...}` = roster days used only where nothing is saved; with it, an empty roster photo list is restored from the newest weekly snapshot (`WHRS.rescue`).
- A day counted "as rostered" is cleared when the roster turns it into a day off.

## v24.2 (2026-12-26) Extra-time cards are no longer dropped when the length is misread
- OCR sometimes cuts the length ("1 outside the roster" for 0:31). Such a card used to be skipped silently. `lenOf` in shotparse.js now works it out: fingerprint items from their start and end, airport trips in the balance from the break (rounded up to 10 min), and only when the digits that were read agree.
- If it still can't be known, the card goes to `lost` with `m:null` and the upload result says which one (`xLostM`), unless it is already saved.

## v25 (2026-12-26) Fingerprint table, review and month close inside the app (review.js)
- Goal (his words): he uploads the photos from laptop or phone, and saving, reading, calculation and review all happen in the app, without Claude.
- shotparse `shiftRows`: Attendance > "Shift by shift". The table lists the whole team; only rows of `sp.me` are kept, colleagues' rows are never stored. `sp.me` = the name above "My account" in the side menu of the first full-screen photo, editable under "How it counts". A row whose worked time or late/early figure disagrees with its times gets `chk`.
- Doc `sp`: `fp:{<d_pi_po>:{d,pi,po,ai,ao,st,chk}}`, `po` (punches outside the roster), `ig` (unclaimed items marked "not work"), `cl:{<month>:{at,paid,deep,left,worked,rate,rec}}` closed months, `me`.
- A day whose pieces are all in `fp` gets `att[d]={src:'sp',fp:1,p}`. Attendance cards never replace it (they list only pieces needing a reason). Days edited by hand still win. With cards only, the pieces without a card count as rostered.
- Hours worked: on `fp` days only the part of an extra-time item outside the punches is added.
- review.js: `unclaimed` (extra >= grace minutes with no item), `steps`, `figures` (system vs items as of the photo's day, expected month end by system and by items), `fresh` (which photos are old), close box, Home alerts, lines in the PDF report.
- Update code accepts `fp:[...]` and `po:[...]`.
- Photo upload (shift.js gUpload/readShots): each photo is copied into memory first, its hash is kept on the `sp.img` entry (`hs`), and the same photo uploaded again is read again but not stored twice (photos saved before v25 have no hash). Reading is tried twice; photos that could not be read are counted in the result line instead of being skipped silently.
- Fingerprint rows (shotparse.js shiftRows): a lost leading 1 (11:27 read as 1:27) is put back only when the worked length of the row then agrees exactly; the length itself may lose its colon.

## v26 (2026-12-28) One opening, balance reasons, one payslip upload
- boot.js (loaded last): while the app starts, `renderAll` is held back; it waits for the account (`syncAt`), runs every loader in `window.WHTicks` once, draws once and lifts the cover (4 s at most). A new part with its own data pushes its loader (returning a promise) onto `WHTicks`; no start-up `setTimeout(renderAll)`.
- sw.js is cache-first: files are saved whole in install, so **V must change with every release** and new files must be in `FILES`. When a new version is ready a bar offers "حدّث".
- cloud.js: a device that already has data opens from it at once. Nothing is uploaded before the first cloud read (`WHfresh()`); documents edited before it are joined with the cloud copy (`merge3`). Automatic writers (followRoster, autoArchive, obMigrate, linkImport) wait for `WHfresh()`. Documents are compared regardless of key order.
- Section buttons: `lastIn` could hold a page of another section (the Attendance button opened Home); `openSec` checks it.
- Balance (`co`): items round up to 10 minutes after taking out the deep-night part; night airport trips are only in deep night; time added by hand comes from the system figure. Tapping a balance tile (`balWhy`) lists its items and the reason for a gap.
- "+" menu starts with show / hide amounts; amounts are still hidden on every open. #privBtn is hidden (it sat behind "+").
- Payslip: one upload button. When month, totals and net are read and agree, it saves itself (`psStore`); otherwise it waits for a review. Received date = pay day of the next month. "مسح كل شيكات الراتب القديمة" clears doc `slips` and every `p-<month>` with its photo; money flow stays.

## v27 (2026-12-28) Obligations in pounds, quick entries in "+", refreshed plan
- `e-*` obligations take `eg` (amount typed in EGP; `amt` stays the OMR every page reads, = eg / plan rate), `ev` (every N months, counted from `sm`, see evOn in index.html) and `lo` (OMR, the least a changing one needs to count as covered). Plan doc has `rate` (EGP per OMR, 140 if unset); setRate() rewrites `amt` of every `eg` obligation.
- Several `fam` obligations: a transfer to family covers them in due order (fixed before changing, bigger first) until the money runs out (famCov, `x.cov`); only covered ones are dropped from the cash flow, so nothing counts twice. With a single `fam` obligation any transfer marks it paid, as before.
- calc(): money for a short month in the next 3 (a first rent) is held back before the list gets anything (`hold`).
- quick.js: "+" entries spent / sent to Egypt / paid an obligation, through window.WHQuickX. Transfers go through WHLife.famAdd, same record as the family page. The old "expense" entry was replaced by "spent".
- Link code `fin.re:1` = newer version of his plan: updates obligations by key (paid ticks stay), removes the keys in `rm`, takes the new order and dates, never brings back a step he deleted, and names other obligations he already had. `exp` entries take `g` (EGP), `ev`, `lo`; `fin.rate`. Without `ecoTo`, saving mode is turned off.
- Bug it repairs: opening the laptop link before the full link put the laptop first.

## v28 (2026-12-30) Priority order, receipt photos are kept
- His order: Oman obligations, Egypt obligations, then what he wants to do. `byPri` (index.html) sorts expItems and the due bar; plan page sections run 1 Oman, 2 Egypt (collapsible, `gOpen`), 3 steps, then deposit, months, numbers. The expenses page and the "paid an obligation" sheet have the same two groups.
- withRent(): an unpaid one-time `cat:'home'` obligation in Oman (first rent) is also shown in its place among the steps, display only.
- Receipt photos (budget page, "+" > receipt) were read and dropped. Now uploaded before reading; the expense carries `img` (asset id, kept by cleanM). Shown in the receipt box and as a photo button in the cash flow. WHImg(id) opens a photo. Roster, system, payslip and invoice photos were already kept.
- cloud.js: a live or pulled change that names a photo missing on this device downloads it (wantBlobs, retries while the other device is still uploading); pullBlobs reads past 1000 files.
- Weekly spending (life.js wbOf/wbBox, budget page): week = monthly figure x 12/52, week starts on the app's own start day. The monthly figure follows the food and personal obligations by title unless he types one (`P.wbM`). Counted categories in `P.wbC` (default food, health, fun, other). Only logged expenses count: ticked obligations and plan purchases do not. Alert at 80% and above 100%: home chip, message after "I spent", notification.
- Finished instalments (plan.js insts/freeNow/freeBox): `cat:'inst'` obligations with a last month. From the month after, the amount is shown as savings in month by month, and one tap logs it to the next step, once a month (`PL.fr`). The plan totals already included it, so dates do not change.

## v29 (2026-12-30) Commissions: read the work system's photo, move new entries to it (coms.js)
- coms.js (after quick.js, in sw.js FILES): `ComParse` (pure, works in node) + the UI that features.js places on the commissions page through `WHComUI`; it reaches the data through `window.WHCom`.
- Photo of admin.mahdcars.com/commissions/mine ("My batch"): agreement, type, processing month, status, commission. That page has no eligible charge, so the charge is worked out from the type's rate (`der`); a charge he typed stays when the commission agrees. Commissions the first pass lost or read without the point are read again on their own (`WHRS.ocrLines(...,'eng')`). A voided row is struck out and loses its status: `decide` leaves it out, using "Batch total" when it was read. Nothing is saved before he reviews; the review compares the sum with the batch total. Matching = same agreement + type, so reading again doubles nothing.
- Entry fields: `bm` (batch month, wins over the date), `wk:1` (already in the work system). Doc `coms` also has `img` (photos: id, hs, bm) and `codes` (type names). Batch "December 2026" = 16 Dec to 15 Jan, due in January.
- Moving out: rows for "Add commission entries > Paste or import": `RNT-1048,type,category,days,rate,charge[,notes]`. Only `rental` and `baby_seat` are names the system itself shows; the others are guesses, editable in the sheet, and confirmed when he presses "pasted and saved". Finished / Paid are tick boxes there, not columns. RES numbers cannot be pasted.
- Work system lists: types Cross Boarder (UAE), Out of Zone, Seniour Driver, WIFI, Young Driver, Rental, Upgrade, Baby Seat, Additional Driver, Full Coverage; categories Haval, Jeep, Pajero, PATROL, Sportage.
- A rental can be saved with no commission amount (the system works it out); the next photo fills it.

## v30 (2026-12-30) One entry per obligation
- Cause of the doubled phone bill: the first plan link matched his own phone entry (same amount) and kept it; the next link had a new amount, matching was by equal amount only, so a second entry was added beside it.
- Now a refreshed plan (`fin.re`) looks for a similar own entry (same place, close amount, a shared meaningful word; phone words count as one) and that entry gives way (`giveWay`): months before the new start stay on the old entry, months ticked later move to the new one.
- `fin.exp[].one` = words. The obligation must stand alone, any other entry in the same place with one of these words and a close amount gives way.
- Plan page: a "may be the same obligation" box (dups/dupBox) with keep one / they differ (`PL.nd`).

## v31 (2026-12-30) After-midnight work linked to its request, roster weeks start on Saturday
- A request for work after midnight can carry the date of the next day (shift of the 10th, request dated the 11th, 00:10-01:15). review.js `covered` and shift.js `outP` compare real clock times with the day before and after, so it is not shown as uncounted and not added twice to the hours worked.
- `FP0` (review.js): the fingerprint machine was not working 1-11 Dec 2026, so missing days or punches before the 12th are not flagged. Rows that exist are still checked for uncounted time.
- rosterparse.js: `ws` is always the Saturday of the week, also for a photo that starts on another day (old entries are shown under their Saturday by rsLoad). A day name OCR missed between two others gets its column back; before, every later day moved by one. Photos of the same week show when they were uploaded; none is deleted.
- Bug found while testing: when OCR missed the first day number (today's highlighted day, or a cropped edge) the reader took the nearest such weekday to today, so the 26 Dec roster read on 30 Dec landed on 2-8 Jan and the 1-4 Dec one on 29 Dec-1 Jan. `firstDate` now takes the date that fits the most day numbers and month names; a header with no day number is refused unless a week was picked.
- `rsFix` (features.js, once per suspicious photo: week not starting on Saturday, or later than the week it was uploaded in) reads it again, moves it to its real week and puts back the days it had overwritten (from `hist`). Entries read by v31 carry `ok:1`.
- `withCarry`: reading a week again keeps the after-midnight part of its Friday, which only the next week's photo shows.

## v32 (2026-12-30) Custody page: photos and one number (custody.js)
- MOHAMED's ask: upload invoice photos to the custody and type only a number, either "handed to the company" or "the company gave it back". Custody existed since v5 but was hidden as the third switch of Money flow; it is now its own tab `cu` in the accounts section and an item in "+". `go('cus')` leads there.
- Same records: `ci-*` (invoice; handed = `deliv:true`, `dd`) and `cf-*` (money from the company). Photos: `aid`/`ct` first one, `im:[{id,ct}]` the rest, on both kinds; kept when a backup is restored (cxIm). It does not touch personal accounts. The balance changed in v34.
- The earlier card (base amount, invoice number, statements) is whole, folded under the new one.

## v33 (2026-12-30) A confirmed day that lost its record comes back
- 4 Dec 2026 showed as "?" in the calendar: its attendance was in `sp.att` and its shift in the roster, but the `d-2026-12-04` record was gone. The two are saved separately, so one write can be lost (probably a reload of `sp` between them; not reproduced on his data).
- `followRoster` (shift.js) now writes `sp` before the days, and puts back a past confirmed day whose record is missing (seen on two rounds, no leave on it, not wiped by "start from today" after it was confirmed).

## v34 (2026-12-30) Custody: the float first, then his own money; photos kept at once
- MOHAMED: the company gave him a fixed float (`cusBase`, editable on the page); whatever he pays above it is his own money. WHCus.stat uses cusStat: left = float + returned - invoices, own = what is above it. A hint under the amount shows the split before saving.
- Rule: every photo he uploads must be kept. Photos are stored when picked, on a `ci-*` record with `dr:1` and amount 0 that waits for the number (survives closing, syncs). `dr` records are left out of sums, lists, statements and the Excel file.
- Deleting an entry no longer deletes its photos (undo used to bring the entry back without them); only the ✕ on a waiting photo or in the old card does.
- cloud.js flush: one file that fails to upload no longer blocks the files after it; it is tried again every 15 seconds.

## v35 (2026-12-31) Calculation review fixes, fewer pages in sight, month close in steps
- Money flow (`monSum`, features.js): overtime is paid apart from the payslip, so logging the salary keeps it as expected until it is received. A salary that lands up to 5 days before pay day belongs to that pay day (`payOf`). New income kinds `ot` and `com`; a commission logged by hand, or inside the payslip, is not expected again.
- Overtime received: one entry `m-ot<yyyymm>` in money flow (`WHOtGot`), typed on the salary page (`WHRev.otBox`) or in the month close, compared with what is owed.
- `e.pa` {month: amount}: what a paid month really cost (`keepPaid`, index.html). An edited amount applies from the current month on; a new pound rate changes nothing already paid.
- Debt payments (`dp`) show in money flow, category `debt`.
- Absent days take basic / 30 each off the expected salary (`p.abs`, `p.absN`). Rest days above the quota are only a warning with the amount: whether the company deducts them is not known.
- co(): with a balance photo, core roster nights from the photo's day up to today are added (`since`), so Home, salary, forecast and the match page show one figure.
- Due bars (#expBar, #mnBar) show on Home only (html[data-s]). Extra time page: finished items folded (`fold`).
- tidy.js (loaded before boot.js): Accounts pages in four sets (`WHSets`, drawn by ui.js as #side + #sideS); Tasks moved beside Home.
- review.js `wizBox`: closing the month in four steps (photos, notes, close, report), from the last day of the month.
- offStats: a day marked sick / annual / absent is not a rest day, even when the roster shows it off (20 Dec 2026 is sick leave: rest days 5 of 5).

## v36 (2026-12-31) All section pages visible, adhkar counter fixed
- `#side` no longer scrolls sideways: equal columns with the icon above the name in one row from 900px, rows of up to 4 below that. Settings tabs wrap on a phone.
- Adhkar counter: `.zkTap>span{position:relative}` also matched the touch ripple (`.rpl`, a span added by ui.js) and put it in the flow, so the button grew to about 1700px. The rule now names `.zkL`, and `.rpl` is always absolute.
- Cache `wh-v51`.

## v37 (2027-01-01) Custody appears once
- The third switch inside Money flow (`mvSeg`) only opened the custody tab, so it is removed. The custody page, its data and the "+" item are unchanged. Cache `wh-v52`.

## v38 (2027-01-01) The assistant (chatparse.js, chat.js)
- MOHAMED: too many lists, he wants one place to type or say "spent 5 on food", "received the salary", "paid X". No cost, no outside service. Photos stay on their own pages (his words). Name chosen by him: المساعد (`NAME` in chat.js).
- New group `chat` after Home (side menu and phone bar). Nothing was removed.
- chatparse.js: pure (`ChatParse.parse(text, ctx)`, works in node), key words and figures only: Arabic number words, pounds / rials / baisa, dates, several entries in one sentence, questions. Unsure = `pick` (asks) or `none` (saves nothing).
- chat.js: every entry is a card first, saved only on "سجّل", with "تراجع" after. Writes through the same functions as the pages (saveM, saveE, WHLife.famAdd, WHOtGot, saveCx, saveTask), so totals and sync need nothing new. Warns when a similar entry, or a salary within 12 days, is already there. Questions read monSum / expItems / co / wbOf.
- An obligation paid with another amount keeps its own amount; only that month gets `pa`.
- Words he files under a category by hand are remembered in `P.chW`. The conversation is per device (localStorage `whchat:<email>`, last 80); older amounts are covered while amounts are hidden.
- Voice: browser SpeechRecognition (ar-EG), off until he agrees on that device (`whvoice`), because Chrome sends the audio to Google. No on-device Arabic pack in Chrome as of Jan 2027.
- Payslip: a salary typed by hand around the pay day is no longer logged again when the payslip is saved after a review either (before: only when it saved itself).
- Attendance, overtime, leave and commissions are not logged from the chat; it opens their pages. Cache `wh-v53`.
