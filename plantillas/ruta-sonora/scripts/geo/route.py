import json, math, urllib.request
from shapely.geometry import LineString
m=json.load(open('sonora-map.json'))
x0,y0,x1,y1=m['bbox'];k=math.cos(math.radians(m['lat0']));sx=m['scale']
def pr(lon,lat): return ((lon-x0)*k*sx,(y1-lat)*sx)
P=[(-110.9559,29.0729),(-111.9446,28.8211),(-111.0464,27.9606),(-110.8975,27.9179),(-108.9400,27.0275)]
legs=[]
for a,b in zip(P,P[1:]):
    url=f"https://router.project-osrm.org/route/v1/driving/{a[0]},{a[1]};{b[0]},{b[1]}?overview=full&geometries=geojson"
    r=json.load(urllib.request.urlopen(url))['routes'][0]
    ls=LineString([pr(*c) for c in r['geometry']['coordinates']]).simplify(0.6)
    legs.append({'d':'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in ls.coords),'km':round(r['distance']/1000,1),'min':round(r['duration']/60)})
m['legs']=legs
json.dump(m,open('sonora-map.json','w'))
for l in legs: print(l['km'],l['min'],len(l['d']))
