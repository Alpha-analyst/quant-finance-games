import bpy,bmesh,math,sys,json
import numpy as np
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
# material ids shared with the game
PAINT,CHROME,BLACK,HEAD,TAIL,SIGN,PLATE,SIREN,GRILLE,GLASS,DARK,INDI,SKIN,SHIRT,PANTS,STEEL,PAINT2,SEAT,CANVAS,TYRE,BLUE,WHITE=range(22)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def obj(name,V,F,m):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(map(float,v)) for v in V],[],[list(map(int,f)) for f in F]); me.validate(); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    o['m']=m; return o
def ev(o,**mods):
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); old=o.data; o.modifiers.clear(); o.data=me; return o
def mod(o,t,**k):
    m=o.modifiers.new('m',t)
    for a,b in k.items(): setattr(m,a,b)
    return ev(o)
def sp(v,p): return math.copysign(abs(v)**p,v)
def loft(secs,N=32,m=PAINT,name='loft'):
    """secs: [x, cy, cz, hw, hh, n]"""
    V=[];F=[]
    for x,cy,cz,hw,hh,n in secs:
        for k in range(N): a=2*math.pi*k/N; V.append((x,cy+hw*sp(math.cos(a),2/n),cz+hh*sp(math.sin(a),2/n)))
    for s in range(len(secs)-1):
        for k in range(N): a=s*N+k;b=s*N+(k+1)%N; F.append((a,b,b+N,a+N))
    F.append(list(range(N))[::-1]); F.append(list(range((len(secs)-1)*N,len(secs)*N))); return obj(name,V,F,m)
def smooth(secs,st=5):
    o=[]; S=[np.array(s,float) for s in secs]
    for i in range(len(S)-1):
        A,B,C,D=S[max(0,i-1)],S[i],S[i+1],S[min(len(S)-1,i+2)]
        for k in range(st):
            t=k/st; m0=(C-A)/2;m1=(D-B)/2; r=(2*t**3-3*t*t+1)*B+(t**3-2*t*t+t)*m0+(-2*t**3+3*t*t)*C+(t**3-t*t)*m1; r[0]=B[0]+(C[0]-B[0])*t; o.append(r)
    o.append(S[-1]); return o
def box(c,s,m,r=0,rot=None,seg=2):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=s,verts=bm.verts)
    if r: bmesh.ops.bevel(bm,geom=list(bm.edges),offset=r,segments=seg,affect='EDGES',profile=.5)
    if rot: bmesh.ops.rotate(bm,matrix=rot.to_3x3() if hasattr(rot,'to_3x3') else rot,verts=bm.verts)
    bmesh.ops.translate(bm,vec=c,verts=bm.verts); me=bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('box',me); bpy.context.collection.objects.link(o); o['m']=m; return o
def cyl(c,r,h,axis,m,seg=24,r2=None,bev=0):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h)
    if bev: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if len(e.link_faces)==2 and any(len(f.verts)>4 for f in e.link_faces)],offset=bev,segments=2,affect='EDGES',profile=.5)
    R={'x':Matrix.Rotation(math.pi/2,3,'Y'),'y':Matrix.Rotation(-math.pi/2,3,'X'),'z':Matrix.Identity(3)}[axis] if isinstance(axis,str) else Vector((0,0,1)).rotation_difference(Vector(axis)).to_matrix()
    bmesh.ops.rotate(bm,matrix=R,verts=bm.verts); bmesh.ops.translate(bm,vec=c,verts=bm.verts); me=bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('cyl',me); bpy.context.collection.objects.link(o); o['m']=m; return o
def ball(c,s,m,seg=20,ring=12):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=ring,radius=1); bmesh.ops.scale(bm,vec=s if hasattr(s,'__len__') else (s,)*3,verts=bm.verts); bmesh.ops.translate(bm,vec=c,verts=bm.verts); me=bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('ball',me); bpy.context.collection.objects.link(o); o['m']=m; return o
def tube(P,r,m,seg=8,closed=False):
    P=[Vector(p) for p in P];V=[];F=[];n=len(P); up=Vector((0,0,1))
    for i,p in enumerate(P):
        a=P[(i-1)%n] if closed or i else P[0]; b=P[(i+1)%n] if closed or i<n-1 else P[-1]; d=(b-a).normalized(); s=d.cross(up); s=s.normalized() if s.length>1e-3 else Vector((0,1,0)); u=s.cross(d)
        for k in range(seg): t=2*math.pi*k/seg; V.append(p+s*math.cos(t)*r+u*math.sin(t)*r)
    for i in range(n if closed else n-1):
        for k in range(seg): a=i*seg+k;b=i*seg+(k+1)%seg;c=((i+1)%n)*seg; F.append((a,c+k,c+(k+1)%seg,b))
    if not closed: F.append(list(range(seg))); F.append([(n-1)*seg+k for k in range(seg)][::-1])
    return obj('tube',V,F,m)
def torus(c,R,r,axis,m,a=32,b=8): 
    A=Vector((0,0,1)).rotation_difference(Vector(axis)).to_matrix(); V=[];F=[]
    for i in range(a):
        for j in range(b): t=2*math.pi*i/a;u=2*math.pi*j/b; V.append(A@Vector(((R+r*math.cos(u))*math.cos(t),(R+r*math.cos(u))*math.sin(t),r*math.sin(u)))+Vector(c))
    for i in range(a):
        for j in range(b): F.append((i*b+j,((i+1)%a)*b+j,((i+1)%a)*b+(j+1)%b,i*b+(j+1)%b))
    return obj('torus',V,F,m)
def sweep(R,W,axis,m,seg=28):
    """turn a profile [(radius,offset)] around the y axis"""
    V=[];F=[];n=len(R)
    for i in range(seg):
        t=2*math.pi*i/seg
        for r,o in R: V.append((r*math.cos(t),o,r*math.sin(t)))
    for i in range(seg):
        for j in range(n-1): F.append((i*n+j,i*n+j+1,((i+1)%seg)*n+j+1,((i+1)%seg)*n+j))
    return obj('turn',V,F,m)
def union(objs,vox=.022,it=6,keep=9000):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]; bpy.ops.object.join(); o=bpy.context.view_layer.objects.active
    mod(o,'REMESH',mode='VOXEL',voxel_size=vox); mod(o,'SMOOTH',factor=.5,iterations=it); n=len(o.data.polygons)*2
    if n>keep: mod(o,'DECIMATE',ratio=keep/n)
    return o
def cut(o,c): m=o.modifiers.new('b','BOOLEAN'); m.object=c; m.operation='DIFFERENCE'; m.solver='EXACT'; ev(o); bpy.data.objects.remove(c); return o
def soup(objs,ang=35):
    """merge to arrays with per-corner normals: list of (pos,normal,matid)"""
    P=[];N=[];M=[]
    for o in objs:
        me=o.data; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm,faces=bm.faces); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bm.faces.ensure_lookup_table()
        ml=bm.faces.layers.int.get('mat'); ca=math.cos(math.radians(o.get('ang',ang)))
        for f in bm.faces:
            for v in f.verts:
                n=Vector()
                for g in v.link_faces:
                    if g.normal.dot(f.normal)>ca: n+=g.normal*g.calc_area()
                P.append(o.matrix_world@v.co); N.append(((o.matrix_world.to_3x3()@n) if n.length else f.normal).normalized()); M.append(f[ml] if ml else o['m'])
        bm.free()
    return np.array(P,np.float32),np.array(N,np.float32),np.array(M,np.uint8)
def weld(P,N,M,*X):
    k=np.concatenate([np.round(P*2000),np.round(N*60),M[:,None]]+[np.round(x*200) for x in X],1).astype(np.int32); _,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); T=inv.reshape(-1,3); T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]; return (P[i],N[i],M[i],*[x[i] for x in X],T.reshape(-1).astype(np.uint32))  # triangles that collapsed to a line are dropped: Blender crashes on them
def ao(P,N,I,rays=48,dist=1.2,ground=0.0,skip=None):
    bv=BVHTree.FromPolygons([Vector(p) for p in P],[tuple(t) for t in I.reshape(-1,3)]); rng=np.random.default_rng(1); u=rng.random((rays,2)); o=np.zeros(len(P),np.float32)
    ph=2*np.pi*u[:,0]; r=np.sqrt(u[:,1]); L=np.stack([r*np.cos(ph),r*np.sin(ph),np.sqrt(1-u[:,1])],1)
    for i,(p,n) in enumerate(zip(P,N)):
        n=Vector(n); t=n.orthogonal().normalized(); b=n.cross(t); q=Vector(p)+n*.006; s=0
        for a in L:
            d=t*a[0]+b*a[1]+n*a[2]
            if ground is not None and d.z<0: g=(q.z-ground)/-d.z; s+=.55+.45*max(0,1-g/.8)*1. if g<9 else .4
            h=bv.ray_cast(q,d,dist)
            if h[0]: s+=(1-h[3]/dist)**.5*(1 if d.z>=0 else .4)
        o[i]=max(0,1-s/rays)
    return o
def clearall():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
def render(out,P,N,M,I,C=None,cam=(5,-4,2.2),tgt=(0,0,.7),res=(720,420),paint=(.9,.5,.02),A=None,samples=10,fov=32):
    """quick look with Cycles"""
    clearall(); me=bpy.data.meshes.new('r'); me.from_pydata([tuple(map(float,p)) for p in P],[],[tuple(map(int,t)) for t in I.reshape(-1,3)]); me.normals_split_custom_set_from_vertices([tuple(map(float,n)) for n in N]); o=bpy.data.objects.new('r',me); bpy.context.collection.objects.link(o)
    T={PAINT:(paint,.3,.25),CHROME:((.8,.8,.8),1,.12),BLACK:((.02,.02,.02),0,.5),HEAD:((.8,.85,.9),.2,.05),TAIL:((.45,.01,.01),0,.12),SIGN:((.9,.8,.4),0,.4),PLATE:((.8,.75,.2),0,.5),SIREN:((.1,.1,.9),0,.2),GRILLE:((.3,.3,.3),1,.3),GLASS:((.02,.03,.03),0,.03),DARK:((.015,.014,.013),0,.9),INDI:((.8,.3,.02),0,.2),SKIN:((.32,.16,.09),0,.6),SHIRT:((.5,.5,.45),0,.8),PANTS:((.05,.06,.09),0,.8),STEEL:((.4,.4,.42),.8,.4),PAINT2:((.5,.5,.5),.2,.3),SEAT:((.12,.05,.03),0,.6),CANVAS:((.75,.5,.03),0,.7),TYRE:((.02,.02,.02),0,.85),BLUE:((.01,.04,.25),.2,.3),WHITE:((.7,.7,.7),0,.5)}
    for k in range(22):
        mt=bpy.data.materials.new('m%d'%k); mt.use_nodes=True; b=mt.node_tree.nodes['Principled BSDF']; c,me_,ro=T[k]; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Metallic'].default_value=me_; b.inputs['Roughness'].default_value=ro; me.materials.append(mt)
    me.polygons.foreach_set('material_index',M[I.reshape(-1,3)[:,0]].astype(np.int32)); me.update()
    g=obj('g',[(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],[(0,1,2,3)],0); gm=bpy.data.materials.new('g'); gm.use_nodes=True; gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.16,.16,.16,1); g.data.materials.append(gm)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=samples; s.cycles.use_denoising=False; s.render.resolution_x,s.render.resolution_y=res; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']; sky=nt.nodes.new('ShaderNodeTexGradient'); mp=nt.nodes.new('ShaderNodeMapping'); tc=nt.nodes.new('ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value=(0,math.pi/2,0); nt.links.new(tc.outputs['Generated'],mp.inputs[0]); nt.links.new(mp.outputs[0],sky.inputs[0]); rp=nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color=(.25,.45,.85,1); rp.color_ramp.elements[1].color=(.9,.85,.75,1); nt.links.new(sky.outputs[0],rp.inputs[0]); nt.links.new(rp.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.9
    l=bpy.data.lights.new('s','SUN'); l.energy=3.5; l.angle=.03; lo=bpy.data.objects.new('s',l); lo.rotation_euler=(.7,.25,.6); bpy.context.collection.objects.link(lo)
    c=bpy.data.cameras.new('c'); c.angle=math.radians(fov); co=bpy.data.objects.new('c',c); co.location=cam; co.rotation_euler=(Vector(tgt)-Vector(cam)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(co); s.camera=co; s.render.filepath=out; s.view_settings.view_transform='AgX'; bpy.ops.render.render(write_still=True)
