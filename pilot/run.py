"""Single cavity reference case. Millimetres. Offline geometry only."""
from pathlib import Path
import json
import cadquery as cq

p = json.loads(Path('phone.json').read_text())
L,W,H,t,r = (p[k] for k in ('length','width','height','wall','radius'))
x,y,d = p['badge']
a, tol = p['allowance'], p['tolerance']
if not (0<t<r<min(L,W)/2 and t<H and 0<x<L-2*r and 0<y<W-2*r
        and 0<d<20 and 0<tol<t and 0<=a<H-t):
    raise ValueError('Unsupported dimensions')
out = Path('out')
out.mkdir(exist_ok=True)
(out/'report.json').unlink(missing_ok=True)
Path('index.html').unlink(missing_ok=True)
events = []

def stage(station, task, model, **data):
    key = str(len(events)).zfill(2)
    if not model.val().isValid() or len(model.solids().vals()) != 1:
        raise ValueError(task)
    cq.exporters.export(model, str(out/(key+'.step')))
    vertices, faces = model.val().tessellate(0.02)
    events.append(dict(station=station, task=task, step=key+'.step',
                       volume=round(model.val().Volume(),3), data=data,
                       mesh=[round(v,5) for f in faces for i in f for v in vertices[i].toTuple()]))

def block(l,w,z,h,radius=0):
    body = cq.Workplane('XY',origin=(0,0,z)).rect(l,w).extrude(h)
    return body.edges('|Z').fillet(radius) if radius else body

def vol(body):
    return sum(s.Volume() for s in body.solids().vals())

outer = block(L,W,0,H,r)
inner = block(L-2*t,W-2*t,t,H-t,r-t)
badge = block(x,y,-d,d)
part = outer.cut(inner).union(badge)
stage('CAD','手機殼設計與 DFM',part, **p, draft='零拔模，僅供幾何測試')
part = cq.importers.importStep(str(out/'00.step'))
plate = block(L+40,W+40,H,20)
blank = block(L+40,W+40,-20,H+20)
travel = [900,500,450]
if any(u>v for u,v in zip([L+40,W+40,H+20],travel)):
    raise ValueError('F5 provisional envelope exceeded')
stage('庫房','一模一穴 · 母模備料',blank,BOM=['A 母模','B 公模','E01 字牌電極'],F5待核對行程=travel)
rough = blank.cut(outer)
stage('CNC','A 母模主腔去料',rough)
electrode = block(x,y,0,25)
stage('CNC','E01 電極成形',electrode)
box = electrode.val().BoundingBox()
err = max(abs(box.xlen-x),abs(box.ylen-y))
stage('CMM','E01 外形檢查',electrode,error_mm=err)
if err>tol:
    raise ValueError('Electrode rejected')
cavity = rough.cut(electrode.translate((0,0,-d)))
stage('EDM','A 字牌凹穴 · 零間隙近似',cavity,depth=d)
measured = vol(rough.cut(cavity))/(x*y)
stage('CMM','A 字牌平均深度檢查',cavity,depth_mm=measured)
if abs(measured-d)>tol:
    raise ValueError('Cavity rejected')
core = plate.union(inner).union(block(L-2*t,W-2*t,t-a,H-t+a,r-t))
stage('CNC','B 公模 · 保留餘量',core)
for attempt in range(2):
    delta = t-core.val().BoundingBox().zmin
    stage('CMM','B 底面檢查' if not attempt else 'B 返工複測',core,
          excess_mm=round(delta,5), tolerance=tol,action='返工' if delta>tol else '檢查結果')
    if abs(delta)<=tol:
        break
    if delta<0 or attempt:
        raise ValueError('Core rejected')
    core = core.cut(block(L,W,-H,H+t))
    stage('CNC','B 修除底面餘量',core)
overlap = vol(core.intersect(cavity))
if overlap>1e-6:
    raise ValueError('Interference')
stage('組模','兩模仁閉合 · 檢查實體交集',cavity.union(core),overlap_mm3=overlap)
sample = blank.cut(cavity).cut(core)
missing,extra = vol(part.cut(sample)),vol(sample.cut(part))
stage('試模','閉模空間反推成品 · 零收縮',sample,missing_mm3=missing,extra_mm3=extra)
if missing+extra>1e-5:
    raise ValueError('Mismatch')
report = dict(release=False, events=[{k:v for k,v in e.items() if k!='mesh'} for e in events])
(out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
Path('index.html').write_text(Path('view.html').read_text().replace('THREE_LIB',Path('three.min.js').read_text()).replace('EVENT_DATA',json.dumps(events).replace('<','\\u003c')))
print(len(events), overlap, missing, extra)
