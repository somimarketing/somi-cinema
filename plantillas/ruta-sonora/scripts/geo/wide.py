import json, math
from shapely.geometry import shape, box
from shapely.ops import unary_union
d=json.load(open('admin1.geojson'))
m=json.load(open('../../content/sonora-map.json'))
x0,y0,x1,y1=m['bbox'];k=math.cos(math.radians(m['lat0']));sx=m['scale']
pr=lambda lon,lat:((lon-x0)*k*sx,(y1-lat)*sx)
clip=box(-121,21,-101,37)
gs=[]
for f in d['features']:
    p=f['properties']
    if p.get('admin') in ('Mexico','United States of America') and p['name']!='Sonora':
        g=shape(f['geometry'])
        if g.intersects(clip): gs.append(g.intersection(clip))
u=unary_union(gs).simplify(0.015,preserve_topology=True)
polys=[u] if u.geom_type=='Polygon' else list(u.geoms)
out=[]
for pg in polys:
    if pg.geom_type!='Polygon' or pg.area<0.002: continue
    out.append('M'+'L'.join(f'{x:.0f} {y:.0f}' for x,y in (pr(*c) for c in pg.exterior.coords))+'Z')
m['neighbors']=''.join(out)
# Sonora full detail again incl. islands
for f in d['features']:
    if f['properties'].get('name')=='Sonora' and f['properties'].get('admin')=='Mexico':
        g=shape(f['geometry']).simplify(0.006,preserve_topology=True)
        ps=[g] if g.geom_type=='Polygon' else list(g.geoms)
        m['sonora']=''.join('M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in (pr(*c) for c in p.exterior.coords))+'Z' for p in ps if p.area>0.0003)
# Sonora-vs-neighbor border line (internal) not needed
json.dump(m,open('../../content/sonora-map.json','w'))
print(len(m['neighbors']),len(m['sonora']))
