import json, math, struct
d=json.load(open("amman_osm.json",encoding="utf8"))
lat0,lon0=31.9539,35.9106; c=math.cos(math.radians(lat0))
P=lambda la,lo:((lo-lon0)*c*111.32, -(la-lat0)*110.57)
MAJ={"motorway","trunk","primary","motorway_link","trunk_link","primary_link"}
MID={"secondary","tertiary"}
out={"maj":[],"mid":[],"min":[]}
for w in d["elements"]:
    g=w.get("geometry");h=w["tags"]["highway"]
    if not g: continue
    k="maj" if h in MAJ else "mid" if h in MID else "min"
    pts=[P(p["lat"],p["lon"]) for p in g]
    for a,b in zip(pts,pts[1:]): out[k]+= [a[0],a[1],b[0],b[1]]
for k,v in out.items():
    open(f"../../public/reel-near/roads_{k}.bin","wb").write(struct.pack(f"<{len(v)}f",*v)); print(k,len(v)//4)
