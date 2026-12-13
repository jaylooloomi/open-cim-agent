"""Regenerate optional display geometry with CadQuery 2.8, trimesh and pycollada."""
import base64, json, sys
from pathlib import Path
import numpy as np
import trimesh
here=Path(__file__).resolve().parent
meshes={}
def pack(name,vertices,faces,scale):
    def binary(values):
        return base64.b64encode(values.tobytes()).decode()
    pts=np.rint(np.array(vertices)*scale)
    assert np.max(np.abs(pts))<32768 and len(pts)<65536
    meshes[name]=[binary(pts.astype('<i2')),binary(np.array(faces,dtype='<u2')),scale]
# ROS-Industrial kuka_experimental 8d9292b04a22628b1b78d989e2ddd3abb913bf92
root=Path(sys.argv[1])/'kuka_kr120_support/meshes/kr120r2500pro/visual'
for path in sorted(root.glob('*.dae')):
    mesh=trimesh.load(path,force='mesh')
    pack(path.stem,mesh.vertices,mesh.faces,20000)
assert len(meshes)==7
import cadquery as cq
def tool(x,y,z,w,d,h,r=0):
    m=cq.Workplane('XY').box(w,d,h).translate((x,y,z))
    return m.edges('|Z').fillet(r) if r else m
def steel(w,d,h):
    return tool(0,0,0,w,d,h).edges('|Z').chamfer(5).edges('#Z').chamfer(.8)
def export(name,m):
    v,f=m.val().tessellate(.06,.15)
    pack(name,[p.toTuple() for p in v],f,100)
def drill(m,x,y,h):
    corners=[(i*x,j*y) for i in (-1,1) for j in (-1,1)]
    return m.faces('>Z').workplane().pushPoints(corners).cboreHole(9,15,7,h+1)
for upper in (True,False):
    h=34 if upper else 48
    m=drill(steel(184,158,h),78,65,h)
    for i in (-1,1):
        for j in (-1,1):
            m=m.cut(tool(i*87,j*38,h/2,18,18,18,2))
            m=m.cut(cq.Workplane('YZ').center(j*31,-6).circle(5).extrude(220,both=True))
            m=m.cut(cq.Workplane('XZ').center(j*48,-8).circle(6).extrude(200,both=True))
        m=m.cut(tool(i*70,0,0,10,14,80,4))
        m=m.cut(tool(0,i*78,h/2,36,12,14,2))
    if upper:
        m=m.union(tool(0,0,-23,107,79,14,12))
        m=m.cut(cq.Workplane('XY').circle(8).extrude(80,both=True))
    else:
        m=m.cut(tool(0,0,18,116,91,29,14)).cut(tool(0,0,16,129,36,25,6))
        m=m.cut(tool(22,-17,2,48,26,13,4))
        for i in (-1,1):
            for j in (-1,1):
                m=m.union(tool(i*46,j*33,10,10,10,16,4.8))
        # Relief at the die opening, radiused pocket lips and locating bores.
        m=m.cut(tool(0,0,24,119,94,3,15)).cut(tool(0,0,24,131,39,3,7))
        for i in (-1,1):
            for j in (-1,1):
                m=m.cut(cq.Workplane('XY').center(i*46,j*33).circle(3).extrude(25))
                m=m.cut(tool(i*24,j*45,19,10,10,16,4))
    export('core' if upper else 'cavity',m)
cap=steel(205,232,18)
for i in (-1,1):
    cap=cap.cut(tool(0,i*113,0,101,47,26,6))
    for j in (-1,1):
        for x,y,r in [(83,95,9),(68,107,5),(74,62,6),(47,78,4),(86,30,3)]:
            cap=cap.cut(cq.Workplane('XY').center(i*x,j*y).circle(r).extrude(20,both=True))
        cap=cap.cut(tool(i*101,j*47,0,22,14,26,3))
cap=cap.cut(cq.Workplane('XY').circle(15).extrude(20,both=True))
export('crown',cap)
(here/'meshes.json').write_text(json.dumps(meshes,separators=(',',':')))
