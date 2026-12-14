import json,re,sys
L=open('/tmp/ml/real/all.txt').read().strip().split('\n')
def idmap(y):
    if y=='DX-Y.NYB': return 'DX=F'
    if y=='HG=F': return 'HG'
    if y.endswith('-USD'): return re.sub(r'\d+$','',y[:-4])
    if y in('BRK-B','BF-B'): return y.replace('-','.')
    return y
def num(s):
    try:
        v=float(s); 
        return None if v!=v else (int(v) if v==int(v) else v)
    except: return None
R={}
for l in L:
    p=l.split('|')
    y,px,d,cur,n=p[0],float(p[1]),p[2],p[3],int(p[4])
    A=[int(x) for x in p[5].split(',')] if p[5] else []
    rest=[num(x) for x in p[6:]]
    R[idmap(y)]=[px,d,n,A]+rest+[cur]
N={}
for l in open('/tmp/ml/real/news.txt').read().strip().split('\n'):
    k,t,s,d=l.split('|'); N.setdefault(idmap(k),[]).append([t,s,d])
js='const YREAL='+json.dumps(R,separators=(',',':'))+';\nconst YNEWS='+json.dumps(N,separators=(',',':'),ensure_ascii=False)+';\n'
open('/tmp/ml/real.js','w').write(js)
print(len(R),len(N),len(js))
