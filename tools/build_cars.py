# Packs the low-poly car models (Quaternius, CC0) into data/cars.js.  python -I build_cars.py <OBJ folder> <out file>
import sys,os,base64,json
import numpy as np
SRC,OUT=sys.argv[1:3];MODELS={'sedan':'NormalCar1','hatch':'NormalCar2','suv':'SUV','sport':'SportsCar','coupe':'SportsCar2','taxi':'Taxi','cop':'Cop'};R={}
for key,f in MODELS.items():
    V=[];N=[];obj='';mat='';P={};out=[];idx=[];use={}
    for l in open(os.path.join(SRC,f+'.obj'),encoding='utf8',errors='replace'):
        w=l.split()
        if not w:continue
        if w[0]=='v':V.append(tuple(map(float,w[1:4])))
        elif w[0]=='vn':N.append(tuple(map(float,w[1:4])))
        elif w[0] in('o','g'):obj=w[1]
        elif w[0]=='usemtl':mat=w[1]
        elif w[0]=='f':
            q=[(int(a.split('/')[0]),int(a.split('/')[2])) for a in w[1:]];o=obj.lower();part=1 if 'front' in o and 'left' in o else 2 if 'front' in o and 'right' in o else 3 if 'back' in o and 'wheel' in o else 0;ids=[]
            for a in q:
                k=(a,mat,part)
                if k not in P:P[k]=len(out);out.append((V[a[0]-1],N[a[1]-1],mat,part))
                ids.append(P[k])
            for i in range(1,len(ids)-1):idx+=[ids[0],ids[i],ids[i+1]]
            use[mat]=use.get(mat,0)+1
    A=np.array([o[0] for o in out]);mn,mx=A.min(0),A.max(0);print(key,len(out),len(idx)//3,'size',np.round(mx-mn,2),'min',np.round(mn,2),use)
    M=sorted(use);body=np.array([o[3] for o in out]);piv=[]
    for p in(1,2,3):
        s=A[body==p]
        piv.append([round(float(v),3) for v in((s.min(0)+s.max(0))/2)] if len(s) else [0,0,0])
    kd={}
    for l in open(os.path.join(SRC,f+'.mtl'),encoding='utf8',errors='replace'):
        w=l.split()
        if w and w[0]=='newmtl':cur=w[1]
        elif w and w[0]=='Kd':kd[cur]=[round(float(v),3) for v in w[1:4]]
    e=lambda a:base64.b64encode(a.tobytes()).decode()
    R[key]=dict(n=len(out),p=e(np.round(A*2000).astype('<i2')),q=e(np.round(np.array([o[1] for o in out])*127).astype('i1')),m=e(np.array([M.index(o[2]) for o in out]).astype('u1')),w=e(body.astype('u1')),i=e(np.array(idx).astype('<u2')),mat=[[k,kd.get(k,[.5,.5,.5])] for k in M],piv=piv)
s=json.dumps(R,separators=(',',':'));open(OUT,'w',encoding='utf8',newline='\n').write('CARS('+s+');\n');print(round(len(s)/1e3),'kB')
