# Turns OpenStreetMap data of central Kuala Lumpur into data/map.js, at real size.
# python -I build_map.py <folder with the osm json files> <libs folder> <out folder>
import json,sys,os,math,random,collections,time
SRC,LIB,OUT=sys.argv[1:4];sys.path.insert(0,LIB)
import numpy as np,shapely,mapbox_earcut as earcut
from shapely.geometry import Polygon,LineString,Point,box,MultiPolygon
from shapely.ops import unary_union,polygonize,linemerge,substring
from shapely.strtree import STRtree
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from names import joke
sys.stdout.reconfigure(encoding='utf8');T0=time.time();say=lambda *a:print('%5.1f'%(time.time()-T0),*a,flush=True)
J=lambda p:json.load(open(os.path.join(SRC,p),encoding='utf8'))['elements']
LA,LO=3.1468,101.7110;KX,KZ=111320*math.cos(math.radians(LA)),110574
g=lambda q:((q['lon']-LO)*KX,-(q['lat']-LA)*KZ)          # metres, x east, z south, the Bukit Bintang crossing is near 27,12
REG=[[-2130,-1500,900,780],[-1160,-2400,260,-1400],[840,40,1270,960]]  # the city is made of these boxes: the main part, Kampung Baru, and TRX in the east
X0,X1,Z0,Z1=min(r[0] for r in REG),max(r[2] for r in REG),min(r[1] for r in REG),max(r[3] for r in REG)
OLD=box(-1000,-1500,900,780).buffer(45,join_style=2);OLD2=box(*REG[0]).buffer(45,join_style=2);AGE=lambda g:0 if OLD.contains(g) else 1 if OLD2.contains(g) else 2  # older parts first, so that buildings and streets keep their numbers
CORE=unary_union([box(*r) for r in REG]);EXT=unary_union([box(*r).buffer(45,join_style=2) for r in REG]);shapely.prepare(CORE);shapely.prepare(EXT);rnd=random.Random(1957)
H01=lambda *k:(hash(tuple(round(v*7) for v in k))%99991)/99991
def polys(s):return[p for p in(s.geoms if hasattr(s,'geoms') else[s]) if p.geom_type=='Polygon' and p.area>.3]
def lines_(s):return[p for p in(s.geoms if hasattr(s,'geoms') else[s]) if p.geom_type=='LineString' and p.length>.2]
def num(s):
    try:return float(str(s).split(';')[0].split()[0].replace('m',''))
    except Exception:return 0
def shape(e):
    try:
        if e['type']=='way':
            P=[g(q) for q in e.get('geometry',[])];return Polygon(P).buffer(0) if len(P)>3 and P[0]==P[-1] else None
        O=[LineString([g(q) for q in m['geometry']]) for m in e.get('members',[]) if m.get('role') in('outer','outline','') and len(m.get('geometry',[]))>1];I=[LineString([g(q) for q in m['geometry']]) for m in e.get('members',[]) if m.get('role')=='inner' and len(m.get('geometry',[]))>1]
        o=unary_union(list(polygonize(unary_union(O)))) if O else None
        if o is not None and I:o=o.difference(unary_union(list(polygonize(unary_union(I)))))
        return o
    except Exception:return None
roads=J('roads.json');bld=J('bld.json');nat=J('nature.json');rail=J('rail.json');poi=J('poi.json');q1=J('q1.json');q2=J('q2.json')
seen={e['id'] for e in roads if e['type']=='way'}

# ------------------------------------------------------------------ buildings
SKIPB={'roof','shed','service','shack','kiosk','ruins','construction','bridge','tent','cabin','static_caravan'};L=[];roofs=[]
KAMP=Polygon([(-886,-2262),(150,-2262),(215,-2180),(215,-1990),(-120,-1770),(-420,-1590),(-600,-1552),(-886,-1552)]);shapely.prepare(KAMP)
VKIND={'yes','house','detached','terrace','semidetached_house','bungalow','residential','retail','commercial','apartments'}
SPOT=[g(e.get('center') or e) for e in poi if ('lat' in e or 'center' in e) and ('shop' in e.get('tags',{}) or e.get('tags',{}).get('amenity') in('restaurant','cafe','fast_food','food_court','bank','clinic','pharmacy','bar') or e.get('tags',{}).get('tourism')=='hotel')]
SPOT=[Point(q) for q in SPOT if KAMP.contains(Point(q))];SPT=STRtree(SPOT) if SPOT else None
def village(p,k,t):  # a wooden house of the village: small, and nobody sells anything in it
    return k in VKIND and k not in('retail','commercial') and p.area<330 and p.area>26 and num(t.get('building:levels'))<3 and not num(t.get('height')) and KAMP.contains(p.centroid) and not (SPT is not None and len(SPT.query(p.buffer(3.5),predicate='intersects')))
def height(t,a,x,z):
    h=num(t.get('height')) or (num(t.get('building:levels'))+num(t.get('roof:levels'))*.6)*3.5
    if h:return h
    k=t.get('building','yes');r=H01(x,z)
    if k in VKIND and KAMP.contains(Point(x,z)):return 7.4 if a<330 else 7.9 if a<620 else 11.2+r*3
    if k in('house','detached','terrace','semidetached_house','bungalow'):return 7+r*2
    if k in('mosque','church','temple','chapel'):return 11+r*4
    if k in('apartments','residential','condominium'):return 46+r*46 if a>420 else 17+r*8
    if k=='hotel':return 42+r*38 if a>420 else 20+r*10
    if k=='office':return 52+r*50 if a>500 else 24+r*10
    if k in('parking','garages'):return 15
    if k in('school','university','public','civic','government','hospital'):return 13+r*8
    return 13+r*3.5 if a<260 else 15+r*8 if a<700 else 19+r*15 if a<2400 else 21+r*7
parts=[]
for e in q2:
    t=e.get('tags',{})
    if 'building:part' in t and t['building:part']!='no':
        p=shape(e)
        if p is not None and not p.is_empty and p.area>4:parts.append((p,t))
PT=STRtree([p for p,_ in parts])
for e in bld:
    t=e.get('tags',{});p=shape(e)
    if p is None or p.is_empty:continue
    k=t.get('building');n=t.get('name:en') or t.get('name') or ''
    if e['id'] in(708742106,708742107,760247744):k='roof'  # the covered walk along Jalan Bukit Bintang
    lay=num(t.get('layer'))
    if k in SKIPB or 'roof' in k:
        if ('roof' in k or lay>0) and p.area>14 and EXT.contains(p.centroid):
            for q in polys(p):roofs.append((q,num(t.get('height')) or (4.6+max(0,lay-1)*5 if lay<4 else lay*4),n))
        continue
    if lay<0:continue
    for q in polys(p):
        if q.area<9:continue
        c=q.centroid;h=height(t,q.area,c.x,c.y);mh=num(t.get('min_height')) or num(t.get('building:min_level'))*3.5
        inn=[parts[i] for i in PT.query(q) if parts[i][0].representative_point().within(q)] if EXT.contains(c) else []
        real=[(a,b) for a,b in inn if b['building:part']!='roof']
        cov=unary_union([a for a,b in real]).area/q.area if real else 0
        if cov>.18:
            low=min([num(b.get('height')) or num(b.get('building:levels'))*3.5 or 99 for a,b in real]+[max(12,min(h,26))]);rest=q.difference(unary_union([a.buffer(.05) for a,b in real if not (num(b.get('min_height')) or num(b.get('building:min_level')))]))
            for r in polys(rest.buffer(-.6).buffer(.6)):
                if r.area>40:L.append((r,min(low,26),0,k,n,t))
            for a,b in real:
                hh=num(b.get('height')) or num(b.get('building:levels'))*3.5 or h;m0=num(b.get('min_height')) or num(b.get('building:min_level'))*3.5
                for r in polys(a):L.append((r,max(hh,m0+3),m0,b['building:part'] if b['building:part']!='yes' else k,b.get('name') or n,dict(t,**b)))
        else:L.append((q,max(h,mh+3),mh,k,n,t))
near=sorted([b for b in L if EXT.contains(b[0].centroid)],key=lambda b:AGE(b[0].centroid));far=[b for b in L if not EXT.contains(b[0].centroid)];say('buildings near',len(near),'far',len(far),'roofs',len(roofs))
# overhead monorail stations stand on posts: roads and pavements carry on underneath
MS=[g(e.get('center') or (e if 'lat' in e else e['geometry'][0])) for e in rail if e.get('tags',{}).get('railway')=='station' and e['tags'].get('station')=='monorail']
over=[b for b in near if b[3]=='train_station' and any(math.dist((b[0].centroid.x,b[0].centroid.y),q)<45 for q in MS)];say('stations on posts',len(over));SO=unary_union([b[0].buffer(.02) for b in over])
solid=unary_union([b[0].buffer(.02) for b in near if b[2]<4 and not any(b is o for o in over)]).simplify(.05);SB=solid.buffer(1,quad_segs=1);shapely.prepare(SB);shapely.prepare(solid)

# ------------------------------------------------------------------ streets
LW={'motorway':3.4,'trunk':3.3,'primary':3.25,'secondary':3.2,'tertiary':3.1};W=[];fly=[];ped=[]
for e in roads+[e for e in q1 if e['type']=='way' and e.get('tags',{}).get('highway')=='service' and e['id'] not in seen]:
    t=e['tags'];k=t['highway'];P=[g(q) for q in e['geometry']];l=LineString(P)
    if not l.intersects(EXT):continue
    lay=num(t.get('layer'));nm=t.get('name:ms') or t.get('name') or ''
    if t.get('tunnel') and t.get('tunnel')!='building_passage' and lay<0 or lay<0:continue
    one=t.get('oneway') in('yes','1','true') or t.get('junction')=='roundabout';n=int(num(t.get('lanes'))) or (1 if one else 2)
    b=k.replace('_link','');w=n*LW.get(b,3.1)+.7
    if k=='living_street':w,n=9.4,1
    if k=='pedestrian':ped.append((l,nm,t));continue
    if k=='service':
        if t.get('service') in('parking_aisle','drive-through') or t.get('covered')=='yes' or lay>0:continue
        n=1;one=True if t.get('oneway')=='yes' else False;w=4.4 if t.get('service')=='alley' else 5
        if l.length<8 or l.intersection(solid).length>l.length*.25:continue
    if k in('residential','unclassified') and not num(t.get('lanes')):w=5.2 if one else 6.6
    if t.get('oneway')=='-1':P=P[::-1];l=LineString(P);one=True
    if lay>0:fly.append((l,w,lay,b,nm));continue
    W.append(dict(l=l,P=P,w=w,n=n,one=one,k=b,link='_link' in k,nm=nm,t=t))
W.sort(key=lambda w:0 if w['l'].intersects(OLD) else 1 if w['l'].intersects(OLD2) else 2)
RK={'motorway':0,'trunk':0,'primary':0,'secondary':1,'tertiary':2,'residential':3,'unclassified':3,'living_street':4,'service':5}
raw=unary_union([w['l'].buffer(w['w']/2,quad_segs=6,cap_style=1 if w['k']!='service' else 2) for w in W]);c2=raw.buffer(5,quad_segs=8).buffer(-5,quad_segs=8)
corner=[p for p in polys(c2.difference(raw)) if p.area<46];carr=unary_union([raw]+[p.buffer(.03) for p in corner]);carr=carr.buffer(.75).buffer(-.75);carr=carr.difference(solid.buffer(.9,join_style=2)).buffer(-.25).buffer(.25).intersection(EXT).simplify(.07)
alor=unary_union([w['l'].buffer(w['w']/2,cap_style=2) for w in W if w['k']=='living_street']);say('streets',len(W),'area',round(carr.area),'flyovers',len(fly))

# ------------------------------------------------------------------ ground cover
G=collections.defaultdict(list)
for e in nat+q2+q1:
    t=e.get('tags',{})
    if e['type']=='node':continue
    k=None
    if t.get('natural')=='water' or t.get('waterway') in('riverbank',):k='water'
    elif t.get('leisure')=='swimming_pool' or t.get('amenity')=='fountain':k='pool'
    elif t.get('leisure') in('pitch','track','playground'):k='pitch'
    elif t.get('natural') in('wood',) or t.get('landuse')=='forest':k='wood'
    elif t.get('leisure') in('park','garden','golf_course') or t.get('landuse') in('grass','recreation_ground','meadow','greenfield','village_green','cemetery','greenery') or t.get('natural') in('scrub','shrubbery','grassland'):k='grass'
    elif t.get('landuse') in('construction','brownfield'):k='dirt'
    elif t.get('amenity')=='parking' and t.get('parking') in(None,'surface'):k='park'
    if not k or num(t.get('layer'))!=0 and k!='grass' or num(t.get('level'))>0 and k in('pool','pitch'):continue
    p=shape(e)
    if t.get('leisure')=='track' and e['type']=='way' and p is not None:p=LineString([g(q) for q in e['geometry']]).buffer(1.7)  # a running track is a path, not a filled field
    if p is not None and not p.is_empty and p.intersects(EXT):G[k].append(p)
for e in nat:
    if e.get('tags',{}).get('waterway')=='river' and e['type']=='way':
        l=LineString([g(q) for q in e['geometry']])
        if l.intersects(EXT):G['water'].append(l.buffer(9))
VH=[b[0] for b in near if b[2]<1 and village(b[0],b[3],b[5])];VID={(round(p.centroid.x,1),round(p.centroid.y,1)) for p in VH};say('village houses',len(VH))
if VH:
    shopsV=unary_union([b[0].buffer(3.4,join_style=2) for b in near if KAMP.distance(b[0])<20 and (round(b[0].centroid.x,1),round(b[0].centroid.y,1)) not in VID])
    G['grass'].append(unary_union([p.buffer(6.5,join_style=2) for p in VH]).difference(shopsV).difference(raw.buffer(2.3)).buffer(-.7).buffer(.7))
used=unary_union([carr,solid]);cov={}
up=[p for p in G['pool'] if SB.contains(p)];G['pool']=[p for p in G['pool'] if not SB.contains(p)]
for k in('pool','water','pitch','wood','grass','park','dirt'):
    u=unary_union(G[k]).buffer(0) if G[k] else Polygon();u=u.intersection(EXT).difference(used).buffer(0)
    if k in('grass','wood'):u=u.buffer(-.4).buffer(.4)
    cov[k]=u.simplify(.12);used=unary_union([used,u])
cov['pave']=EXT.difference(carr).difference(unary_union([cov[k] for k in cov])).buffer(0);say('ground',{k:round(v.area) for k,v in cov.items()})

# ------------------------------------------------------------------ the park round the lake: water, paddling pool and footpaths, cut out last so nothing else moves
PK=J('park.json') if os.path.exists(os.path.join(SRC,'park.json')) else [];green=unary_union([cov['grass'],cov['wood']]);dry=unary_union([cov[k] for k in('grass','wood','pave')]).buffer(.01)
LAKE=unary_union([shape(e) or Polygon() for e in PK if e['type']=='relation' and e.get('tags',{}).get('name')=='Tasik Simfoni']).intersection(dry).buffer(0).simplify(.1)
PADDLE=unary_union([shape(e) or Polygon() for e in PK if e['type']=='relation' and e.get('tags',{}).get('water')=='pool']).intersection(dry).difference(LAKE).buffer(0).simplify(.1)
fp=[e for e in q1+PK if e['type']=='way' and e.get('tags',{}).get('highway') in('footway','path','steps','pedestrian') and num(e['tags'].get('layer'))==0 and not e['tags'].get('tunnel') and not e['tags'].get('bridge') and e['tags'].get('footway') not in('crossing','sidewalk')]
FP=unary_union([LineString([g(q) for q in e['geometry']]).buffer(1.35,quad_segs=3) for e in fp if len(e.get('geometry',[]))>1]).union(LAKE.buffer(3.2)).union(PADDLE.buffer(1.6)).intersection(green).difference(LAKE).difference(PADDLE).buffer(-.2).buffer(.2).simplify(.08)
show=dict(cov);show['lake']=LAKE;show['pool']=cov['pool'].union(PADDLE);show['pave']=cov['pave'].difference(LAKE).difference(PADDLE).buffer(0).union(FP)
for k in('grass','wood'):show[k]=cov[k].difference(LAKE).difference(PADDLE).difference(FP).buffer(0)
say('park: lake',round(LAKE.area),'paths',round(FP.area),'m2')

# ------------------------------------------------------------------ triangles in tiles
TS=100;tiles={}
def tri(p):
    p=shapely.geometry.polygon.orient(p,1);R=[list(p.exterior.coords)[:-1]]+[list(i.coords)[:-1] for i in p.interiors];R=[r for r in R if len(r)>2];V=np.array([v for r in R for v in r],dtype=np.float64);E=np.cumsum([len(r) for r in R]).astype(np.uint32)
    return V,earcut.triangulate_float64(V,E)
KN=['road','pave','grass','wood','water','pool','pitch','park','dirt','lake'];cov['road']=show['road']=carr;nt=0
for k in KN:
    ki=KN.index(k);S=show[k];shapely.prepare(S)
    for i in range(int((X1-X0+90)/TS)+1):
        for j in range(int((Z1-Z0+90)/TS)+1):
            a,b=X0-45+i*TS,Z0-45+j*TS;q=box(a,b,a+TS,b+TS)
            if not S.intersects(q):continue
            vs,ix=[],[]
            for p in polys(S.intersection(q)):
                v,t=tri(p);o=len(vs)//2;vs+=[int(round(c)) for xy in v for c in((xy[0]-a)*100,(xy[1]-b)*100)];ix+=[int(n)+o for n in t];nt+=len(t)//3
            if ix:tiles.setdefault('%d,%d'%(i,j),{})[ki]=[vs,ix]
say('tiles',len(tiles),'triangles',nt)
def clip(l,A):  # part of a line inside A, quick when all or none of it is
    return l if A.covers(l) else l.intersection(A) if A.intersects(l) else LineString()
def pl(l,m=10):  # polyline as whole numbers, tenths of a metre, first point then steps
    P=[(round(x*m),round(z*m)) for x,z in(l.coords if hasattr(l,'coords') else l)];o=list(P[0])
    for a,b in zip(P,P[1:]):o+=[b[0]-a[0],b[1]-a[1]]
    return o
kerb=[]
for p in polys(carr):
    p=shapely.geometry.polygon.orient(p,1)  # the road is always on the same side of its kerb
    for r in[p.exterior]+list(p.interiors):
        for l in lines_(LineString(r.coords).intersection(CORE.buffer(40))):kerb.append(pl(l,20))

# ------------------------------------------------------------------ street graph
cnt=collections.Counter();key=lambda p:(round(p[0],1),round(p[1],1))
D=[w for w in W if w['k']!='service']
for w in D:
    for i,p in enumerate(w['P']):cnt[key(p)]+=1 if 0<i<len(w['P'])-1 else 1
    cnt[key(w['P'][0])]+=0
nodes={};E=[]
def nid(p):
    k=key(p)
    if k not in nodes:nodes[k]=len(nodes)
    return nodes[k]
for w in D:
    P=w['P'];s=0
    for i in range(1,len(P)):
        if i==len(P)-1 or cnt[key(P[i])]>1:E.append(dict(w,P=P[s:i+1],l=LineString(P[s:i+1]),a=nid(P[s]),b=nid(P[i])));s=i
deg=collections.Counter();half={}
for e in E:
    for n in(e['a'],e['b']):deg[n]+=1;half[n]=max(half.get(n,0),e['w']/2)
# joins of two pieces of the same street are not junctions
pos=[None]*len(nodes)
for k,i in nodes.items():pos[i]=k
sig=[g(e) for e in q1 if e['type']=='node' and e.get('tags',{}).get('highway')=='traffic_signals'];st=STRtree([Point(p) for p in pos]);sigs=set()
for s in sig:
    i=int(st.nearest(Point(s)))
    if math.dist(pos[i],s)<30:sigs.add(i)
names=sorted({w['nm'] for w in W if w['nm']});NI={n:i for i,n in enumerate(names)}
edges=[[e['a'],e['b'],RK.get(e['k'],3),e['n'] if e['one'] else -max(2,e['n']),round(e['w']*10),NI.get(e['nm'],-1),1 if e['link'] else 0,pl(e['l'])] for e in E if e['l'].length>.5];say('graph',len(nodes),'nodes',len(edges),'edges',len(sigs),'signals')

# ------------------------------------------------------------------ paint on the road
jn=[Point(pos[i]).buffer(half[i]+2.6) for i in range(len(pos)) if deg[i]>2];JN=unary_union(jn) if jn else Polygon();mark=[]
cross=[]
way=STRtree([w['l'] for w in D])
for e in q1:
    t=e.get('tags',{})
    if e['type']!='node' or t.get('highway')!='crossing' or t.get('crossing')=='no' or t.get('crossing:markings')=='no':continue
    p=Point(g(e));i=int(way.nearest(p));w=D[i]
    if w['l'].distance(p)>2.5 or w['k'] in('living_street',):continue
    s=w['l'].project(p);a,b=w['l'].interpolate(max(0,s-1)),w['l'].interpolate(min(w['l'].length,s+1));d=math.atan2(b.y-a.y,b.x-a.x);c=w['l'].interpolate(s);cross.append((c.x,c.y,d,w['w']/2,1 if t.get('crossing') in('traffic_signals',) else 0))
CR=unary_union([Point(c[0],c[1]).buffer(3.6) for c in cross]) if cross else Polygon();cut=JN.union(CR);shapely.prepare(cut);inner=carr.buffer(-.12).intersection(CORE);shapely.prepare(inner)
shapely.prepare(JN);shapely.prepare(CR)
edge=carr.difference(carr.buffer(-.95)).intersection(CORE);shapely.prepare(edge)  # edge lines only where there really is an edge
def put(l,o,ty,A=None):
    try:q=l.offset_curve(o) if abs(o)>.02 else l
    except Exception:return
    for r in lines_(clip(q.difference(cut) if cut.intersects(q) else q,A or inner)):
        if r.length>2.5:mark.append([ty]+pl(r.simplify(.05),20))
for w in D:
    if w['k']=='living_street':continue
    l,n,wd=w['l'],w['n'],w['w'];lw=(wd-.7)/n
    if w['one']:
        for i in range(1,n):put(l,-wd/2+.35+lw*i,1)
        for s in(-1,1):put(l,s*(wd/2-.32),2 if RK.get(w['k'],3)>1 or s>0 else 0,edge)
    elif n>1:
        put(l,0,3 if RK.get(w['k'],3)<3 else 1)
        for i in range(1,n):
            if abs(-wd/2+.35+lw*i)>.5:put(l,-wd/2+.35+lw*i,1)
        for s in(-1,1):put(l,s*(wd/2-.32),2,edge)
# stop lines, just before a signal on the lanes that lead to it
stop=[]
for e in E:
    L2=e['l'].length
    for n,at_,sg in((e['b'],max(0,L2-half[e['b']]-4.6),1),(e['a'],min(L2,half[e['a']]+4.6),-1)):
        if n in sigs and deg[n]>2 and (sg==1 or not e['one']) and L2>14:
            a,b=e['l'].interpolate(max(0,at_-.5)),e['l'].interpolate(min(L2,at_+.5));d=math.atan2(b.y-a.y,b.x-a.x);hw=e['w']/2;stop.append([round(a.x*10),round(a.y*10),round(d*1000),round(hw*10),1 if e['one'] else 2*sg])
say('paint',len(mark),'crossings',len(cross),'stop lines',len(stop))

# ------------------------------------------------------------------ which walls face a street, and which shops are where
B=[];TR=STRtree([b[0] for b in near]);shapely.prepare(carr);pedU=unary_union([l.buffer(3) for l,_,_ in ped]+[alor]);shapely.prepare(pedU);FE=[]
for i,(p,h,mh,k,n,t) in enumerate(near):
    p=shapely.geometry.polygon.orient(p.simplify(.22),1);R=list(p.exterior.coords)[:-1];fr=[]
    for j,a in enumerate(R):
        b=R[(j+1)%len(R)];l=math.dist(a,b);f=0
        if l>2.2 and mh<4:
            nx,nz=(b[1]-a[1])/l,-(b[0]-a[0])/l;m=((a[0]+b[0])/2,(a[1]+b[1])/2)
            for d in(1.5,3.5,6,9,12,16,21,27):
                q=Point(m[0]+nx*d,m[1]+nz*d)
                if any(near[o][0].contains(q) and near[o][2]<4 for o in TR.query(q) if o!=i):break
                if carr.contains(q) or pedU.contains(q):f=round(d*10);break
            if f:FE.append((i,j,LineString([a,b]),d))
        fr.append(f)
    B.append([p,h,mh,k,n,t,R,fr,(round(near[i][0].centroid.x,1),round(near[i][0].centroid.y,1)) in VID])
FT=STRtree([f[2] for f in FE]);SH=[];kinds=collections.Counter()
for e in poi:
    t=e['tags'];c=e.get('center') or e
    if 'lat' not in c:continue
    n=t.get('name:en') or t.get('name');x,z=g(c)
    if not n or not CORE.contains(Point(x,z)):continue
    if t.get('shop') in('brothel','e-cigarette','lottery','erotic','cannabis') or t.get('amenity') in('brothel','stripclub','casino','gambling'):continue
    k=t.get('amenity') or ('shop:'+t['shop'] if 'shop' in t else None) or t.get('tourism');kinds[k]+=1
    i=int(FT.nearest(Point(x,z)));f=FE[i];d=f[2].distance(Point(x,z));lv=num(t.get('level') or t.get('addr:floor') or 0)
    SH.append([round(x*10),round(z*10),k,n if t.get('amenity')=='place_of_worship' or t.get('tourism') in('artwork','viewpoint','museum') else joke(n),f[0] if d<26 else -1,f[1] if d<26 else -1,round(f[2].project(Point(x,z))*10) if d<26 else 0,int(lv),t.get('cuisine','').split(';')[0]])
say('fronts',len(FE),'places',len(SH))
KIND={'apartments':'apt','residential':'apt','hotel':'hotel','office':'office','retail':'mall','parking':'park','garages':'park','house':'house','detached':'house','terrace':'house','bungalow':'house','mosque':'mosque','church':'church','chapel':'church','temple':'temple','school':'school','university':'school','train_station':'station','hospital':'office'}
def style(b):
    p,h,mh,k,n,t,R,fr=b[:8];a=p.area;r=H01(p.centroid.x,p.centroid.y);s=KIND.get(k)
    if b[8]:return 'kampung'
    if s=='mall' and (a<900 or h<9):s=None
    if s=='apt' and h<20:s='shop'
    if s=='house' and h>14:s='shop'
    if s:return s
    if mh>4 and h>30:return 'office' if r<.55 else 'apt'
    if h<=21 and a<700:return 'shop'
    if h<=30 and a>=1600:return 'mall' if r<.5 else 'mid'
    if h<=36:return 'mid'
    return 'office' if r<.52 or k=='commercial' else 'apt' if r<.8 else 'hotel'
bout=[]
for b in B:
    p=b[0];bout.append([style(b),round(b[1]*10),round(b[2]*10),b[4] if b[3] in('mosque','church','temple','station','school') else joke(b[4]) if b[4] else '',pl(b[6]+[b[6][0]]),b[7],[pl(list(i.coords)) for i in p.interiors if Polygon(i).area>20]])

# ------------------------------------------------------------------ things on the ground
free=EXT.difference(carr.buffer(.35)).difference(solid.buffer(.8));walk0=free;free=free.difference(SO.buffer(.8));shapely.prepare(free);T=[];tp=[]
grid=set()
def tree(x,z,k,gap=3.2):
    c=(int(x//gap),int(z//gap))
    if any((c[0]+a,c[1]+b) in grid for a in(-1,0,1) for b in(-1,0,1)) or not CORE.contains(Point(x,z)):return
    grid.add(c);T.append([round(x*10),round(z*10),k,rnd.randint(75,125)])
for e in q1:
    t=e.get('tags',{})
    if t.get('natural')=='tree':x,z=g(e);tree(x,z,1 if 'palm' in (t.get('leaf_type','')+t.get('species','')+t.get('genus','')).lower() else rnd.choice((0,0,2,3)),2)
    elif t.get('natural')=='tree_row':
        l=LineString([g(q) for q in e['geometry']])
        for s in np.arange(2,l.length,8):p=l.interpolate(s);tree(p.x,p.y,1 if e['id']%3==0 else 0)
n0=len(T)
for e in E:
    c=RK.get(e['k'],3)
    if c>3 or e['l'].length<16:continue
    kd=1 if H01(NI.get(e['nm'],0),3)<.24 else 0
    for s in(-1,1):
        off=e['w']/2+1.35;s0=8
        while s0<e['l'].length-6:
            p,q=e['l'].interpolate(s0),e['l'].interpolate(s0+.5);dx,dz=(q.x-p.x)*2,(q.y-p.y)*2;x,z=p.x-dz*off*s,p.y+dx*off*s;s0+=rnd.uniform(8.5,13)
            if rnd.random()<(.62 if c<3 else .34) and free.contains(Point(x,z).buffer(1.15)) and not JN.contains(Point(x,z)) and not CR.contains(Point(x,z)):tree(x,z,kd if rnd.random()<.85 else 2,4.4)
for k,dn in(('wood',.022),('grass',.0062)):
    for p in polys(cov[k].intersection(CORE)):
        a,b,c,d=p.bounds;shapely.prepare(p)
        for _ in range(int((c-a)*(d-b)*dn)):
            x,z=rnd.uniform(a,c),rnd.uniform(b,d)
            if p.contains(Point(x,z)):tree(x,z,rnd.choice((0,0,3,2) if k=='wood' else (1,1,1,0,2) if KAMP.contains(Point(x,z)) else (0,2,2,1)),3 if k=='wood' else 5)
        if k=='grass' and p.intersects(KAMP):
            for _ in range(int(p.intersection(KAMP).area/90)):
                x,z=rnd.uniform(a,c),rnd.uniform(b,d)
                if p.contains(Point(x,z)) and free.contains(Point(x,z).buffer(1.3)):tree(x,z,rnd.choice((1,1,1,0,2,2)),4.4)
WETP=unary_union([LAKE.buffer(1.2),PADDLE.buffer(1),FP.buffer(.5)]);shapely.prepare(WETP);cutn=0
for t in T:  # a tree that would stand in the water or on a path keeps its place in the list with size 0
    if WETP.contains(Point(t[0]/10,t[1]/10)):t[3]=0;cutn+=1
say('trees',n0,'mapped,',len(T),'in all,',cutn,'taken out for water and paths')
P=[];junc=JN
def prop(k,x,z,a):P.append([k,round(x*10),round(z*10),round(a*100)])
for e in E:
    c=RK.get(e['k'],3)
    if c>4:continue
    l,s0,i=e['l'],6,0
    while s0<l.length-4:
        s=1 if i%2 else -1;p,q=l.interpolate(s0),l.interpolate(s0+.5);dx,dz=(q.x-p.x)*2,(q.y-p.y)*2;off=e['w']/2+.65;x,z=p.x-dz*off*s,p.y+dx*off*s;s0+=15 if c<3 else 19;i+=1
        if free.contains(Point(x,z).buffer(.2)):prop('lamp',x,z,math.atan2(dx*s,dz*s) if False else math.atan2(dz*s,-dx*s))
KM={'bench':'bench','waste_basket':'bin','telephone':'phone','vending_machine':'vend','atm':'atm','bus_stop':'stop','taxi':'taxi'}
for e in q1:
    t=e.get('tags',{})
    if e['type']!='node':continue
    k=KM.get(t.get('amenity') or t.get('highway')) or ('bollard' if t.get('barrier')=='bollard' else None)
    if k:
        x,z=g(e);i=int(way.nearest(Point(x,z)));l=D[i]['l'];q=l.interpolate(l.project(Point(x,z)))
        if CORE.contains(Point(x,z)):prop(k,x,z,math.atan2(q.x-x,q.y-z))
join=lambda m:linemerge(m) if m.geom_type=='MultiLineString' and not m.is_empty else m
walk=walk0.buffer(-.4).intersection(CORE);shapely.prepare(walk);rings=[]
band=carr.buffer(2.1,quad_segs=3)
for p in polys(band):
    for r in[p.exterior]+list(p.interiors):
        for l in lines_(join(clip(LineString(r.coords),walk))):
            l=l.intersection(CORE)
            for m in lines_(l):
                if m.length>9:rings.append(m.simplify(.25))
for l,n,t in ped:
    for m in lines_(clip(l,walk)):
        if m.length>9:rings.append(m)
foot=[e for e in q1 if e['type']=='way' and e.get('tags',{}).get('highway') in('footway','path') and num(e['tags'].get('layer'))==0 and not e['tags'].get('tunnel') and e['tags'].get('footway') not in('crossing','sidewalk')]
for e in foot:
    for m in lines_(clip(LineString([g(q) for q in e['geometry']]),walk)):
        if m.length>12:rings.append(m.simplify(.2))
say('walking lines',len(rings),round(sum(r.length for r in rings)),'m')
FW=[]
for e in q1:
    t=e.get('tags',{})
    if e['type']=='way' and t.get('highway') in('footway','corridor','pedestrian') and 0<num(t.get('layer'))<4 and t.get('bridge'):
        l=LineString([g(q) for q in e['geometry']])
        if l.intersects(CORE) and l.length>6:FW.append([round(num(t['layer'])*55),1 if t.get('covered')=='yes' else 0,pl(l)])
# ------------------------------------------------------------------ rail
RL=[]
for kind,ty in(('monorail','m'),('light_rail','l')):
    S=[LineString([g(q) for q in e['geometry']]) for e in rail if e.get('tags',{}).get('railway')==kind and 'geometry' in e and num(e['tags'].get('layer'))>=0 and not (e['tags'].get('tunnel')=='yes')]
    m=linemerge(S) if len(S)>1 else S[0]
    for l in(m.geoms if hasattr(m,'geoms') else[m]):
        if l.intersects(CORE.buffer(900)):RL.append([ty,pl(l.simplify(.15))])
SN=[];BOX=CORE.buffer(700);RLN=[(r[0],LineString(np.cumsum(np.array(r[1],float).reshape(-1,2),axis=0)/10)) for r in RL]
for e in rail:  # overhead stations: where the platform sits along its track, and how long it is
    t=e.get('tags',{})
    if t.get('railway')!='station' or t.get('station') not in('monorail','light_rail'):continue
    ty='m' if t['station']=='monorail' else 'l'
    A=[g(q) for q in e.get('geometry',[])] or [g(e)]
    c=unary_union([Point(q) for q in A]).convex_hull.centroid
    if not BOX.contains(c):continue
    L_=[(l.distance(c),l) for k,l in RLN if k==ty and l.distance(c)<30]
    if not L_:continue
    l=min(L_,key=lambda q:q[0])[1];sc=l.project(c);u=substring(l,max(0,sc-120),min(l.length,sc+120));S=[u.project(Point(q)) for q in A];s0,s1=min(S),max(S);l=u  # the two tracks are one long loop, so look at one side only
    if s1-s0<30:s0,s1=(s0+s1)/2-38,(s0+s1)/2+38
    n=(t.get('name:en') or t.get('name') or '');n=' '.join(w for w in n.split() if not any(ch.isdigit() for ch in w))
    m=l.interpolate((s0+s1)/2);SN.append([round(m.x*10),round(m.y*10),n,ty,round(s1-s0)])
say('rail',[(r[0],len(r[1])//2) for r in RL],SN)
FL=[]
for p,h,mh,k,n,t in far:
    c=p.centroid
    if h<9 and p.area<400 and c.distance(CORE)>250:continue
    q=p.simplify(1.6)
    if q.geom_type!='Polygon' or q.area<30:continue
    FL.append([round(h),1 if k in('apartments','hotel','residential') else 0]+pl(list(q.exterior.coords),2))
FR=[];FZ=CORE.buffer(1500)
for e in roads:
    t=e.get('tags',{});k=t.get('highway','').replace('_link','')
    if e['type']!='way' or k not in('motorway','trunk','primary','secondary','tertiary','residential','unclassified') or t.get('tunnel') or num(t.get('layer'))<0:continue
    l=LineString([g(q) for q in e['geometry']]).intersection(FZ).difference(EXT.buffer(-1))
    for q in lines_(l):
        if q.length>14:FR.append([round(((int(num(t.get('lanes'))) or (1 if t.get('oneway')=='yes' else 2))*LW.get(k,3.1)+.7)*10),{'motorway':0,'trunk':0,'primary':0,'secondary':1,'tertiary':1}.get(k,2)]+pl(q.simplify(1.2),2))
say('streets outside',len(FR),sum(len(r)//2-1 for r in FR))
RF=[[round(h*10),pl(list(shapely.geometry.polygon.orient(p.simplify(.2),1).exterior.coords))] for p,h,n in roofs]
UP=[pl(list(p.simplify(.2).exterior.coords)) for q in up for p in polys(q)]
M=dict(o=[X0,Z0,X1,Z1],reg=REG,froad=FR,ts=TS,kinds=KN,tiles=tiles,kerb=kerb,names=names,nodes=[[round(a*10),round(b*10)] for a,b in pos],sig=sorted(sigs),edges=edges,mark=mark,cross=[[round(a*10),round(b*10),round(c*1000),round(d*10),e] for a,b,c,d,e in cross if CORE.contains(Point(a,b))],stop=stop,b=bout,shops=SH,trees=T,props=P,walk=[pl(r) for r in rings if r.length>9],fw=FW,fly=[[round(w*10),l2,NI.get(n,-1),pl(l)] for l,w,l2,b,n in fly],rail=RL,stn=SN,far=FL,roofs=RF,pools=UP,lakes=[[pl(shapely.geometry.polygon.orient(p,1).exterior,20)]+[pl(i,20) for i in p.interiors if Polygon(i).area>4] for p in polys(LAKE)+polys(PADDLE) if p.area>6])
s=json.dumps(M,separators=(',',':'),ensure_ascii=False);open(os.path.join(OUT,'map.js'),'w',encoding='utf8',newline='\n').write('MAP('+s+');\n');say('written',round(len(s)/1e6,2),'MB',collections.Counter(b[0] for b in bout))
for k in M:
    n=len(json.dumps(M[k],separators=(',',':'),ensure_ascii=False))
    if n>60000:print('  ',k,round(n/1e3),'kB')
if len(sys.argv)>4:
    from PIL import Image,ImageDraw
    k=1;im=Image.new('RGB',((X1-X0)*k,(Z1-Z0)*k),'#d9d2c4');d=ImageDraw.Draw(im);f=lambda P:[((x-X0)*k,(z-Z0)*k) for x,z in P]
    for n,c in(('grass','#9cc66b'),('wood','#5f9e54'),('water','#4aa8c9'),('pool','#6fd3ea'),('lake','#4aa8c9'),('pitch','#7fbf8a'),('park','#a8a49c'),('dirt','#c9a77a'),('road','#6d6a72')):
        mk=Image.new('1',im.size);md=ImageDraw.Draw(mk)
        for p in polys(show[n]):
            md.polygon(f(p.exterior.coords),fill=1)
            for i in p.interiors:md.polygon(f(i.coords),fill=0)
        im.paste(c,(0,0),mk)
    CC=dict(shop='#e0905f',mid='#c97a5a',mall='#d65a7a',office='#5a7ab8',apt='#b9925a',hotel='#a86ab0')
    for b in B:d.polygon(f(b[6]),fill=CC.get(style(b),'#8a7a6a'))
    for r in RL:
        x,z=r[1][0],r[1][1];Q=[(x/10,z/10)]
        for i in range(2,len(r[1]),2):x+=r[1][i];z+=r[1][i+1];Q.append((x/10,z/10))
        d.line(f(Q),fill='#ff2a2a' if r[0]=='m' else '#ff9a2a',width=4)
    im.save(sys.argv[4])
