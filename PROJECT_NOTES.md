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
- sw.js: service worker; bump cache name (now wh-v15) and list every new file in FILES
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
