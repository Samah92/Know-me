const {chromium}=require('playwright');const fs=require('fs');
const Q=(a,e,s,q)=>({a:q?'﴿'+a+'﴾':a,e,s});
const S=[
{h:'Before dawn',bg:'#22305e',c:'Before the sun. Before the noise.<br>Her day begins with alhamdulillah.',q:Q('الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ','All praise is for Allah, who gave us life after causing us to die, and to Him is the resurrection.','Sahih al-Bukhari 6312')},
{h:'The yellow blanket',bg:'#2b3768',c:'She covers her girls first.<br>Remember this blanket.'},
{h:'Fajr',bg:'#3f5580',c:'Noor is seven. Nobody called her.<br>She simply came, and stood beside her mother.'},
{h:'Sunrise',bg:'#f3b787',d:1,c:'Then, a quiet moment<br>with the Book of Allah.'},
{h:'Breakfast',bg:'#f6cf9c',d:1,q:Q('سَمِّ اللَّهَ، وَكُلْ بِيَمِينِكَ، وَكُلْ مِمَّا يَلِيكَ','Mention the name of Allah, eat with your right hand, and eat from what is near you.','Sahih al-Bukhari 5376, Muslim 2022')},
{h:'The walk to school',bg:'#a9dbe8',d:1,c:'On the way to school they make dua<br>for knowledge that helps people.'},
{h:'Housework',bg:'#efdcc6',d:1,q:Q('أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ','Surely, in the remembrance of Allah do hearts find rest.','Quran, ar-Ra\'d 13:28',1)},
{h:'For the neighbour',bg:'#ffe2a0',d:1,c:'When she cooks, she cooks a little more.<br>The neighbour has a share.'},
{h:'Asr',bg:'#efc06a',d:1,c:'At Fajr, two stood in prayer.<br>By Asr, there are three.'},
{h:'After Maghrib',bg:'#9c4a5c',q:Q('رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا','Our Lord, grant us from our spouses and offspring comfort to our eyes, and make us an example for the righteous.','Quran, al-Furqan 25:74',1)},
{h:'Bedtime tasbih',bg:'#33305f',q:Q('فَسَبِّحَا ثَلَاثًا وَثَلَاثِينَ، وَاحْمَدَا ثَلَاثًا وَثَلَاثِينَ، وَكَبِّرَا أَرْبَعًا وَثَلَاثِينَ، فَهُوَ خَيْرٌ لَكُمَا مِنْ خَادِمٍ','Say SubhanAllah 33 times, Alhamdulillah 33 times, Allahu akbar 34 times. That is better for you both than a servant.','Sahih al-Bukhari 5361, Muslim 2727')},
{h:'Night',bg:'#3a2450',c:'This morning, she covered them.<br>Tonight, they remembered.'},
{h:'',bg:'#3a1730',end:1,q:Q('مَنْ عَالَ جَارِيَتَيْنِ حَتَّى تَبْلُغَا جَاءَ يَوْمَ الْقِيَامَةِ أَنَا وَهُوَ. وَضَمَّ أَصَابِعَهُ','“Whoever raises two girls until they come of age, he and I will come on the Day of Resurrection like this.” And he joined his fingers.','The Prophet ﷺ, Sahih Muslim 2631')}];
const css=`@import url('https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;600;700;800&family=Amiri:wght@400;700&display=block');
*{box-sizing:border-box;margin:0}body{font-family:"Baloo Bhaijaan 2";width:var(--w);height:var(--h);position:relative;overflow:hidden;text-align:center}
.a{font-family:Amiri;direction:rtl;line-height:1.75;font-weight:700;text-wrap:balance}.e{font-weight:500;line-height:1.3;text-wrap:balance}.s{font-weight:700}
`;
const L=`.g{position:absolute;inset:auto 0 0 0;height:520px;background:linear-gradient(transparent,rgba(30,12,28,.86))}.t{position:absolute;left:200px;right:200px;bottom:54px;color:#fff}
.c{font-size:54px;font-weight:600;line-height:1.25}.a{font-size:58px;color:#ffdb74;line-height:1.6}.e{font-size:34px}.s{font-size:26px;color:#ffdb74;margin-top:4px}
.h{position:absolute;left:64px;top:44px;color:#fff;font-size:36px;font-weight:700;background:rgba(40,18,40,.62);padding:6px 24px 4px;border-radius:10px}
.end{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 200px;color:#fff;background:rgba(48,16,42,.72)}.end .a{font-size:84px}.end .e{font-size:44px;margin-top:14px}.end .s{font-size:34px;margin-top:18px}`;
const V=`.h{position:absolute;left:60px;right:60px;top:170px;font-size:78px;font-weight:800;line-height:1.05}.t{position:absolute;left:70px;right:90px;top:1160px}
.c{font-size:58px;font-weight:600;line-height:1.25;text-wrap:balance}.a{font-size:60px;line-height:1.65}.e{font-size:37px;margin-top:8px}.s{font-size:30px;margin-top:10px}
.end{position:absolute;left:70px;right:90px;top:1150px;color:#fff}.end .a{color:#ffdb74}.end .s{color:#ffdb74}`;
const q=x=>`<div class="a">${x.a}</div><div class="e">${x.e}</div><div class="s">${x.s}</div>`;
(async()=>{const b=await chromium.launch();
await Promise.all([['L',1920,1080,L],['V',1080,1920,V]].map(async([k,w,h,x])=>{const p=await b.newPage({viewport:{width:w,height:h}});
const shot=async(n,body,ink,solid)=>{await p.setContent(`<style>${css}${x}:root{--w:${w}px;--h:${h}px}body{color:${ink};${solid?'background:'+solid:''}}</style><body>${body}</body>`,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
 const r=await p.evaluate(()=>{const t=document.querySelector('.t,.end');if(!t)return null;const r=t.getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom),document.fonts.check('700 20px Amiri')]});if(r)console.log(k,n,r.join());
 await p.screenshot({path:`o/${k}${n}.png`,omitBackground:!solid})};
for(let i=0;i<S.length;i++){const s=S[i],n=String(i+1).padStart(2,'0'),ink=s.d?'#3a1730':'#fff4e4',g=k==='L'?'<div class="g"></div>':'';
 await shot(n+'h',s.h?`<div class="h">${s.h}</div>`:'',ink,k==='V'?s.bg:null);
 if(s.c)await shot(n+'c',g+`<div class="t"><div class="c">${s.c}</div></div>`,ink);
 if(s.q)await shot(n+'q',s.end?`<div class="end">${q(s.q)}</div>`:g+`<div class="t">${q(s.q)}</div>`,ink);}
}));
// covers
const img='data:image/png;base64,'+fs.readFileSync('o/hero.png').toString('base64');
const p=await b.newPage({viewport:{width:1280,height:720}});
await p.setContent(`<style>${css}:root{--w:1280px;--h:720px}body{background:#3a1730 url(${img}) 120px 0/1450px;text-align:left}i{position:absolute;inset:0;background:linear-gradient(90deg,#3a1730 24%,rgba(58,23,48,.75) 40%,transparent 62%)}h1{position:absolute;left:56px;top:150px;font-size:118px;line-height:.98;color:#ffc938;font-weight:800;width:520px}p{position:absolute;left:58px;top:520px;color:#fff;font-size:44px;font-weight:700;line-height:1.15;width:480px}</style><body><i></i><h1>The Yellow Blanket</h1><p>A mother, two girls,<br>one blessed day</p></body>`,{waitUntil:'networkidle'});await p.screenshot({path:'o/thumb.png'});
await p.setViewportSize({width:1080,height:1920});
await p.setContent(`<style>${css}:root{--w:1080px;--h:1920px}body{background:#3a1730}.m{position:absolute;top:640px;left:0;width:1080px;height:860px;background:url(${img}) 48% 0/auto 860px}h1{position:absolute;left:60px;right:60px;top:240px;font-size:168px;line-height:.95;color:#ffc938;font-weight:800}p{position:absolute;left:60px;right:60px;top:1540px;color:#fff;font-size:62px;font-weight:700;line-height:1.15}</style><body><div class="m"></div><h1>The Yellow Blanket</h1><p>A mother, two girls,<br>one blessed day</p></body>`,{waitUntil:'networkidle'});await p.screenshot({path:'o/cover.png'});
await b.close()})()
