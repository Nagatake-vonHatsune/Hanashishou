import math
from PIL import Image, ImageDraw
W,H,S=960,720,3
def rgb(c):
    if isinstance(c,tuple): return c
    c=c.lstrip('#'); return tuple(int(c[i:i+2],16) for i in (0,2,4))
def dark(c,f=.84): return tuple(int(v*f) for v in rgb(c))
def light(c,f=.3): return tuple(int(v+(255-v)*f) for v in rgb(c))
class Cv:
    def __init__(s,bg='#f4efe6'):
        s.im=Image.new('RGB',(W*S,H*S),rgb(bg)); s.d=ImageDraw.Draw(s.im)
    def rect(s,x,y,w,h,c,r=0,o=None,ow=0):
        b=[x*S,y*S,(x+w)*S,(y+h)*S]
        s.d.rounded_rectangle(b,r*S,fill=rgb(c) if c else None,outline=rgb(o) if o else None,width=int(ow*S))
    def poly(s,p,c): s.d.polygon([(x*S,y*S) for x,y in p],fill=rgb(c))
    def ell(s,x,y,rx,ry,c,o=None,ow=0): s.d.ellipse([(x-rx)*S,(y-ry)*S,(x+rx)*S,(y+ry)*S],fill=rgb(c) if c else None,outline=rgb(o) if o else None,width=int(ow*S))
    def line(s,p,c,w=4,round=True):
        s.d.line([(x*S,y*S) for x,y in p],fill=rgb(c),width=max(1,int(w*S)),joint='curve')
        if round:
            for x,y in (p[0],p[-1]): s.ell(x,y,w/2,w/2,c)
    def curve(s,p,c,w=4): s.line(bez(p),c,w)
    def blob(s,p,c): s.poly(smooth(p),c)
    def hull(s,a,ra,b,rb,c):
        dx,dy=b[0]-a[0],b[1]-a[1]; n=math.hypot(dx,dy) or 1; nx,ny=-dy/n,dx/n
        s.poly([(a[0]+nx*ra,a[1]+ny*ra),(b[0]+nx*rb,b[1]+ny*rb),(b[0]-nx*rb,b[1]-ny*rb),(a[0]-nx*ra,a[1]-ny*ra)],c)
        s.ell(*a,ra,ra,c); s.ell(*b,rb,rb,c)
    def arc(s,x,y,rx,ry,a0,a1,c,w=3): s.d.arc([(x-rx)*S,(y-ry)*S,(x+rx)*S,(y+ry)*S],a0,a1,fill=rgb(c),width=int(w*S))
    def pie(s,x,y,rx,ry,a0,a1,c): s.d.pieslice([(x-rx)*S,(y-ry)*S,(x+rx)*S,(y+ry)*S],a0,a1,fill=rgb(c))
    def shadow(s,x,y,rx,c='#d9d1c3'): s.ell(x,y,rx,max(5,rx*.09),c)
    def save(s,path): s.im.resize((W,H),Image.LANCZOS).save(path,quality=82,method=6) if path.endswith('webp') else s.im.resize((W,H),Image.LANCZOS).save(path)
def bez(p,n=30):
    out=[]
    for i in range(n+1):
        t=i/n; q=list(p)
        while len(q)>1: q=[(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t) for a,b in zip(q,q[1:])]
        out.append(q[0])
    return out
def smooth(p,n=10):
    out=[]; m=len(p)
    for i in range(m):
        a,b,c,d=p[i-1],p[i],p[(i+1)%m],p[(i+2)%m]
        for k in range(n):
            t=k/n
            out.append(tuple(.5*((2*b[j])+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(-a[j]+3*b[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    return out
def ik(a,b,l1,l2,bend):
    dx,dy=b[0]-a[0],b[1]-a[1]; dist=math.hypot(dx,dy) or .01; mx=(l1+l2)*.995
    if dist>mx: b=(a[0]+dx/dist*mx,a[1]+dy/dist*mx); dx,dy=b[0]-a[0],b[1]-a[1]; dist=mx
    k=max(-1,min(1,(l1*l1+dist*dist-l2*l2)/(2*l1*dist))); t=math.atan2(dy,dx)+bend*math.acos(k)
    return (a[0]+l1*math.cos(t),a[1]+l1*math.sin(t)),b
SK=['#f0c7a0','#d9a679','#b97f56','#8f5d3c']
class P:
    """A flat figure. f: 1 faces right, -1 left. view: side, front, back. hands/feet are targets (absolute); knees and elbows follow."""
    def __init__(s,c,x,g,h=400,f=1,view='side',skin=SK[1],hair='#2f2622',style='short',top='#4f7fb0',bot='#3d4a5c',shoe='#2b2b30',sleeve='short',
                 hn=None,hf=None,fn=None,ff=None,hip=None,lean=0,nod=0,skirt=0,elb=None,elf=None,kn=None,kf=None,apron=None,cap=None,smile=True):
        s.__dict__.update({k:v for k,v in locals().items() if k!='s'})
        s.hp=hip or (x,g-.475*h); a=math.radians(lean)*f
        s.sh=(s.hp[0]+.29*h*math.sin(a),s.hp[1]-.29*h*math.cos(a))
        b=a+math.radians(nod)*f
        s.hd=(s.sh[0]+.125*h*math.sin(b)+ (0.012*h*f if view=='side' else 0),s.sh[1]-.125*h*math.cos(b))
        w=.0 if view=='side' else .088*h; q=0 if view=='side' else .042*h
        s.shn=(s.sh[0]+w*f,s.sh[1]+.02*h); s.shf=(s.sh[0]-w*f,s.sh[1]+.02*h)
        s.hipn=(s.hp[0]+q*f,s.hp[1]); s.hipf=(s.hp[0]-q*f,s.hp[1])
        dx=.02*h if view=='side' else .05*h
        s.fn=fn or (s.hp[0]+dx*f,g-.025*h); s.ff=ff or (s.hp[0]-dx*f*(1.6 if view=='side' else 1),g-.025*h)
        s.hn=hn or (s.shn[0]+.02*h*f,s.shn[1]+.31*h); s.hf=hf or (s.shf[0]-(.02 if view!='side' else -.02)*h*f,s.shf[1]+.31*h)
        s.elb=elb if elb is not None else f; s.elf=elf if elf is not None else (f if view=='side' else -f)
        s.kn=kn if kn is not None else (-f if view=='side' else -.0001*f); s.kf=kf if kf is not None else (-f if view=='side' else .0001*f)
    def arm(s,near,sh=None):
        c,h=s.c,s.h; a=s.shn if near else s.shf; b=s.hn if near else s.hf; k=1 if near or s.view!='side' else .86
        e,b=ik(a,b,.165*h,.155*h,s.elb if near else s.elf); top=dark(s.top,.93*k); sk=dark(s.skin,k)
        if s.sleeve=='long': c.hull(b,.017*h,b,.017*h,sk); c.hull(e,.027*h,(b[0]+(e[0]-b[0])*.14,b[1]+(e[1]-b[1])*.14),.021*h,top); c.hull(a,.035*h,e,.027*h,top); c.ell(b[0],b[1],.021*h,.021*h,sk)
        else:
            c.hull(e,.023*h,b,.017*h,sk); c.hull(a,.03*h,e,.023*h,sk); c.ell(b[0],b[1],.022*h,.022*h,sk)
            m=(a[0]+(e[0]-a[0])*.62,a[1]+(e[1]-a[1])*.62); c.hull(a,.036*h,m,.033*h,top)
        return b
    def leg(s,near):
        c,h=s.c,s.h; a=s.hipn if near else s.hipf; b=s.fn if near else s.ff; k=1 if near or s.view!='side' else .84
        e,b=ik(a,b,.235*h,.225*h,s.kn if near else s.kf); bt=dark(s.bot,k)
        if s.view=='side': fx=b[0]+.045*h*s.f
        else: fx=b[0]+(.012*h*s.f if near else -.012*h*s.f)
        c.hull((b[0],b[1]+.006*h),.02*h,(fx,b[1]+.01*h),.0155*h,dark(s.shoe,k))
        if s.skirt:
            c.hull(e,.024*h,b,.017*h,dark(s.skin,k))
        else:
            c.hull(e,.036*h,b,.027*h,bt); c.hull(a,.052*h,e,.037*h,bt)
    def skirtd(s):
        c,h=s.c,s.h
        en=ik(s.hipn,s.fn,.235*h,.225*h,s.kn)[0]; ef=ik(s.hipf,s.ff,.235*h,.225*h,s.kf)[0]
        L=s.skirt
        def m(a,b,t): return (a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
        n=en if L<=1 else m(en,s.fn,L-1); f=ef if L<=1 else m(ef,s.ff,L-1)
        c.hull(s.hipf,.056*h,f,.05*h,s.bot); c.hull(s.hipn,.056*h,n,.05*h,s.bot)
        c.poly([s.hipf,s.hipn,n,f],s.bot)
        lo=max(n[1],f[1])+.045*h
        c.poly([(min(n[0],f[0])-.05*h,n[1]),(max(n[0],f[0])+.05*h,n[1]),(max(n[0],f[0])+.055*h,lo),(min(n[0],f[0])-.055*h,lo)],s.bot)
    def torso(s):
        c,h=s.c,s.h
        c.hull((s.sh[0],s.sh[1]-.01*h),.024*h,(s.hd[0],s.hd[1]+.03*h),.024*h,dark(s.skin,.92))
        if s.view=='side': c.hull((s.sh[0],s.sh[1]+.035*h),.056*h,s.hp,.054*h,s.top)
        else:
            a,b=s.shn,s.shf; hn,hf=s.hipn,s.hipf
            c.hull((a[0],a[1]+.005*h),.034*h,(b[0],b[1]+.005*h),.034*h,s.top)
            e=.028*h*s.f
            c.poly([(a[0]+e,a[1]),(b[0]-e,b[1]),(hf[0]-e*1.2,hf[1]+.02*h),(hn[0]+e*1.2,hn[1]+.02*h)],s.top)
        if s.apron:
            if s.view=='side': c.hull((s.sh[0]+.03*h*s.f,s.sh[1]+.09*h),.032*h,(s.hp[0]+.018*h*s.f,s.hp[1]+.12*h),.05*h,s.apron)
            else: c.poly([(s.sh[0]-.06*h,s.sh[1]+.07*h),(s.sh[0]+.06*h,s.sh[1]+.07*h),(s.hp[0]+.085*h,s.hp[1]+.15*h),(s.hp[0]-.085*h,s.hp[1]+.15*h)],s.apron)
    def head(s):
        c,h,f=s.c,s.h,s.f; x,y=s.hd; rx,ry=.056*h,.068*h; hr=s.hair
        if s.style=='scarf':
            c.blob([(x-rx*1.25,y-ry*.5),(x,y-ry*1.28),(x+rx*1.25,y-ry*.5),(x+rx*1.2,y+ry*.9),(s.sh[0]+.085*h,s.sh[1]+.05*h),(s.sh[0],s.sh[1]+.115*h),(s.sh[0]-.085*h,s.sh[1]+.05*h),(x-rx*1.2,y+ry*.9)],hr)
            if s.view=='back': return
            o=.22*rx*f if s.view=='side' else 0
            c.ell(x+o,y+.02*h*.3,rx*.8,ry*.84,s.skin)
        elif s.view=='back':
            c.ell(x,y,rx,ry,s.skin); c.ell(x,y-.006*h,rx*1.08,ry*1.03,hr)
            if s.style=='long': c.blob([(x-rx*1.1,y-ry*.4),(x+rx*1.1,y-ry*.4),(x+rx*1.15,y+ry*1.7),(x-rx*1.15,y+ry*1.7)],hr)
            if s.style=='bun': c.ell(x,y-ry*.9,rx*.5,rx*.5,dark(hr,.8))
            return
        else:
            if s.style=='long':
                if s.view=='side': c.blob([(x-rx*1.2*f,y-ry*.6),(x+rx*.2*f,y-ry*.9),(x-rx*.1*f,y+ry*.6),(x-rx*.35*f,y+ry*1.75),(x-rx*1.35*f,y+ry*1.6)],hr)
                else: c.blob([(x-rx*1.25,y-ry*.5),(x,y-ry*1.1),(x+rx*1.25,y-ry*.5),(x+rx*1.35,y+ry*1.7),(x+rx*.6,y+ry*1.75),(x-rx*.6,y+ry*1.75),(x-rx*1.35,y+ry*1.7)],hr)
            if s.style=='bun': c.ell(x-rx*(.95*f if s.view=='side' else 0),y-ry*(.75 if s.view=='side' else 1.25),rx*.52,rx*.5,dark(hr,.85))
            c.ell(x,y,rx,ry,s.skin)
            if s.view=='side':
                c.poly([(x+rx*.86*f,y-ry*.12),(x+rx*1.22*f,y+ry*.2),(x+rx*.84*f,y+ry*.3)],s.skin)
                c.blob([(x+rx*.98*f,y-ry*.42),(x+rx*.62*f,y-ry*1.02),(x-rx*.35*f,y-ry*1.16),(x-rx*1.12*f,y-ry*.55),(x-rx*1.08*f,y+ry*.3),(x-rx*.62*f,y+ry*.52),(x-rx*.42*f,y-ry*.02),(x-rx*.05*f,y-ry*.38)],hr)
                c.ell(x-rx*.2*f,y+ry*.12,rx*.17,ry*.2,dark(s.skin,.92))
            else:
                c.blob([(x-rx*1.08,y+ry*.02),(x-rx*1.02,y-ry*.75),(x,y-ry*1.2),(x+rx*1.02,y-ry*.75),(x+rx*1.08,y+ry*.02),(x+rx*.78,y-ry*.42),(x-rx*.1*f,y-ry*.55),(x-rx*.78,y-ry*.38)],hr)
        ink='#2b2320'
        if s.view=='side':
            c.ell(x+rx*.56*f,y-ry*.02,rx*.085,ry*.1,ink); c.line([(x+rx*.4*f,y-ry*.26),(x+rx*.74*f,y-ry*.27)],ink,.005*h)
            if s.smile: c.curve([(x+rx*.42*f,y+ry*.44),(x+rx*.58*f,y+ry*.56),(x+rx*.78*f,y+ry*.42)],'#9c4a3c',.0055*h)
        else:
            for k in(-1,1): c.ell(x+rx*.36*k,y-ry*.02,rx*.085,ry*.1,ink); c.line([(x+rx*.22*k,y-ry*.27),(x+rx*.52*k,y-ry*.27)],ink,.005*h)
            if s.smile: c.curve([(x-rx*.28,y+ry*.42),(x,y+ry*.62),(x+rx*.28,y+ry*.42)],'#9c4a3c',.0055*h)
        if s.cap:
            c.pie(x,y-ry*.28,rx*1.14,ry*.98,180,360,s.cap); 
            if s.view=='side': c.hull((x+rx*.2*f,y-ry*.3),.009*h,(x+rx*1.65*f,y-ry*.26),.007*h,dark(s.cap,.85))
    def back(s):
        if s.view!='front' or True: s.arm(False)
        s.leg(False); s.leg(True)
        if s.skirt: s.skirtd()
        s.torso(); s.head(); return s
    def front(s): s.arm(True); return s
    def draw(s): return s.back().front()
def plant(c,x,y,h=90,pot='#c8744a',leaf='#4f8f5b',n=7):
    for i in range(n):
        a=math.radians(-90+(i-(n-1)/2)*(130/(n-1))); L=h*(1-.25*abs(i-(n-1)/2)/n*2)
        ex,ey=x+L*math.cos(a),y+L*math.sin(a); mx,my=(x+ex)/2,(y+ey)/2; nx,ny=-math.sin(a)*h*.13,math.cos(a)*h*.13
        c.blob([(x,y),(mx+nx,my+ny),(ex,ey),(mx-nx,my-ny)],dark(leaf,.88) if i%2 else leaf)
    w=h*.36; c.poly([(x-w,y-4),(x+w,y-4),(x+w*.72,y+h*.55),(x-w*.72,y+h*.55)],pot); c.rect(x-w*1.1,y-8,w*2.2,h*.14,dark(pot,.9),3)
def box(c,x,y,w,h,col='#c99a63'):
    c.rect(x,y,w,h,col,3); c.rect(x+w*.43,y,w*.14,h,light(col,.35)); c.rect(x,y,w,h*.1,dark(col,.92),3)
def window(c,x,y,w,h,sky='#cfe6f2'):
    c.rect(x-8,y-8,w+16,h+16,'#ffffff',4); c.rect(x,y,w,h,sky); c.ell(x+w*.3,y+h*.3,w*.15,h*.06,'#f3fafd'); c.ell(x+w*.42,y+h*.27,w*.12,h*.07,'#f3fafd')
    c.rect(x+w/2-3,y,6,h,'#ffffff'); c.rect(x-14,y+h+6,w+28,10,'#e6dccb',3)
def tree(c,x,g,h,col='#6aa36f'):
    c.rect(x-h*.035,g-h*.45,h*.07,h*.45,'#8a6446'); c.ell(x,g-h*.65,h*.27,h*.27,col); c.ell(x-h*.17,g-h*.52,h*.18,h*.17,dark(col,.93)); c.ell(x+h*.18,g-h*.52,h*.19,h*.18,light(col,.1))
def room(wall='#efe7da',floor='#d8c6ab',y=560):
    c=Cv(wall); c.rect(0,y,W,H-y,floor); c.rect(0,y-10,W,10,dark(wall,.94)); return c
def outdoor(ground='#cfc8bb',y=520,sky='#d9ecf4'):
    c=Cv(sky); c.rect(0,y,W,H-y,ground); return c
def bike(c,x,g,s=1,col='#c9503f',flip=False,f=1):
    r=62*s; k=-1 if flip else 1; ax,bx=x-88*s*f,x+88*s*f
    y=g-r if not flip else g-98*s
    for wx in(ax,bx):
        c.ell(wx,y,r,r,None,'#33363c',6*s); c.ell(wx,y,r-7*s,r-7*s,None,'#b9bec5',2*s)
        for i in range(8): a=i*math.pi/8; c.line([(wx-math.cos(a)*(r-8*s),y-math.sin(a)*(r-8*s)),(wx+math.cos(a)*(r-8*s),y+math.sin(a)*(r-8*s))],'#aab0b8',1.2*s,False)
        c.ell(wx,y,6*s,6*s,'#555b63')
    q=lambda dx,dy:(x+dx*s*f,y+dy*s*k)
    pb,st,hd,ft=q(-12,6),q(-38,-74),q(58,-78),(bx,y)
    for a,b in[((ax,y),pb),(pb,st),((ax,y),st),(st,hd),(pb,hd),(hd,ft)]: c.line([a,b],col,6*s)
    c.line([st,q(-44,-92)],'#555b63',5*s); c.hull(q(-62,-96),6*s,q(-26,-94),5*s,'#2b2b30')
    c.line([hd,q(52,-98)],'#555b63',5*s); c.curve([q(52,-98),q(76,-108),q(82,-88)],'#2b2b30',6*s)
    c.ell(*pb,12*s,12*s,'#6d747d'); c.line([pb,q(2,26)],'#555b63',4*s); c.rect(q(2,26)[0]-9*s,q(2,26)[1]-3*s,18*s,6*s,'#2b2b30',2)
