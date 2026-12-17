import sys
URL = sys.argv[1]; OUT = sys.argv[2]
data = URL.encode()
V=3; SIZE=29; DCW=44; ECW=26
assert len(data) <= 42
# GF
exp=[0]*512; log=[0]*256; x=1
for i in range(255):
    exp[i]=x; log[x]=i; x<<=1
    if x&0x100: x^=0x11d
for i in range(255,512): exp[i]=exp[i-255]
def mul(a,b): return 0 if a==0 or b==0 else exp[log[a]+log[b]]
gen=[1]
for i in range(ECW):
    ng=[0]*(len(gen)+1)
    for j,c in enumerate(gen):
        ng[j]^=c; ng[j+1]^=mul(c,exp[i])
    gen=ng
bits=[]
def put(v,n): bits.extend((v>>(n-1-i))&1 for i in range(n))
put(4,4); put(len(data),8)
for b in data: put(b,8)
cap=DCW*8
put(0,min(4,cap-len(bits)))
while len(bits)%8: bits.append(0)
cw=[int(''.join(map(str,bits[i:i+8])),2) for i in range(0,len(bits),8)]
pad=[0xEC,0x11]; k=0
while len(cw)<DCW: cw.append(pad[k%2]); k+=1
rem=[0]*ECW
for b in cw:
    f=b^rem[0]; rem=rem[1:]+[0]
    for i in range(ECW): rem[i]^=mul(gen[i+1],f)
allcw=cw+rem
stream=[]
for c in allcw: stream.extend((c>>(7-i))&1 for i in range(8))
stream += [0]*7
m=[[0]*SIZE for _ in range(SIZE)]; fn=[[False]*SIZE for _ in range(SIZE)]
def setf(x,y,v):
    m[y][x]=1 if v else 0; fn[y][x]=True
def finder(cx,cy):
    for dy in range(-4,5):
        for dx in range(-4,5):
            xx,yy=cx+dx,cy+dy
            if 0<=xx<SIZE and 0<=yy<SIZE:
                d=max(abs(dx),abs(dy)); setf(xx,yy,d not in (2,4))
finder(3,3); finder(SIZE-4,3); finder(3,SIZE-4)
for i in range(SIZE):
    if not fn[6][i]: setf(i,6,i%2==0)
    if not fn[i][6]: setf(6,i,i%2==0)
for dy in range(-2,3):
    for dx in range(-2,3):
        setf(22+dx,22+dy,max(abs(dx),abs(dy))!=1)
def fmt(mask):
    d=(0<<3)|mask; r=d
    for _ in range(10): r=(r<<1)^((r>>9)*0x537)
    b=((d<<10)|r)^0x5412
    g=lambda i:(b>>i)&1
    for i in range(6): setf(8,i,g(i))
    setf(8,7,g(6)); setf(8,8,g(7)); setf(7,8,g(8))
    for i in range(9,15): setf(14-i,8,g(i))
    for i in range(8): setf(SIZE-1-i,8,g(i))
    for i in range(8,15): setf(8,SIZE-15+i,g(i))
    setf(8,SIZE-8,True)
fmt(0)
base=[r[:] for r in m]
i=0
for right in range(SIZE-1,0,-2):
    if right==6: right=5
    for vert in range(SIZE):
        for j in range(2):
            x=right-j; up=((right+1)&2)==0; y=SIZE-1-vert if up else vert
            if not fn[y][x] and i<len(stream): base[y][x]=stream[i]; i+=1
masks=[lambda x,y:(x+y)%2==0,lambda x,y:y%2==0,lambda x,y:x%3==0,lambda x,y:(x+y)%3==0,
 lambda x,y:(x//3+y//2)%2==0,lambda x,y:x*y%2+x*y%3==0,lambda x,y:(x*y%2+x*y%3)%2==0,lambda x,y:((x+y)%2+x*y%3)%2==0]
def penalty(g):
    p=0
    for rows in (g,[list(c) for c in zip(*g)]):
        for r in rows:
            run=1
            for a in range(1,SIZE):
                if r[a]==r[a-1]: run+=1
                else:
                    if run>=5: p+=run-2
                    run=1
            if run>=5: p+=run-2
            s=''.join(map(str,r))
            p+=40*(s.count('10111010000')+s.count('00001011101'))
    for y in range(SIZE-1):
        for x in range(SIZE-1):
            if g[y][x]==g[y][x+1]==g[y+1][x]==g[y+1][x+1]: p+=3
    dark=sum(map(sum,g)); p+=10*(abs(dark*20-SIZE*SIZE*10)//(SIZE*SIZE))
    return p
best=None
for mk in range(8):
    g=[r[:] for r in base]
    for y in range(SIZE):
        for x in range(SIZE):
            if not fn[y][x] and masks[mk](x,y): g[y][x]^=1
    m2=m; 
    # write format for this mask into g
    saveM,saveF=m,fn
    m=g; fmt(mk); m=saveM
    pn=penalty(g)
    if best is None or pn<best[0]: best=(pn,mk,g)
g=best[2]
Q=4; N=SIZE+2*Q
parts=[]
for y in range(SIZE):
    x=0
    while x<SIZE:
        if g[y][x]:
            s=x
            while x<SIZE and g[y][x]: x+=1
            parts.append(f"M{s+Q} {y+Q}h{x-s}v1h-{x-s}z")
        else: x+=1
svg=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {N} {N}" shape-rendering="crispEdges">'
     f'<rect width="{N}" height="{N}" fill="#faf3e3"/><path fill="#4a0b17" d="{"".join(parts)}"/></svg>')
open(OUT,'w').write(svg)
# also dump a PNG-able matrix for verification
print("mask",best[1],"penalty",best[0])
