"""Turns fourteen Microsoft Rocketbox people and nine movements into world/people.json: three levels of detail, small numbers, one skeleton.
Needs the Rocketbox .fbx files listed in tools/README.md inside tools/rocketbox/. Run: python people.py [output folder]"""
import bpy,sys,os,json,base64,math,gzip; import numpy as np; from mathutils import Quaternion,Matrix
HERE=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(HERE,'rocketbox',''); OUT=os.path.join(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'..','world'),'')
AV=[('Male_Adult_08','m'),('Male_Adult_02','m'),('Male_Adult_03','m'),('Male_Adult_12','m'),('Male_Adult_14','m'),('Male_Adult_15','m'),('Business_Male_06','m'),('Business_Male_07','m'),('Police_Male_05','m'),('Female_Adult_05','f'),('Female_Adult_08','f'),('Female_Adult_10','f'),('Female_Adult_02','f'),('Business_Female_01','f')]
B=['Pelvis','Spine','Spine1','Spine2','Neck','Head']+[s+x for s in('L ','R ') for x in('Clavicle','UpperArm','Forearm','Hand','Thigh','Calf','Foot')]; IX={b:i for i,b in enumerate(B)}
PAR=[-1,0,1,2,3,4]; 
for s in range(2): o=6+7*s; PAR+=[3,o,o+1,o+2,0,o+4,o+5]
def keep(b):
    n=b.name.replace('Bip01 ','')
    while n not in IX: 
        b=b.parent
        if b is None: return 0
        n=b.name.replace('Bip01 ','')
    return IX[n]
def imp(f):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.wm.fbx_import(filepath=R+f); return list(bpy.data.objects)
b64=lambda a:base64.b64encode(a.tobytes()).decode()
C=Matrix(((1,0,0),(0,0,1),(0,-1,0))) # blender -> game axes
qC=C.to_quaternion()
clips=[]; Qs=[]; Ps=[]
def clip(name,f,step,n=None,start=0,blend=0,move=False):
    o=imp(f+'.max.fbx'); A=[x for x in o if x.type=='ARMATURE'][0]; a,b=A.animation_data.action.frame_range; sc=bpy.context.scene; q=[];p=[]; total=int((b-a)//step); n=n or total; root=[]
    for k in range(n+blend):
        sc.frame_set(int(a+start+k*step)); W=A.matrix_world; row=[]
        for x in B: m=W@A.pose.bones['Bip01 '+x].matrix; row.append((qC@m.to_quaternion())[:])
        q.append(row); p.append((C@(W@A.pose.bones['Bip01 Pelvis'].head))[:])
    if move:
        sc.frame_set(int(b)); e=np.array((C@(A.matrix_world@A.pose.bones['Bip01 Pelvis'].head))[:])
    q=np.array(q); p=np.array(p); d=0
    if move: d=float(np.linalg.norm((e-p[0])[[0,2]])); t=np.arange(len(p))[:,None]/total; p[:,[0,2]]-=(e-p[0])[[0,2]]*t; p[:,0]-=p[:,0].mean(); p[:,2]-=p[:,2].mean()
    for k in range(blend): # fade the end into the start so the loop has no jump
        w=(k+1)/(blend+1); i=k; j=n+k; s=np.sign((q[i]*q[j]).sum(-1,keepdims=True)); q[i]=q[i]*w+q[j]*s*(1-w); p[i]=p[i]*w+p[j]*(1-w)
    q=q[:n]; p=p[:n]; q/=np.linalg.norm(q,axis=-1,keepdims=True); clips.append([name,sum(len(x) for x in Qs),n,round(d,3),round(30/step,2)]); Qs.append(q); Ps.append(p); print(clips[-1],flush=True)
clip('walkm','m_walk_neutral_01',1,move=True); clip('walkf','f_walk_neutral_01',1,move=True); clip('run','m_run_neutral',1,move=True)
clip('idlem','m_idle_neutral_01',3,60,0,14); clip('idlef','f_idle_neutral_01',3,60,0,14); clip('wave','m_wave_01',2,40,2); clip('phone','m_cell_phone_talk_01',3,50,300,10); clip('talk','m_gestic_talk_neutral_01',3,60,60,10); clip('sit','m_sit_chair_idle_neutral_01',6,16,0,6)
Q=np.concatenate(Qs); P=np.concatenate(Ps); D={'clips':clips,'par':PAR,'q':b64(np.round(Q*32767).astype('<i2')),'p':b64(np.round(P*10000).astype('<i2')),'nf':len(Q),'av':[]}
def extract(o,arm):
    me=o.data; me.calc_loop_triangles(); W=o.matrix_world; uv=me.uv_layers[0].data; gi={g.index:keep(arm.data.bones[g.name]) for g in o.vertex_groups if g.name in arm.data.bones}; mats=[m.name for m in me.materials]
    V=[];key={};I=[]; vw=[]
    for v in me.vertices:
        w=np.zeros(len(B))
        for g in v.groups:
            if g.group in gi: w[gi[g.group]]+=g.weight
        i=np.argsort(-w)[:3]; x=w[i]/max(1e-6,w[i].sum()); vw.append((i,x))
    pos=[(C@(W@v.co))[:] for v in me.vertices]; Rn=C@W.to_3x3().normalized()
    for t in me.loop_triangles:
        m=mats[t.material_index]
        if 'opacity' in m: continue
        L=1 if 'head' in m else 0; tri=[]
        for l in t.loops:
            vi=me.loops[l].vertex_index; u=uv[l].uv; k=(vi,round(u[0]%1.0001,3),round(u[1]%1.0001,3),L)
            if k not in key: key[k]=len(V); V.append((*pos[vi],*(Rn@me.vertices[vi].normal)[:],u[0]%1.0001,u[1]%1.0001,L,*vw[vi][0],*vw[vi][1]))
            tri.append(key[k])
        I+=tri
    return np.array(V),np.array(I)
tot=0
for nm,sx in AV:
    o=imp(nm+'.fbx'); arm=[x for x in o if x.type=='ARMATURE'][0]; m=[x for x in o if x.type=='MESH'][0]; rest=[(C@(arm.matrix_world@arm.data.bones['Bip01 '+b].head_local))[:] for b in B]; rq=[(qC@(arm.matrix_world@arm.data.bones['Bip01 '+b].matrix_local).to_quaternion())[:] for b in B]
    bpy.context.view_layer.objects.active=m; me=m.data
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); oi=[i for i,x in enumerate(me.materials) if 'opacity' in x.name]; bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index in oi],context='FACES'); bm.to_mesh(me); bm.free()
    for md in list(m.modifiers): m.modifiers.remove(md)
    T=[]; n=sum(len(p.vertices)-2 for p in me.polygons)
    for want in (3600,1200,360):
        c=m.copy(); c.data=me.copy(); bpy.context.collection.objects.link(c); 
        if want<n: d=c.modifiers.new('d','DECIMATE'); d.ratio=want/n; dg=bpy.context.evaluated_depsgraph_get(); q=bpy.data.meshes.new_from_object(c.evaluated_get(dg)); c.modifiers.clear(); c.data=q
        V,I=extract(c,arm); a=np.zeros((len(V),20),'u1'); a[:,0:6]=np.round(V[:,0:3]*10000).astype('<i2').view('u1').reshape(len(V),6); a[:,6:9]=np.round(V[:,3:6]*127).astype('i1').view('u1'); a[:,9]=V[:,8]; a[:,10:14]=np.round(np.stack([V[:,6],1-V[:,7]],1)*65535).clip(0,65535).astype('<u2').view('u1').reshape(len(V),4); a[:,14:17]=V[:,9:12]; wv=np.round(V[:,12:15]*255); wv[:,0]=255-wv[:,1]-wv[:,2]; a[:,17:20]=wv
        T.append({'n':len(V),'v':b64(a),'i':b64(I.astype('<u2'))}); tot+=len(I)//3
    D['av'].append({'sex':sx,'r':[round(float(v),4) for p in rest for v in p],'rq':[round(float(v),5) for p in rq for v in p],'l':T}); print(nm,n,[(t['n']) for t in T],flush=True)
json.dump(D,open(OUT+'people.json','w'),separators=(',',':')); print(os.path.getsize(OUT+'people.json')//1024,'KB',len(gzip.compress(open(OUT+'people.json','rb').read()))//1024,'KB squeezed')
