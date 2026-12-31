"""Browser smoke tests against the locally built static miniapp, no authenticated websites."""
import functools, http.server, json, os, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass

root=Path(__file__).resolve().parent.parent
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root/'dist')))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
media=root/'store-media';media.mkdir(exist_ok=True)
count=0
def verify(condition, description):
    global count
    assert condition, description
    count+=1
with sync_playwright() as p:
    executable=os.environ.get('CHROMIUM_EXECUTABLE')
    kwargs={'executable_path':executable} if executable else {}
    b=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],**kwargs)
    for width in (320,390,430):
        page=b.new_page(viewport={'width':width,'height':844}, device_scale_factor=1,is_mobile=True,has_touch=True,reduced_motion='reduce')
        errors=[];external=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('request', lambda r: external.append(r.url) if not r.url.startswith(url) and not r.url.startswith('data:') else None)
        def no_overflow():
            return page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+1')
        page.goto(url)
        page.get_by_role('heading',name='홀덤 GTO 트레이너').wait_for()
        verify(page.locator('.learning-note').is_visible(),'notice')
        verify(page.locator('a[href^="http"]').count()==0,'no external link')
        verify(no_overflow(),'preflop viewport')
        verify(page.locator('.matrix .cell').count()==169,'matrix cells')
        if width==390:page.screenshot(path=str(media/'01-preflop.png'),full_page=False)
        page.locator('.action--fold').first.click()
        verify(page.locator('.feedback').is_visible(),'preflop feedback')
        verify(page.locator('.hud__tile').nth(1).inner_text().endswith('/1'),'single attempt')
        page.locator('.next').click()
        verify(page.locator('.action--fold').is_visible(),'next question')
        page.reload()
        verify(page.locator('.hud__tile').nth(1).inner_text().endswith('/1'),'persistent record')
        page.get_by_role('tab',name='팟 오즈 계산기',exact=True).click()
        verify(no_overflow(),'pot viewport')
        verify(page.locator('.po-stat__value').first.inner_text()=='18.8%','default fixture')
        page.get_by_role('spinbutton').nth(2).fill('0')
        verify(page.locator('.po-stat__value').nth(1).inner_text()=='0.0%','zero outs valid')
        page.get_by_role('spinbutton').nth(0).fill('0')
        verify(page.locator('.empty').is_visible(),'invalid input')
        page.get_by_role('spinbutton').nth(0).fill('40')
        page.get_by_role('spinbutton').nth(2).fill('9')
        if width==390:page.screenshot(path=str(media/'02-pot-odds.png'),full_page=False)
        page.get_by_role('button',name='연습 퀴즈',exact=True).click()
        verify(page.locator('.po-scenario').is_visible(),'pot quiz')
        page.locator('.action--fold').click()
        verify(page.locator('.feedback').is_visible(),'pot quiz feedback')
        page.locator('.next').click()
        verify(page.locator('.action--fold').is_visible(),'pot quiz next')
        page.get_by_role('tab',name='레인지 뷰어',exact=True).click()
        verify(no_overflow(),'range viewport')
        verify(page.locator('button.cell').count()==169,'interactive matrix')
        page.locator('button.cell').filter(has_text='AA').first.click()
        verify(page.locator('.hand-detail__hand').inner_text()=='AA','cell detail')
        page.get_by_role('tab',name='BB',exact=True).click()
        verify(page.locator('button.cell').count()==169,'position switch')
        verify(no_overflow(),'BB viewport')
        if width==390:page.screenshot(path=str(media/'03-range.png'),full_page=False)
        page.reload()
        verify(page.get_by_role('tab',name='레인지 뷰어',exact=True).get_attribute('aria-selected')=='true','saved active tab')
        verify(not errors,'no page errors: '+str(errors))
        verify(not external,'no network outside bundle: '+str(external))
        page.close()
    b.close()
server.shutdown()
print(f'{count} browser checks passed at 320/390/430px')
