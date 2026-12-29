# works out the shape of Bukit Nanas: streets climb gently and are flat from side to side, every building and pool stands level
import json,sys,base64,numpy as np,scipy.sparse as sp
from scipy.sparse.linalg import splu
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt as edt
D=sys.argv[1];OUT=sys.argv[2];TOPH=float(sys.argv[3]) if len(sys.argv)>3 else 22.
r=json.load(open(D+'/reg.json'));R=r['R'];W=R[2]-R[0];H=R[3]-R[1];K=r['K']
G=np.fromfile(D+'/kinds.bin',np.uint8).reshape(H,W)
x0,z0,x1,z1=-1150,-1080,-480,-270;C=2;w=(x1-x0)//C+1;h=(z1-z0)//C+1
TOP=[[-819,-958],[-778,-952],[-794,-869],[-752,-775],[-702,-712],[-690,-621],[-782,-617],[-868,-545],[-908,-520],[-935,-538],[-932,-566],[-840,-660],[-846,-690],[-868,-725],[-876,-819],[-842,-900]]
FOOT=[[-996,-955],[-931,-1036],[-794,-1070],[-742,-1066],[-706,-1010],[-668,-945],[-602,-886],[-580,-760],[-560,-660],[-556,-600],[-562,-530],[-566,-470],[-600,-436],[-688,-404],[-875,-381],[-955,-372],[-1020,-330],[-1078,-300],[-1112,-380],[-1124,-470],[-1112,-600],[-1078,-680],[-1092,-780],[-1056,-842],[-1012,-915]]
S=4 # drawing masks 4 times finer than the grid
def mask(polys,grow=0):
    im=Image.new('L',(w*S,h*S),0);d=ImageDraw.Draw(im)
    for P in polys:d.polygon([((p[0]-x0)/C*S+S/2,(p[1]-z0)/C*S+S/2) for p in P],fill=255)
    a=np.asarray(im)>0
    if grow:a=edt(~a)*C/S<=grow
    return a[S//2::S,S//2::S]
def dist(polys):
    im=Image.new('L',(w*S,h*S),0);d=ImageDraw.Draw(im)
    for P in polys:d.polygon([((p[0]-x0)/C*S+S/2,(p[1]-z0)/C*S+S/2) for p in P],fill=255)
    return (edt(~(np.asarray(im)>0))*C/S)[S//2::S,S//2::S]
foot=mask([FOOT]);top=mask([TOP]);k=np.zeros((h,w),int)
for j in range(h):
    for i in range(w):
        a=int(x0+i*C-R[0]);b=int(z0+j*C-R[1]);k[j,i]=G[min(H-1,b),min(W-1,a)]
kd=lambda n:k==K.index(n)+1
# buildings that touch share one level
from math import hypot
sys.path.insert(0,D+'/../../kl/pylib')
from shapely.geometry import Polygon
B=[b for b in r['B'] if b['m']<39 and len(b['P'])>3];PG=[Polygon(b['P']).buffer(0) for b in B];par=list(range(len(B)))
def f(i):
    while par[i]!=i:i=par[i]
    return i
for i in range(len(B)):
    for j in range(i):
        if PG[i].distance(PG[j])<.8:par[f(i)]=f(j)
pools=[]
lab=np.full((h,w),-1);best=np.full((h,w),1e9)
gr={}
for i in range(len(B)):gr.setdefault(f(i),[]).append(B[i]['P'])
MARG=3.0
for g,Ps in gr.items():
    xs=[p[0] for P in Ps for p in P];zs=[p[1] for P in Ps for p in P]
    if max(xs)<x0 or min(xs)>x1 or max(zs)<z0 or min(zs)>z1:continue
    d=dist(Ps);m=(d<=MARG)&(d<best);lab[m]=g;best=np.where(m,d,best)
# pools and tanks: round water, level with their rim
from scipy.ndimage import label
wt=kd('water')|kd('pool');L,n=label(wt)
for q in range(1,n+1):
    m=L==q
    if not (m&foot).any() or m.sum()>1600:continue
    d=edt(~m)*C;g=10000+q;s=(d<=4.0)&((best>1.)|(d<=0));lab[s]=g;best[s]=0
zero=~foot
lz=np.unique(lab[(lab>=0)&zero]);fixed=set()
for g in lz:
    m=lab==g
    if (zero&m).sum()>.35*m.sum():fixed.add(g);zero|=m
    else:zero&=~m
# streets
road=np.zeros((h,w),bool);tx=np.zeros((h,w));tz=np.zeros((h,w));rd=np.full((h,w),1e9)
jj,ii=np.mgrid[0:h,0:w];X=x0+ii*C;Z=z0+jj*C
for e in r['E']:
    P=e['P']
    for a,b in zip(P,P[1:]):
        dx,dz=b[0]-a[0],b[1]-a[1];l=hypot(dx,dz)
        if l<.05:continue
        t=np.clip(((X-a[0])*dx+(Z-a[1])*dz)/(l*l),0,1);d=np.hypot(X-a[0]-dx*t,Z-a[1]-dz*t);m=d<rd
        rd[m]=d[m];tx[m]=dx/l;tz[m]=dz/l
road=kd('road');near=(rd<14)
# weights
wood=kd('wood')|kd('dirt');paved=kd('pave')|road|kd('park')|kd('pitch')
wa=np.where(road,1.2,np.where(paved,.8,.06)) # along
wc=np.where(road,14.,np.where(paved&(rd<9),7.,wa))
dirx=np.where(near,tx,1.);dirz=np.where(near,tz,0.)
# unknowns
idx=np.full((h,w),-1);n=0;gv={}
for j in range(h):
    for i in range(w):
        if zero[j,i]:continue
        g=lab[j,i]
        if g>=0:
            if g not in gv:gv[g]=n;n+=1
            idx[j,i]=gv[g]
        else:idx[j,i]=n;n+=1
print('unknown',n,'level groups',len(gv))
def rows(items):
    I,J,V,m=[],[],[],0
    for terms in items:
        for (q,v) in terms:
            if q>=0:I.append(m);J.append(q);V.append(v)
        m+=1
    return sp.csr_matrix((V,(I,J)),shape=(m,n))
# gradient at cell corners along and across
q00=idx[:-1,:-1].ravel();q10=idx[:-1,1:].ravel();q01=idx[1:,:-1].ravel();q11=idx[1:,1:].ravel();N=len(q00);M=np.arange(N)
def op(c):
    I=[];J=[];V=[]
    for q,v in zip((q00,q10,q01,q11),c):
        m=q>=0;I.append(M[m]);J.append(q[m]);V.append((v if np.ndim(v) else np.full(N,v))[m])
    return sp.csr_matrix((np.concatenate(V),(np.concatenate(I),np.concatenate(J))),shape=(N,n))
Gx=op([-.5/C,.5/C,-.5/C,.5/C]);Gz=op([-.5/C,-.5/C,.5/C,.5/C]);Tw=op([.5/C,-.5/C,-.5/C,.5/C])
s=lambda a:a[:-1,:-1].ravel()
ux,uz=s(dirx),s(dirz);A1=sp.diags(ux)@Gx+sp.diags(uz)@Gz;A2=sp.diags(-uz)@Gx+sp.diags(ux)@Gz
# smoothness: second differences
def lap(ax):
    a=idx[:-2,:] if ax==0 else idx[:,:-2];b=idx[1:-1,:] if ax==0 else idx[:,1:-1];c=idx[2:,:] if ax==0 else idx[:,2:]
    a,b,c=a.ravel(),b.ravel(),c.ravel();m=np.arange(len(a));I=[];J=[];V=[]
    for q,v in((a,1.),(b,-2.),(c,1.)):
        t=q>=0;I.append(m[t]);J.append(q[t]);V.append(np.full(t.sum(),v/C))
    wt=(np.where(paved,1.,.12)*np.where(road,2.6,1.));wt=wt[1:-1,:] if ax==0 else wt[:,1:-1]
    return sp.diags(np.sqrt(wt.ravel()))@sp.csr_matrix((np.concatenate(V),(np.concatenate(I),np.concatenate(J))),shape=(len(a),n))
L0,L1=lap(0),lap(1)
# the flat top, softly
tq=idx[top&(lab<0)&~zero];tg=[gv[g] for g in np.unique(lab[top&(lab>=0)]) if g in gv]
T=sp.csr_matrix((np.ones(len(tq)+len(tg)),(np.arange(len(tq)+len(tg)),np.concatenate([tq,tg]).astype(int))),shape=(len(tq)+len(tg),n));tw=np.concatenate([np.full(len(tq),.0035),np.full(len(tg),.6)])
rm=s(road)|s(paved&(rd<7))
wA,wC=s(wa).copy(),s(wc).copy();hh=None
LIM=.105
for it in range(9):
    Q=A1.T@sp.diags(wA)@A1+A2.T@sp.diags(wC)@A2+Tw.T@sp.diags(np.full(N,.2))@Tw+3.*(L0.T@L0+L1.T@L1)+T.T@sp.diags(tw)@T+sp.eye(n)*1e-7
    b=T.T@(tw*TOPH);hh=splu(Q.tocsc()).solve(b);ga=np.abs(A1@hh);gc=np.abs(A2@hh)
    print(it,'street max %.3f  95%% %.3f | across max %.3f 95%% %.3f | all max %.3f'%(ga[s(road)].max(),np.percentile(ga[s(road)&(ga>.004)],95),gc[s(road)].max(),np.percentile(gc[s(road)&(ga>.004)],95),np.hypot(ga,gc).max()))
    wA=np.where(rm,np.maximum(wA*np.clip((ga/LIM)**1.6,.7,6),s(wa)*.5),wA*np.clip((np.hypot(ga,gc)/.55)**2,1,4))
    wC=np.where(rm,np.maximum(wC*np.clip((gc/.05)**1.2,.7,5),s(wc)*.5),wC*np.clip((np.hypot(ga,gc)/.55)**2,1,4))
A=np.zeros((h,w));m=idx>=0;A[m]=hh[idx[m]];A=np.maximum(A,0)
A.astype(np.float32).tofile(D+'/'+OUT+'.bin');json.dump([w,h,x0,z0,C],open(D+'/'+OUT+'.json','w'))
print('top',A.max())
json.dump({str(b['i']):round(float(hh[gv[f(i)]]),2) for i,b in enumerate(B) if f(i) in gv},open(D+'/'+OUT+'_lv.json','w'))
