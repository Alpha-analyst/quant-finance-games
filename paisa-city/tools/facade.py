"""Paints the wall and ground pictures: walls0-3.webp (colour), wallsd.webp (slope x, slope y, glass) and wallsp.webp (where the wall paint goes).
Needs the nine Webots photos that get_photos.sh downloads into photos/. Run: python facade.py [output folder]"""
import numpy as np,sys,os; from PIL import Image,ImageFilter
from concurrent.futures import ProcessPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); TX=os.path.join(HERE,'photos/'); N=2048
def photo(p,rep=1,rot=0,n=N):
    k=n//rep; im=Image.open(TX+p).convert('RGB').resize((k,k),Image.LANCZOS); a=np.asarray(im).astype(np.float32)/255; a=np.tile(a,(rep,rep,1)); return np.rot90(a,rot).copy()
def blur(a,r):
    """wrap-around blur"""
    f=np.fft.rfft2(a); y=np.fft.fftfreq(a.shape[0])[:,None]; x=np.fft.rfftfreq(a.shape[1])[None]; return np.fft.irfft2(f*np.exp(-2*(np.pi*r)**2*(x*x+y*y)),a.shape).astype(np.float32)
def noise(rng,sx,sy,n=N):
    a=blur(rng.standard_normal((n,n)).astype(np.float32),1); f=np.fft.rfft2(a); y=np.fft.fftfreq(n)[:,None]; x=np.fft.rfftfreq(n)[None]; a=np.fft.irfft2(f*np.exp(-2*np.pi**2*((x*sx)**2+(y*sy)**2)),(n,n)); return ((a-a.mean())/a.std()).astype(np.float32)
class T:
    def __init__(s,w,h,seed,base=None,col=(.80,.79,.76)):
        s.w=w;s.h=h;s.r=np.random.default_rng(seed); s.Y,s.X=np.mgrid[0:N,0:N].astype(np.float32); s.X=(s.X+.5)/N*w; s.Y=(1-(s.Y+.5)/N)*h
        s.c=np.ones((N,N,3),np.float32)*np.array(col,np.float32); s.H=np.zeros((N,N),np.float32); s.g=np.zeros((N,N),np.float32); s.p=np.ones((N,N),np.float32); s.sh=np.zeros((N,N),np.float32)
        if base is not None: l=base.mean(-1); s.c*=(1+(l/l.mean()-1)*1.0)[...,None]
        n1=noise(s.r,90,90); n2=noise(s.r,14,18); s.c*=(1+.045*n1+.02*n2)[...,None]; s.H+=n2*.0012
    def win(s,x0,x1,y0,y1,pad=0):
        """pixel window of a rectangle, for speed"""
        a=max(0,int((x0-pad)/s.w*N)-1);b=min(N,int((x1+pad)/s.w*N)+2);c=max(0,int((1-(y1+pad)/s.h)*N)-1);d=min(N,int((1-(y0-pad)/s.h)*N)+2); return np.s_[c:d,a:b]
    def put(s,q,m,h=None,dh=None,col=None,mul=None,glass=None,paint=None):
        if h is not None: s.H[q]=np.where(m,h,s.H[q])
        if dh is not None: s.H[q]=np.where(m,s.H[q]+dh,s.H[q])
        if col is not None:
            c=np.asarray(col,np.float32); s.c[q]=np.where(m[...,None],c,s.c[q])
        if mul is not None:
            c=np.asarray(mul,np.float32); s.c[q]=np.where(m[...,None],s.c[q]*c,s.c[q])
        if glass is not None: s.g[q]=np.where(m,glass,s.g[q])
        if paint is not None: s.p[q]=np.where(m,paint,s.p[q])
    def rect(s,x0,x1,y0,y1,**k): q=s.win(x0,x1,y0,y1); X,Y=s.X[q],s.Y[q]; s.put(q,(X>=x0)&(X<x1)&(Y>=y0)&(Y<y1),**k)
    def arch(s,cx,hw,y0,y1,**k):
        """round-headed opening whose curve starts at y1-hw*.8"""
        q=s.win(cx-hw,cx+hw,y0,y1); X,Y=s.X[q]-cx,s.Y[q]; ys=y1-hw*.8; m=(np.abs(X)<hw)&(Y>=y0)&((Y<ys)|((X/hw)**2+((Y-ys)/(hw*.8))**2<1)); s.put(q,m,**k); return q,m,X,Y
    def louvre(s,x0,x1,y0,y1,col,h=.05,frame=.05,pitch=.062):
        s.rect(x0,x1,y0,y1,h=h,col=col,paint=0,glass=0); q=s.win(x0,x1,y0,y1); X,Y=s.X[q],s.Y[q]; m=(X>x0+frame)&(X<x1-frame)&(Y>y0+frame)&(Y<y1-frame)&(np.abs(Y-(y0+y1)/2)>frame*.7); t=((Y-y0)/pitch)%1; s.H[q]=np.where(m,h-.03+.028*t,s.H[q]); s.c[q]=np.where(m[...,None],s.c[q]*(.55+.6*t)[...,None],s.c[q])
    def room(s,x0,x1,y0,y1,rn,kind=None,dark=1):
        """glass with something behind it: curtains, a lamp-lit wall, furniture shapes"""
        q=s.win(x0,x1,y0,y1); X,Y=s.X[q],s.Y[q]; m=(X>=x0)&(X<x1)&(Y>=y0)&(Y<y1); u=(X-x0)/(x1-x0); v=(Y-y0)/(y1-y0); k=rn.integers(0,5) if kind is None else kind
        wall=np.array([[.20,.17,.13],[.13,.16,.17],[.19,.18,.16],[.16,.14,.17],[.14,.16,.12]][rn.integers(0,5)])*dark; c=wall*(.35+.75*v)[...,None]
        for _ in range(3): a=rn.uniform(-.1,.8); b=a+rn.uniform(.25,.6); t=rn.uniform(.08,.34); c=np.where(((u>a)&(u<b)&(v<t))[...,None],np.array([.06,.05,.045])*rn.uniform(.6,2),c)
        if k in(1,2): # curtains
            cc=np.array([[.62,.55,.42],[.45,.18,.14],[.25,.38,.40],[.66,.64,.58],[.55,.42,.16]][rn.integers(0,5)]); e=rn.uniform(.18,.42); f=.75+.25*np.sin(u*(x1-x0)*42); d=(u<e)|(u>1-e*rn.uniform(.3,1)); c=np.where(d[...,None],cc*f[...,None]*(.5+.4*v)[...,None],c)
        if k==3: b=rn.uniform(.3,.75); f=.8+.2*((v*(y1-y0)/.05)%1); c=np.where((v>1-b)[...,None],np.array([.6,.58,.52])*f[...,None],c)
        s.c[q]=np.where(m[...,None],c,s.c[q]); s.g[q]=np.where(m,1,s.g[q]); s.p[q]=np.where(m,0,s.p[q])
    def ac(s,x,y,rn):
        w,h=.82,.52; s.rect(x,x+w,y,y+h,h=.30,col=np.array([.74,.73,.69])*rn.uniform(.75,1.05),paint=0,glass=0); q=s.win(x,x+w,y,y+h); X,Y=s.X[q]-x-.27,s.Y[q]-y-.26; d=np.hypot(X,Y); s.put(q,d<.21,h=.27,col=(.12,.12,.12)); s.put(q,(d<.21)&((d/.035)%1<.35),h=.295,col=(.55,.54,.5)); s.rect(x+.56,x+w-.04,y+.06,y+h-.06,mul=(.86,.86,.86)); s.rect(x+.02,x+.06,y-.12,y,h=.2,col=(.2,.19,.18),paint=0); s.rect(x+w-.06,x+w-.02,y-.12,y,h=.2,col=(.2,.19,.18),paint=0)
        s.stain(x+.1,x+w-.1,y,1.4,.35,rn)
    def cloth(s,x0,x1,y,rn):
        s.rect(x0,x1,y,y+.015,h=.34,col=(.1,.1,.1),paint=0); x=x0+.05
        while x<x1-.3:
            w=rn.uniform(.25,.6); h=rn.uniform(.45,.95); c=[(.75,.2,.16),(.85,.8,.72),(.16,.32,.55),(.86,.62,.12),(.2,.45,.32),(.62,.25,.45),(.5,.62,.7)][rn.integers(0,7)]; x2=min(x+w,x1-.03); q=s.win(x,x2,y-h,y); X,Y=s.X[q],s.Y[q]; f=.82+.18*np.sin((X-x)*26+rn.uniform(0,6)); m=(X>x)&(X<x2)&(Y>y-h+.03*np.sin(X*9))&(Y<y); s.put(q,m,h=.36,paint=0,glass=0); s.c[q]=np.where(m[...,None],np.array(c)*f[...,None]*(1-.0*Y[...,None]),s.c[q]); x=x2+rn.uniform(.03,.3)
    def rail(s,x0,x1,y0,y1,col=(.10,.11,.11),h=.45,step=.12,style=0):
        q=s.win(x0,x1,y0,y1); X,Y=s.X[q],s.Y[q]; i=(X>=x0)&(X<x1)&(Y>=y0)&(Y<y1); b=(np.abs(((X-x0)/step)%1-.5)<.011/step*1.0)|(Y>y1-.045)|(Y<y0+.035)
        if style: c=(np.hypot(((X-x0)/.36)%1-.5,(Y-(y0+y1)/2)/.36)); b|=np.abs(c-.36)<.045
        s.put(q,i&b,h=h,col=col,paint=0,glass=0)
    def stain(s,x0,x1,y,L,k,rn):
        """rain streaks running down from a ledge"""
        q=s.win(x0,x1,max(0,y-L),y); X,Y=s.X[q],s.Y[q]
        if X.size==0: return
        n=X.shape[1]; a=rn.standard_normal(n); a=np.convolve(a,np.ones(5)/5,'same')+np.convolve(rn.standard_normal(n),np.ones(31)/31,'same')*2; a=np.clip(a*.7+.25,0,1)[None]; t=np.clip((y-Y)/L,0,1); m=(a*(1-t)**1.3*k)*(s.g[q]<.5); s.c[q]*=1-m[...,None]*np.array([.75,.85,1.])
    def moulding(s,x0,x1,y,h,out,col=1.06): s.rect(x0,x1,y,y+h,h=out,mul=(col,)*3); s.rect(x0,x1,y+h*.55,y+h,h=out*1.6,mul=(1.03,)*3)
    def grime(s,k=.35):
        r=s.r; st=np.clip(noise(r,7,260)*.5+noise(r,30,420)*.6-.25,0,2.2); bl=np.clip(noise(r,120,150)-.7,0,2); s.c*=(1-.13*k*st*s.p-.16*k*bl*s.p)[...,None]; s.c[...,2]*=1-.05*k*st*s.p; pe=(noise(r,26,22)+.6*noise(r,7,7)>2.35)&(s.p>.5)&(s.H<.1); s.c[pe]=s.c[pe]*.62+np.array([.16,.13,.11]); s.H[pe]-=.012
    def done(s,ao=1.,shadow=1.,nk=1.):
        px=s.w/N; H=s.H; A=np.zeros_like(H)
        for r,k in((.05,.9),(.16,.8),(.45,.5)): A+=k*np.clip(blur(H,r/px)-H,0,1)/(r*1.6+.05)
        occ=np.exp(-A*1.1*ao); sh=np.zeros_like(H); py=s.h/N
        for i in range(1,26): d=i*.022; k=int(d/py); sh=np.maximum(sh,np.clip((np.roll(H,k,0)-H-d*.9)/.05,0,1)) # light from above
        sh=blur(sh,.012/px); lit=occ*(1-.42*shadow*sh); c=s.c*lit[...,None]
        gy,gx=np.gradient(blur(H,.006/px)); nx=np.clip(-gx/px*.5*nk,-1,1); ny=np.clip(gy/py*.5*nk,-1,1)
        dn=lambda a,n:np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).resize((n,n),Image.LANCZOS))
        return dn(c,1024),dn(np.stack([nx*.5+.5,ny*.5+.5,s.g],-1),512),dn(s.p,512)
GREEN=(.07,.20,.13);
def colonial(seed,arched,flip):
    fl=3.9; t=T(12,3*fl,seed,photo('plaster/plaster_base_color.jpg',2)); rn=np.random.default_rng(seed); sc=np.array([.08,.22,.15] if not flip else [.13,.19,.24])
    for f in range(3):
        y=f*fl; t.moulding(0,12,y+3.72,.18,.13); t.rect(0,12,y+3.55,y+3.60,dh=.03); t.moulding(0,12,y+.0,.10,.08)
        for b in range(4):
            cx=b*3+1.5; r=rn.random(); t.rect(b*3-.17,b*3+.17,y+.1,y+3.72,dh=.05,mul=(1.03,)*3)
            if b==0: t.rect(12-.17,12,y+.1,y+3.72,dh=.05,mul=(1.03,)*3)
            t.rect(b*3-.23 if b else 0,b*3+.23,y+3.38,y+3.55,h=.1); hw=.56; y0,y1=y+.62,y+3.02
            tall=(b+f)%2==0 if flip else False
            if tall: y0=y+.18
            if arched: t.arch(cx,hw+.15,y0-.02,y1+.16,dh=.06,mul=(1.07,)*3); t.arch(cx,hw,y0,y1,h=-.22,col=(.05,.05,.05),paint=0)
            else: t.rect(cx-hw-.14,cx+hw+.14,y0-.02,y1+.1,dh=.05,mul=(1.07,)*3); t.rect(cx-hw,cx+hw,y0,y1,h=-.22,col=(.05,.05,.05),paint=0); t.moulding(cx-hw-.26,cx+hw+.26,y1+.18,.13,.16)
            ys=y1-(hw*.8 if arched else .55); t.rect(cx-hw-.24,cx+hw+.24,y0-.14,y0-.02,h=.15,mul=(1.05,)*3); t.stain(cx-hw-.24,cx+hw+.24,y0-.14,1.3,.5,rn)
            sh=sc*rn.uniform(.75,1.35)
            if r<.42: # shutters closed
                t.louvre(cx-hw,cx-.01,y0,ys,sh,-.13); t.louvre(cx+.01,cx+hw,y0,ys,sh,-.13)
            else:
                t.room(cx-hw,cx+hw,y0,ys,rn); t.rect(cx-hw,cx+hw,y0,y0+.06,h=-.16,col=sh,glass=0); t.rect(cx-.03,cx+.03,y0,ys,h=-.16,col=sh,glass=0); t.rect(cx-hw,cx-hw+.05,y0,ys,h=-.16,col=sh,glass=0); t.rect(cx+hw-.05,cx+hw,y0,ys,h=-.16,col=sh,glass=0); t.rect(cx-hw,cx+hw,(y0+ys)/2-.02,(y0+ys)/2+.02,h=-.17,col=sh,glass=0)
                if r<.86: t.louvre(cx-hw*2-.02,cx-hw-.02,y0,ys,sh,.07); t.louvre(cx+hw+.02,cx+hw*2+.02,y0,ys,sh,.07)
            if arched: # fanlight
                q,m,X,Y=t.arch(cx,hw,ys+.04,y1); t.put(q,m,col=(.10,.13,.14),glass=1,paint=0,h=-.2); a=np.arctan2(Y-ys,X); t.put(q,m&((np.abs(((a/np.pi*5)%1)-.5)>.45)|(np.abs(np.hypot(X,(Y-ys)*1.2)-.28)<.02)),h=-.15,col=sh,glass=0)
            else: t.rect(cx-hw,cx+hw,ys,y1,col=(.10,.12,.12),glass=1,h=-.2); t.rect(cx-hw,cx+hw,ys-.03,ys+.03,h=-.15,col=sh,glass=0); [t.rect(cx+k*hw*.5-.015,cx+k*hw*.5+.015,ys,y1,h=-.16,col=sh,glass=0) for k in(-1,0,1)]
            if tall: t.rect(cx-1.2,cx+1.2,y+.08,y+.2,h=.5,mul=(1.02,)*3); t.rail(cx-1.18,cx+1.18,y+.2,y+1.1,(.06,.13,.10),.5,.12,1); t.stain(cx-1.2,cx+1.2,y+.08,1.0,.6,rn)
        if rn.random()<.8: k=rn.integers(0,4); t.ac(k*3+.32 if False else k*3+2.45-1.0+.55,y+.02+.12,rn) if not flip else None
    x=6.02 if flip else 9.02; t.rect(x-.26,x-.14,0,3*fl,h=.17,col=(.30,.27,.24),paint=0); [t.rect(x-.3,x-.1,yy,yy+.08,h=.19,col=(.24,.21,.19),paint=0) for yy in np.arange(.8,11.7,1.95)]
    t.grime(1.0); return t.done()
def flats(seed,bal):
    fl=3.2; W=13.6; t=T(W,3*fl,seed,photo('plaster/plaster_base_color.jpg',2),(.79,.78,.76)); rn=np.random.default_rng(seed)
    for f in range(3):
        y=f*fl; t.rect(0,W,y,y+.28,h=.05,mul=(.9,.9,.89)); t.stain(0,W,y,1.2,.45,rn)
        for b in range(4):
            cx=b*3.4+1.7; r=rn.random(); balc=((b+f*(seed%2))%2==0) if bal else rn.random()<.18
            if balc:
                x0,x1=cx-1.5,cx+1.5; t.rect(x0,x1,y+.28,y+2.95,h=-.5,col=np.array([.52,.50,.47]),paint=.6); t.rect(cx-1.2,cx-.25,y+.28,y+2.45,h=-.55,col=(.25,.17,.10),paint=0); t.room(cx-1.1,cx-.35,y+1.0,y+2.35,rn); t.rect(cx-.74,cx-.7,y+1,y+2.35,h=-.5,col=(.3,.2,.12),glass=0); t.room(cx+.1,cx+1.25,y+1.2,y+2.4,rn); t.rect(cx+.66,cx+.70,y+1.2,y+2.4,h=-.5,col=(.6,.6,.58),glass=0)
                t.rect(x0-.06,x1+.06,y+.16,y+.34,h=.42,mul=(1.0,)*3)
                if rn.random()<.5: t.rect(x0,x1,y+.34,y+1.2,h=.40,col=(.77,.76,.73),paint=1,glass=0); [t.rect(x0+.15+k*.36,x0+.36+k*.36,y+.5,y+1.05,h=.2,col=(.12,.12,.12),paint=0) for k in range(8)] if rn.random()<.6 else None; t.rect(x0,x1,y+1.2,y+1.27,h=.44)
                else: t.rail(x0,x1,y+.34,y+1.28,[(.10,.11,.12),(.35,.12,.10),(.12,.24,.28)][rn.integers(0,3)],.42,.11,rn.integers(0,2))
                if rn.random()<.75: t.cloth(x0+.1,x1-.1,y+2.35,rn)
                t.stain(x0,x1,y+.16,1.1,.6,rn)
            else:
                hw=rn.choice([.78,.95]); y0,y1=y+1.05,y+2.42; t.rect(cx-hw,cx+hw,y0,y1,h=-.14,col=(.6,.6,.58),paint=0); t.room(cx-hw+.06,cx-.03,y0+.06,y1-.06,rn); t.room(cx+.03,cx+hw-.06,y0+.06,y1-.06,rn); t.rect(cx-hw-.18,cx+hw+.18,y1+.08,y1+.18,h=.48,mul=(.98,)*3); t.stain(cx-hw-.18,cx+hw+.18,y0,1.2,.6,rn); t.rect(cx-hw-.08,cx+hw+.08,y0-.09,y0,h=.09)
                if rn.random()<.7: # window grille
                    g=(.13,.13,.14) if rn.random()<.6 else (.5,.49,.46); [t.rect(cx-hw+k*.155,cx-hw+k*.155+.022,y0,y1,h=.03,col=g,glass=0,paint=0) for k in range(int(hw*2/.155)+1)]; [t.rect(cx-hw,cx+hw,y0+k*(y1-y0)/3-.011,y0+k*(y1-y0)/3+.011,h=.03,col=g,glass=0,paint=0) for k in range(4)]
                if r<.6: t.ac(cx-.41,y+.36,rn)
    for x in(3.4,10.2): t.rect(x-.06,x+.05,0,3*fl,h=.12,col=(.35,.34,.32),paint=0); [t.rect(x-.09,x+.08,yy,yy+.06,h=.14,col=(.28,.27,.26),paint=0) for yy in np.arange(.5,9.6,1.6)]
    t.grime(1.15); return t.done()
def glass(seed,ribbon):
    fl=3.2; W=12; t=T(W,4*fl,seed,None,(.62,.64,.66)); rn=np.random.default_rng(seed); t.p[:]=.7
    for f in range(4):
        y=f*fl
        if ribbon: t.rect(0,W,y,y+1.15,h=.12,col=(.70,.70,.68),paint=1); t.rect(0,W,y+1.12,y+1.2,h=.2,mul=(1.1,)*3)
        for k in range(8):
            x=k*1.5; y0=y+(1.2 if ribbon else .62); t.room(x,x+1.5,y0,y+3.14,rn,rn.choice([0,0,3,1,4]),.8)
            if not ribbon: t.rect(x,x+1.5,y,y+.62,h=-.01,col=np.array([.10,.13,.15])*rn.uniform(.8,1.2),glass=.55,paint=0)
            q=t.win(x,x+1.5,y,y+fl); t.c[q]*=rn.uniform(.8,1.25)
        for k in range(9): x=k*1.5; t.rect(x-.035,x+.035,y+(1.2 if ribbon else 0),y+fl,h=.07,col=(.36,.38,.40),glass=0,paint=.4)
        t.rect(0,W,y+3.13,y+3.2,h=.06,col=(.34,.36,.38),glass=0,paint=.4)
        if ribbon: [t.rect(x-.01,x+.01,y,y+1.15,h=.1,mul=(.6,)*3) for x in np.arange(0,W+.1,3)]
    if ribbon: t.grime(.5)
    return t.done(.6,.7)
def brick(seed):
    fl=3.6; W=12.8; b=photo('red_bricks/red_bricks_base_color.jpg',8); b=b*.62+np.array([.10,.05,.03]); t=T(W,3*fl,seed); t.c=b*np.array([1.0,.86,.8]); l=b.mean(-1); t.H=-.01*(l>l.mean()+.16)+0; t.p[:]=.35; t.c*=(1+.07*noise(t.r,70,70))[...,None]; rn=np.random.default_rng(seed)
    for f in range(3):
        y=f*fl; t.rect(0,W,y+3.36,y+3.6,h=.1,col=(.66,.62,.55),paint=.5); t.stain(0,W,y+3.36,1.4,.6,rn)
        for k in range(4):
            cx=k*3.2+1.6; y0,y1=y+.75,y+2.85; hw=.98; t.arch(cx,hw+.13,y0,y1+.32,dh=.045,mul=(1.16,1.06,1.0)); t.arch(cx,hw,y0,y1+.2,h=-.2,col=(.08,.08,.08),paint=0); t.rect(cx-hw-.16,cx+hw+.16,y0-.15,y0,h=.12,col=(.64,.60,.54),paint=.4); t.stain(cx-hw,cx+hw,y0-.15,.9,.7,rn); n=4
            for i in range(n):
                for j in range(4):
                    x0=cx-hw+i*hw*2/n; yy=y0+j*(y1-y0)/4; t.room(x0+.025,x0+hw*2/n-.025,yy+.025,yy+(y1-y0)/4-.025,rn,rn.choice([0,0,4,3])) if rn.random()<.93 else t.rect(x0+.025,x0+hw*2/n-.025,yy+.025,yy+(y1-y0)/4-.025,col=(.40,.38,.33))
            q,m,X,Y=t.arch(cx,hw-.03,y1+.03,y1+.18); t.put(q,m,col=(.12,.14,.15),glass=1)
    t.grime(.9); return t.done()
def shops(seed,colon=0):
    bw=3.0 if colon else 3.4; W=4*bw; h=4.2; t=T(W,h,seed,photo('plaster/plaster_base_color.jpg',2),(.74,.73,.70)); rn=np.random.default_rng(seed); t.rect(0,W,0,.45,h=.05,col=(.42,.40,.37),paint=.4)
    for b in range(4):
        x=b*bw; cx=x+bw/2; k=(b+seed)%5; t.rect(x-.19,x+.19,0,h,h=.12,mul=(1.02,)*3); 
        if b==0: t.rect(W-.19,W,0,h,h=.12,mul=(1.02,)*3)
        if colon and k%2==0: # arched doorway with green doors
            hw=.95; t.arch(cx,hw+.14,0,3.55,dh=.07,mul=(1.08,)*3); t.arch(cx,hw,0,3.4,h=-.3,col=(.06,.05,.05),paint=0); sh=np.array(GREEN)*rn.uniform(.8,1.3)
            if k==0:
                for s0 in(-1,0): t.louvre(cx+s0*hw,cx+s0*hw+hw-.01,.12,2.6,sh,-.18,.09); t.rect(cx+s0*hw+.1,cx+s0*hw+hw-.1,.22,1.1,h=-.16,col=sh*.9)
            else: t.room(cx-hw,cx+hw,.12,2.6,rn,4,1.6); t.rect(cx-hw,cx-hw+.4,.1,2.6,h=-.1,col=sh); t.rect(cx+hw-.4,cx+hw,.1,2.6,h=-.1,col=sh)
            q,m,X,Y=t.arch(cx,hw-.02,2.68,3.36); t.put(q,m,col=(.13,.14,.14),glass=1,h=-.26); a=np.arctan2(Y-2.62,X); t.put(q,m&(np.abs(((a/np.pi*6)%1)-.5)>.44),h=-.2,col=sh,glass=0)
        else:
            x0,x1=x+.3,x+bw-.3; t.rect(x0,x1,.12,3.0,h=-.35,col=(.05,.05,.05),paint=0)
            if k in(1,3): # rolled steel shutter
                c=np.array([[.42,.46,.48],[.22,.36,.40],[.50,.42,.30],[.34,.42,.33]][rn.integers(0,4)]); q=t.win(x0,x1,.12,3.0); X,Y=t.X[q],t.Y[q]; m=(X>=x0)&(X<x1)&(Y>=.12)&(Y<3); u=(Y/.085)%1; t.put(q,m,col=c,h=-.12); t.H[q]=np.where(m,-.12+.022*np.sin(u*6.283),t.H[q]); t.c[q]=np.where(m[...,None],t.c[q]*(.88+.12*np.sin(u*6.283))[...,None]*(1-.35*np.clip(.6-Y,0,1))[...,None],t.c[q]); t.rect(x0,x1,.12,.24,h=-.09,mul=(.6,)*3); t.rect((x0+x1)/2-.12,(x0+x1)/2+.12,.3,.36,h=-.06,col=(.15,.15,.15))
                rust=np.clip(noise(t.r,10,40)-1.1,0,1)[q]*m; t.c[q]=t.c[q]*(1-rust[...,None]*.6)+rust[...,None]*np.array([.30,.14,.06])*.6
            else: # open shop: lit shelves full of goods
                q=t.win(x0,x1,.12,3.0); X,Y=t.X[q],t.Y[q]; m=(X>=x0)&(X<x1)&(Y>=.12)&(Y<3); t.put(q,m,col=(.30,.26,.20),glass=.72,paint=0,h=-.4)
                for sy in np.arange(.95,2.75,.38):
                    xx=x0+.05; pal=rn.permutation([(.75,.16,.12),(.88,.70,.16),(.16,.42,.62),(.85,.83,.78),(.20,.50,.28),(.80,.42,.14),(.48,.22,.46),(.30,.55,.60)])
                    while xx<x1-.12:
                        w=rn.uniform(.06,.17); g=rn.uniform(.14,.31); c=pal[rn.integers(0,4)]*rn.uniform(.5,1.); n=rn.integers(1,5)
                        for _ in range(n):
                            if xx>x1-.12: break
                            t.rect(xx,xx+w-.008,sy,sy+g,col=c,h=-.33,glass=.72); t.rect(xx+w*.2,xx+w*.75,sy+g*.35,sy+g*.7,mul=(1.35,1.3,1.2)); xx+=w
                    t.rect(x0,x1,sy-.035,sy,col=(.34,.23,.13),h=-.3)
                t.rect(x0,x1,.12,.92,h=-.1,col=np.array([[.36,.24,.14],[.55,.53,.48],[.18,.30,.36]][rn.integers(0,3)]),glass=0); t.rect(x0,x1,.88,.96,h=-.04,col=(.62,.58,.5),glass=0); t.rect(x0,x1,2.82,3.0,h=-.1,col=(.45,.46,.46),glass=0)
                if rn.random()<.7: # person-high fridge or door
                    a=rn.uniform(x0+.1,x1-.9); t.rect(a,a+.75,.12,2.1,h=-.12,col=(.72,.12,.10) if rn.random()<.5 else (.80,.80,.78),glass=0); t.rect(a+.08,a+.67,.5,1.95,h=-.13,col=(.55,.60,.60),glass=.72); [t.rect(a+.1+k*.09,a+.17+k*.09,z,z+.27,h=-.12,col=[(.62,.10,.08),(.80,.42,.08),(.12,.40,.18),(.75,.74,.66)][(k+int(z*3))%4],glass=.72) for z in(.55,.92,1.29,1.62) for k in range(6)]
        t.rect(x+.1,x+bw-.1,3.02,3.12,h=.34,mul=(.95,)*3)
    t.stain(0,W,.9,.9,.4,rn); t.moulding(0,W,4.0,.2,.16); t.stain(0,W,4.0,.6,.4,rn); t.grime(1.1); return t.done(.8)
def flat(p,rep,w,nor=None,seed=1,col=1,gm=0,sat=1,vary=.05,contrast=1.):
    a=photo(p,rep); m=a.mean((0,1)); a=m+(a-m)*contrast; g=a.mean(-1,keepdims=True); a=g+(a-g)*sat; a=a*np.array(col,np.float32); r=np.random.default_rng(seed); a*=(1+vary*noise(r,150,150)+vary*.5*noise(r,40,40))[...,None]
    n=photo(nor,rep) if nor else np.ones((N,N,3))*.5; dn=lambda a,n:np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).resize((n,n),Image.LANCZOS)); return dn(a,1024),dn(np.stack([n[...,0],n[...,1],np.zeros((N,N))],-1),512),dn(np.ones((N,N))*gm,512)
def roof(seed):
    a=photo('rough_concrete/rough_concrete_base_color.jpg',1); t=T(8,8,seed); t.c=a*1.05; t.p[:]=.25; t.H[:]=0; t.stain(0,8,8,8,.25,t.r); 
    for x in np.arange(0,8.1,2.67): t.rect(x-.015,x+.015,0,8,h=-.02,mul=(.6,)*3); t.rect(0,8,x-.015,x+.015,h=-.02,mul=(.6,)*3)
    return t.done(.6,0)
def plain(seed): t=T(6,6,seed,photo('plaster/plaster_base_color.jpg',1),(.80,.79,.76)); t.grime(1.1); return t.done(1,0)
def asphalt(seed):
    r=np.random.default_rng(seed); f=r.standard_normal((N,N)).astype(np.float32); f=blur(f,1.1); f/=f.std(); g=noise(r,2.4,2.4); c=.30+.035*f+.022*g+.018*noise(r,120,120); st=(noise(r,1.5,1.5)>2.6); c=np.where(st,c+.14,c); a=np.stack([c*1.0,c*.985,c*.95],-1)
    cr=np.abs(noise(r,44,44)); cr2=np.abs(noise(r,60,60)); k=(cr<.018)&(cr2<.7); a[k]*=.55; h=blur(f*.4+g*.6,1.)*.004-.01*k; gy,gx=np.gradient(h); dn=lambda a,n:np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).resize((n,n),Image.LANCZOS)); return dn(a,1024),dn(np.stack([.5-gx*60,.5+gy*60,np.zeros((N,N))],-1),512),dn(np.zeros((N,N)),512)
JOBS=[(colonial,(3,1,0)),(colonial,(8,0,1)),(flats,(4,0)),(flats,(7,1)),(glass,(5,0)),(glass,(6,1)),(brick,(9,)),(shops,(11,)),(shops,(13,)),(shops,(15,1)),(plain,(2,)),(roof,(2,)),(asphalt,(4,)),
 (flat,('pavement/grid_pavement_base_color.jpg',1,3,'pavement/grid_pavement_normal.jpg',3,(1.0,.98,.95),0,.55)),(flat,('grass/grass_mossy_base_color.jpg',2,4,'grass/grass_mossy_normal.jpg',5,(1.25,1.0,1.0),0,.8,.16)),(flat,('corrugated_metal/corrugated_metal_base_color.jpg',1,3,'corrugated_metal/corrugated_metal_normal.jpg',2,(.95,.95,.95),1,1,.10))]
def run(j): f,a=j; return f(*a)
if __name__=='__main__':
    OUT=sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'..','world'); sel=range(len(JOBS))
    with ProcessPoolExecutor(4) as ex: R=list(ex.map(run,[JOBS[i] for i in sel]))
    n=len(R); sh=Image.new('RGB',(4*620,((n+3)//4)*620)); [sh.paste(Image.fromarray(r[0]).resize((612,612),Image.LANCZOS),((i%4)*620,(i//4)*620)) for i,r in enumerate(R)]; sh.save(os.path.join(HERE,'walls_preview.jpg'),quality=88)
    if len(sel)==len(JOBS):
        W=os.path.join(OUT,''); tot=0
        def save(im,f,q): 
            global tot; im.save(W+f,quality=q,method=5); tot+=os.path.getsize(W+f); print(f,os.path.getsize(W+f)//1024,'KB')
        for g in range(4):
            o=Image.new('RGB',(2048,2048)); [o.paste(Image.fromarray(R[g*4+k][0]),((k%2)*1024,(k//2)*1024)) for k in range(4)]; save(o,'walls%d.webp'%g,80)
        o=Image.new('RGB',(2048,2048)); m=Image.new('L',(2048,2048)); [(o.paste(Image.fromarray(R[k][1]),((k%4)*512,(k//4)*512)),m.paste(Image.fromarray(R[k][2]),((k%4)*512,(k//4)*512))) for k in range(16)]
        save(o,'wallsd.webp',86); save(m.convert('RGB'),'wallsp.webp',60); print(tot//1024,'KB')
