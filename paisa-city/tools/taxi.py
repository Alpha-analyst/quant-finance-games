import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from lib import *
WHEELS=[[1.262,.70,.335,.95],[-1.202,.69,.335,.95]]
def panel(S,win,N=40,depth=.014,m=PAINT,rub=BLACK):
    """a body panel with a rounded window sunk into it. S(u,v)->(point); win=(u0,u1,v0,v1,corner)"""
    u0,u1,v0,v1,cr=win; per=[];wi=[];wo=[]
    sq=[]
    for k in range(N):
        t=k/N*4; e=int(t);f=t-e; sq.append([(f,0),(1,f),(1-f,1),(0,1-f)][e])
    cx,cy=(u0+u1)/2,(v0+v1)/2;hx,hy=(u1-u0)/2,(v1-v0)/2
    def rr(p,sh=0):
        x,y=(p[0]-.5)*2,(p[1]-.5)*2; l=(abs(x)**cr+abs(y)**cr)**(1/cr) or 1; return cx+x/l*(hx-sh),cy+y/l*(hy-sh*hy/hx)
    V=[];F=[];M=[]
    P=lambda u,v:Vector(S(u,v))
    def nor(u,v): e=1e-3; a=P(u+e,v)-P(u-e,v);b=P(u,v+e)-P(u,v-e); return a.cross(b).normalized()
    L0=[P(*p) for p in sq]; L1=[P(*rr(p)) for p in sq]; mid=[P(*((a+b)/2 for a,b in zip(p,rr(p)))) for p in sq]; L2=[P(*rr(p,.02)) for p in sq]
    n=[nor(*rr(p)) for p in sq]; L1b=[a+b*.004 for a,b in zip(L1,n)]; L3=[a-b*depth for a,b in zip(L2,n)]
    loops=[(L0,0),(mid,0),(L1,m),(L1b,rub),(L3,rub)]
    for q,_ in loops: V+=q
    for i in range(4):
        for k in range(N): a=i*N+k;b=i*N+(k+1)%N; F.append((a,b,b+N,a+N)); M.append(m if i<2 else rub)
    # glass: rings towards the middle so it keeps the curve
    base=len(V)-N; R=4
    for r in range(1,R):
        s=1-r/R
        for p in sq: u,v=rr(p,.02); u=cx+(u-cx)*s; v=cy+(v-cy)*s; V.append(P(u,v)-nor(u,v)*depth)
    V.append(P(cx,cy)-nor(cx,cy)*depth); c=len(V)-1
    for r in range(R):
        a0=base if r==0 else base+N*r
        for k in range(N):
            if r<R-1: a=a0+k;b=a0+(k+1)%N; F.append((a,b,base+N*(r+1)+(k+1)%N,base+N*(r+1)+k))
            else: F.append((a0+k,a0+(k+1)%N,c))
            M.append(GLASS)
    o=obj('panel',V,F,m); at=o.data.attributes.new('mat','INT','FACE'); at.data.foreach_set('value',M); return o
def quadpatch(S,nu,nv,m):
    V=[S(i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)]; F=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]; return obj('patch',V,F,m)
def build():
    parts=[]; add=lambda *o:parts.extend(o)
    # ---- lower body: soft 1950s volumes melted together
    L=[]
    L.append(loft(smooth([(-2.08,0,.62,.55,.16,3),(-2.0,0,.63,.68,.27,3.4),(-1.6,0,.64,.765,.335,4),(-.8,0,.645,.79,.35,5),(.4,0,.645,.79,.35,5),(1.2,0,.62,.74,.32,4),(1.85,0,.6,.66,.25,3.6),(2.02,0,.58,.55,.15,3)]),48))
    L.append(loft(smooth([(.62,0,.9,.56,.12,2.6),(.95,0,.92,.53,.145,2.5),(1.4,0,.9,.47,.15,2.4),(1.75,0,.85,.41,.15,2.3),(1.97,0,.76,.35,.14,2.2),(2.06,0,.7,.24,.08,2.2)]),40))      # bonnet
    L.append(loft(smooth([(-2.1,0,.72,.42,.1,2.4),(-2.02,0,.76,.52,.17,2.5),(-1.75,0,.84,.56,.17,2.6),(-1.4,0,.92,.58,.13,2.6),(-1.1,0,.93,.6,.1,2.6)]),40))                       # boot
    for s in(-1,1):
        L.append(loft(smooth([(.35,s*.66,.74,.1,.2,2.4),(.8,s*.655,.76,.145,.2,2.4),(1.25,s*.65,.775,.165,.195,2.3),(1.7,s*.635,.775,.165,.18,2.2),(1.98,s*.62,.765,.15,.155,2.1),(2.08,s*.61,.76,.115,.115,2)]),32))  # front wings
        L.append(loft(smooth([(-2.1,s*.6,.7,.08,.12,2),(-2.02,s*.615,.72,.125,.19,2.2),(-1.7,s*.65,.74,.15,.22,2.3),(-1.25,s*.67,.75,.14,.21,2.4),(-.8,s*.68,.74,.1,.18,2.4)]),32))          # rear wings
    b=union(L,.02,7,11000)
    for s in(-1,1):
        cut(b,cyl((1.262,s*.78,.335),.375,.52,'y',PAINT,40)); c=cyl((-1.202,s*.79,.31),.36,.5,'y',PAINT,40); cut(b,c)
    b['m']=PAINT; b['ang']=48
    bm=bmesh.new(); bm.from_mesh(b.data); ml=bm.faces.layers.int.new('mat')
    for f in bm.faces:
        c=f.calc_center_median(); inside=-1.32<c.x<.86 and abs(c.y)<.66-.03; well=(math.hypot(c.x-1.262,c.z-.335)<.373 or math.hypot(c.x+1.202,c.z-.31)<.358) and abs(c.y)>.5 and abs(f.normal.y)<.5 or abs(c.y)<.56 and abs(f.normal.y)>.9 and c.z<.7 and abs(abs(c.y)-.525)<.03
        if well or c.z<.3 or (c.z<.36 and f.normal.z<-.6): f[ml]=DARK
        elif inside and c.z>.9 and f.normal.z>.6: f[ml]=DARK
    for v in bm.verts:
        if all(f[ml]==DARK for f in v.link_faces) and v.co.z>.9: v.co.z-=.16
    bm.to_mesh(b.data); bm.free(); add(b)
    # ---- cabin: panels between the waist line and the roof line
    zb=.955; zt=1.415
    def rail(u,t,side):  # side face, u: 0 rear .. 1 front, t: height
        x=(-1.23+u*2.09)*(1-t)+(-.98+u*1.2)*t; w=.685*(1-t)+.545*t; w-=.035*(2*u-1)**2*(1-t*.3)+.0; w+=.018*math.sin(math.pi*t); return (x,side*w,zb+(zt-zb)*t)
    def side(a,c,s):
        f=lambda u,v: rail(a+(c-a)*u,v,s); return f if s<0 else (lambda u,v: rail(a+(c-a)*(1-u),v,s))
    for s in(-1,1):
        fl=lambda w:(w if s<0 else (1-w[1],1-w[0],*w[2:]))
        add(panel(side(.5,1,s),fl((.055,.87,.1,.9,5)),44)); add(panel(side(.115,.5,s),fl((.1,.94,.1,.9,5)),44)); add(quadpatch(side(0,.115,s),3,6,PAINT))
    # windscreen and rear window wrap round between the side faces
    def screen(front):
        def f(u,t):
            y=(u-.5)*2 if front else (.5-u)*2; e=rail(1 if front else 0,t,1); ex,ey=e[0],e[1]; bulge=(.17*(1-t)+.13*t)*(1 if front else -1); return (ex+bulge*(1-abs(y)**2.4),y*ey,zb+(zt-zb)*t+(.03*(1-y*y))*t)
        return f
    add(panel(screen(1),(.05,.95,.12,.9,7),56),panel(screen(0),(.13,.87,.16,.86,6),56))
    # roof: a shallow dome that starts at the same edge
    N=14; ring=[]
    edge=[]
    for k in range(17): edge.append(rail(k/16,1,-1))
    fr=[screen(1)(k/16,1) for k in range(1,16)]; edge+=fr
    for k in range(17): edge.append(rail(1-k/16,1,1))
    edge+=[screen(0)(k/16,1) for k in range(1,16)]
    cx=sum(e[0] for e in edge)/len(edge); V=[];F=[];E=len(edge)
    for r in range(9):
        q=r/8; s=math.cos(q*math.pi/2)**.75 if r<8 else 0
        for e in edge: V.append((cx+(e[0]-cx)*s,e[1]*s,e[2]+(1.585-e[2])*math.sin(q*math.pi/2)**.9))
    for r in range(8):
        for k in range(E): a=r*E+k;b_=r*E+(k+1)%E; F.append((a,b_,b_+E,a+E))
    rf=obj('roof',V,F,PAINT); rf['ang']=60; add(rf); add(tube([Vector(e)+Vector((0,math.copysign(.008,e[1]) if abs(e[1])>.3 else 0,.0)) for e in edge],.0085,PAINT,6,True))
    # ---- trim
    bv=BVHTree.FromObject(b,bpy.context.evaluated_depsgraph_get())
    def skin(x,z,s,off):
        h=bv.ray_cast(Vector((x,s*2,z)),Vector((0,-s,0))); return (h[0]+h[1]*off) if h[0] else None
    def ribbon(path,w,m,s,off=.0022):
        V=[];F=[]
        for i,(x,z) in enumerate(path):
            a=path[max(0,i-1)];c=path[min(len(path)-1,i+1)]; d=Vector((c[0]-a[0],c[1]-a[1])).normalized(); n=Vector((-d.y,d.x))*w/2; p=skin(x+n.x,z+n.y,s,off);q=skin(x-n.x,z-n.y,s,off)
            if p is None or q is None: continue
            V+=[p,q]
        for i in range(len(V)//2-1): F.append((2*i,2*i+1,2*i+3,2*i+2) if s<0 else (2*i+1,2*i,2*i+2,2*i+3))
        return obj('rib',V,F,m)
    ln=lambda a,b,n=12:[(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n) for k in range(n+1)]
    for s in(-1,1):
        for q in [ln((.8,.92),(.74,.4))+ln((.74,.4),(.7,.345),3)+ln((.68,.335),(-.12,.335),10),ln((-.155,.95),(-.155,.335)),ln((-.2,.335),(-.78,.335),8)+ln((-.8,.345),(-.86,.48),4)+ln((-.88,.55),(-1.02,.78),8)+ln((-1.05,.82),(-1.1,.93),4)]: add(ribbon(q,.009,DARK,s))
        add(ribbon(ln((1.98,.715),(-2.0,.715),64),.05,BLUE,s,.0028))
        for x in(.02,-.72):
            p=skin(x-.0,.845,s,.02); add(box(p,(.13,.016,.022),CHROME,.006)); 
            for d in(-.05,.05): add(box((p.x+d,p.y-s*.012,p.z),(.02,.03,.016),CHROME))
        # lamps
        x0=2.03; add(cyl((x0+.01,s*.615,.775),.112,.07,'x',CHROME,28,.104,.008),ball((x0+.035,s*.615,.775),(.045,.088,.088),HEAD,24,12)); add(cyl((x0-.0,s*.615,.585),.045,.06,'x',CHROME,18),ball((x0+.028,s*.615,.585),(.022,.037,.037),INDI,14,8))
        add(cyl((-2.065,s*.605,.735),.05,.07,'x',CHROME,18),ball((-2.1,s*.605,.735),(.026,.043,.043),TAIL,14,8),cyl((-2.06,s*.605,.62),.04,.06,'x',CHROME,16),ball((-2.09,s*.605,.62),(.022,.034,.034),INDI,14,8))
        # mirror
        add(tube([(.74,s*.7,.96),(.76,s*.79,1.0),(.75,s*.84,1.03)],.008,CHROME,6),ball((.745,s*.865,1.05),(.035,.075,.052),CHROME,16,10))
        add(tube([(1.02,s*.1,.985),(.96,s*.28,1.04),(.87,s*.5,1.1)],.006,BLACK,5))
        add(tube([(1.0,s*.42,.965),(1.0,s*.42,.985)],.01,CHROME,6))
    # bumpers with overriders
    def bumper(x,d,z):
        P=[(x-d*.32,-.83,z),(x-d*.12,-.8,z),(x-d*.02,-.62,z),(x+d*.03,-.3,z),(x+d*.04,0,z),(x+d*.03,.3,z),(x-d*.02,.62,z),(x-d*.12,.8,z),(x-d*.32,.83,z)]; prof=[(.0,-.06),(.028,-.045),(.036,0),(.028,.045),(.0,.06),(-.012,0)]; V=[];F=[];n=len(prof)
        for i,p in enumerate(P):
            a=Vector(P[max(0,i-1)]);c=Vector(P[min(len(P)-1,i+1)]); t=(c-a).normalized(); o=Vector((t.y,-t.x,0))*d
            for r,h in prof: V.append(Vector(p)+o*r+Vector((0,0,h)))
        for i in range(len(P)-1):
            for k in range(n): a=i*n+k;b_=i*n+(k+1)%n; F.append((a,b_,b_+n,a+n) if d<0 else (a,a+n,b_+n,b_))
        F.append(list(range(n)));F.append(list(range((len(P)-1)*n,len(P)*n))); o=obj('bump',V,F,CHROME); o['ang']=50; add(o)
        for y in(-.36,.36): add(box((x+d*.055,y,z+.02),(.05,.05,.17),CHROME,.02))
    bumper(2.12,1,.44); bumper(-2.15,-1,.45)
    # grille: a wide chrome mouth with bars
    add(box((2.045,0,.645),(.05,.74,.17),DARK,.03)); add(torus((2.073,0,.645),1,.012,(1,0,0),CHROME,40,6)); t=parts[-1]
    for v in t.data.vertices: y,z=v.co.y,v.co.z-.645; l=(abs(y)**5+abs(z)**5)**.2; v.co.y=y/l*.385; v.co.z=.645+z/l*.092
    for k in range(6): add(box((2.076,0,.578+k*.027),(.014,.74,.012),CHROME,.004,seg=1))
    for k in range(9): add(box((2.07,-.32+k*.08,.645),(.01,.008,.16),CHROME))
    add(box((2.175,0,.44),(.012,.5,.11),PLATE,.0),box((-2.13,0,.62),(.012,.48,.11),PLATE)); add(box((1.9,0,.945),(.16,.02,.022),CHROME,.008)); add(box((-2.115,0,.79),(.03,.16,.03),CHROME,.01))
    # roof sign
    add(box((.0,0,1.665),(.16,.5,.12),SIGN,.03),box((.0,0,1.6),(.12,.42,.03),BLACK))
    return parts
