# The pictures of Exam practice Part 1 (docs/EXAM.md "Pictures"): original flat scenes of unnamed people and places, drawn in code
# (no image service, no cost, no text in the picture). One function per picture; kit.py has the figures and props.
import sys,math; sys.path.insert(0,__import__('os').path.dirname(__file__))
from kit import *
R={}
def scene(f): R[f.__name__]=f; return f
@scene
def watering():
    c=room(); window(c,560,110,230,260); 
    c.shadow(610,640,90); c.shadow(330,648,110)
    c.rect(545,520,130,118,'#b58a5c',4); c.rect(535,510,150,16,'#9c7349',3); plant(c,610,455,120)
    p=P(c,330,645,430,f=1,style='bun',top='#6fa58f',bot='#3f4d63',skin=SK[1],hn=(455,365),hf=(440,385),elb=1).back()
    c.poly([(440,360),(505,360),(498,425),(447,425)],'#d98f3f'); c.line([(500,412),(548,372)],'#d98f3f',10); c.hull((546,374),5,(560,366),11,'#c27c31'); c.arc(462,366,34,30,170,300,'#c27c31',8)
    for i in range(5): c.line([(562+i*6,380+i*3),(570+i*9,418+i*6)],'#6fb4dc',3)
    p.front(); return c
@scene
def boxstairs():
    c=room('#e9e4ee','#cfc4b4',620)
    n=6
    for i in range(n): x=300+i*105; y=600-i*68; c.rect(x,y,W-x,700-y,'#b9a48c' if i%2 else '#c3af98'); c.rect(x-6,y,W-x+6,12,'#93806a')
    c.line([(300,410),(960,-20)],'#7d6a58',10)
    for i in range(6): c.line([(320+i*105,397-i*68),(320+i*105,600-i*68)],'#7d6a58',5)
    p=P(c,440,0,390,f=1,skin=SK[2],top='#4f7fb0',bot='#6b5b4b',hip=(440,350),fn=(545,455),ff=(395,522),lean=8,hn=(560,300),hf=(552,318),elb=1,elf=1,sleeve='short').back()
    box(c,520,175,150,130); p.front(); return c
@scene
def pouring():
    c=room('#e8efe9','#d5c5ad',600); 
    c.rect(560,90,300,20,'#a9825a',3)
    for i,k in enumerate(['#d98f3f','#5f97a8','#b4574a','#6d9a5d']): c.rect(590+i*66,40,40,50,k,6)
    p=P(c,330,690,450,f=1,style='scarf',hair='#7f5a8c',top='#a77fb3',bot='#54466b',sleeve='long',hn=(480,330),hf=(455,450),skin=SK[1],elb=1).back()
    c.rect(400,455,560,24,'#8a6446',4); c.rect(420,479,540,241,'#f3ece0'); 
    for x in(600,780): c.rect(x,500,3,220,'#d6cab8')
    c.poly([(560,395),(608,395),(602,455),(566,455)],'#e9f3f6'); c.poly([(563,420),(605,420),(602,455),(566,455)],'#b8692f')
    c.ell(520,335,42,34,'#4b7f86'); c.ell(518,303,16,7,'#3d6a70'); c.ell(518,296,5,5,'#3d6a70'); c.poly([(552,320),(590,330),(588,342),(552,352)],'#4b7f86'); c.arc(478,333,26,24,60,300,'#3d6a70',8)
    c.line([(588,336),(588,424)],'#b8692f',5)
    c.ell(740,452,60,9,'#ffffff'); 
    for x in(715,740,765): c.ell(x,438,18,12,'#d9a679')
    p.front(); return c
@scene
def bikerepair():
    c=outdoor('#c9cfc0',470); tree(c,130,480,330); tree(c,860,475,280,'#7fb07a'); c.rect(0,560,W,160,'#bfb8ab')
    c.shadow(600,655,170,'#a8a195'); bike(c,600,655,1.25,'#c9503f',flip=True)
    p=P(c,320,655,420,f=1,cap=None,skin=SK[2],top='#e0a83c',bot='#46586e',hip=(310,515),fn=(395,645),ff=(235,645),kf=-1,lean=22,nod=10,hn=(480,470),hf=(470,505)).back()
    c.hull((478,470),6,(512,496),6,'#8c949d'); p.front()
    c.rect(90,628,90,34,'#b4574a',4); c.arc(135,628,24,16,180,360,'#7c3a30',6); return c
@scene
def handshake():
    c=room('#e6ecf0','#cbbfae',590); c.rect(330,90,300,500,'#b9d6e2',4); c.rect(330,90,300,500,None,4,'#7f93a0',10); c.rect(476,90,8,500,'#7f93a0'); c.rect(458,330,8,70,'#5f707b',3); c.rect(494,330,8,70,'#5f707b',3)
    plant(c,830,520,130); c.shadow(352,662,80); c.shadow(602,662,80)
    a=P(c,352,660,440,f=1,skin=SK[0],top='#3f5673',bot='#2f3b4d',sleeve='long',hn=(480,388),hf=(372,460)); b=P(c,602,660,420,f=-1,style='long',skin=SK[2],top='#b4574a',bot='#3b3f49',sleeve='long',hn=(484,390),hf=(585,466),skirt=1)
    a.back(); b.back(); b.front(); a.front(); return c
@scene
def lightbulb():
    c=room('#efe6dc','#cdb898',610); c.rect(560,250,260,190,'#ffffff',4); c.rect(575,265,230,160,'#a9c7bb'); c.poly([(575,425),(660,320),(720,380),(760,340),(805,425)],'#6d9a86')
    c.line([(470,0),(470,70)],'#555b63',5); c.poly([(430,110),(510,110),(490,66),(450,66)],'#5f97a8'); 
    for x0,x1 in((285,235),(425,475)): c.line([(x0,370),(x1,660)],'#8f99a3',10)
    for y in(420,490,560,630): c.rect(355-60-(y-420)*.17,y,120+(y-420)*.34,12,'#a7b0b9',3)
    c.rect(275,362,160,14,'#7d8791',3)
    p=P(c,355,365,330,f=1,view='side',style='long',skin=SK[0],top='#e0a83c',bot='#46586e',hn=(468,130),hf=(452,146),nod=-18,elb=-1,elf=-1).back()
    c.ell(470,122,15,19,'#fff3b8','#d8b44a',2); p.front(); return c
@scene
def busqueue():
    c=outdoor('#bdb7ab',560); tree(c,60,540,300); 
    for x,w,h,k in((120,130,260,'#c6d6df'),(260,100,340,'#b8cbd6'),(380,150,220,'#cddbe2'),(720,140,300,'#bccfd9'),(860,120,220,'#cbd9e0')): c.rect(x,560-h,w,h,k)
    c.rect(0,548,W,24,'#d8d2c6'); c.rect(0,672,W,48,'#7d8086'); 
    c.rect(170,170,640,22,'#3f7a86',4); c.rect(190,192,10,460,'#5f707b'); c.rect(780,192,10,460,'#5f707b'); c.rect(205,215,570,250,'#d3e8ee'); c.rect(230,500,150,14,'#8a6446',4); c.rect(245,514,10,130,'#6d747d'); c.rect(355,514,10,130,'#6d747d')
    c.rect(880,250,8,410,'#5f707b'); c.rect(850,200,68,68,'#e0a83c',8); c.rect(862,222,44,24,'#ffffff',4); c.ell(872,250,5,5,'#33363c'); c.ell(896,250,5,5,'#33363c')
    P(c,420,660,370,f=1,view='side',style='scarf',hair='#5f97a8',top='#7fb0bd',bot='#4a5b70',sleeve='long',skin=SK[1],skirt=1.8).draw()
    P(c,530,660,395,f=1,skin=SK[3],top='#d9d2c4',bot='#3d4a5c').draw()
    p=P(c,635,660,375,f=1,style='long',skin=SK[0],top='#c9705f',bot='#4b4f5a',hn=(690,440)).back(); c.rect(684,415,14,26,'#2b2b30',3); p.front()
    p=P(c,740,660,390,f=1,skin=SK[1],top='#6d9a5d',bot='#5b4d42').back(); c.hull((712,455),20,(712,505),20,'#b4574a'); p.front(); return c
@scene
def sweeping():
    c=outdoor('#d5cdbd',500); c.rect(0,150,W,350,'#e8d9bf'); c.rect(610,210,150,290,'#8a5f43',4); c.ell(740,360,6,6,'#e0c060'); window(c,130,220,190,150); c.poly([(0,150),(W,150),(W,110),(0,110)],'#b4654a')
    tree(c,900,520,360); c.shadow(400,655,110,'#bdb5a5')
    p=P(c,390,655,420,f=1,cap='#3f7a86',skin=SK[2],top='#7fa7b8',bot='#54606e',lean=12,hn=(470,440),hf=(445,345),elb=1).back()
    c.line([(430,310),(560,625)],'#a9825a',9); c.poly([(545,600),(578,590),(625,660),(548,668)],'#d9b45a'); 
    for i in range(4): c.line([(558+i*7,612),(562+i*16,660)],'#b8953f',2)
    p.front()
    import random; r=random.Random(3)
    for i in range(16):
        x,y=r.randint(620,760),r.randint(630,672); c.blob([(x-11,y),(x,y-6),(x+11,y),(x,y+6)],['#d98f3f','#b4574a','#c9a53f'][i%3])
    return c
@scene
def cooking():
    c=room('#eceae4','#c9bda9',620); c.rect(520,70,360,90,'#b9c0c6',4); c.poly([(560,160),(840,160),(880,210),(520,210)],'#a4acb3')
    for i in range(3): c.line([(90+i*60,120),(90+i*60,190)],'#7d8791',5); c.ell(90+i*60,215,24,26,'#6d747d')
    c.rect(60,112,190,8,'#8f99a3')
    p=P(c,390,690,450,f=1,skin=SK[1],top='#ffffff',bot='#4a5160',apron='#b4574a',sleeve='short',hn=(560,395),hf=(520,400)).back()
    c.ell(389+8,p.hd[1]-34,36,17,'#ffffff'); c.ell(397,p.hd[1]-52,40,22,'#f7f4ee')
    c.rect(500,480,460,240,'#8f99a3'); c.rect(490,466,470,18,'#6d747d',3)
    for x in(640,690,740): c.poly([(x-16,466),(x,428),(x+16,466)],'#f0953a'); c.poly([(x-8,466),(x,445),(x+8,466)],'#f8d35a')
    c.pie(690,390,120,62,0,180,'#33363c'); c.line([(580,396),(520,402)],'#8a6446',11)
    for i,k in enumerate(['#6d9a5d','#d98f3f','#6d9a5d','#c9503f','#f1dfb0','#6d9a5d']): c.ell(620+i*28,382-(i%2)*7,17,10,k)
    c.line([(562,392),(655,378)],'#a9825a',7)
    for x in(650,700,750): c.curve([(x,340),(x-18,310),(x+18,285),(x,255)],'#d5d8da',5)
    p.front(); return c
@scene
def topshelf():
    c=room('#efe7da','#cbb08c',620); c.rect(440,60,430,570,'#8f6846',4)
    cols=['#b4574a','#4f7fb0','#d9a83c','#6d9a5d','#7f5a8c','#5f97a8','#c9705f']
    for r in range(4):
        y=80+r*135; c.rect(458,y,394,118,'#6f4e33'); x=464; i=r*2
        while x<835:
            w=18+(i*7)%13; h=78+(i*11)%28
            if not(r==0 and x<520): c.rect(x,y+118-h,w,h,cols[i%7],2)
            x+=w+3; i+=1
    c.shadow(350,650,90,'#b39a78')
    p=P(c,372,650,500,f=1,style='long',skin=SK[0],top='#5f97a8',bot='#7a5b48',hn=(478,165),hf=(440,360),nod=-20,elb=1,skirt=1,elf=1).back()
    c.poly([(462,112),(482,106),(500,192),(480,198)],'#d9a83c'); p.front(); return c
@scene
def presenting():
    c=room('#e6ecf0','#c5b9a7',600); c.rect(300,80,420,290,'#ffffff',4,'#8f99a3',8)
    for i,h in enumerate((60,95,130,180)): c.rect(370+i*78,335-h,48,h,['#5f97a8','#6d9a5d','#d9a83c','#b4574a'][i])
    c.line([(345,337),(690,337)],'#555b63',4); c.line([(345,120),(345,337)],'#555b63',4)
    p=P(c,205,610,430,f=1,style='bun',skin=SK[2],top='#7f5a8c',bot='#3b3f49',sleeve='long',view='front',hn=(385,300),hf=(150,440)).draw()
    c.rect(330,520,560,22,'#a9825a',4); c.rect(350,542,14,100,'#7c5c3e'); c.rect(856,542,14,100,'#7c5c3e')
    for x,k,hs,st,sk in((430,'#4f7fb0','#2f2622','short',SK[1]),(610,'#c9705f','#5b3a28','long',SK[0]),(790,'#6d9a5d','#2b2b30','short',SK[3])):
        P(c,x,800,390,view='back',skin=sk,hair=hs,style=st,top=k,hn=(x+48,650),hf=(x-48,650),hip=(x,690)).draw(); c.rect(x-62,610,124,110,'#54606e',14)
    return c
@scene
def mechanic():
    c=room('#dfe3e4','#b9b4ab',600); 
    c.rect(60,90,230,130,'#a9b3ba',4)
    for i in range(4): c.line([(90+i*52,110),(90+i*52,185)],'#5f707b',7); c.ell(90+i*52,190,11,11,'#5f707b')
    c.shadow(640,660,290,'#a09b92')
    c.blob([(420,620),(410,500),(470,470),(640,455),(700,370),(960,350),(1010,430),(1010,630)],'#4b7f86'); c.poly([(655,455),(712,385),(960,370),(960,455)],'#cfe6f2')
    c.rect(815,372,10,84,'#4b7f86'); c.poly([(462,476),(642,452),(640,470),(470,492)],'#33363c'); c.rect(505,440,50,34,'#8c949d',6); c.rect(565,436,44,32,'#6d747d',6); c.ell(530,438,14,7,'#d9a83c'); c.line([(600,460),(520,300)],'#8c949d',5); c.hull((642,450),9,(478,262),7,'#3d6a70')
    for x in(520,860): c.ell(x,620,56,56,'#2b2b30'); c.ell(x,620,28,28,'#aab0b8')
    c.ell(432,535,16,20,'#fbe9a8')
    p=P(c,310,660,430,f=1,skin=SK[1],top='#54708c',bot='#54708c',sleeve='long',lean=38,nod=20,hip=(290,455),hn=(505,468),hf=(478,472),cap='#b4574a').draw(); return c
@scene
def readingmap():
    c=outdoor('#d3cbbc',540); 
    for x,w,h,k in((0,170,330,'#e3c9a8'),(170,150,280,'#c9d8c8'),(320,170,350,'#e8d3b8'),(490,150,300,'#bfd2da'),(640,180,340,'#e3bfa8'),(820,150,290,'#d8d3b4')):
        c.rect(x,540-h,w,h,k); c.poly([(x-4,540-h),(x+w+4,540-h),(x+w-14,512-h),(x+14,512-h)],'#a8644a')
        for i in range(2): c.rect(x+22+i*(w/2-8),575-h,38,62,'#7d93a0',3)
        c.rect(x+w*.25,430,w*.5,110,dark(k,.75),3)
    c.shadow(380,665,85,'#b9b1a1'); c.shadow(580,665,85,'#b9b1a1')
    a=P(c,375,665,430,view='front',f=1,skin=SK[0],top='#d98f3f',bot='#54606e',hn=(402,425),hf=(396,455),elb=1,elf=1,nod=6).back(); b=P(c,585,665,410,view='front',f=-1,style='long',skin=SK[1],hair='#4a2f22',top='#5f97a8',bot='#7a5b48',hn=(566,425),hf=(572,455),elb=-1,elf=-1,nod=6).back()
    for x,y,k in((290,370,'#b4574a'),): c.hull((x+20,y),0.1,(x+20,y),0.1,k)
    c.poly([(400,365),(442,378),(484,365),(526,378),(568,365),(568,465),(526,478),(484,465),(442,478),(400,465)],'#f7f1dc')
    for x in(442,484,526): c.line([(x,372),(x,470)],'#dcd2b4',2)
    c.curve([(405,440),(450,390),(500,470),(565,400)],'#6fb4dc',6); c.line([(410,395),(560,445)],'#d98f3f',4); c.ell(500,410,6,6,'#b4574a')
    for p in(a,b): p.arm(False); p.arm(True)
    return c
@scene
def laptop():
    c=room('#e8e6ef','#c9b79c',620); window(c,90,90,200,220); c.rect(640,150,220,14,'#a9825a',3); plant(c,700,115,60); c.rect(770,90,24,60,'#b4574a'); c.rect(797,80,22,70,'#4f7fb0'); c.rect(822,96,20,54,'#d9a83c')
    c.rect(210,330,30,220,'#54606e',12); c.rect(215,535,150,22,'#54606e',8); c.rect(280,557,12,80,'#6d747d'); c.rect(230,632,120,10,'#6d747d',4)
    p=P(c,310,670,430,f=1,skin=SK[2],top='#6d9a5d',bot='#3d4a5c',hip=(310,520),fn=(455,650),ff=(425,650),hn=(490,444),hf=(476,444),lean=6,nod=6).back()
    x,y=p.hd; c.arc(x,y-4,30,36,190,350,'#b4574a',8); c.ell(x-4,y+4,12,16,'#b4574a')
    c.rect(400,460,480,22,'#a9825a',4); c.rect(830,482,16,190,'#8a6446'); c.rect(420,482,12,190,'#8a6446')
    c.poly([(462,452),(592,452),(592,460),(462,460)],'#8c949d'); c.poly([(584,452),(630,350),(640,352),(598,458)],'#7d8791'); 
    c.rect(740,418,34,42,'#d98f3f',5); c.arc(778,438,12,12,270,90,'#d98f3f',5); p.front(); return c
def chair(c,x,y,k='#5f97a8',s=1):
    c.rect(x,y,84*s,70*s,k,12); c.rect(x+4*s,y+78*s,78*s,14*s,dark(k,.85),6)
    for dx in(8,70): c.rect(x+dx*s,y+90*s,7*s,95*s,'#7d8791')
@scene
def stackedchairs():
    c=room('#efe7da','#cdb898',560); window(c,560,120,260,230)
    c.shadow(170,665,90,'#b39d7c'); c.shadow(360,665,90,'#b39d7c')
    for x in(110,300):
        for i in range(5):
            y=505-i*42; k='#c9503f' if i%2==0 else '#b04536'
            c.line([(x+14,y),(x+2,y+158 if i==0 else y+60)],'#6d747d',8); c.line([(x+112,y),(x+126,y+158 if i==0 else y+60)],'#6d747d',8)
            c.hull((x+6,y),9,(x+122,y),9,k); c.line([(x+8,y),(x-14,y-78)],'#6d747d',7); c.hull((x-12,y-72),9,(x-24,y-128),9,k)
    c.ell(650,560,170,30,'#8a6446'); c.rect(636,570,28,90,'#6f4e33'); c.ell(650,664,80,12,'#6f4e33'); return c
@scene
def bikerow():
    c=outdoor('#cfc8bb',500); tree(c,170,470,300); tree(c,520,470,340,'#7fb07a'); tree(c,830,470,290)
    c.rect(0,440,W,60,'#9cbb84')
    for x in range(0,W,46): c.rect(x+14,330,14,190,'#f7f4ee',3); c.poly([(x+14,332),(x+21,318),(x+28,332)],'#f7f4ee')
    c.rect(0,365,W,12,'#f7f4ee'); c.rect(0,460,W,12,'#f7f4ee')
    for i,k in enumerate(['#c9503f','#4f7fb0','#d9a83c','#4b7f86']): c.shadow(124+i*237,652,90,'#b4ad9f'); bike(c,124+i*237,650,.76,k)
    return c
@scene
def boats():
    c=Cv('#d9ecf4'); c.ell(780,130,44,44,'#f8e3a0'); c.blob([(0,330),(140,240),(300,300),(460,220),(640,310),(820,250),(960,300),(960,420),(0,420)],'#8fb3a0'); c.rect(0,340,W,380,'#6fb0c4')
    for i in range(14): c.line([(30+(i*173)%900,400+(i*67)%290),(90+(i*173)%900,400+(i*67)%290)],'#93c8d8',5)
    c.rect(0,560,W,34,'#a9825a'); 
    for x in range(0,W,60): c.rect(x,560,3,34,'#8a6446')
    for x in range(40,W,180): c.rect(x,520,22,190,'#7c5c3e',5)
    for x,k in((230,'#c9503f'),(500,'#f7f4ee'),(770,'#3f7a86')):
        c.poly([(x-115,440),(x+115,440),(x+85,510),(x-90,510)],k); c.rect(x-115,434,230,12,dark(k,.8),4); c.rect(x-40,390,90,46,'#f1dfb0',6); c.rect(x-26,402,28,20,'#7fb0c4',3); c.rect(x+14,402,24,20,'#7fb0c4',3)
        px=40+180*round((x-140-40)/180)+11; c.curve([(x-105,446),((x-105+px)/2,540),(px,528)],'#f1e6cc',5)
    return c
@scene
def meetingroom():
    c=room('#e6ecf0','#c3b49c',470); window(c,110,80,300,230); c.rect(560,90,290,180,'#33363c',6); c.rect(690,270,30,20,'#33363c')
    ks='#4b7f86'
    for x in(210,400,590,): c.rect(x,345,110,120,ks,16); c.rect(x+48,460,14,60,'#5f707b')
    c.ell(480,520,360,92,'#8a6446'); c.ell(480,508,360,92,'#b58a5c'); c.rect(400,600,40,90,'#6f4e33'); c.rect(520,600,40,90,'#6f4e33')
    c.poly([(430,500),(540,500),(552,530),(418,530)],'#8c949d'); c.poly([(430,500),(540,500),(534,428),(436,428)],'#54606e'); c.poly([(440,494),(530,494),(525,436),(445,436)],'#a9d3e6')
    for x in(290,480,680): c.rect(x-60,590,120,120,dark(ks,.86),18)
    c.rect(40,430,110,130,dark(ks,.95),16); c.rect(812,430,110,130,dark(ks,.95),16); return c
@scene
def fruitstall():
    c=outdoor('#cfc6b6',560); c.rect(0,200,W,360,'#efe0c6')
    for i in range(10): c.poly([(60+i*84,110),(144+i*84,110),(144+i*84,190),(102+i*84,215),(60+i*84,190)],'#c9503f' if i%2 else '#ffffff')
    c.rect(66,190,14,480,'#8a6446'); c.rect(880,190,14,480,'#8a6446')
    c.poly([(90,430),(870,430),(920,590),(40,590)],'#b58a5c'); c.rect(40,590,880,80,'#8a6446',3)
    def heap(x,y,k,r=22,leaf=False):
        for row,n in((0,5),(1,4),(2,3)):
            for i in range(n): 
                X=x+(i-(n-1)/2)*r*1.75;Y=y-row*r*1.25; c.ell(X,Y,r,r,dark(k,.94) if (i+row)%2 else k); c.ell(X-r*.3,Y-r*.35,r*.2,r*.2,light(k,.55))
        c.poly([(x-r*4.9,y+4),(x+r*4.9,y+4),(x+r*4,y+r*2.7),(x-r*4,y+r*2.7)],'#d9b473'); 
        for j in range(3): c.line([(x-r*4.7+j*3,y+12+j*14),(x+r*4.7-j*3,y+12+j*14)],'#b8924f',3)
    heap(200,500,'#c9403a'); heap(480,500,'#ef9a37'); heap(760,500,'#7fae4c')
    c.line([(480,190),(480,250)],'#555b63',4); c.ell(480,280,34,34,'#f7f4ee','#6d747d',5); c.line([(480,280),(496,262)],'#c9503f',4); c.line([(455,310),(440,350)],'#6d747d',3); c.line([(505,310),(520,350)],'#6d747d',3); c.pie(480,346,52,26,0,180,'#aab0b8')
    return c
def shoe(c,x,y,k,s=1): c.blob([(x,y-30*s),(x+22*s,y-34*s),(x+48*s,y-16*s),(x+78*s,y-10*s),(x+80*s,y),(x,y)],k); c.rect(x-1,y-3,82*s,8*s,'#f7f4ee',3)
@scene
def shoerack():
    c=room('#e9e2d4','#b9a184',590); c.rect(590,90,230,500,'#4b7f86',4); c.rect(615,120,180,190,'#3d6a70',4); c.rect(615,340,180,220,'#3d6a70',4); c.ell(612,360,9,9,'#e0c060'); c.rect(560,610,290,44,'#8f6d50',6)
    for y in(400,490,580): c.rect(130,y,370,14,'#a9825a',3)
    for x in(130,486): c.rect(x,360,14,290,'#8a6446',3)
    ks=['#c9503f','#33363c','#4f7fb0','#8a6446','#d9a83c','#7f5a8c']
    for i,k in enumerate(ks[:3]): shoe(c,158+i*112,397,k)
    for i,k in enumerate(ks[3:]): shoe(c,158+i*112,487,k)
    for i,k in enumerate(['#f7f4ee','#6d9a5d']): shoe(c,158+i*150,577,k)
    c.line([(540,640),(528,340)],'#3f5673',14); c.poly([(516,600),(560,600),(538,370),(524,370)],'#3f5673'); c.arc(516,340,14,16,180,360,'#8a6446',7); return c
@scene
def van():
    c=outdoor('#b9b4aa',520); c.rect(0,260,W,260,'#d8c9b2'); 
    for y in range(290,520,46): c.rect(0,y,W,3,'#c6b69d')
    c.shadow(480,655,260,'#96918a')
    c.rect(270,170,420,440,'#f7f4ee',26); c.rect(300,200,360,350,'#4a5160',10); c.rect(150,190,125,370,'#e6e1d6',10); c.rect(685,190,125,370,'#e6e1d6',10); c.rect(172,215,80,110,'#a9c7d4',6); c.rect(708,215,80,110,'#a9c7d4',6)
    c.rect(300,548,360,40,'#c8c3b8'); c.rect(275,588,410,24,'#6d747d',5); 
    for x in(330,630): c.rect(x-34,600,68,56,'#2b2b30',12)
    for x in(284,662): c.rect(x,470,14,60,'#c9503f',4)
    box(c,315,430,110,118); box(c,430,400,130,148,'#b98a55'); box(c,565,440,88,108,'#d3a870'); box(c,320,320,100,108,'#b98a55'); box(c,440,300,105,98); box(c,560,340,88,98,'#c08f58'); return c
@scene
def desk():
    c=room('#e3dfe9','#c9b79c',640); c.rect(110,470,740,26,'#a9825a',4); c.rect(140,496,18,170,'#8a6446'); c.rect(800,496,18,170,'#8a6446'); c.rect(610,496,190,130,'#b58a5c'); c.rect(690,550,30,8,'#6f4e33',3)
    c.poly([(215,235),(330,300),(420,466),(150,466)],'#f6ecc4'); c.ell(230,464,54,10,'#3d4a5c'); c.line([(230,460),(190,340),(262,250)],'#3d4a5c',9); c.poly([(238,222),(292,262),(250,300),(214,262)],'#c9503f'); c.ell(262,280,16,12,'#fff3b8')
    c.rect(400,240,250,170,'#33363c',8); c.rect(412,252,226,146,'#7fb0c4',3); c.rect(515,410,20,50,'#54606e'); c.rect(470,456,110,12,'#54606e',4)
    c.rect(425,459,200,11,'#e6e1d6',4); 
    c.rect(700,408,46,60,'#6d9a5d',6); c.arc(750,436,15,16,270,90,'#6d9a5d',6); c.rect(100,100,150,60,None) if 0 else None
    c.rect(660,110,150,120,'#ffffff',4); c.rect(672,122,126,96,'#d9a679'); c.ell(735,170,28,28,'#e0a83c'); return c
@scene
def laundry():
    c=Cv('#d9ecf4')
    for x,w,h,k in((0,150,330,'#c6d6df'),(170,120,420,'#b8cbd6'),(650,130,380,'#c6d6df'),(800,160,300,'#b8cbd6')): 
        c.rect(x,620-h,w,h,k)
        for i in range(3):
            for j in range(5): c.rect(x+18+i*w/3.3,640-h+j*44,w/7,24,'#eaf2f6')
    c.rect(0,0,60,720,'#e8d9bf'); c.rect(900,0,60,720,'#e8d9bf'); c.rect(0,0,W,46,'#dccbb0'); c.rect(0,620,W,100,'#d5c5ad'); c.curve([(60,150),(480,185),(900,150)],'#7d6a58',4)
    def tshirt(x,y,k): c.poly([(x,y),(x+120,y),(x+160,y+48),(x+130,y+70),(x+118,y+54),(x+118,y+170),(x+2,y+170),(x+2,y+54),(x-10,y+70),(x-40,y+48)],k); c.pie(x+60,y,24,18,0,180,dark(k,.85))
    tshirt(140,163,'#c9503f'); c.poly([(330,170),(450,173),(452,370),(402,370),(391,240),(380,370),(328,370)],'#3f5673'); tshirt(530,170,'#d9a83c'); c.rect(715,163,120,190,'#6d9a86',3); c.rect(715,320,120,10,'#e6f0ea')
    for x in(160,240,345,435,545,640,730,820): c.rect(x,150 if x<200 or x>780 else 158,8,24,'#8a6446',2)
    for x in range(60,900,40): c.rect(x,500,8,120,'#54606e')
    c.rect(60,488,840,14,'#54606e'); plant(c,820,610,80); return c
@scene
def bridge():
    c=Cv('#d9ecf4'); c.ell(170,120,46,46,'#f8e3a0'); c.blob([(0,340),(160,210),(330,310),(520,180),(720,300),(960,200),(960,440),(0,440)],'#8fb3a0'); c.rect(0,400,W,320,'#6fb0c4')
    c.blob([(-60,400),(150,390),(230,470),(180,600),(90,740),(-60,760)],'#8fb878'); c.blob([(1020,400),(800,390),(740,470),(800,600),(880,740),(1020,760)],'#8fb878')
    for i in range(9): c.line([(270+(i*97)%400,470+(i*31)%230),(330+(i*97)%400,470+(i*31)%230)],'#93c8d8',5)
    pts=bez([(130,430),(480,290),(830,430)]); c.poly(pts+[(830,470),*bez([(770,470),(480,350),(190,470)]),(130,470)],'#b9a48c'); 
    c.pie(480,475,190,95,180,360,'#6fb0c4') if 0 else None
    for t in pts[::2]: c.line([t,(t[0],t[1]-44)],'#8f7a62',6)
    c.line([(x,y-44) for x,y in pts],'#8f7a62',8); tree(c,90,470,300); tree(c,880,470,330,'#7fb07a'); tree(c,30,600,260,'#7fb07a'); return c
if __name__=='__main__':
    # python3 scripts/exam-pictures/scenes.py [name ...]  (needs Pillow): writes public/visuals/photos/<name>.webp; look at each one after a change
    import os; out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','public','visuals','photos'); os.makedirs(out,exist_ok=True)
    for n in sys.argv[1:] or list(R): R[n]().save(f'{out}/{n}.webp')
