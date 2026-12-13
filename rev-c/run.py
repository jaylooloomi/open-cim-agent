import hashlib
from math import atan, degrees
from pathlib import Path
import json
import cadquery as cq

source = Path('../cases/phone-case-rev-c/product.step')
digest = hashlib.sha256(source.read_bytes()).hexdigest()
if digest != 'e73540059031543b53489104b05a909e79dd8c66df2244c2a6413df4e2a45bb3':
    raise ValueError('Expected Rev C')
out = Path('out')
out.mkdir(exist_ok=True)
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

def vol(s):
    return sum(v.Volume() for v in s.solids().vals())

part = cq.importers.importStep(str(source))
stage('CAD','Rev C 原始產品',part,sha256=digest)
rim = part.faces('<Z').val()
def taper(wire,height,angle):
    return cq.Workplane(obj=cq.Solid.extrudeLinear(wire,[],(0,0,height),angle))

outer = taper(rim.outerWire(),10,2)
inner = taper(rim.innerWires()[0],8,2)
target = outer.cut(part)
def plate(z,h):
    return cq.Workplane('XY',origin=(0,0,z)).box(120,200,h,centered=(True,True,False))

blank = plate(0,30)
base = plate(-20,20)
stage('庫房','A 母模毛坯',blank,size_mm=[120,200,30])
a = blank.cut(outer)
stage('CNC','A 母模 · 理想去料',a,draft_deg=2)
rough = inner.union(target).union(base)
stage('CNC','B 公模與鏡頭孔封膠凸台',rough)
grooves = inner.cut(target)
print('grooves',vol(grooves),len(grooves.solids().vals()),flush=True)
if len(grooves.solids().vals())!=2:
    raise ValueError('Unexpected ribs')
electrode = grooves.union(cq.Workplane('XY',origin=(0,-22,8)).box(40,30,12,centered=(True,True,False)))
stage('CNC','E01 雙肋槽電極 · 零間隙',electrode)
depth = 8-electrode.faces("<Z").vals()[0].Center().z
stage('量規','E01 凸出量',electrode,depth_mm=round(depth,5))
if abs(depth-.55)>1e-5:
    raise ValueError('Electrode rejected')
for dz in (.15,0):
    core = rough.cut(electrode.translate((0,0,dz)))
    stage('EDM','B 肋槽初加工' if dz else 'B 肋槽返工',core,offset_mm=dz)
    excess = vol(core.intersect(part))
    stage('量規','B 產品干涉檢查' if dz else 'B 返工複測',core,overlap_mm3=excess)
    if (excess>1e-5)!=bool(dz):
        raise ValueError('Unexpected interference')
a = cq.importers.importStep("out/02.step")
core = cq.importers.importStep("out/08.step")
checks = {}
for gap in (0.1,0.5,1,2,5,8,11):
    checks[gap] = [vol(a.translate((0,0,gap)).intersect(part)),vol(core.translate((0,0,-gap)).intersect(part))]
    if max(checks[gap])>1e-5:
        raise ValueError("Opening interference")
overlap = vol(core.intersect(a))
if overlap>1e-5:
    raise ValueError('Overlap')
stage('組模','閉合檢查',a.union(core),overlap_mm3=overlap)
sample = blank.cut(a).cut(core)
missing,extra = vol(part.cut(sample)),vol(sample.cut(part))
stage('試模','零收縮反推',sample,missing_mm3=missing,extra_mm3=extra)
if missing+extra>1e-5 or abs(vol(sample)-vol(part))>1e-5:
    raise ValueError('Mismatch')
report = dict(opening_mm_to_A_B_overlap_mm3=checks,release=False, events=[{k:v for k,v in e.items() if k!='mesh'} for e in events])
(out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
Path('index.html').write_text(Path('view.html').read_text().replace('THREE_LIB',Path('three.min.js').read_text()).replace('EVENT_DATA',json.dumps(events).replace('<','\\u003c')))
print(len(events), overlap, missing, extra)
