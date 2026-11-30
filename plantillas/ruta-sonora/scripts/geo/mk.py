import json, math
from shapely.geometry import shape, box, mapping
from shapely.ops import unary_union
d=json.load(open('admin1.geojson'))
BB=(-115.4,26.0,-107.6,32.7)
clip=box(*BB)
names={}
for f in d['features']:
    p=f['properties']
    if p.get('admin') in ('Mexico','United States of America'):
        g=shape(f['geometry'])
        if g.intersects(clip):
            names[p['name']]=g.intersection(clip)
print(list(names))
lat0=29.3; k=math.cos(math.radians(lat0))
W=1000
x0,y0,x1,y1=BB
sx=W/((x1-x0)*k); H=round((y1-y0)*sx)
def pr(lon,lat): return ((lon-x0)*k*sx, (y1-lat)*sx)
def path(g,tol):
    g=g.simplify(tol,preserve_topology=True)
    polys=[g] if g.geom_type=='Polygon' else list(getattr(g,'geoms',[]))
    out=[]
    for pg in polys:
        if pg.geom_type!='Polygon' or pg.area<0.0004: continue
        for ring in [pg.exterior]:
            pts=[pr(*c) for c in ring.coords]
            out.append('M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'Z')
    return ''.join(out)
son=names['Sonora']
others=unary_union([g for n,g in names.items() if n!='Sonora'])
res={'viewBox':f'0 0 {W} {H}','sonora':path(son,0.008),'neighbors':path(others,0.012),
 'bbox':BB,'lat0':lat0,'scale':sx}
# islands of Sonora (Tiburon) included in sonora multipolygon
pts={'hermosillo':(-110.9559,29.0729),'kino':(-111.9446,28.8211),'sancarlos':(-111.0464,27.9606),'guaymas':(-110.8975,27.9179),'alamos':(-108.9400,27.0275)}
res['points']={n:[round(v,1) for v in pr(*c)] for n,c in pts.items()}
json.dump(res,open('sonora-map.json','w'))
print(res['viewBox'],len(res['sonora']),len(res['neighbors']),res['points'])
