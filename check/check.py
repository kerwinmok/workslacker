import subprocess,os,sys,time,socket,shutil,json,base64,psutil,re,threading
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__));REPO=os.path.dirname(HERE);fails=[]
def ok(l,c,x=''):
    print('ok  ' if c else 'FAIL',l,x,flush=True)
    if not c: fails.append(l)
def windows():
    r=[]
    for p in psutil.process_iter(['name','cmdline','create_time']):
        for a in (p.info['cmdline'] or []):
            if a.startswith('--app=') and '--type=' not in ' '.join(p.info['cmdline']): r.append((p.pid,a[6:]))
    return r
def servers():
    r=[]
    for c in psutil.net_connections('tcp'):
        if c.status=='LISTEN' and c.laddr.ip=='127.0.0.1' and 8765<=c.laddr.port<=8785: r.append((c.laddr.port,c.pid))
    return sorted(r)
def closewin():
    for p in psutil.process_iter(['name']):
        if p.info['name'] in('chrome.exe','msedge.exe'):
            try: p.kill()
            except psutil.Error: pass
    time.sleep(.5)
def stop():
    for _,pid in servers():
        try: psutil.Process(pid).kill()
        except psutil.Error: pass
    closewin()
def launch(root,limit=40):
    t=time.time();subprocess.run(['cmd','/c',os.path.join(root,'workslacker.bat')],cwd=root)
    while time.time()-t<limit:
        w=windows()
        if w: return time.time()-t,w[0][1]
        time.sleep(.02)
    return time.time()-t,None
def req(raw,port,parts=1):
    c=socket.create_connection(('127.0.0.1',port),timeout=20);n=max(1,len(raw)//parts)
    for i in range(0,len(raw),n): c.sendall(raw[i:i+n]);parts>1 and time.sleep(.01)
    b=b''
    while True:
        d=c.recv(65536)
        if not d: break
        b+=d
    c.close();h,_,body=b.partition(b'\r\n\r\n');return h.decode(),body
get=lambda p,port:req(f'GET {p} HTTP/1.1\r\nHost: x\r\n\r\n'.encode(),port)
def setup(name,src):
    root=os.path.join('C:\\','usb test '+name);shutil.rmtree(root,ignore_errors=True);os.makedirs(root)
    for f in ['app.js','index.html','style.css','workslacker.bat','open-workslacker.html','advisors-config.js','advisors.json']: shutil.copy(os.path.join(src,f),root)
    return root
new=setup('new',REPO);old=setup('old',os.path.join(HERE,'old'))
for name,root in (('old',old),('new',new)):
    first=[];again=[]
    for _ in range(3):
        stop();dt,u=launch(root);first.append(dt);time.sleep(1);closewin();dt,u2=launch(root);again.append(dt);same=u==u2
    print(name,'first launch',[round(x,2) for x in first],'relaunch',[round(x,2) for x in again],u,flush=True);ok(name+' opens its server',bool(u and u.startswith('http://127.0.0.1:')) and same,str(u))
    port=servers()[0][0];idle=socket.create_connection(('127.0.0.1',port));time.sleep(.2);t=time.time();b=get('/app.js',port)[1];dt=time.time()-t;idle.close()
    print(name,'app.js with an idle connection open',round(dt*1000),'ms');name=='new' and ok('idle connection does not block',dt<.5)
    ts=[]
    for _ in range(15): t=time.time();get('/app.js',port);ts.append(time.time()-t)
    m=psutil.Process(servers()[0][1]);print(name,'app.js',round(sorted(ts)[7]*1000,1),'ms, server memory',m.memory_info().rss>>20,'MB');ok(name+' serves app.js intact',b==open(os.path.join(root,'app.js'),'rb').read())
P=port;print('processes on the port range',servers())
cfg={"advisors":[{"name":"Zoë Müller"},{"name":"Test Person"}],"signature":"x"*70000};body=json.dumps(cfg,ensure_ascii=False).encode();r=f'POST /api/config HTTP/1.1\r\nHost: x\r\nContent-Length: {len(body)}\r\n\r\n'.encode()+body
ok('saves config',req(r,P)[1]==b'{"status":"saved"}');ok('advisors.json',json.load(open(new+'\\advisors.json',encoding='utf8'))==cfg);js=open(new+'\\advisors-config.js',encoding='utf8').read();ok('advisors-config.js',json.loads(js[js.index('= ')+2:].strip().rstrip(';'))==cfg)
ok('config in 40 pieces',req(r,P,40)[1]==b'{"status":"saved"}');ok('reads config back',json.loads(get('/api/config',P)[1])==cfg);ok('bad json refused',req(b'POST /api/config HTTP/1.1\r\nContent-Length: 4\r\n\r\n{"a:',P)[0].startswith('HTTP/1.1 400'))
ok('404',get('/nope.js',P)[0].startswith('HTTP/1.1 404'));ok('.. blocked',get('/../x',P)[0].startswith('HTTP/1.1 403'));
for q in ['/C:/Windows/win.ini','/\\C:\\Windows\\win.ini','//C:/Windows/win.ini','/C:\\Windows\\win.ini','/%2e%2e/%2e%2e/Windows/win.ini','/\\\\localhost\\C$\\Windows\\win.ini','//localhost/C$/Windows/win.ini','/C:win.ini','/app.js::$DATA','/con','/..\\usb test old\\app.js'.replace(' ','%20')]:
    h=get(q,P)[0];ok('outside the folder: '+q,not h.startswith('HTTP/1.1 200'),h.split(chr(13))[0])

open(new+'\\style.css','a').write('/* edited */');ok('edited file picked up',get('/style.css',P)[1].endswith(b'/* edited */'))
shutil.copy(os.path.join(REPO,'advisors.json'),new);shutil.copy(os.path.join(REPO,'advisors-config.js'),new)
truth=json.load(open(HERE+'/shots/truth.json'));closewin()
SCAN="""async b64=>{const st=document.getElementById('ocr-status-text');const t=performance.now();handleScreenshotBlob(new Blob([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],{type:'image/png'}));await new Promise(r=>{const i=setInterval(()=>{if(/^ocr done|error|not available|could not/.test(st.textContent)&&activeScreenshotOcrRun===null){clearInterval(i);r()}},10)});const v=i=>document.getElementById(i).value;return {ms:Math.round(performance.now()-t),status:st.textContent,name:v('customer-name'),customerNumber:v('customer-number'),phone:v('customer-phone'),vin:v('customer-vin')}}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    def scans(url,label,check=True):
        pg=b.new_context().new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(url);ok(label+' starts with the ocr library not loaded',pg.evaluate("typeof Tesseract")=='undefined') if check else None
        for n in ['snip-card','snip-dark','full1080-light','full1080-light']:
            res=pg.evaluate(SCAN,base64.b64encode(open(f'{HERE}/shots/{n}.png','rb').read()).decode());good=all(truth[n][k]==res[k] for k in truth[n]);print('   ',label,n,res['ms'],'ms',res['status'],'' if good else res)
            if check: ok(f'{label} {n}',good)
        if check: ok(label+' no page errors',not errs,errs)
        pg.context.close()
    fu=lambda r,f:'file:///'+r.replace('\\','/').replace(' ','%20')+'/'+f
    scans(fu(old,'index.html'),'old file://',False);scans(fu(new,'index.html'),'new file://');scans(f'http://127.0.0.1:{P}/','new usb server')
    def opener():
        pg=b.new_context().new_page();t=time.time();pg.goto(fu(new,'open-workslacker.html'));pg.wait_for_url(lambda u:'open-workslacker' not in u,timeout=15000);u=pg.url;dt=time.time()-t;pg.context.close();return u,round(dt,2)
    u,dt=opener();ok('open-workslacker.html finds the server',u==f'http://127.0.0.1:{P}/',f'{u} {dt}s');stop_ports=servers()
    for _,pid in stop_ports: psutil.Process(pid).kill()
    time.sleep(.5);u,dt=opener();ok('open-workslacker.html falls back to the file',u.endswith('/index.html') and u.startswith('file:'),f'{u} {dt}s');b.close()
stop()
s=open(new+'\\workslacker.bat',encoding='utf8').read()
open(new+'\\workslacker.bat','w',encoding='utf8',newline='').write(s.replace('WindowsPowerShell\\v1.0\\powershell.exe"','WindowsPowerShell\\v1.0\\missing.exe"'))
dt,u=launch(new);ok('no powershell: opens the file',bool(u and u.startswith('file:///')),str(u));stop()
port_file=os.path.join(os.environ['TEMP'],'workslacker-server.port');open(port_file,'w').write('8770\n1\n');open(new+'\\workslacker.bat','w',encoding='utf8',newline='').write(s);dt,u=launch(new);ok('stale port file is harmless',u=='http://127.0.0.1:8765/',f'{u} {dt:.2f}s');print('port file',open(port_file).read().split());stop()
subprocess.run(['subst','X:',new]);dt,u=launch('X:\\');ok('runs from the root of a drive',u=='http://127.0.0.1:8765/',f'{u} {dt:.2f}s');ok('drive root serves app.js',get('/app.js',8765)[1]==open(new+'\\app.js','rb').read());ok('drive root ping',get('/api/ping',8765)[1]==b'workslacker:X:',get('/api/ping',8765)[1]);dt,u=launch('X:\\') if not closewin() else 0;ok('drive root relaunch reuses it',u=='http://127.0.0.1:8765/' and len(servers())==1,str(servers()));stop();subprocess.run(['subst','X:','/d'])
open(new+'\\workslacker.bat','w',encoding='utf8',newline='').write(s.replace(':POWERSHELL_CODE\n',':POWERSHELL_CODE\nthrow "blocked"\n'));hits=[]
subprocess.run(['cmd','/c','assoc','.html']);dt,u=launch(new,8);pages=[a for p in psutil.process_iter(['cmdline']) for a in (p.info['cmdline'] or []) if 'index.html' in a];ok('server script fails: opens the file',bool(pages),str(pages[:2]));stop();open(new+'\\workslacker.bat','w',encoding='utf8',newline='').write(s)
b=socket.socket();b.bind(('127.0.0.1',8765));b.listen(1);dt,u=launch(new);ok('port in use: takes the next',u=='http://127.0.0.1:8766/',f'{u} {dt:.2f}s');stop()
print('FAILED: '+', '.join(fails) if fails else 'ALL OK');sys.exit(bool(fails))
