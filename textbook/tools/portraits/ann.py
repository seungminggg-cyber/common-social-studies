# 사상가 원본(src/<이름>.jpg) 위 얼굴 표시: zoom 타일(360px) 좌표 → 원본 좌표
BOX = {'aquinas':(30,14,64,40),'aristotle':(22,6,82,60),'bentham':(40,15,62,34),'buddha':(38,5,58,23),
'confucius':(28,14,52,26),'epicurus':(22,8,76,64),'kant':(25,8,62,46),'laozi':(28,6,56,30),
'mill':(10,2,82,58),'laozi2':(40,15,62,32),'confucius2':(36,8,58,24),'rawls':(5,0,98,90),'smith':(20,6,66,42),'socrates':(10,2,94,92),'zeno':(0,0,100,100),'mill2':(0,0,100,100),'aquinas2':(0,0,100,100),'smith2':(0,0,100,100)}
# eyes = 두 눈 가운데, mouth = 입 가운데, pupils = 조각상 눈동자 자리, kind = 원본 종류
T = {
 'aquinas':  dict(eyes=(117,162), mouth=(100,262), kind='paint'),
 'aristotle':dict(eyes=(178,185), mouth=(178,268), pup=[(256,265),(376,264)], kind='statue'),
 'bentham':  dict(eyes=(150,182), mouth=(163,240), kind='paint'),
 'buddha':   dict(eyes=(194,218), mouth=(195,295), kind='statue'),
 'confucius':dict(eyes=(170,213), mouth=(178,298), kind='rubbing', dx=0.25, k=7.2),
 'epicurus': dict(eyes=(185,178), mouth=(190,268), pup=[(250,263),(365,262)], kind='statue'),
 'kant':     dict(eyes=(254,226), mouth=(270,325), kind='paint'),
 'laozi':    dict(eyes=(248,255), mouth=(250,300), kind='statue'),
 'mill':     dict(eyes=(95,157), mouth=(72,228), kind='engrave', dx=1.0),
 'rawls':    dict(eyes=(170,205), mouth=(220,300), kind='photo'),
 'smith':    dict(eyes=(220,160), mouth=(230,248), kind='paint'),
 'socrates': dict(eyes=(158,189), mouth=(155,262), pup=[(235,203),(372,200)], kind='statue', fade=2.35, cut=2.7),
 'zeno':     dict(eyes=(188,130), mouth=(180,225), kind='statue', k=4.7),
 'laozi2':   dict(eyes=(138,180), mouth=(150,290), kind='paint'),
 'mill2':    dict(eyes=(155,88), mouth=(159,148), kind='photo'),
 'aquinas2': dict(eyes=(151,121), mouth=(156,186), kind='paint'),
 'smith2':   dict(eyes=(165,97), mouth=(174,142), kind='paint'),
 'confucius2':dict(eyes=(133,192), mouth=(140,295), kind='paint', k=6.6),
}
def to_src(n, W, H, p):
    a,b,c,d = BOX[n]; x0,y0,x1,y1 = W*a/100,H*b/100,W*c/100,H*d/100
    side = max(x1-x0, y1-y0); cx,cy = (x0+x1)/2,(y0+y1)/2; X0,Y0 = cx-side/2, cy-side/2
    return (X0 + p[0]/360*side, Y0 + p[1]/360*side)
