"""Browser acceptance checks for the A+B homepage. Build index.html first."""
import http.server
import os
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), http.server.SimpleHTTPRequestHandler)
base = f"http://127.0.0.1:{server.server_port}/index.html"
os.chdir(root)
threading.Thread(target=server.serve_forever, daemon=True).start()

with sync_playwright() as p:
    executable = os.environ.get("CHROMIUM")
    launch = {"executable_path": executable} if executable else {}
    browser = p.chromium.launch(**launch, args=["--no-sandbox", "--enable-unsafe-swiftshader"])
    context = browser.new_context(viewport={"width":1672,"height":941})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    def click(action):
        page.locator(f'[data-a="{action}"]:visible').first.click()
    def count(text, n=1):
        assert page.get_by_text(text, exact=True).count() == n
    def ready():
        page.wait_for_function("homeLoad==='ready'")
    def new_project(name, length=154):
        click("create")
        page.locator('[name=name]').fill(name)
        page.select_option('[name=type]', "1")
        page.locator('[name=length]').fill(str(length))
        page.locator('#params button').click()
        page.wait_for_function("project?.status==='draft'")
        click("start")
    page.goto(base)
    ready()
    count("還沒有設計，匯入或建立第一個")
    count("M-014 感測器外殼模具")
    count("Rev C 手機殼模具")
    new_project("感測器上蓋", 154)
    new_project("定位板", 95)
    page.reload()
    ready()
    assert "定位板 · v01" in page.locator(".homeContinue").inner_text()
    click("resume:0")
    page.wait_for_function("project?.params?.length===95")
    click("edit")
    page.locator('[name=length]').fill("96")
    page.locator('#params button').click()
    page.wait_for_function("project?.status==='draft'&&project?.revision===2")
    click("start")
    assert "定位板 · v02" in page.locator(".homeContinue").inner_text()
    page.locator('#file').set_input_files(root.parent / 'cases/phone-case-rev-c/product.step')
    page.wait_for_function('project?.dims==="75.5 × 153.6 × 10 mm"&&project.status==="saved"', timeout=25000)
    click("start")
    # A new tab shares IndexedDB but no JavaScript state with the previous tab.
    def reopen():
        global page
        other=page.context.new_page()
        page.close()
        page=other
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto(base)
        ready()
    identity='library.map(d=>[d.id,d.revision,d.updatedAt])'
    initial=page.evaluate(identity)
    reopen()
    assert page.evaluate(identity)==initial
    click("resume:1")
    page.wait_for_function("project?.params?.length===96 && project.revision===2")
    click("start")
    assert "product.step" in page.locator(".homeContinue").inner_text()
    click("resume:0")
    page.wait_for_function('project?.dims==="75.5 × 153.6 × 10 mm"&&project.source.byteLength>0',timeout=25000)
    click("start")
    assert page.evaluate(identity)==initial
    page.evaluate("""async () => {const db=await homeDb();await new Promise((r,j)=>{const tx=db.transaction('models','readwrite');tx.objectStore('models').delete(library[0].id);tx.oncomplete=r;tx.onabort=j;});}""")
    click("resume:0")
    page.get_by_role("button", name="重新選檔").wait_for()
    reopen()
    assert page.evaluate("library[0].status")== "missing"
    assert page.locator('[data-a="homerelink:0"]').is_visible()
    with page.expect_file_chooser() as fc:
        click("homerelink:0")
    fc.value.set_files({"name":"product.step","mimeType":"application/step","buffer":b"wrong bytes"})
    page.get_by_text("原檔不符",exact=True).wait_for()
    click("close")
    with page.expect_file_chooser() as fc:
        click("homerelink:0")
    fc.value.set_files(root.parent / 'cases/phone-case-rev-c/product.step')
    page.wait_for_function('project?.dims==="75.5 × 153.6 × 10 mm"&&project.status==="saved"', timeout=25000)
    click("start")
    assert page.evaluate(identity)==initial
    click("homeall")
    page.locator('#homeSearch').fill("product.step")
    assert page.locator('.homeEntryName').count()==1
    page.locator('#homeSearch').fill("感測器")
    assert page.locator('#homeList article').count()==1
    assert "感測器上蓋" in page.locator('#homeList').inner_text()
    click("homeall")
    for width in [1672, 1440, 1024, 960, 800, 390]:

        page.set_viewport_size({"width":width,"height":941})
        assert page.evaluate("document.querySelector('.homeAB').scrollWidth <= innerWidth"), width
        for action in ("import","create","resume:0","mopen","mrev"):
            assert page.locator(f'[data-a="{action}"]').is_visible(), (width,action)
        assert page.locator('.homeContinue time').is_visible()
        assert page.evaluate("Array.from(document.querySelectorAll('.homeAB button')).every(b=>b.offsetHeight>=44)")
        if width==1672:
            for action,x in [('import',79),('create',395),('resume:0',702)]:
                assert abs(page.locator(f'[data-a="{action}"]').bounding_box()['x']-x)<12, action
        if width<=960:
            assert page.evaluate("""document.querySelector('.homeHeroArt').getBoundingClientRect().top >=
               document.querySelector('.homeContinue').getBoundingClientRect().bottom""")
        out=os.environ.get("OMA_SCREENSHOTS")
        if out:
            Path(out).mkdir(parents=True,exist_ok=True)
            page.screenshot(path=str(Path(out)/f"home-{width}.png"))
    page.set_viewport_size({"width":1440,"height":900})
    for lang in ["en","ja","ko","zh-Hans","zh-Hant"]:
        page.select_option(".languagePicker", lang)
        assert page.locator(".homePanelHeading").first.is_visible()
        for width in (390,800,960,1024,1440,1672):
            page.set_viewport_size({"width":width,"height":941})
            assert page.evaluate("document.querySelector('.homeAB').scrollWidth <= innerWidth"), (lang,width)
    page.set_viewport_size({"width":1440,"height":900})
    for action in ["mopen","mrev"]:
        click(action)
        page.locator(".pro").wait_for()
        click("mstart")
    # Force an IndexedDB quota exception without filling the user's disk.
    page.evaluate("""()=>{
        window.originalTransaction=IDBDatabase.prototype.transaction
        IDBDatabase.prototype.transaction=function(...args){
          if(args[1]==='readwrite')throw new DOMException('Full','QuotaExceededError')
          return originalTransaction.apply(this,args)
        }
    }""")
    click("create")
    page.fill('[name=name]',"重試測件")
    page.locator('#params button').click()
    page.wait_for_function("project?.status==='error'")
    assert '本機空間不足' in page.locator('.ctx').inner_text()
    failed=page.evaluate("project.id")
    page.evaluate("()=>{IDBDatabase.prototype.transaction=originalTransaction}")
    click("retrydesign")
    page.wait_for_function("project.status==='draft'")
    reopen()
    assert page.evaluate("library[0].id")==failed
    assert page.evaluate("library.length")==4
    assert not errors, errors
    print("A+B homepage: persisted STEP, persisted and edited parameters, missing/mismatched source, filtering, 6 sizes, 5 locales and 2 demo entries passed.")
