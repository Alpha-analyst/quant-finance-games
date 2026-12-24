import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *; import wheel
def withwheels(d,W,kind='steel',n=5):
    P,N,M,I=d; w=wheel.steel() if kind=='steel' else wheel.alloy(n); WP,WN,WM,WI=w
    for x,y,R,wd in W:
        s=np.sign(y) or 1; I=np.concatenate([I,WI+len(P)]); P=np.concatenate([P,WP*[R*s,R*wd*s,R]+[x,y,R]]).astype(np.float32); N=np.concatenate([N,WN*[s,s,1]]).astype(np.float32); M=np.concatenate([M,WM])
    return P,N,M,I
if __name__=='__main__':
    reset(); f=np.load(sys.argv[1]+'.npz'); d=[f[k] for k in 'PNMI']; W=json.loads(sys.argv[2]); d=withwheels(d,W,*(sys.argv[4:5] or ['steel'])); c={'a':((5.2,-4.6,1.9),(0,0,.72)),'b':((-5.4,3.6,2.4),(0,0,.72)),'s':((0,-8,1.2),(0,0,.75))}
    for k in sys.argv[3]: render(sys.argv[1]+'_%s.png'%k,*d,cam=c[k][0],tgt=c[k][1])
