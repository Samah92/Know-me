"""Score every letter+animal take with the letter-level listener; python3 scripts/choose.py <from> <to>"""
import sys,glob,json,itertools; sys.path.insert(0,'scripts'); from score import *
from scipy.signal import resample_poly
W=dict(zip(range(1,29),'ألف_أرنب باء_بطة تاء_تمساح ثاء_ثعلب جيم_جمل حاء_حصان خاء_خروف دال_دب ذال_ذئب راء_راكون زاي_زرافة سين_سلحفاة شين_شبل صاد_صقر ضاد_ضفدع طاء_طاووس ظاء_ظبي عين_عصفور غين_غراب فاء_فيل قاف_قطة كاف_كنغر لام_لقلق ميم_ماعز نون_نحلة هاء_هدهد واو_وحيدالقرن ياء_يمامة'.split()))
def rd(f): x,sr=sf.read(f); x=resample_poly(x,160,441); e=x[abs(x)>.02]; return x*.08/np.sqrt((e**2).mean())
T='voice-raw/takes/'; out={}
for n in range(int(sys.argv[1]),int(sys.argv[2])+1):
    l,a=W[n].split('_'); R=[]
    for p in 'ABC':
        for q in 'ABCD':
            try: L=rd(f'{T}{n:02d}l_{p}.wav'); Z=rd(f'{T}{n:02d}a_{q}.wav')
            except Exception: continue
            g=np.zeros(4800); txt=(l if p!='C' else 'حرف'+('ا'+l if n in(4,9,12,13,14,15,16,17) else 'ال'+l))+a
            if p=='C': txt='حرفال'+l+a
            m0,alt,f=margin(np.concatenate([g,L,g,Z,g]),txt); R.append((round(float(m0),1),round(float(f),1),p+q,alt))
    R.sort(key=lambda r:-(min(r[0],4)+r[1])); out[n]=R; print(n,W[n],*[f'{r[2]}: m{r[0]} f{r[1]}' for r in R[:5]],'| old',*[f'm{r[0]} f{r[1]}' for r in R if r[2]=='AA'],flush=True)
json.dump(out,open(f'out/choose_{sys.argv[1]}.json','w'),ensure_ascii=False)
