from pathlib import Path
import hashlib,io,tarfile,urllib.request
engine=Path('cad/occt-import-js.wasm')
expected='33391fc9d94ea5c869a6718488bf0a9a464222bac9bdc764dfe1690cef281952'
if not engine.exists():
 with urllib.request.urlopen('https://registry.npmjs.org/occt-import-js/-/occt-import-js-0.0.23.tgz',timeout=90) as src:
  with tarfile.open(fileobj=io.BytesIO(src.read()),mode='r:gz') as package:
   binary=package.extractfile('package/dist/occt-import-js.wasm').read()
 if hashlib.sha256(binary).hexdigest()!=expected:
  raise ValueError('OCCT download checksum mismatch')
 engine.write_bytes(binary)
if hashlib.sha256(engine.read_bytes()).hexdigest()!=expected:
 raise ValueError('OCCT checksum mismatch')
import json,base64
read=lambda path:Path(path).read_text()
data=json.JSONDecoder().raw_decode(read('../rev-c/index.html').split('const steps=')[1])[0]
assets={'factory': 'data:image/jpeg;base64,'+base64.b64encode(Path('factory.jpg').read_bytes()).decode()}
for image in Path('design').glob('*.png'):
 assets[image.stem]='data:image/png;base64,'+base64.b64encode(image.read_bytes()).decode()
for image in Path('design').glob('*.webp'):
 assets[image.stem]='data:image/webp;base64,'+base64.b64encode(image.read_bytes()).decode()
theme=read('design/base.css').replace('url(factory.jpg)','var(--plant)')+read('design/theme.css')+read('design/pro.css')
out='''<!doctype html><html lang="zh-Hant"><meta charset=utf-8><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><title>Open Machining Agent · 模具工廠</title><style id="workspace">'''+read('style.css')+'</style><style id=design media=\"not all\">'+theme+'</style><body><div id="app"></div><dialog></dialog><output></output>'
wasm=base64.b64encode(Path('cad/occt-import-js.wasm').read_bytes()).decode()
for js in [read('cad/occt-import-js.js'),'const wasm64='+json.dumps(wasm),read('../rev-c/three.min.js'),read('lucide.min.js'),'const assets='+json.dumps(assets)+', steps='+json.dumps(data),"for(const id in assets){const [meta,data]=assets[id].split(',');assets[id]=URL.createObjectURL(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:meta.slice(5,meta.indexOf(';'))}))}","const translations="+read("design/locales.json")+";\n"+read("design/i18n.js")+"\nconst indexedParts="+read("design/meshes.json")+";\n"+read("design/scene.js")+'\n'+read('design/revc.js')+'\n'+read('design/pro.js')+'\n'+read('design/start.js')+'\n'+read('design/ui.js')+'\n'+read('app.js')]:
 out+='<script>'+js+'</script>'
Path('index.html').write_text(out+'<!--'+read('THREE-LICENSE')+read('Lucide-LICENSE')+read('design/NOTICE.txt')+'--></body></html>')
