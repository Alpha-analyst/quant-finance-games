"""Packs the vehicles in out/ and the wheels into world/cars.json. Run after vehicles.py has built all nine."""
import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from lib import *; import wheel,base64
OUT=sys.argv[1] if len(sys.argv)>1 else HERE+'/../world/cars.json'
R={}
def b(a): return base64.b64encode(a.tobytes()).decode()
def pack(P,N,M,A,I):
    m=float(np.abs(P).max()); q=np.round(P/m*32767).astype('<i2'); n=np.round(N*127).astype('i1'); x=np.stack([M.astype('u1'),np.round(np.clip(A,0,1)*255).astype('u1')],1)
    return {'n':len(P),'s':round(m/32767,9),'p':b(q),'m':b(np.concatenate([n,x],1).astype('u1') if False else np.concatenate([n.view('u1'),x],1)),'i':b(I.astype('<u2'))}
for k in ('taxi','auto','hatch','sedan','suv','jeep','sport','bus','scooter'):
    f=np.load(HERE+'/out/%s.npz'%k); R[k]={'w':[[round(float(v),3) for v in w] for w in f['W']],'l':[pack(*(f[c+str(l)] for c in 'PNMAI')) for l in range(3)],'b':[[round(float(v),2) for v in f['P0'].min(0)],[round(float(v),2) for v in f['P0'].max(0)]]}
reset()
def W(fn,ang=38):
    P,N,M,I=fn(); a=ao(P,N,I,rays=32,dist=.5,ground=None); return pack(P[:,[1,2,0]],N[:,[1,2,0]],M,a,I)
def tyre(rim,w,s,full=1):
    p=[(rim,-w*.8),(rim+.04,-w*.95),(.86,-w*1.04),(.955,-w*.92),(1,-w*.62),(1,w*.62),(.955,w*.92),(.86,w*1.04),(rim+.04,w*.95),(rim,w*.8)] if full else [(rim,-w),(.95,-w),(1,-w*.6),(1,w*.6),(.95,w),(rim,w)]
    return sweep(p,0,'y',TYRE,s)
def simple(rim,w,s,m,hub): return wheel.fin([tyre(rim,w,s,0),sweep([(rim,w*.95),(rim*.86,w*.55),(rim*.4,w*.6),(0,w*.75)] if hub else [(rim,w*.95),(rim*.9,w*.4),(0,w*.4)],0,'y',m,s)],40)
R['_wheel']={'steel':[W(wheel.steel),W(lambda:simple(.62,.27,16,STEEL,1)),W(lambda:simple(.62,.27,8,STEEL,1))],'alloy':[W(wheel.alloy),W(lambda:simple(.7,.33,16,STEEL,0)),W(lambda:simple(.7,.33,8,STEEL,0))]}
json.dump(R,open(OUT,'w'),separators=(',',':')); import os,gzip; print(os.path.getsize(OUT)//1024,'KB, squeezed',len(gzip.compress(open(OUT,'rb').read()))//1024,'KB'); print({k:v['w'] for k,v in R.items() if k[0]!='_'}); print({k:v['b'] for k,v in R.items() if k[0]!='_'}); print([ [len(base64.b64decode(q['i']))//6 for q in v] for v in R['_wheel'].values()])
