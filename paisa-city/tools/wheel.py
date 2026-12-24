from lib import *
# unit wheel: radius 1, axle along y, outside face at +y
def fin(o,ang=35): P,N,M=soup(o,ang); return weld(P,N,M)
def tyre(rim,w): 
    a=sweep([(rim,-w*.8),(rim+.04,-w*.95),(.86,-w*1.04),(.955,-w*.92),(1,-w*.62),(1,w*.62),(.955,w*.92),(.86,w*1.04),(rim+.04,w*.95),(rim,w*.8)],0,'y',TYRE,32); return a
def steel():
    o=[tyre(.62,.27),sweep([(.62,-.2),(.6,.22),(.63,.24),(.6,.25),(.56,.17),(.45,.1),(.36,.13)],0,'y',STEEL,32),sweep([(.4,.12),(.39,.17),(.3,.22),(.12,.245),(.0,.25)],0,'y',CHROME,28),sweep([(.6,-.12),(.0,-.12)],0,'y',DARK,16)]
    return fin(o,40)
def alloy(n=5):
    o=[tyre(.7,.33),sweep([(.7,-.27),(.66,-.2),(.66,.22),(.71,.29),(.69,.31),(.65,.27),(.64,.1)],0,'y',STEEL,32),sweep([(.65,-.05),(.0,-.05)],0,'y',DARK,18),sweep([(.17,.1),(.16,.2),(.08,.22),(0,.22)],0,'y',STEEL,16)]
    for k in range(n):
        for d in(-.13,.13): R=Matrix.Rotation(2*math.pi*k/n+d,3,'Y'); b=box((0,0,0),(.54,.07,.085),STEEL,.02,seg=1); 
        for d in(-.12,.12):
            R=Matrix.Rotation(2*math.pi*k/n+d,3,'Y'); b=box((0,0,0),(.56,.075,.09),STEEL,.02,seg=1); 
            for v in b.data.vertices: v.co=R@(v.co+Vector((.4,.19,0)))
            o.append(b)
    return fin(o,35)
