"""Shrinks the Rocketbox skin and clothes pictures and joins them into world/people.webp, with a wider range of skin tones. Run: python skins.py [output folder]"""
import numpy as np,os,sys; from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(HERE,'rocketbox',''); OUT=os.path.join(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'..','world'),'')
A=['m014','m003','m004','m007','m012','m204','m025','m018','m169','f005','f008','f201','f002','f014']; N=512
o=Image.new('RGB',(N*4,N*7))
for i,a in enumerate(A):
    for j,p in enumerate(('body','head')):
        im=np.asarray(Image.open(R+a+'_%s_color.tga'%p).convert('RGB').resize((N,N),Image.LANCZOS)).astype(float)/255
        r,g,b=im[...,0],im[...,1],im[...,2]; mx=im.max(-1); mn=im.min(-1); s=(mx-mn)/np.maximum(mx,1e-3); h=np.where(r>=mx-1e-6,(g-b)/np.maximum(mx-mn,1e-3),9)*60
        skin=np.clip((s-.24)/.1,0,1)*np.clip((h-4)/5,0,1)*np.clip((36-h)/5,0,1)*np.clip((mx-.38)/.2,0,1)
        if a in('m007','m204'): skin=skin*(.0 if a=='m007' else .25)
        if a=='m003' and p=='body': skin[:int(N*.78)]=0
        if a=='m012' and p=='body': skin[:int(N*.8)]=0
        t=np.array([.80,.69,.60])*(1 if a[0]=='m' else 1.06); im=im*(1-skin[...,None]*(1-t))
        o.paste(Image.fromarray((im*255).clip(0,255).astype('uint8')),((i*2+j)%4*N,(i*2+j)//4*N))
o.save(OUT+'people.webp',quality=82,method=6); print(os.path.getsize(OUT+'people.webp')//1024,'KB')
