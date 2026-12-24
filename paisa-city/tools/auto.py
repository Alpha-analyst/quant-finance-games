from lib import *
from taxi import panel,quadpatch
WHEELS=[[.93,0,.225,.62],[-.78,.50,.225,.62]]
def build():
    """a green and yellow auto-rickshaw: x forward, y left, z up"""
    parts=[]; add=lambda *o:parts.extend(o)
    # front cowl and nose
    b=union([loft(smooth([(1.2,0,.62,.12,.16,2.2),(1.12,0,.64,.27,.27,2.4),(.9,0,.68,.43,.36,2.8),(.66,0,.7,.54,.38,3.4),(.52,0,.68,.57,.36,4)]),36,PAINT),loft(smooth([(1.3,0,.36,.09,.1,2),(1.2,0,.4,.15,.13,2.2),(.93,0,.44,.17,.12,2.2),(.66,0,.42,.15,.1,2.2)]),24,PAINT)],.02,5,3400); b['ang']=50; add(b)
    # floor and side sills, rear tub
    add(box((0,0,.33),(1.7,1.14,.07),DARK,.02)); 
    t=union([loft(smooth([(-1.22,0,.68,.55,.3,4),(-1.15,0,.67,.6,.35,5),(-.8,0,.66,.61,.36,6),(-.42,0,.62,.6,.33,6),(-.34,0,.6,.58,.29,6)]),40,PAINT)],.022,4,2600); t['ang']=50; cut(t,box((-.42,0,.95),(.9,1.06,.8),PAINT)); add(t)
    for s in(-1,1):
        c=cyl((-.78,s*.6,.225),.27,.3,'y',PAINT,28); cut(t,c)
        add(box((.08,s*.57,.4),(.9,.06,.13),PAINT,.02)); add(box((-.1,s*.6,.52),(1.9,.012,.025),CHROME))
    # frame: posts and rails
    for s in(-1,1): add(tube([(.6,s*.5,.98),(.5,s*.53,1.35),(.38,s*.54,1.6)],.018,BLACK,6),tube([(-.36,s*.57,.85),(-.36,s*.57,1.6)],.016,BLACK,6),tube([(.55,s*.5,.72),(.2,s*.57,.72),(.2,s*.57,.36)],.013,CHROME,6),tube([(-1.12,s*.55,.95),(-1.05,s*.54,1.6)],.016,BLACK,6))
    # windscreen
    def scr(u,t): y=(u-.5)*2; return (.62+.09*(1-abs(y)**2.2)*(1-t*.4)-.24*t,y*(.52-.0*t),.98+.6*t)
    add(panel(scr,(.05,.95,.05,.94,8),48,.01,BLACK)); add(tube([(.72,-.05,1.03),(.6,.22,1.3)],.006,BLACK,5))
    # canvas hood: yellow top, rolled edges
    V=[];F=[];n=22;xs=[.5,.36,.1,-.3,-.7,-1.02,-1.16,-1.2]; top=[1.6,1.68,1.72,1.735,1.72,1.68,1.58,1.4]; wd=[.53,.565,.585,.59,.59,.585,.57,.56]
    for x,z,w in zip(xs,top,wd):
        for k in range(n): a=math.pi*k/(n-1); V.append((x,w*sp(math.cos(a),.42),z-.13+.13*sp(math.sin(a),.55)))
    for i in range(len(xs)-1):
        for k in range(n-1): a=i*n+k; F.append((a,a+n,a+n+1,a+1))
    h=obj('hood',V,F,CANVAS); mod(h,'SOLIDIFY',thickness=.02); h['ang']=60; add(h)
    # hood back and side flaps behind the seat
    add(panel(lambda u,t:(-1.19+.07*t,(.5-u)*1.12,.98+.5*t),(.2,.8,.2,.8,5),36,.008,CANVAS,BLACK))
    for s in(-1,1): add(quadpatch((lambda u,t,s=s:(-1.17+.5*u*(1-.5*t) if s<0 else -.67-.5*u*(1-.0*t)+ .25*t*(1-u)*-1,s*.575,.95+.55*t)),3,3,CANVAS))
    # seats, driver's bench, handlebar, meter
    add(box((-.72,0,.62),(.5,1.02,.14),SEAT,.05),box((-1.0,0,.92),(.14,1.02,.5),SEAT,.05),box((.02,0,.64),(.3,.5,.12),SEAT,.04),box((-.13,0,.8),(.06,.46,.28),SEAT,.03)); add(tube([(.42,-.26,.98),(.5,0,.94),(.42,.26,.98)],.014,BLACK,6),tube([(.5,0,.94),(.68,0,.6)],.02,BLACK,6)); add(box((.5,.38,1.03),(.1,.12,.14),BLACK,.015))
    # lamps, mirrors, plate, bumper bar
    add(cyl((1.14,0,.76),.095,.07,'x',CHROME,24,.088,.006),ball((1.165,0,.76),(.035,.078,.078),HEAD,20,10))
    for s in(-1,1): add(ball((1.0,s*.31,.74),(.04,.045,.045),INDI,12,8),ball((-1.235,s*.45,.62),(.02,.05,.07),TAIL,14,8),ball((-1.235,s*.45,.48),(.018,.04,.04),INDI,12,8),tube([(.6,s*.5,1.1),(.66,s*.62,1.2)],.007,CHROME,5),ball((.66,s*.66,1.22),(.02,.06,.045),CHROME,12,8))
    add(tube([(1.02,-.36,.38),(1.27,-.26,.36),(1.34,0,.36),(1.27,.26,.36),(1.02,.36,.38)],.018,CHROME,8),tube([(-1.27,-.48,.4),(-1.27,.48,.4)],.02,CHROME,8),box((-1.25,0,.52),(.012,.36,.1),PLATE),box((1.27,0,.52),(.012,.28,.08),PLATE),box((-1.24,0,.74),(.01,.5,.12),WHITE)); add(cyl((.93,0,.36),.03,.3,'z',STEEL,8))
    return parts
