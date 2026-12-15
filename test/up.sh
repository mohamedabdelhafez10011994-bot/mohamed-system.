pkill -f "http.server 8124"; pkill -f mockcloud.py; sleep .5
(cd /home/claude/wh/cloud/test && setsid nohup python3 mockcloud.py >/tmp/mock.log 2>&1 &)
(cd /home/claude/wh/pro/site && setsid nohup python3 -m http.server 8124 >/tmp/pro.log 2>&1 &)
sleep 2
