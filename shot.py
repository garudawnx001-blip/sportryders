import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
os.makedirs('/tmp/www',exist_ok=True)
if not os.path.exists('/tmp/www/sportryders'): os.symlink('/home/claude/sr/docs','/tmp/www/sportryders')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
    def translate_path(s,p):
        f=super().translate_path(p); return f+'.html' if not os.path.exists(f) and os.path.exists(f+'.html') else f
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/tmp/www')); threading.Thread(target=srv.serve_forever,daemon=True).start()
BASE=f'http://127.0.0.1:{srv.server_port}/sportryders/'
if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch()
        for w,h in((1440,860),(390,800)):
            c=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce'); g=c.new_page(); g.on('pageerror',lambda e:print('ERR',e)); g.on('console',lambda m:m.type=='error' and print('CON',m.text))
            for u in sys.argv[1:]:
                g.goto(BASE+u); g.wait_for_timeout(400)
                g.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')"); g.wait_for_timeout(500)
                n=(u.replace('/','_').replace('#','-').replace('?','-') or 'home'); g.screenshot(path=f'/tmp/s_{n}_{w}.png',full_page=True)
