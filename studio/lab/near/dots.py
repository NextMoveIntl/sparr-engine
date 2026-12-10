"""Illustrative fighter dots for SparrNearReel. Anonymous and synthetic: density follows the
measured nearest-area counts of 2026-10-19 (aggregates only), each dot snapped to a real street."""
import json, math, struct
import numpy as np
from scipy.spatial import cKDTree
rng=np.random.default_rng(7)
lat0,lon0=31.9539,35.9106; c=math.cos(math.radians(lat0))
P=lambda la,lo:((lo-lon0)*c*111.32, -(la-lat0)*110.57)
A={"Khalda":[31.995,35.835,9],"Tla":[31.996,35.857,15],"Sweileh":[32.025,35.840,8],"Jubeiha":[32.021,35.870,14],
"AbuNseir":[32.055,35.880,6],"Shafa":[32.050,35.920,2],"Dabouq":[31.985,35.810,2],"UmUthaina":[31.968,35.870,12],
"Rabieh":[31.975,35.885,9],"Shmeisani":[31.970,35.900,9],"Abdali":[31.962,35.910,8],"JabalAmman":[31.953,35.915,8],
"Abdoun":[31.945,35.885,9],"Sweifieh":[31.957,35.863,14],"DeirGhbar":[31.955,35.840,10],"WadiSeer":[31.950,35.820,8],
"Downtown":[31.951,35.934,10],"Hussein":[31.970,35.920,10],"Tabarbour":[32.010,35.940,8],"Marka":[31.985,35.990,9],
"Hashmi":[31.975,35.945,16],"Muqabalain":[31.910,35.910,20],"Bunayyat":[31.893,35.873,16],"MarjHamam":[31.880,35.830,8],
"Khilda":[32.000,35.805,2],"Sahab":[31.870,36.005,2],"Airport":[31.860,35.900,2]}
v=np.frombuffer(open("../../public/reel-near/roads_min.bin","rb").read(),dtype="<f4").reshape(-1,2)
tree=cKDTree(v)
pts=[]
for k,(la,lo,n) in A.items():
    cx,cz=P(la,lo)
    for i in range(n):
        for _ in range(20):
            x,z=cx+rng.normal()*0.9,cz+rng.normal()*0.9
            d,j=tree.query([x,z])
            if d<0.35:
                q=v[j]; 
                if all((q[0]-p[0])**2+(q[1]-p[1])**2>0.12**2 for p in pts): pts.append((float(q[0]),float(q[1]))); break
pts=np.array(pts); print(len(pts))
you=np.array(P(31.962,35.866)); d,j=tree.query(you); you=v[j]
dist=np.hypot(*(pts-you).T); order=np.argsort(dist)
# edges: k-nearest graph, then reveal order by distance from you
t2=cKDTree(pts); E=set()
for i,p in enumerate(pts):
    dd,jj=t2.query(p,k=4)
    for a,b in zip(dd[1:],jj[1:]):
        if a<1.8: E.add((min(i,b),max(i,b)))
E=sorted(E,key=lambda e: min(dist[e[0]],dist[e[1]])+0.15*np.hypot(*(pts[e[0]]-pts[e[1]])))
json.dump({"you":[float(you[0]),float(you[1])],"dots":[[round(a,4),round(b,4)] for a,b in pts],
 "near":[int(i) for i in order[:40]],"edges":[[int(a),int(b)] for a,b in E]},open("../../src/SparrNearReel/dots.json","w"))
print("near dists",[round(float(dist[i]),2) for i in order[:12]], "edges",len(E))
