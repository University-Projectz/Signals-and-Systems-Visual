{
const {TOPICS,LESSONS,LAWS}=window.COURSE;
const ORDER=TOPICS.flatMap(t=>t.lessons);
const TOPIC_OF={};TOPICS.forEach(t=>t.lessons.forEach(l=>TOPIC_OF[l]=t));
const $=i=>document.getElementById(i);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const PI=Math.PI;

/* ================= helpers ================= */
const nums=s=>String(s).split(/[\s,،;]+/).filter(Boolean).map(Number).filter(Number.isFinite);
const r3=v=>{const n=Math.round(v*1000)/1000;return Object.is(n,-0)?0:n};
const fmt=v=>String(r3(v)).replace('-','−');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const W=el=>el.clientWidth||el.getBoundingClientRect().width||600;
const ar=s=>'\u202B'+s+'\u202C';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KOPT={throwOnError:false,trust:true,strict:false,macros:{'\\cx':'\\htmlClass{cx}{#1}','\\ch':'\\htmlClass{ch}{#1}','\\cy':'\\htmlClass{cy}{#1}','\\cp':'\\htmlClass{cp}{#1}'}};
/* السبورة: المعادلة اللي فيها أكتر من خطوة تتكتب كل خطوة في سطر تحت اللي قبلها */
function board(s){
 const segs=[];let depth=0,env=0,start=0,type='first',i=0;
 const cut=(end,len,t)=>{segs.push([type,s.slice(start,end)]);type=t;start=end+len;i=start};
 while(i<s.length){
  if(s.startsWith('\\begin{',i)){env++;i+=7;continue}
  if(s.startsWith('\\end{',i)){env--;i+=5;continue}
  const top=depth===0&&env===0;
  if(top&&s.startsWith('\\qquad',i)){cut(i,6,'gap');continue}
  if(top&&s.startsWith('\\quad',i)&&/,\s*$/.test(s.slice(start,i))){cut(i,5,'gap');continue}
  if(top&&s.startsWith('\\Rightarrow',i)){cut(i,11,'imp');continue}
  if(top&&s.startsWith(',\\;\\;',i)){cut(i,5,'gap');continue}
  if(top&&s.startsWith(';\\quad',i)){cut(i,6,'gap');continue}
  if(top&&s.startsWith(':\\quad',i)){segs.push([type,s.slice(start,i+1)]);type='line';start=i+6;i=start;continue}
  if(top&&s.startsWith('\\text{ or }',i)){cut(i,11,'or');continue}
  if(top&&s.startsWith('\\xrightarrow{',i)){let d=0,j=i+12;for(;j<s.length;j++){if(s[j]==='{')d++;else if(s[j]==='}'&&--d===0)break}const cmd=s.slice(i,j+1);segs.push([type,s.slice(start,i)]);type='arr:'+cmd;start=j+1;i=start;continue}
  const c=s[i];if(c==='\\'){i+=2;continue}if(c==='{')depth++;else if(c==='}')depth--;i++;
 }
 segs.push([type,s.slice(start)]);
 const clean=t=>t.replace(/^(\s|\\[;,!:]|\\quad|,)+/,'').replace(/(\s|\\[;,!:]|\\quad|,)+$/,'');
 const rows=segs.map(([t,x])=>[t,clean(x)]).filter(r=>r[1]);
 const eqs=x=>{if(x.length<48)return[x];const pos=[];let d=0,e=0;for(let k=0;k<x.length;k++){if(x.startsWith('\\begin{',k))e++;if(x.startsWith('\\end{',k))e--;const c=x[k];if(c==='\\'){k++;continue}if(c==='{')d++;else if(c==='}')d--;else if(c==='='&&!d&&!e)pos.push(k)}if(pos.length<2)return[x];const out=[x.slice(0,pos[1])];for(let k=1;k<pos.length;k++)out.push(x.slice(pos[k],pos[k+1]));return out};
 const rows2=[];segs.map(([t,x])=>[t,clean(x)]).filter(r=>r[1]).forEach(([t,x])=>eqs(x).forEach((y,k)=>rows2.push(k?['eq',y]:[t,y])));
 rows.length=0;rows.push(...rows2);
 if(rows.length<2)return s;
 return '\\begin{aligned}'+rows.map(([t,x],k)=>{if(!k)return '&'+x;
  if(t==='gap')return '\\\\[18pt]&'+x;if(t==='imp')return '\\\\[8pt]&\\Rightarrow\\;'+x;if(t==='or')return '\\\\[8pt]&\\text{or }\\;'+x;
  if(t==='eq')return '\\\\[8pt]&\\quad'+x;if(t.startsWith('arr:'))return '\\\\[8pt]&'+t.slice(4)+'\\;'+x;return '\\\\[8pt]&'+x}).join('')+'\\end{aligned}';
}
function tex(s,display){
 if(display)s=board(s);
 if(window.katex){try{return katex.renderToString(s,Object.assign({displayMode:!!display},KOPT))}catch(e){}}
 return `<span class="m">${esc(s.replace(/\\c[xhyp]\{/g,'{'))}</span>`;
}
const md=s=>String(s).split(/(\$\$[\s\S]+?\$\$|\$[^$]+\$)/).map(p=>p.startsWith('$$')?tex(p.slice(2,-2),1):p.startsWith('$')?tex(p.slice(1,-1)):p.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')).join('');
const arrow=(x1,y1,x2,y2,cls,w=2.5)=>{const L=Math.hypot(x2-x1,y2-y1);if(L<1)return'';const ux=(x2-x1)/L,uy=(y2-y1)/L,s=Math.min(11,L*.45),bx=x2-ux*s,by=y2-uy*s;return `<g class="${cls}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke-width="${w}"/><polygon points="${x2},${y2} ${bx-uy*s*.45},${by+ux*s*.45} ${bx+uy*s*.45},${by-ux*s*.45}" stroke="none"/></g>`};
const pathOf=pts=>pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('');
const gray=(v,mx)=>{const p=Math.round(clamp(v/(mx||1),0,1)*90);return `background:color-mix(in srgb,#ffffff ${p}%,var(--card));color:${p>50?'#0b1016':'var(--ink)'}`};
const shade=(v,mx)=>{if(!mx||!v)return'';const p=Math.round(Math.min(1,Math.abs(v)/mx)*80);return `background:color-mix(in srgb,var(${v>0?'--pos':'--neg'}) ${p}%,var(--card));color:${p>50?'#0b1016':'var(--ink)'}`};
const maxAbs=m=>Math.max(1e-9,...m.flat().map(Math.abs));
function grid(m,o){
 const n=m[0].length,tag=o.click?'button':'div';let s=`<div class="grid" style="--n:${n}">`;
 m.forEach((row,r)=>row.forEach((v,c)=>{const w=o.win&&r>=o.win[0]&&r<o.win[0]+3&&c>=o.win[1]&&c<o.win[1]+3,sel=o.sel&&o.sel[0]===r&&o.sel[1]===c;
  s+=`<${tag} ${o.click?'type="button"':''} class="cell${w?' win':''}${sel?' sel':''}" style="${o.img?gray(v,o.max):shade(v,o.max)}" data-g="${o.id}" data-r="${r}" data-c="${c}">${fmt(v)}</${tag}>`}));
 return `<div class="gbox"><span>${o.label}</span>${s}</div></div>`;
}
const cabs=z=>Math.hypot(z[0],z[1]);
const cmul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]];
const cstr=z=>{const a=r3(z[0]),b=r3(z[1]);if(!b)return fmt(a);if(!a)return (b<0?'−':'')+Math.abs(b)+'j';return fmt(a)+(b<0?' − ':' + ')+Math.abs(b)+'j'};
const piStr=w=>{const f=w/PI,r=Math.round(f*4)/4;if(Math.abs(f-r)<0.004){const m={0:'0',0.25:'π/4',0.5:'π/2',0.75:'3π/4',1:'π'};const s=m[Math.abs(r)];if(s)return(r<0?'−':'')+s}return fmt(Math.round(f*100)/100)+'π'};
const convFull=(x,h)=>{const y=Array(x.length+h.length-1).fill(0);x.forEach((a,i)=>h.forEach((b,k)=>y[i+k]+=a*b));return y};
const corrValid=(x,w)=>{const y=[];for(let i=0;i+w.length<=x.length;i++){let s=0;w.forEach((b,k)=>s+=x[i+k]*b);y.push(s)}return y};
const conv2=(img,k,st=1,b=0)=>{const H=img.length,Wd=img[0].length,K=k.length,o=[];for(let r=0;r+K<=H;r+=st){const row=[];for(let c=0;c+K<=Wd;c+=st){let s=b;for(let i=0;i<K;i++)for(let j=0;j<K;j++)s+=img[r+i][c+j]*k[i][j];row.push(s)}o.push(row)}return o};
const imp=n=>{const m=Array.from({length:n},()=>Array(n).fill(0));m[n>>1][n>>1]=1;return m};
function setSvg(svg,H){const w=W(svg);svg.setAttribute('height',H);svg.setAttribute('viewBox',`0 0 ${w} ${H}`);return w}
/* axes for a function plot */
function frame(w,H,x0,x1,y0,y1,o={}){
 const pl=o.pl??40,pr=12,pt=o.pt??14,pb=o.pb??24;
 const X=v=>pl+(v-x0)/(x1-x0)*(w-pl-pr),Y=v=>pt+(y1-v)/(y1-y0)*(H-pt-pb);
 let s=`<line class="ax" x1="${pl}" x2="${w-pr}" y1="${Y(clamp(0,y0,y1))}" y2="${Y(clamp(0,y0,y1))}"/>`;
 if(x0<=0&&x1>=0)s+=`<line class="ax" x1="${X(0)}" x2="${X(0)}" y1="${pt}" y2="${H-pb}"/>`;
 const st=o.xstep||1;for(let v=Math.ceil(x0/st)*st;v<=x1+1e-9;v+=st)s+=`<text class="tk" x="${X(v)}" y="${H-6}">${fmt(v)}</text>`;
 if(o.ylab!==false){for(const v of (o.yt||[y1>0?Math.round(y1*0.9):0])){if(v)s+=`<text class="tk" x="${pl-6}" y="${Y(v)+4}" style="text-anchor:end">${fmt(v)}</text><line class="gd" x1="${pl}" x2="${w-pr}" y1="${Y(v)}" y2="${Y(v)}"/>`}}
 return {X,Y,s};
}
/* stem lanes */
function stems(svg,xmin,xmax,lanes,o={}){
 const LH=o.LH||96,H=lanes.length*LH+26,w=setSvg(svg,H),padL=o.padL||86,padR=10,cw=(w-padL-padR)/(xmax-xmin+1),X=p=>padL+(p-xmin+.5)*cw;
 let s=o.under?o.under(X,cw,LH):'';
 lanes.forEach((ln,li)=>{const y0=li*LH+LH/2+10,mx=ln.max||Math.max(1e-9,...ln.pts.map(q=>Math.abs(q.v))),A=(LH/2-18)/mx;
  s+=`<text x="6" y="${y0-LH/2+28}" class="lb c${ln.cls[1]}">${ln.label}</text><line class="ax" x1="${padL-8}" x2="${w-padR}" y1="${y0}" y2="${y0}"/>`;
  ln.pts.forEach(q=>{if(q.p<xmin||q.p>xmax)return;const px=X(q.p),py=y0-q.v*A;s+=`<g class="${ln.cls}${q.dim?' dim':''}"><line class="st" x1="${px}" x2="${px}" y1="${y0}" y2="${py}"/><circle cx="${px}" cy="${py}" r="${q.on?7:5}"/>${q.v||o.zeros?`<text class="vl" x="${px}" y="${q.v>=0?py-10:py+20}">${fmt(q.v)}</text>`:''}</g>`})});
 const step=Math.ceil((xmax-xmin+1)/(w/34));for(let p=xmin;p<=xmax;p++)if((p-xmin)%step===0||p===0)s+=`<text class="tk" x="${X(p)}" y="${H-4}">${p}</text>`;
 svg.innerHTML=s;return X;
}

/* ================= state ================= */
const PDFIMG=[[1,2,0,1],[0,1,3,1],[2,0,1,0],[1,1,0,2]];
const SHEETI=[[5,3,1,0],[4,2,6,1],[0,1,3,2],[2,5,0,4]];
const DEF={steps:{},qa:{},
 tf:{sig:'p',A:1,a:2,b:0,c:1},tfd:{a:-1,b:2},
 eo:{x:'2, 1, 4, 3, 0, 6',s:-2},
 bd:{shape:'tri',k:3,t:1.5},
 cv:{x:'1, 3, 0, 2',sx:-1,h:'2, 1, 1',sh:0,mode:'conv',i:1},
 ct:{pre:0,t:1.5},
 ft:{kind:'exp',a:3,T:2,w:3},
 dt:{x:'1, 2, 1',s:0,w:PI/2},
 dac:{bits:'101100',K:0.25,unit:'mA'},
 adc:{VA:6.842,step:0.01,clk:500000,VT:0.05,N:10,k:685},
 pp:{x:'4, 1, -2, 3, 0, 2, -1, 5',w:'1, 0, -2',b:0,S:1,P:0,o:0},
 c1:{L:7,K:3,P:1,S:1,D:1,o:2},
 rf:{layers:[{t:'conv',K:5,S:1,D:1},{t:'pool',K:2,S:2,D:1},{t:'conv',K:3,S:1,D:1}],fs:4000},
 pm:{dim:'1d',cin:2,cout:2,K:3,L:5,H:64,P:0,S:1},
 c2:{img:PDFIMG.map(r=>r.slice()),ker:'v',b:0,S:1,o:[0,0]},
 ex:{topics:[1,2,3,4,5],n:12,qs:[],ans:{}}};
let S,view='home';
let PROG={};try{PROG=JSON.parse(localStorage.getItem('sig-prog-v1')||'{}')}catch(e){}
const saveProg=()=>{try{localStorage.setItem('sig-prog-v1',JSON.stringify(PROG))}catch(e){}};
const prog=id=>PROG[id]||(PROG[id]={seen:0,q:{}});

/* ======================================================================
   VISUALIZATIONS
   ====================================================================== */
const V={};

/* ---------- T1: transformations (continuous) ---------- */
const SIGS={
 p:{l:'p(t)',f:t=>t<0?0:t<1?1:t<3?2:0,br:[0,1,3]},
 g:{l:'g(t)',f:t=>t<-1?0:t<=0?t+1:t<=2?1:t<=3?3-t:0,br:[-1,0,2,3]},
 h:{l:'h(t)',f:t=>t<-1?0:t<0?2:t<2?1:0,br:[-1,0,2]},
 x:{l:'x(t)',f:t=>t<0?0:t<1?2:t<3?1:0,br:[0,1,3]}};
const TF_PRE=[['p',1,1,-1,-1,'p(t−1)−1'],['p',1,2,0,1,'p(2t)+1'],['p',-1,1,0,-1,'−p(t)−1'],['p',2,1,0,-1,'2p(t)−1'],['g',1,2,0,-1,'g(2t)−1'],['g',1,-1,1,2,'g(1−t)+2'],['g',2,1,1,-3,'2g(t+1)−3'],['g',1,-0.5,2,0,'g((4−t)/2)'],['x',1,2,-1,0,'x(2t−1)'],['h',1,-1,0,0,'h(−t)']];
V.tf={html:`<h4>حرّك الإشارة بنفسك</h4><p class="hint">الأزرق الباهت هو الإشارة الأصلية، والوردي هو $y(t)=A\\,x(at+b)+c$. جرّب أمثلة الشيت من تحت.</p>
 <div class="ctl"><label>الإشارة<select id="tfSig" data-bind="tf.sig"><option value="p">p(t) من Sheet 2</option><option value="g">g(t) من Sheet 2 Q8</option><option value="h">h(t) من Sheet 2 Q9</option><option value="x">x(t) من Sheet 2 Q10</option></select></label></div>
 <div class="sls"><div class="sl"><span>A</span><input type="range" id="tfA" min="-2" max="2" step="0.5" data-bind="tf.A" aria-label="A"><output id="tfAv"></output></div>
 <div class="sl"><span>a</span><input type="range" id="tfa" min="-3" max="3" step="0.5" data-bind="tf.a" aria-label="a"><output id="tfav"></output></div>
 <div class="sl"><span>b</span><input type="range" id="tfb" min="-4" max="4" step="0.5" data-bind="tf.b" aria-label="b"><output id="tfbv"></output></div>
 <div class="sl"><span>c</span><input type="range" id="tfc" min="-3" max="3" step="1" data-bind="tf.c" aria-label="c"><output id="tfcv"></output></div></div>
 <div class="chips" id="tfPre"></div><svg id="tfSvg" class="plot"></svg><div class="eq" id="tfEq"></div>`,
 draw(){
  const T=S.tf;if(!T.a)T.a=0.5;const sg=SIGS[T.sig],A=+T.A,a=+T.a,b=+T.b,c=+T.c;
  ['A','a','b','c'].forEach(k=>$('tf'+k+'v').textContent=fmt(T[k]));
  $('tfPre').innerHTML=TF_PRE.map((p,i)=>`<button type="button" data-tfp="${i}">${p[5]}</button>`).join('');
  const svg=$('tfSvg'),w=setSvg(svg,300),y=t=>A*sg.f(a*t+b)+c;
  const ts=[...Array(1201)].map((_,k)=>-6+12*k/1200);
  const all=ts.map(y).concat(ts.map(sg.f)),lo=Math.min(-0.5,...all)-0.5,hi=Math.max(1,...all)+0.6;
  const F=frame(w,300,-6,6,lo,hi,{yt:[Math.ceil(lo),Math.floor(hi)]});let s=F.s;
  s+=`<path d="${pathOf(ts.map(t=>[F.X(t),F.Y(sg.f(t))]))}" fill="none" stroke="var(--x)" stroke-opacity=".45" stroke-width="2.5"/>`;
  s+=`<path d="${pathOf(ts.map(t=>[F.X(t),F.Y(y(t))]))}" fill="none" stroke="var(--y)" stroke-width="3.2"/>`;
  const nb=sg.br.map(t0=>(t0-b)/a);
  nb.forEach(t=>{if(t>=-6&&t<=6)s+=`<line class="gd" x1="${F.X(t)}" x2="${F.X(t)}" y1="14" y2="276" style="stroke:var(--y);stroke-opacity:.5"/>`});
  s+=`<text x="46" y="24" class="lb cx">${sg.l}</text><text x="46" y="44" class="lb cy">y(t)</text>`;
  svg.innerHTML=s;
  const sup=[nb[0],nb[nb.length-1]].sort((p,q)=>p-q);
  const fx=`${A===1?'':A===-1?'−':fmt(A)}${sg.l[0]}(${a===1?'':a===-1?'−':fmt(a)}t${b?(b>0?' + ':' − ')+fmt(Math.abs(b)):''})${c?(c>0?' + ':' − ')+Math.abs(c):''}`;
  $('tfEq').innerHTML=`y(t) = ${fx}<br>${sg.br.map((t0,i)=>`t₀=${fmt(t0)} → (${fmt(t0)} − ${fmt(b)})/${fmt(a)} = <b class="cy">${fmt(nb[i])}</b>`).join('   ')}<br><span class="ar">الإشارة الجديدة شغالة من ${fmt(sup[0])} لـ ${fmt(sup[1])}${c?`، وبرّه المدى ده قيمتها ${fmt(c)}`:''}</span>`;
 }};

/* ---------- T1: discrete zero region ---------- */
const SN={s:-2,v:[1,2,3,4,2,1]};
const TFD_PRE=[[1,-1,'s[n−1]'],[-1,2,'s[−n+2]'],[-1,3,'s[3−n]'],[3,0,'s[3n]'],[1,3,'s[n+3]'],[2,1,'s[2n+1]']];
V.tfd={html:`<hr><h4>نفس الفكرة في الـ discrete: $y[n]=s[an+b]$</h4><p class="hint">$s[n]$ من Sheet 2 Q5 (من $n=-2$ لـ $3$). لاحظ لما $|a|>1$ عينات بتختفي (downsampling).</p>
 <div class="sls"><div class="sl"><span>a</span><input type="range" id="tfda" min="-3" max="3" step="1" data-bind="tfd.a" aria-label="a"><output id="tfdav"></output></div>
 <div class="sl"><span>b</span><input type="range" id="tfdb" min="-5" max="5" step="1" data-bind="tfd.b" aria-label="b"><output id="tfdbv"></output></div></div>
 <div class="chips" id="tfdPre"></div><svg id="tfdSvg" class="plot"></svg><div class="eq" id="tfdEq"></div>`,
 draw(){
  const T=S.tfd;if(!+T.a)T.a=1;const a=+T.a,b=+T.b;$('tfdav').textContent=a;$('tfdbv').textContent=b;
  $('tfdPre').innerHTML=TFD_PRE.map((p,i)=>`<button type="button" data-tfdp="${i}">${p[2]}</button>`).join('');
  const sv=n=>{const k=n-SN.s;return k>=0&&k<SN.v.length?SN.v[k]:0};
  const xs=[],ys=[];for(let n=-9;n<=9;n++){xs.push({p:n,v:sv(n)});ys.push({p:n,v:sv(a*n+b)})}
  stems($('tfdSvg'),-9,9,[{label:'s[n]',cls:'sx',pts:xs.filter(q=>q.v)},{label:'y[n]',cls:'sy',pts:ys.filter(q=>q.v)}],{LH:100,padL:60});
  const n1=-2,n2=3;let lo,hi;if(a>0){lo=Math.ceil((n1-b)/a);hi=Math.floor((n2-b)/a)}else{lo=Math.ceil((n2-b)/a);hi=Math.floor((n1-b)/a)}
  $('tfdEq').innerHTML=`−2 ≤ ${a===1?'':a===-1?'−':a}n ${b?(b>0?'+ '+b:'− '+(-b)):''} ≤ 3<br>⇒ <b class="cy">${lo} ≤ n ≤ ${hi}</b>${a<0?'  <span class="ar">(اتقلبت لأن a سالب)</span>':''}<br><span class="ar">برّه المدى ده y[n] أكيد صفر.</span>`;
 }};

/* ---------- T1: even / odd ---------- */
V.eo={html:`<h4>قسّم الإشارة بنفسك</h4><p class="hint">اكتب القيم وأول n. هتشوف الإشارة ومقلوبها والجزء الـ even والجزء الـ odd، وجدول زي اللي بتكتبه في الامتحان.</p>
 <div class="ctl"><label class="grow">x[n]<input type="text" id="eoX" data-bind="eo.x" inputmode="decimal"></label><label>البداية (n)<input type="number" id="eoS" data-bind="eo.s" step="1"></label></div>
 <div class="chips"><button type="button" data-eop="0">Sheet 2 Q6</button><button type="button" data-eop="1">[1, 2, 3]</button><button type="button" data-eop="2">مثال odd</button><button type="button" data-eop="3">مثال even</button></div>
 <svg id="eoSvg" class="plot"></svg><div class="scroll" id="eoTbl"></div>`,
 draw(){
  const x=nums(S.eo.x),s=Math.round(+S.eo.s||0);if(!x.length){$('eoSvg').innerHTML='';return}
  const v=n=>{const k=n-s;return k>=0&&k<x.length?x[k]:0},N=Math.max(Math.abs(s),Math.abs(s+x.length-1)),ns=[];for(let n=-N;n<=N;n++)ns.push(n);
  const mx=Math.max(1e-9,...x.map(Math.abs));
  const L=[{label:'x[n]',cls:'sx',pts:ns.map(n=>({p:n,v:v(n)})),max:mx},{label:'x[−n]',cls:'sh',pts:ns.map(n=>({p:n,v:v(-n)})),max:mx},{label:'xₑ[n]',cls:'sy',pts:ns.map(n=>({p:n,v:(v(n)+v(-n))/2})),max:mx},{label:'xₒ[n]',cls:'sp',pts:ns.map(n=>({p:n,v:(v(n)-v(-n))/2})),max:mx}];
  stems($('eoSvg'),-N,N,L,{LH:88,padL:66});
  $('eoTbl').innerHTML=`<table class="tbl"><tr><th>n</th>${ns.map(n=>`<th>${n}</th>`).join('')}</tr>`+[['x[n]',n=>v(n),'cx'],['x[−n]',n=>v(-n),'ch'],['xₑ',n=>(v(n)+v(-n))/2,'cy'],['xₒ',n=>(v(n)-v(-n))/2,'cp'],['xₑ+xₒ',n=>v(n),'']].map(([l,f,c])=>`<tr><th class="${c}">${l}</th>${ns.map(n=>`<td class="${c}">${fmt(f(n))}</td>`).join('')}</tr>`).join('')+'</table>';
 }};
const EO_PRE=[['2, 1, 4, 3, 0, 6',-2],['1, 2, 3',0],['-2, -1, 0, 1, 2',-2],['1, 2, 3, 2, 1',-2]];

/* ---------- T2: build from steps / ramps ---------- */
const SHAPES={
 tri:{l:'q(t)',terms:[['r',1,0],['r',-2,1],['r',1,2]],rng:[-1,4]},
 g:{l:'g(t)',terms:[['r',1,0],['r',-1,2],['r',-1,4],['r',1,6]],rng:[-1,8]},
 rect:{l:'p(t)',terms:[['u',1,1],['u',-1,4]],rng:[-1,6]},
 rect2:{l:'2p(t)',terms:[['u',2,1],['u',-2,4]],rng:[-1,6]},
 stair:{l:'s(t)',terms:[['u',1,0],['u',1,1],['u',-2,3]],rng:[-1,5]}};
const TCOL=['--x','--h','--p','--ok'];
const termF=([k,c,t0])=>t=>t<t0?0:c*(k==='r'?t-t0:1);
const termTex=([k,c,t0],first)=>{const sgn=c<0?'-':first?'':'+',m=Math.abs(c)===1?'':Math.abs(c);return `${sgn}${m}${k}(t${t0?(t0>0?'-':'+')+Math.abs(t0):''})`};
V.build={html:`<h4>ابني الشكل حتة حتة</h4><p class="hint">كل خط رفيع ملوّن هو حد واحد (ramp أو step متزحلق). الخط الوردي هو مجموع الحدود اللي ظاهرة لحد دلوقتي. زوّد الحدود واحدة واحدة وشوف الشكل بيتبني.</p>
 <div class="ctl"><label>الشكل<select id="bdShape" data-bind="bd.shape"><option value="tri">مثلث q(t) — Sheet 3 Q2c</option><option value="g">g(t) — Sheet 3 Q4</option><option value="rect">مستطيل — Sheet 3 Q2a</option><option value="rect2">2 × مستطيل — Q2b</option><option value="stair">سلّمة (مثال)</option></select></label></div>
 <div class="sls"><div class="sl"><span>حدود</span><input type="range" id="bdK" min="1" max="4" step="1" data-bind="bd.k" aria-label="terms"><output id="bdKv"></output></div>
 <div class="sl"><span>t</span><input type="range" id="bdT" min="-1" max="8" step="0.1" data-bind="bd.t" aria-label="t"><output id="bdTv"></output></div></div>
 <svg id="bdSvg" class="plot"></svg><div class="bigf" id="bdEq" style="font-size:19px"></div><div class="eq" id="bdVal"></div>`,
 draw(){
  const B=S.bd,sh=SHAPES[B.shape],n=sh.terms.length;$('bdK').max=n;const k=clamp(+B.k,1,n);B.k=k;$('bdKv').textContent=k+'/'+n;
  const [t0,t1]=sh.rng;$('bdT').min=t0;$('bdT').max=t1;const tt=clamp(+B.t,t0,t1);$('bdTv').textContent=fmt(tt);
  const fs=sh.terms.map(termF),sum=t=>fs.slice(0,k).reduce((a,f)=>a+f(t),0),ts=[...Array(401)].map((_,i)=>t0+(t1-t0)*i/400);
  const vals=ts.map(sum),tv=fs.slice(0,k).flatMap(f=>ts.map(f)),lo=Math.min(-0.5,...vals,...tv.map(v=>Math.max(v,-4))),hi=Math.max(1.2,...vals,...tv.map(v=>Math.min(v,4)))+0.4;
  const svg=$('bdSvg'),w=setSvg(svg,300),F=frame(w,300,t0,t1,lo,hi,{yt:[1,2,Math.floor(lo)]});let s=F.s;
  fs.slice(0,k).forEach((f,i)=>s+=`<path d="${pathOf(ts.map(t=>[F.X(t),F.Y(clamp(f(t),lo,hi))]))}" fill="none" stroke="var(${TCOL[i]})" stroke-width="1.8" stroke-dasharray="6 4"/>`);
  s+=`<path d="${pathOf(ts.map((t,i)=>[F.X(t),F.Y(vals[i])]))}" fill="none" stroke="var(--y)" stroke-width="3.6"/><line x1="${F.X(tt)}" x2="${F.X(tt)}" y1="14" y2="276" class="gd" style="stroke:var(--ink)"/><circle cx="${F.X(tt)}" cy="${F.Y(sum(tt))}" r="6.5" fill="var(--y)"/>`;
  svg.innerHTML=s;
  $('bdEq').innerHTML=tex(`${sh.l}=`+sh.terms.slice(0,k).map((tm,i)=>`\\htmlStyle{color:var(${TCOL[i]})}{${termTex(tm,!i)}}`).join(''),1);
  $('bdVal').innerHTML=`t = ${fmt(tt)}:  `+sh.terms.slice(0,k).map((tm,i)=>`<span style="color:var(${TCOL[i]})">${fmt(fs[i](tt))}</span>`).join(' + ')+` = <b class="cy">${fmt(sum(tt))}</b>`;
 }};

/* ---------- T2: DT convolution ---------- */
const CV_PRE=[['1, 3, 0, 2',-1,'2, 1, 1',0,'conv','Sheet 5 Q6'],['1, 2, 3',0,'1, 2',0,'conv','مشروع Q1'],['1, 1, 1',0,'1, 1, 1',0,'conv','Sheet 3 Q6'],['2, 2, 2, 2',0,'1, 1, 1, 1',-1,'conv','Sheet 5 Q7'],['3, -1, 2, 1',0,'2, 1',0,'conv','Sheet 5 Q1'],['3, -1, 2, 1',0,'2, 1',0,'corr','Sheet 5 Q1 (CNN)'],['2, 1, 0, 3, 1, 2, 0',0,'1, 0, -1',0,'corr','مشروع Q1 (CNN)']];
let cvTimer=0;
function cvData(){const c=S.cv,x=nums(c.x),h=nums(c.h),corr=c.mode==='corr',sx=corr?0:Math.round(+c.sx||0),sh=corr?0:Math.round(+c.sh||0);const ok=x.length&&h.length&&(!corr||h.length<=x.length);return{x,h,corr,sx,sh,ok,y:ok?(corr?corrValid(x,h):convFull(x,h)):[]}}
V.conv={html:`<h4>اقلب وزحلق بنفسك</h4><p class="hint">العمود البرتقالي هو مكان الكيرنل دلوقتي. الصف البنفسجي هو حاصل الضرب، ومجموعه بيبقى نقطة الخرج الوردي.</p>
 <div class="ctl"><label class="grow">x[n]<input type="text" id="cvX" data-bind="cv.x" inputmode="decimal"></label><label>البداية (n)<input type="number" id="cvSx" data-bind="cv.sx" step="1"></label>
 <label class="grow">h[n]<input type="text" id="cvH" data-bind="cv.h" inputmode="decimal"></label><label>البداية (n)<input type="number" id="cvSh" data-bind="cv.sh" step="1"></label></div>
 <div class="chips" id="cvPre"></div>
 <div class="ctl"><div class="seg" id="cvMode"><button type="button" data-mode="conv">Convolution (بنقلب h)</button><button type="button" data-mode="corr">CNN cross-correlation (من غير قلب)</button></div></div>
 <svg id="cvSvg" class="plot"></svg>
 <div class="sl"><span>n</span><input type="range" id="cvN" min="0" max="3" step="1" data-bind="cv.i" aria-label="n"><output id="cvNv"></output></div>
 <div class="ctl" style="margin-top:8px"><button class="btn" type="button" id="cvPrev">السابق</button><button class="btn main" type="button" id="cvPlay">تشغيل</button><button class="btn" type="button" id="cvNext">التالي</button></div>
 <div class="eq" id="cvEq"></div><div class="read" id="cvRead"></div>`,
 draw(){
  $('cvPre').innerHTML=CV_PRE.map((p,i)=>`<button type="button" data-cvp="${i}">${p[5]}</button>`).join('');
  document.querySelectorAll('#cvMode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===S.cv.mode));
  $('cvSx').disabled=$('cvSh').disabled=S.cv.mode==='corr';
  const svg=$('cvSvg'),{x,h,corr,sx,sh,ok,y}=cvData();
  if(!ok){setSvg(svg,60);svg.innerHTML=`<text x="10" y="36">${ar('اكتب أرقام في x و h (وفي وضع الـ CNN الكيرنل ميبقاش أطول من x)')}</text>`;$('cvEq').textContent='';$('cvRead').innerHTML='';return}
  const N=y.length,i=clamp(S.cv.i|0,0,N-1);S.cv.i=i;$('cvN').max=N-1;$('cvN').value=i;
  const n0=corr?0:sx+sh,n=n0+i;$('cvNv').textContent=n;
  const kp=h.map((v,j)=>({p:corr?i+j:n-(sh+j),v,j})),inX=p=>p>=sx&&p<sx+x.length,xv=p=>x[p-sx];
  const xmin=corr?0:Math.min(sx-h.length+1,n0),xmax=corr?x.length-1:Math.max(sx+x.length+h.length-2,n0+N-1);
  const prods=kp.filter(q=>inX(q.p)).map(q=>({p:q.p,v:xv(q.p)*q.v,on:1}));
  stems(svg,xmin,xmax,[
   {label:'x[k]',cls:'sx',pts:x.map((v,p)=>({p:p+sx,v,on:kp.some(q=>q.p===p+sx)}))},
   {label:corr?`w[k−${i}]`:`h[${n}−k]`,cls:'sh',pts:kp.map(q=>({p:q.p,v:q.v,dim:!inX(q.p)}))},
   {label:'x·h',cls:'sp',pts:prods.length?prods:[{p:n,v:0}]},
   {label:'y[n]',cls:'sy',pts:y.map((v,j)=>({p:n0+j,v,on:j===i,dim:j>i}))}],
   {LH:94,under:(X,cw,LH)=>kp.map(q=>`<rect x="${X(q.p)-cw/2+2}" y="4" width="${cw-4}" height="${3*LH-4}" rx="7" fill="var(--h)" fill-opacity="${inX(q.p)?.1:.04}"/>`).join('')+`<rect x="${X(n)-cw/2+2}" y="${3*LH+4}" width="${cw-4}" height="${LH-8}" rx="7" fill="var(--y)" fill-opacity=".14"/>`});
  const terms=kp.filter(q=>inX(q.p)).sort((a,b)=>a.p-b.p),hn=corr?'w':'h',hi=q=>corr?q.j:n-q.p;
  $('cvEq').innerHTML=`<span class="cy">y[${n}]</span> = `+terms.map(q=>`<span class="cx">x[${q.p}]</span>·<span class="ch">${hn}[${hi(q)}]</span>`).join(' + ')+`<br><span class="cy">y[${n}]</span> = `+terms.map(q=>`<span class="cx">${fmt(xv(q.p))}</span>·<span class="ch">${fmt(q.v)}</span>`).join(' + ')+' = '+terms.map(q=>`<span class="cp">${fmt(xv(q.p)*q.v)}</span>`).join(' + ')+` = <b class="cy">${fmt(y[i])}</b>`;
  const sx_=x.reduce((a,b)=>a+b,0),shh=h.reduce((a,b)=>a+b,0);
  $('cvRead').innerHTML=`<span>الخرج من n = ${n0} لـ ${n0+N-1}<b class="cy">[${y.map(fmt).join(', ')}]</b></span><span>الطول<b>${corr?`${x.length} − ${h.length} + 1 = ${N}`:`${x.length} + ${h.length} − 1 = ${N}`}</b></span>${corr?'':`<span>Sum rule<b>${fmt(y.reduce((a,b)=>a+b,0))} = ${fmt(sx_)} × ${fmt(shh)}</b></span>`}`;
  $('cvPlay').textContent=cvTimer?'إيقاف':'تشغيل';
 }};
function cvStop(){clearInterval(cvTimer);cvTimer=0}
function cvPlay(){if(cvTimer){cvStop();V.conv.draw();return}const N=cvData().y.length;if(!N)return;if(S.cv.i>=N-1)S.cv.i=0;cvTimer=setInterval(()=>{const n=cvData().y.length;if(S.cv.i>=n-1||!$('cvSvg')){cvStop();if($('cvSvg'))V.conv.draw();return}S.cv.i++;V.conv.draw()},1100);V.conv.draw()}

/* ---------- T2: CT convolution (graphical) ---------- */
const rect=(a,b,A=1)=>t=>t>=a&&t<=b?A:0;
const tri=(A=1)=>t=>t<0||t>2?0:t<=1?A*t:A*(2-t);
const CT_PRE=[
 {n:'Sheet 3 Q7: مستطيلين',x:rect(0,2),h:rect(0,3),xl:'x=1 على [0,2]',hl:'h=1 على [0,3]',tr:[-1,6],lo:-1,hi:6,reg:[[0,2,'t'],[2,3,'2'],[3,5,'5-t']]},
 {n:'Sheet 3 Q9: مستطيل × ramp',x:rect(0,1,2),h:t=>t<0?0:t,xl:'x=2 على [0,1]',hl:'h=r(t)',tr:[-1,4],lo:-1,hi:5,reg:[[0,1,'t^2'],[1,Infinity,'2t-1']]},
 {n:'Sheet 5 Q8: مستطيل × مثلث',x:rect(0,2,2),h:tri(1),xl:'x=2 على [0,2]',hl:'h مثلث قمته 1',tr:[-1,5],lo:-1,hi:5,reg:[[0,1,'t^2'],[1,2,'2-(2-t)^2'],[2,3,'2-(t-2)^2'],[3,4,'(4-t)^2']]},
 {n:'Step response (مشروع Q4)',x:t=>t<0?0:1,h:t=>t<0?0:Math.exp(-2*t),xl:'x=u(t)',hl:'h=e^(−2t)u(t)',tr:[-1,4],lo:-1,hi:6,reg:[[0,Infinity,'\\frac{1-e^{-2t}}{2}']]},
 {n:'Sheet 5 Q9: echo',x:tri(2),imp:[[0,1],[1,0.5],[2,0.25]],xl:'x مثلث قمته 2',hl:'h=δ(t)+0.5δ(t−1)+0.25δ(t−2)',tr:[-1,5],reg:[[0,1,'2t'],[1,2,'3-t'],[2,4,'2-\\tfrac{t}{2}']]}];
let ctCache={};
function ctY(P,t){if(P.imp)return P.imp.reduce((a,[t0,w])=>a+w*P.x(t-t0),0);const n=1400,d=(P.hi-P.lo)/n;let s=0;for(let k=0;k<=n;k++){const tau=P.lo+k*d;s+=(k===0||k===n?.5:1)*P.x(tau)*P.h(t-tau)}return s*d}
V.ctc={html:`<h4>زحلق h وشوف المساحة</h4><p class="hint">فوق: $\\cx{x(\\tau)}$ و $\\ch{h(t-\\tau)}$ على محور $\\tau$، والمساحة البنفسجي هي حاصل الضرب. تحت: كل مساحة بتبقى نقطة على $\\cy{y(t)}$.</p>
 <div class="chips" id="ctPre"></div>
 <div class="sl"><span>t</span><input type="range" id="ctT" min="-1" max="6" step="0.02" data-bind="ct.t" aria-label="t"><output id="ctTv"></output></div>
 <svg id="ctTop" class="plot"></svg><svg id="ctBot" class="plot"></svg><div class="read" id="ctRead"></div>`,
 draw(){
  const P=CT_PRE[S.ct.pre]||CT_PRE[0],[t0,t1]=P.tr,tt=clamp(+S.ct.t,t0,t1);S.ct.t=tt;
  $('ctPre').innerHTML=CT_PRE.map((p,i)=>`<button type="button" data-ctp="${i}" ${i===S.ct.pre?'style="border-color:var(--h);color:var(--h)"':''}>${p.n}</button>`).join('');
  const sl=$('ctT');sl.min=t0;sl.max=t1;sl.value=tt;$('ctTv').textContent=fmt(tt);
  if(!ctCache[S.ct.pre]){const ts=[...Array(281)].map((_,k)=>t0+(t1-t0)*k/280);ctCache[S.ct.pre]={ts,ys:ts.map(t=>ctY(P,t))}}
  const {ts,ys}=ctCache[S.ct.pre];
  const top=$('ctTop'),w=setSvg(top,230),taus=[...Array(601)].map((_,k)=>t0-1+(t1-t0+2)*k/600);
  const hv=tau=>P.imp?0:P.h(tt-tau),xmax=Math.max(1,...taus.map(P.x)),hmax=P.imp?1:Math.max(1,...taus.map(t=>Math.min(P.h(t-0)||0,8)),...taus.map(hv));
  const top_=Math.min(Math.max(xmax,hmax),6)*1.15,F=frame(w,230,t0-1,t1+1,-0.2,top_,{yt:[1,Math.round(top_*0.85)]});let s=F.s;
  if(!P.imp)s+=`<path d="${pathOf([[F.X(taus[0]),F.Y(0)],...taus.map(t=>[F.X(t),F.Y(Math.min(P.x(t)*hv(t),top_))]),[F.X(taus[600]),F.Y(0)]])}Z" fill="var(--p)" fill-opacity=".45"/>`;
  s+=`<path d="${pathOf(taus.map(t=>[F.X(t),F.Y(Math.min(P.x(t),top_))]))}" fill="none" stroke="var(--x)" stroke-width="2.8"/>`;
  if(P.imp)P.imp.forEach(([d,wt])=>{const tau=tt-d;if(tau>=t0-1&&tau<=t1+1){s+=arrow(F.X(tau),F.Y(0),F.X(tau),F.Y(wt*Math.min(top_*0.8,2)),'sh',2.5);const xv=P.x(tau);if(xv)s+=`<circle cx="${F.X(tau)}" cy="${F.Y(xv)}" r="6" fill="var(--p)"/>`}});
  else s+=`<path d="${pathOf(taus.map(t=>[F.X(t),F.Y(Math.min(hv(t),top_))]))}" fill="none" stroke="var(--h)" stroke-width="2.8"/>`;
  s+=`<text x="46" y="22" class="lb cx">${ar(P.xl)}</text><text x="46" y="42" class="lb ch">${ar(P.hl+'، مقلوبة ومزحلقة لـ t')}</text><text x="${w-14}" y="200" style="text-anchor:end">τ</text>`;
  top.innerHTML=s;
  const bot=$('ctBot'),w2=setSvg(bot,220),ym=Math.max(1,...ys)*1.15,G=frame(w2,220,t0-1,t1+1,-0.1,ym,{yt:[Math.round(ym*0.85*10)/10]});let b=G.s;
  b+=`<path d="${pathOf(ts.map((t,k)=>[G.X(t),G.Y(ys[k])]))}" fill="none" stroke="var(--y)" stroke-opacity=".25" stroke-width="3"/>`;
  const upto=ts.map((t,k)=>[t,ys[k]]).filter(p=>p[0]<=tt);if(upto.length>1)b+=`<path d="${pathOf(upto.map(p=>[G.X(p[0]),G.Y(p[1])]))}" fill="none" stroke="var(--y)" stroke-width="3.6"/>`;
  const yt=ctY(P,tt);b+=`<circle cx="${G.X(tt)}" cy="${G.Y(yt)}" r="7" fill="var(--y)"/><text x="46" y="22" class="lb cy">y(t)</text><text x="${w2-14}" y="190" style="text-anchor:end">t</text>`;
  bot.innerHTML=b;
  const rg=P.reg.find(r=>tt>=r[0]&&tt<=r[1]);
  $('ctRead').innerHTML=`<span>y(${fmt(tt)}) ${ar('= المساحة البنفسجي')}<b class="cy">${yt.toFixed(4)}</b></span><span>الـ regime الحالي<b class="tx">${rg?tex(`${fmt(rg[0])}\\le t${rg[1]===Infinity?'':`\\le ${fmt(rg[1])}`}:\\;\\; y=${rg[2]}`):'برّه التداخل ← y = 0'}</b></span>`;
 }};

/* ---------- T3: CT Fourier ---------- */
V.ft={html:`<h4>الزمن قصاد التردد</h4><p class="hint">غيّر عرض الـ pulse وشوف الـ spectrum بيعرض لما الـ pulse يضيق. وحرّك ω عشان تقرا القيمة عند أي تردد.</p>
 <div class="ctl"><div class="seg" id="ftKind"><button type="button" data-ftk="exp">e^(−at)u(t)</button><button type="button" data-ftk="rect">Pulse من 0 لـ T</button></div></div>
 <div class="sls"><div class="sl" id="ftAw"><span>a</span><input type="range" id="ftA" min="0.5" max="6" step="0.5" data-bind="ft.a" aria-label="a"><output id="ftAv"></output></div>
 <div class="sl" id="ftTw"><span>T</span><input type="range" id="ftTT" min="0.25" max="4" step="0.25" data-bind="ft.T" aria-label="T"><output id="ftTv"></output></div>
 <div class="sl"><span>ω</span><input type="range" id="ftW" min="-15" max="15" step="0.25" data-bind="ft.w" aria-label="omega"><output id="ftWv"></output></div></div>
 <div class="split"><svg id="ftTime" class="plot"></svg><svg id="ftSpec" class="plot"></svg></div><div class="read" id="ftRead"></div>`,
 draw(){
  const F_=S.ft,exp=F_.kind==='exp',a=+F_.a,T=+F_.T,w=+F_.w;
  document.querySelectorAll('#ftKind button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ftk===F_.kind));
  $('ftAw').style.display=exp?'':'none';$('ftTw').style.display=exp?'none':'';
  $('ftAv').textContent=fmt(a);$('ftTv').textContent=fmt(T);$('ftWv').textContent=fmt(w);
  const x=t=>exp?(t<0?0:Math.exp(-a*t)):(t>=0&&t<=T?1:0);
  const X=om=>{if(exp){const d=a*a+om*om;return[a/d,-om/d]}if(Math.abs(om)<1e-9)return[T,0];return[Math.sin(om*T)/om,-(1-Math.cos(om*T))/om]};
  const s1=$('ftTime'),w1=setSvg(s1,240),A=frame(w1,240,-1,5,-0.1,1.25,{yt:[1]});let s=A.s;
  const ts=[...Array(601)].map((_,k)=>-1+6*k/600);s+=`<path d="${pathOf(ts.map(t=>[A.X(t),A.Y(x(t))]))}" fill="none" stroke="var(--x)" stroke-width="3"/><text x="46" y="22" class="lb cx">x(t)</text>`;s1.innerHTML=s;
  const s2=$('ftSpec'),w2=setSvg(s2,240),om=[...Array(601)].map((_,k)=>-15+30*k/600),mg=om.map(o=>cabs(X(o))),mx=Math.max(...mg)*1.15,B=frame(w2,240,-15,15,-0.02*mx,mx,{xstep:5,yt:[]});let t2=B.s;
  t2+=`<path d="${pathOf(om.map((o,k)=>[B.X(o),B.Y(mg[k])]))}" fill="none" stroke="var(--y)" stroke-width="3"/>`;
  if(!exp){const z=2*PI/T;[z,-z].forEach(v=>{if(Math.abs(v)<=15)t2+=`<line class="gd" x1="${B.X(v)}" x2="${B.X(v)}" y1="14" y2="216" style="stroke:var(--h)"/>`});if(z<=15)t2+=`<text x="${B.X(z)+4}" y="30" class="ch" style="font-size:12px">2π/T</text>`}
  const Xw=X(w);t2+=`<line x1="${B.X(w)}" x2="${B.X(w)}" y1="14" y2="216" stroke="var(--ink)" stroke-width="1.2"/><circle cx="${B.X(w)}" cy="${B.Y(cabs(Xw))}" r="6.5" fill="var(--y)"/><text x="46" y="22" class="lb cy">|X(ω)|</text>`;s2.innerHTML=t2;
  const ang=cabs(Xw)>1e-9?Math.atan2(Xw[1],Xw[0])*180/PI:0;
  $('ftRead').innerHTML=`<span>X(${fmt(w)})<b class="cy">${cstr(Xw)}</b></span><span>|X|<b>${fmt(cabs(Xw))}</b></span><span>∠X<b>${fmt(ang)}°</b></span><span>X(0) = ${ar('المساحة')}<b>${fmt(exp?1/a:T)}</b></span>${exp?'':`<span>${ar('أول صفر')} 2π/T<b>${fmt(2*PI/T)}</b></span>`}`;
 }};

/* ---------- T3: DTFT ---------- */
const DT_PRE=[['1, 2, 1',0,'[1,2,1]'],['2, 1',0,'P4: {2,1}'],['1, 0, 0, 0, 1',-2,'P6: δ[n+2]+δ[n−2]'],[Array.from({length:25},(_,n)=>r3(0.8**n)).join(', '),0,'P5: 0.8ⁿu[n]'],['1, -1',0,'[1,−1]'],['1, 1, 1, 1',0,'[1,1,1,1]']];
const dtft=(x,s,w)=>x.reduce((z,v,k)=>{const n=s+k;return[z[0]+v*Math.cos(w*n),z[1]-v*Math.sin(w*n)]},[0,0]);
V.dtft={html:`<h4>الأسهم بتلف</h4><p class="hint">كل سهم أزرق هو $x[n]e^{-j\\Omega n}$، والأسهم ورا بعض. السهم الوردي من البداية للآخر هو $X$. حرّك $\\Omega$ وشوف طوله على المنحنى.</p>
 <div class="ctl"><label class="grow">x[n]<input type="text" id="dtX" data-bind="dt.x" inputmode="decimal"></label><label>البداية (n)<input type="number" id="dtS" data-bind="dt.s" step="1"></label></div>
 <div class="chips" id="dtPre"></div>
 <div class="sl"><span>Ω</span><input type="range" id="dtW" min="-3.14159" max="3.14159" step="0.01309" data-bind="dt.w" aria-label="Omega"><output id="dtWv"></output></div>
 <div class="chips" id="dtQuick"></div>
 <div class="split"><svg id="dtPh" class="plot"></svg><svg id="dtPlot" class="plot"></svg></div>
 <div class="eq" id="dtTerms"></div><div class="read" id="dtRead"></div>`,
 draw(){
  $('dtPre').innerHTML=DT_PRE.map((p,i)=>`<button type="button" data-dtp="${i}">${p[2]}</button>`).join('');
  $('dtQuick').innerHTML=[0,PI/4,PI/2,PI].map(w=>`<button type="button" data-dtw="${w}">Ω = ${piStr(w)}</button>`).join('');
  const x=nums(S.dt.x),s0=Math.round(+S.dt.s||0),w=+S.dt.w;$('dtWv').textContent=piStr(w);
  if(!x.length)return;
  const ph=$('dtPh'),Wd=setSvg(ph,300),H=300,R=Math.max(1e-9,x.reduce((a,v)=>a+Math.abs(v),0)),sc=(Math.min(Wd,H)/2-26)/R,cx=Wd/2,cy=H/2;
  let s=`<circle cx="${cx}" cy="${cy}" r="${R*sc}" class="gd"/><line class="ax" x1="10" x2="${Wd-10}" y1="${cy}" y2="${cy}"/><line class="ax" x1="${cx}" x2="${cx}" y1="8" y2="${H-8}"/><text x="${Wd-26}" y="${cy-6}">Re</text><text x="${cx+6}" y="18">Im</text>`;
  let z=[0,0];x.forEach((v,k)=>{const n=s0+k,d=[v*Math.cos(w*n),-v*Math.sin(w*n)],a=[cx+z[0]*sc,cy-z[1]*sc];z=[z[0]+d[0],z[1]+d[1]];const b=[cx+z[0]*sc,cy-z[1]*sc];s+=arrow(a[0],a[1],b[0],b[1],'sx',x.length>8?2:3);if(x.length<=8&&Math.hypot(b[0]-a[0],b[1]-a[1])>16)s+=`<text class="vl" x="${(a[0]+b[0])/2+9}" y="${(a[1]+b[1])/2-7}" style="fill:var(--x)">n=${n}</text>`});
  s+=arrow(cx,cy,cx+z[0]*sc,cy-z[1]*sc,'sy',4.5);ph.innerHTML=s;
  const pl=$('dtPlot'),Wp=setSvg(pl,300),pad=40,X=v=>pad+(v+PI)/(2*PI)*(Wp-pad-10),ws=[...Array(241)].map((_,k)=>-PI+2*PI*k/240),Z=ws.map(v=>dtft(x,s0,v)),mx=Math.max(1e-9,...Z.map(cabs)),Y1=v=>18+(1-v/mx)*118,Y2=d=>190+(90-d)/180*76;
  let p=`<text x="${pad}" y="12" class="lb cy">|X|</text><line class="ax" x1="${pad}" x2="${Wp-10}" y1="${Y1(0)}" y2="${Y1(0)}"/><path d="${pathOf(ws.map((v,k)=>[X(v),Y1(cabs(Z[k]))]))}" fill="none" stroke="var(--y)" stroke-width="2.6"/><text x="${pad-6}" y="${Y1(mx)+4}" class="tk" style="text-anchor:end">${fmt(mx)}</text>`;
  p+=`<text x="${pad}" y="180" class="lb cx">∠X</text><line class="ax" x1="${pad}" x2="${Wp-10}" y1="${Y2(0)}" y2="${Y2(0)}"/><line class="gd" x1="${pad}" x2="${Wp-10}" y1="${Y2(180)}" y2="${Y2(180)}"/><line class="gd" x1="${pad}" x2="${Wp-10}" y1="${Y2(-180)}" y2="${Y2(-180)}"/><text x="${pad-4}" y="${Y2(180)+4}" class="tk" style="text-anchor:end">180°</text><text x="${pad-4}" y="${Y2(-180)+4}" class="tk" style="text-anchor:end">−180°</text>`;
  let seg=[],prev=null;const segs=[];Z.forEach((zz,k)=>{if(cabs(zz)<1e-6*mx){if(seg.length)segs.push(seg);seg=[];prev=null;return}const d=Math.atan2(zz[1],zz[0])*180/PI;if(prev!==null&&Math.abs(d-prev)>180){segs.push(seg);seg=[]}seg.push([X(ws[k]),Y2(d)]);prev=d});if(seg.length)segs.push(seg);
  segs.forEach(g=>{if(g.length>1)p+=`<path d="${pathOf(g)}" fill="none" stroke="var(--x)" stroke-width="2.6"/>`});
  [[-PI,'−π'],[-PI/2,'−π/2'],[0,'0'],[PI/2,'π/2'],[PI,'π']].forEach(([v,l])=>p+=`<text class="tk" x="${X(v)}" y="${298}">${l}</text>`);
  const Xw=dtft(x,s0,w),m=cabs(Xw),ang=m>1e-9?Math.atan2(Xw[1],Xw[0])*180/PI:0;
  p+=`<line x1="${X(w)}" x2="${X(w)}" y1="10" y2="282" stroke="var(--h)" stroke-width="2"/><circle cx="${X(w)}" cy="${Y1(m)}" r="6.5" fill="var(--y)"/>`;if(m>1e-9)p+=`<circle cx="${X(w)}" cy="${Y2(ang)}" r="6.5" fill="var(--x)"/>`;pl.innerHTML=p;
  $('dtTerms').innerHTML=x.length<=8?`X = `+x.map((v,k)=>{const n=s0+k,e=[Math.cos(w*n),-Math.sin(w*n)];return `<span class="cx">${fmt(v)}</span>·<span class="ch">(${cstr(e)})</span>`}).join(' + ')+` = <b class="cy">${cstr(Xw)}</b>`:`X = Σ ${x.length} ${ar('حد')} = <b class="cy">${cstr(Xw)}</b>`;
  $('dtRead').innerHTML=`<span>X<b class="cy">${cstr(Xw)}</b></span><span>|X|<b>${fmt(m)}</b></span><span>∠X${m>1e-9?`<b>${fmt(ang)}°</b>`:'<b class="tx">مش معرّفة (|X| = 0)</b>'}</span><span>X(e^j0) = Σx<b>${fmt(x.reduce((a,b)=>a+b,0))}</b></span>`;
 }};

/* ---------- T4: DAC ---------- */
const DAC_PRE=[['101100',0.25,'mA','Topic 4 Q1'],['11101',0.5,'V','مشروع Q3'],['1001',1,'V','Q3 weighted: 1001'],['0100010',0.04,'V','Q6: 7-bit']];
V.dac={html:`<h4>دوس على الـ bits</h4><p class="hint">تحت كل bit وزنه. الخرج = مجموع أوزان الـ bits اللي بـ 1.</p>
 <div class="ctl"><label>عدد الـ bits (N)<select id="dacN"></select></label><label>K (حجم الخطوة)<input type="number" id="dacK" step="0.01" min="0.001" data-bind="dac.K"></label><label>الوحدة<select id="dacU" data-bind="dac.unit"><option>V</option><option>mA</option></select></label></div>
 <div class="chips" id="dacPre"></div><div class="bits" id="dacBits"></div><div class="read" id="dacRead"></div><svg id="dacSvg" class="plot"></svg>`,
 draw(){
  const bits=S.dac.bits,N=bits.length,K=Math.max(+S.dac.K||0,1e-6),u=S.dac.unit,dec=parseInt(bits,2),V_=K*dec,FS=K*(2**N-1);
  $('dacPre').innerHTML=DAC_PRE.map((p,i)=>`<button type="button" data-dacp="${i}">${p[3]}</button>`).join('');
  $('dacN').innerHTML=[3,4,5,6,7,8,10].map(n=>`<option ${n===N?'selected':''}>${n}</option>`).join('');
  $('dacBits').innerHTML=[...bits].map((b,i)=>{const p=N-1-i;return `<div class="bit"><span>${2**p}K</span><button type="button" data-bit="${i}" aria-pressed="${b==='1'}" aria-label="bit ${p}">${b}</button><span>${b==='1'?fmt(K*2**p)+' '+u:'—'}</span></div>`}).join('');
  const on=[...bits].map((b,i)=>b==='1'?2**(N-1-i):0).filter(Boolean);
  $('dacRead').innerHTML=`<span>D (decimal)<b>${on.join(' + ')||0} = ${dec}</b></span><span>${ar('الخرج')} = ${fmt(K)} × ${dec}<b class="cy">${fmt(V_)} ${u}</b></span><span>F.S. = ${fmt(K)} × ${2**N-1}<b>${fmt(FS)} ${u}</b></span><span>Levels / steps<b>${2**N} / ${2**N-1}</b></span><span>% resolution<b>${fmt(100/(2**N-1))}%</b></span>`;
  const svg=$('dacSvg'),w=setSvg(svg,220),M=2**N,pl=56,X=c=>pl+c/M*(w-pl-12),Y=v=>196-v/(FS||1)*176;
  const pts=[];for(let c=0;c<M;c++)pts.push([X(c),Y(K*c)],[X(c+1),Y(K*c)]);
  let s=`<line class="ax" x1="${pl}" x2="${w-10}" y1="${Y(0)}" y2="${Y(0)}"/><line class="ax" x1="${pl}" x2="${pl}" y1="14" y2="${Y(0)}"/><path d="${pathOf(pts)}" fill="none" stroke="var(--x)" stroke-width="2"/>`;
  const px=X(dec+.5),py=Y(V_);s+=`<line class="gd" x1="${pl}" x2="${px}" y1="${py}" y2="${py}" style="stroke:var(--y)"/><line class="gd" x1="${px}" x2="${px}" y1="${py}" y2="${Y(0)}" style="stroke:var(--y)"/><circle cx="${px}" cy="${py}" r="6.5" fill="var(--y)"/>`;
  s+=`<text x="${pl-6}" y="${Y(FS)+4}" style="text-anchor:end" class="tk">${fmt(FS)}</text><text x="${w-12}" y="214" style="text-anchor:end">${ar('الكود من 0 لـ '+(M-1))}</text>`;svg.innerHTML=s;
 }};

/* ---------- T4: ADC ---------- */
let adcTimer=0;
const ADC_PRE=[[6.842,0.01,500000,0.05,10,'Topic 4 Q5'],[3.728,0.01,1000000,0,10,'مشروع Q3'],[0.186,0.01,250000,0,8,'Q9: 8-bit']];
const adcT=()=>{const A=S.adc,st=Math.max(+A.step||0,1e-6);return clamp(Math.ceil(Math.round((+A.VA+(+A.VT||0)/1000)/st*1e9)/1e9),0,2**A.N-1)};
V.adc={html:`<h4>شغّل الـ ADC وشوفه بيعد</h4><p class="hint">السلّم الأزرق هو جهد الـ DAC اللي جوه. الخط البرتقالي هو $V_A$. العد بيقف أول ما السلّم يوصل له.</p>
 <div class="chips" id="adcPre"></div>
 <div class="sl"><span>VA</span><input type="range" id="adcVA" min="0.01" max="10.23" step="0.001" data-bind="adc.VA" aria-label="VA"><output id="adcVAv"></output></div>
 <div class="ctl" style="margin-top:8px"><label>الخطوة (V)<input type="number" id="adcStep" step="0.01" min="0.001" data-bind="adc.step"></label><label><span>V<sub>T</sub> (mV)</span><input type="number" id="adcVT" step="0.01" min="0" data-bind="adc.VT"></label>
 <label>N<select id="adcN" data-bind="adc.N"><option value="8">8</option><option value="10">10</option></select></label>
 <label>Clock<select id="adcClk" data-bind="adc.clk"><option value="250000">250 kHz</option><option value="500000">500 kHz</option><option value="1000000">1 MHz</option></select></label>
 <button class="btn main" type="button" id="adcGo">ابدأ التحويل</button></div>
 <svg id="adcSvg" class="plot"></svg><div class="read" id="adcRead"></div>`,
 draw(){
  const A=S.adc,st=Math.max(+A.step||0,1e-6),VA=+A.VA,clk=+A.clk,N=+A.N,T=adcT(),k=clamp(A.k|0,0,T),Tc=1e6/clk;
  $('adcPre').innerHTML=ADC_PRE.map((p,i)=>`<button type="button" data-adcp="${i}">${p[5]}</button>`).join('');
  const sl=$('adcVA');sl.max=r3(st*(2**N-1));sl.value=VA;$('adcVAv').textContent=fmt(VA);
  const svg=$('adcSvg'),w=setSvg(svg,250),xm=Math.max(10,T*1.12),ym=Math.max(VA*1.25,st*4),pl=48,X=c=>pl+c/xm*(w-pl-12),Y=v=>222-v/ym*204;
  const pts=[[X(0),Y(0)]];for(let c=1;c<=k;c++)pts.push([X(c),Y(st*(c-1))],[X(c),Y(st*c)]);
  let s=`<line class="ax" x1="${pl}" x2="${w-10}" y1="${Y(0)}" y2="${Y(0)}"/><line class="ax" x1="${pl}" x2="${pl}" y1="14" y2="${Y(0)}"/><line x1="${pl}" x2="${w-10}" y1="${Y(VA)}" y2="${Y(VA)}" stroke="var(--h)" stroke-width="2.5" stroke-dasharray="7 5"/><text x="${w-12}" y="${Y(VA)-8}" style="text-anchor:end" class="ch lb">VA = ${fmt(VA)} V</text>`;
  s+=`<path d="${pathOf(pts)}" fill="none" stroke="var(--x)" stroke-width="2.5"/><circle cx="${X(k)}" cy="${Y(st*k)}" r="6.5" fill="var(--${k>=T?'y':'x'})"/><text x="${pl+8}" y="24">${ar('جهد الـ DAC اللي جوه VAX')}</text><text x="${w-12}" y="244" style="text-anchor:end">clock pulses → ${T}</text>`;svg.innerHTML=s;
  const done=k>=T;
  $('adcRead').innerHTML=`<span>${ar('العدّاد')} (${N} bits)<b class="cx">${k.toString(2).padStart(N,'0')}</b></span><span>Decimal<b>${k}</b></span><span>VAX<b>${fmt(st*k)} V</b></span><span>${ar('الـ comparator')}<b class="tx ${done?'cy':''}">${done?'VAX ≥ VA + VT ← وقف':'لسه أقل ← كمّل عد'}</b></span><span>t<sub>C</sub> = ${k} × ${fmt(Tc)} µs<b>${fmt(k*Tc)} µs</b></span><span>t<sub>C(max)</sub><b>${fmt((2**N-1)*Tc)} µs</b></span><span>${ar('نفس النتيجة لو VA+VT بين')}<b>${fmt((T-1)*st)} – ${fmt(T*st)} V</b></span>`;
  $('adcGo').textContent=adcTimer?'إيقاف':'ابدأ التحويل';
 }};
function adcGo(){
 if(adcTimer){cancelAnimationFrame(adcTimer);adcTimer=0;V.adc.draw();return}
 const T=adcT();if(RM){S.adc.k=T;V.adc.draw();return}
 S.adc.k=0;const t0=performance.now(),dur=clamp(T*8,800,3500);
 const tick=now=>{if(!$('adcSvg')){adcTimer=0;return}S.adc.k=Math.min(T,Math.floor((now-t0)/dur*T));if(S.adc.k<T)adcTimer=requestAnimationFrame(tick);else adcTimer=0;V.adc.draw()};
 adcTimer=requestAnimationFrame(tick);
}

/* ---------- T5: Conv1D pipeline ---------- */
V.pipe={html:`<h4>من الدخل للـ pooling</h4><p class="hint">دوس على أي خانة في صف z تشوف الشباك بتاعها وحسابها. الخانات المتقطعة أصفار الـ padding.</p>
 <div class="ctl"><label class="grow">x<input type="text" id="ppX" data-bind="pp.x" inputmode="decimal"></label><label class="grow">w (الفلتر)<input type="text" id="ppW" data-bind="pp.w" inputmode="decimal"></label><label>b<input type="number" id="ppB" data-bind="pp.b" step="0.5"></label>
 <label>S<select id="ppS" data-bind="pp.S"><option>1</option><option>2</option><option>3</option></select></label><label>P<select id="ppP" data-bind="pp.P"><option>0</option><option>1</option><option>2</option></select></label></div>
 <div class="chips"><button type="button" data-ppp="0">Sheet 5 Q2</button><button type="button" data-ppp="1">Sheet 5 Q1 (valid)</button><button type="button" data-ppp="2">مشروع Q1</button></div>
 <div class="rows scroll" id="ppRows"></div><div class="eq" id="ppEq"></div>`,
 draw(){
  const P_=S.pp,x=nums(P_.x),w=nums(P_.w),b=+P_.b||0,St=+P_.S||1,Pd=+P_.P||0;
  if(!x.length||!w.length){$('ppRows').innerHTML='';return}
  const xp=Array(Pd).fill(null).concat(x,Array(Pd).fill(null)),K=w.length,Lout=xp.length>=K?Math.floor((xp.length-K)/St)+1:0;
  const z=[];for(let t=0;t<Lout;t++){let s=b;for(let i=0;i<K;i++)s+=(xp[t*St+i]??0)*w[i];z.push(s)}
  const o=clamp(P_.o|0,0,Math.max(0,Lout-1));P_.o=o;const rl=z.map(v=>Math.max(0,v)),mp=[],ap=[];for(let i=0;i+1<rl.length;i+=2){mp.push(Math.max(rl[i],rl[i+1]));ap.push((rl[i]+rl[i+1])/2)}
  const mz=Math.max(1e-9,...z.map(Math.abs)),mx=Math.max(1e-9,...x.map(Math.abs));
  const row=(lab,arr,f)=>`<div class="row"><span>${lab}</span><div class="grid" style="--n:${arr.length||1}">${arr.map(f).join('')}</div></div>`;
  const win=t=>t>=o*St&&t<o*St+K;
  $('ppRows').innerHTML=row('x (padded)',xp,(v,t)=>`<div class="cell${v===null?' pad':''}${Lout&&win(t)?' win':''}" style="${v===null?'':shade(v,mx)}">${v===null?0:fmt(v)}</div>`)
   +row('w',w,v=>`<div class="cell" style="${shade(v,Math.max(...w.map(Math.abs)))}">${fmt(v)}</div>`)
   +row('z = Σ x·w + b',z,(v,t)=>`<button type="button" class="cell${t===o?' sel':''}" data-ppo="${t}" style="${shade(v,mz)}">${fmt(v)}</button>`)
   +row('ReLU',rl,v=>`<div class="cell" style="${shade(v,mz)}">${fmt(v)}</div>`)
   +row('MaxPool(2,2)',mp,v=>`<div class="cell" style="${shade(v,mz)}">${fmt(v)}</div>`)
   +row('AvgPool(2,2)',ap,v=>`<div class="cell" style="${shade(v,mz)}">${fmt(v)}</div>`);
  const terms=w.map((wi,i)=>`<span class="cx">${fmt(xp[o*St+i]??0)}</span>·<span class="ch">${fmt(wi)}</span>`);
  $('ppEq').innerHTML=`L<sub>out</sub> = ⌊(${x.length} + ${2*Pd} − ${K}) / ${St}⌋ + 1 = <b>${Lout}</b>`+(Lout?`<br>z[${o}] = ${terms.join(' + ')}${b?` + <span class="cp">${fmt(b)}</span>`:''} = <b class="cy">${fmt(z[o])}</b>   ReLU → <b>${fmt(rl[o])}</b>`:'');
 }};
const PP_PRE=[['4, 1, -2, 3, 0, 2, -1, 5','1, 0, -2',0,1,0],['3, -1, 2, 1','2, 1',0,1,0],['2, 1, 0, 3, 1, 2, 0','1, 0, -1',0,1,0]];

/* ---------- T5: output length (padding / stride / dilation) ---------- */
const C1_PRE=[[7,3,1,1,1,'K=3 P=1 (same)'],[7,3,0,1,2,'K=3 D=2'],[12,3,1,2,1,'S=2'],[8,3,0,1,1,'valid']];
V.c1={html:`<hr><h4>الطول بيتحسب إزاي؟</h4><p class="hint">غيّر L و K و P و S و D، ودوس على خانة في الخرج تشوف بتبص على أنهي عينات.</p>
 <div class="sls"><div class="sl"><span>L</span><input type="range" id="c1L" min="3" max="16" data-bind="c1.L" aria-label="L"><output id="c1Lv"></output></div>
 <div class="sl"><span>K</span><input type="range" id="c1K" min="1" max="7" data-bind="c1.K" aria-label="K"><output id="c1Kv"></output></div>
 <div class="sl"><span>P</span><input type="range" id="c1P" min="0" max="3" data-bind="c1.P" aria-label="P"><output id="c1Pv"></output></div>
 <div class="sl"><span>S</span><input type="range" id="c1S" min="1" max="3" data-bind="c1.S" aria-label="S"><output id="c1Sv"></output></div>
 <div class="sl"><span>D</span><input type="range" id="c1D" min="1" max="3" data-bind="c1.D" aria-label="D"><output id="c1Dv"></output></div></div>
 <div class="chips" id="c1Pre"></div><svg id="c1Svg" class="plot"></svg><div class="eq" id="c1Eq"></div>`,
 draw(){
  const c=S.c1;['L','K','P','S','D'].forEach(k=>$('c1'+k+'v').textContent=c[k]);
  $('c1Pre').innerHTML=C1_PRE.map((p,i)=>`<button type="button" data-c1p="${i}">L=${p[0]}  ${p[5]}</button>`).join('');
  const eff=c.D*(c.K-1)+1,Lp=+c.L+2*c.P,N=Lp>=eff?Math.floor((Lp-eff)/c.S)+1:0,o=clamp(c.o|0,0,Math.max(0,N-1));c.o=o;
  const svg=$('c1Svg'),w=setSvg(svg,230),cs=Math.min(44,(w-16)/Math.max(Lp,N)),gap=3,inX=(w-Lp*cs)/2,outX=(w-N*cs)/2,y1=34,y2=160;
  const taps=N?[...Array(+c.K)].map((_,j)=>o*c.S+j*c.D):[];
  let s=`<text x="${inX}" y="${y1-10}" class="lb cx">${ar('الدخل (مع الـ padding)')}</text><text x="${outX}" y="${y2+cs+20}" class="lb cy">${ar('الخرج: N = '+N)}</text>`;
  taps.forEach(p=>s+=`<line x1="${inX+p*cs+cs/2}" y1="${y1+cs}" x2="${outX+o*cs+cs/2}" y2="${y2}" stroke="var(--h)" stroke-width="2"/>`);
  for(let p=0;p<Lp;p++){const pad=p<c.P||p>=+c.P+ +c.L,on=taps.includes(p);s+=`<rect x="${inX+p*cs+gap/2}" y="${y1}" width="${cs-gap}" height="${cs-gap}" rx="6" fill="${on?'var(--h)':pad?'none':'var(--card)'}" fill-opacity="${on?.3:1}" stroke="${on?'var(--h)':'var(--line)'}" stroke-width="${on?2.5:1.5}" ${pad?'stroke-dasharray="4 3"':''}/><text class="vl" x="${inX+p*cs+cs/2}" y="${y1+cs/2+4}" style="font-size:${Math.min(12,cs/2.4)}px;fill:${pad?'var(--mut)':'var(--ink)'}">${pad?'0':'x'+(p-c.P)}</text>`}
  for(let q=0;q<N;q++)s+=`<g data-c1o="${q}" style="cursor:pointer"><rect x="${outX+q*cs+gap/2}" y="${y2}" width="${cs-gap}" height="${cs-gap}" rx="6" fill="${q===o?'var(--y)':'var(--card)'}" stroke="${q===o?'var(--y)':'var(--line)'}" stroke-width="1.5"/><text class="vl" x="${outX+q*cs+cs/2}" y="${y2+cs/2+4}" style="font-size:${Math.min(12,cs/2.4)}px;${q===o?'fill:#0b1016':''}">y${q}</text></g>`;
  if(!N)s+=`<text x="${w/2}" y="${y2+20}" class="vl">${ar('الفلتر أطول من الدخل، فمفيش خرج')}</text>`;svg.innerHTML=s;
  $('c1Eq').innerHTML=`L<sub>out</sub> = ⌊(L + 2P − D(K−1) − 1) / S⌋ + 1 = ⌊(${c.L} + ${2*c.P} − ${c.D*(c.K-1)} − 1) / ${c.S}⌋ + 1 = ⌊${Lp-eff} / ${c.S}⌋ + 1 = <b class="cy">${N}</b>`+(N?`<br><span class="cy">y${o}</span> ← ${taps.map(p=>p<c.P||p>=+c.P+ +c.L?'0':'x'+(p-c.P)).join(', ')}`:'');
 }};

/* ---------- T5: receptive field ---------- */
const RF_PRE=[['مشروع Q4',[{t:'conv',K:5,S:1,D:1},{t:'conv',K:5,S:1,D:1}],2000],['Sheet 5 Q5',[{t:'conv',K:5,S:1,D:1},{t:'pool',K:2,S:2,D:1},{t:'conv',K:3,S:1,D:1}],4000],['Q5 + dilation 16',[{t:'conv',K:5,S:1,D:1},{t:'pool',K:2,S:2,D:1},{t:'conv',K:3,S:1,D:16}],4000],['3 × K=3',[{t:'conv',K:3,S:1,D:1},{t:'conv',K:3,S:1,D:1},{t:'conv',K:3,S:1,D:1}],1000]];
V.rf={html:`<h4>تتبّع R و J طبقة طبقة</h4><p class="hint">كل شريط هو الـ receptive field بعد الطبقة دي. لاحظ إن بعد الـ pooling الـ J بيتضاعف فالشرايط بتكبر أسرع.</p>
 <div class="chips" id="rfPre"></div><div id="rfL"></div>
 <div class="ctl"><button class="btn" type="button" id="rfAddC">+ Conv</button><button class="btn" type="button" id="rfAddP">+ Pool</button><label><span>f<sub>s</sub> (Hz)</span><input type="number" id="rfFs" min="1" step="100" data-bind="rf.fs"></label></div>
 <div class="bars" id="rfBars"></div><div class="read" id="rfRead"></div>`,
 draw(){
  const ls=S.rf.layers,fs=Math.max(+S.rf.fs||1,1);
  $('rfPre').innerHTML=RF_PRE.map((p,i)=>`<button type="button" data-rfp="${i}">${p[0]}</button>`).join('');
  $('rfL').innerHTML=ls.map((l,i)=>`<div class="lyr"><b style="min-width:4.5em">${i+1}. ${l.t==='conv'?'Conv':'Pool'}</b><label>K<input type="number" min="1" value="${l.K}" data-rfl="${i}" data-f="K"></label><label>S<input type="number" min="1" value="${l.S}" data-rfl="${i}" data-f="S"></label>${l.t==='conv'?`<label>D<input type="number" min="1" value="${l.D}" data-rfl="${i}" data-f="D"></label>`:''}<button class="x" type="button" data-rfx="${i}" aria-label="حذف">×</button></div>`).join('');
  let R=1,J=1;const rows=[{n:'الدخل',R,J,f:''}];
  ls.forEach((l,i)=>{const d=l.t==='conv'?l.D:1,add=(l.K-1)*d*J;rows.push({n:`${i+1}. ${l.t==='conv'?'Conv':'Pool'} K=${l.K}${d>1?' D='+d:''}${l.S>1?' S='+l.S:''}`,f:`${R} + ${l.K-1}·${d>1?d+'·':''}${J}`,R:R+add,J:J*l.S});R+=add;J*=l.S});
  const mx=Math.max(...rows.map(r=>r.R));
  $('rfBars').innerHTML=rows.map(r=>`<div class="bar"><span>${r.n}</span><i style="width:${Math.max(4,r.R/mx*100)}%"><b>R=${r.R}  J=${r.J}</b></i></div>`).join('');
  $('rfRead').innerHTML=`<span>R<b class="cy">${R} ${ar('عينة')}</b></span><span>${ar('الزمن')} = (${R} − 1) / ${fs}<b class="cy">${fmt((R-1)/fs*1000)} ms</b></span>`;
 }};

/* ---------- T5: params & MACs ---------- */
const PM_PRE=[['Sheet 5 Q3','1d',2,2,3,5,0,0,1],['Industrial','1d',3,8,9,10,0,0,1],['مشروع Q7 (2D)','2d',3,10,3,0,4,0,1],['Sheet 5 Q4c','2d',3,12,3,0,64,1,1]];
V.params={html:`<hr><h4>حاسبة الـ params والـ MACs</h4>
 <div class="ctl"><div class="seg" id="pmDim"><button type="button" data-pmd="1d">Conv1D</button><button type="button" data-pmd="2d">Conv2D</button></div></div>
 <div class="chips" id="pmPre"></div>
 <div class="ctl"><label><span>C<sub>in</sub></span><input type="number" id="pmCin" min="1" data-bind="pm.cin"></label><label><span>C<sub>out</sub></span><input type="number" id="pmCout" min="1" data-bind="pm.cout"></label><label>K<input type="number" id="pmK" min="1" data-bind="pm.K"></label>
 <label id="pmLw">L<input type="number" id="pmL" min="1" data-bind="pm.L"></label><label id="pmHw">H = W<input type="number" id="pmH" min="1" data-bind="pm.H"></label><label>P<input type="number" id="pmP" min="0" data-bind="pm.P"></label><label>S<input type="number" id="pmS" min="1" data-bind="pm.S"></label></div>
 <div class="eq" id="pmEq"></div>`,
 draw(){
  const p=S.pm,d1=p.dim==='1d',ci=Math.max(1,p.cin|0),co=Math.max(1,p.cout|0),K=Math.max(1,p.K|0),P=Math.max(0,p.P|0),St=Math.max(1,p.S|0);
  document.querySelectorAll('#pmDim button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pmd===p.dim));
  $('pmPre').innerHTML=PM_PRE.map((q,i)=>`<button type="button" data-pmp="${i}">${q[0]}</button>`).join('');
  $('pmLw').style.display=d1?'':'none';$('pmHw').style.display=d1?'none':'';
  const kk=d1?K:K*K,wts=co*ci*kk,par=wts+co,L=d1?Math.max(1,p.L|0):Math.max(1,p.H|0),Lo=Math.max(0,Math.floor((L+2*P-K)/St)+1),pos=d1?Lo:Lo*Lo,macs=co*pos*ci*kk;
  $('pmEq').innerHTML=`Params = C_out(C_in·${d1?'K':'K·K'} + 1) = ${co}(${ci}·${kk} + 1) = ${wts} + ${co} = <b class="cy">${par}</b><br>${d1?'L':'H'}_out = ⌊(${L} + ${2*P} − ${K}) / ${St}⌋ + 1 = <b>${Lo}</b>${d1?'':`  →  ${Lo}×${Lo} = ${pos}`}<br>MACs = C_out · ${d1?'L_out':'H_out·W_out'} · C_in · ${d1?'K':'K²'} = ${co} · ${pos} · ${ci} · ${kk} = <b class="cy">${macs.toLocaleString('en')}</b>`;
 }};

/* ---------- T5: Conv2D ---------- */
const K2={L4:[[0,1,0],[1,-4,1],[0,1,0]],L8:[[1,1,1],[1,-8,1],[1,1,1]],v:[[1,0,-1],[1,0,-1],[1,0,-1]],sob:[[-1,0,1],[-2,0,2],[-1,0,1]],h:[[1,1,1],[0,0,0],[-1,-1,-1]],id:[[0,0,0],[0,1,0],[0,0,0]]};
const C2_IMG=[['مشروع Q7',()=>PDFIMG.map(r=>r.slice()),'v'],['Sheet 5 Q4',()=>SHEETI.map(r=>r.slice()),'v'],['Impulse 5×5',()=>imp(5),'L4'],['[0 1 0; 1 5 1; 0 1 0]',()=>[[0,1,0],[1,5,1],[0,1,0]],'L4'],['Flat 7',()=>[[7,7,7],[7,7,7],[7,7,7]],'L8'],['حافة 7×7',()=>Array.from({length:7},()=>Array.from({length:7},(_,c)=>c>=3?9:0)),'L4'],['مربع 7×7',()=>Array.from({length:7},(_,r)=>Array.from({length:7},(_,c)=>r>=2&&r<=4&&c>=2&&c<=4?9:0)),'L8']];
const CYC=[0,1,3,5,9];
V.c2={html:`<h4>زحلق الكيرنل على الصورة</h4><p class="hint">دوس على خانات الصورة تغيّر قيمتها، ودوس على أي خانة في الخرج تشوف الشباك بتاعها. الوردي موجب والأزرق سالب.</p>
 <div class="ctl"><label>الكيرنل<select id="c2K" data-bind="c2.ker"><option value="L4">Laplacian L4</option><option value="L8">Laplacian L8</option><option value="v">حافة رأسية (شمال − يمين)</option><option value="sob">Sobel x</option><option value="h">حافة أفقية</option><option value="id">Identity</option></select></label>
 <label>Stride<select id="c2S" data-bind="c2.S"><option value="1">1</option><option value="2">2</option></select></label>
 <div class="sl" style="flex:1 1 220px"><span>b</span><input type="range" id="c2B" min="-5" max="5" step="1" data-bind="c2.b" aria-label="bias"><output id="c2Bv"></output></div></div>
 <div class="chips" id="c2Pre"></div><div class="grids" id="c2G"></div><div class="eq" id="c2Eq"></div><div class="read" id="c2Read"></div>`,
 draw(){
  const C=S.c2,k=K2[C.ker],b=+C.b||0,st=+C.S||1,img=C.img,H=img.length;$('c2Bv').textContent=b;
  $('c2Pre').innerHTML=C2_IMG.map((p,i)=>`<button type="button" data-c2p="${i}">${p[0]}</button>`).join('');
  const z=conv2(img,k,st,b);if(!z.length||!z[0].length){$('c2G').innerHTML=grid(img,{id:'c2I',img:1,max:9,click:1,label:'الصورة'});$('c2Eq').textContent='';return}
  const out=z.map(r=>r.map(v=>Math.max(0,v))),o=[clamp(C.o[0],0,z.length-1),clamp(C.o[1],0,z[0].length-1)];C.o=o;const win=[o[0]*st,o[1]*st],mz=maxAbs(z),mi=Math.max(1,...img.flat());
  $('c2G').innerHTML=grid(img,{id:'c2I',img:1,max:mi,click:1,win,label:`الصورة ${H}×${img[0].length}`})+grid(k,{id:'c2Kg',max:maxAbs(k),label:'الكيرنل'})+grid(z,{id:'c2Z',max:mz,click:1,sel:o,label:`O قبل الـ ReLU (${z.length}×${z[0].length})`})+grid(out,{id:'c2O',max:mz,click:1,sel:o,label:'بعد الـ ReLU'});
  const terms=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++){const v=img[win[0]+i][win[1]+j];if(v&&k[i][j])terms.push(`<span class="cx">${v}</span>×<span class="ch">(${fmt(k[i][j])})</span>`)}
  const zv=z[o[0]][o[1]];
  $('c2Eq').innerHTML=`O[${o[0]}][${o[1]}] = ${terms.join(' + ')||'0'}${b?` <span class="cp">${b<0?'− '+(-b):'+ '+b}</span>`:''} = <b class="cy">${fmt(zv)}</b>   ReLU → <b>${fmt(Math.max(0,zv))}</b>`;
  $('c2Read').innerHTML=`<span>${ar('حجم الخرج')} = ⌊(${H} − 3)/${st}⌋ + 1<b>${z.length} × ${z[0].length}</b></span><span>Σ|O|<b>${fmt(z.flat().reduce((a,v)=>a+Math.abs(v-b),0))}</b></span>`;
 }};

/* ======================================================================
   PAGES
   ====================================================================== */
let heroRAF=0;
function drawHero(ph){
 const svg=$('heroSvg');if(!svg)return;const N=13,bx=250,bw=100,y0=150,A=55,dx=(bx-30)/N;let s='';
 const sig=n=>Math.sin(.55*(n+ph))+.55*Math.sin(2.3*(n+ph)+1),xs=[];for(let n=0;n<N+2;n++)xs.push(sig(n));const ys=xs.slice(0,N).map((_,n)=>(xs[n]+xs[n+1]+xs[n+2])/3);
 s+=`<line x1="10" x2="${bx-10}" y1="${y0}" y2="${y0}" stroke="#2c4152"/><line x1="${bx+bw+10}" x2="590" y1="${y0}" y2="${y0}" stroke="#2c4152"/>`;
 xs.slice(0,N).forEach((v,n)=>{const px=20+n*dx,py=y0-v*A;s+=`<line x1="${px}" x2="${px}" y1="${y0}" y2="${py}" stroke="var(--x)" stroke-width="3"/><circle cx="${px}" cy="${py}" r="4.5" fill="var(--x)"/>`});
 ys.forEach((v,n)=>{const px=bx+bw+20+n*dx,py=y0-v*A;s+=`<line x1="${px}" x2="${px}" y1="${y0}" y2="${py}" stroke="var(--y)" stroke-width="3"/><circle cx="${px}" cy="${py}" r="4.5" fill="var(--y)"/>`});
 s+=`<rect x="${bx}" y="${y0-60}" width="${bw}" height="120" rx="14" fill="#0e1a24" stroke="var(--h)" stroke-width="2.5"/><text x="${bx+bw/2}" y="${y0+9}" text-anchor="middle" style="font:500 26px 'IBM Plex Mono',monospace;fill:var(--h)">h[n]</text>`;
 s+=`<text x="20" y="44" style="font:500 22px 'IBM Plex Mono',monospace;fill:var(--x)">x[n]</text><text x="${bx+bw+20}" y="44" style="font:500 22px 'IBM Plex Mono',monospace;fill:var(--y)">y[n]</text><text x="${bx+bw/2}" y="${y0+96}" text-anchor="middle" style="font:500 14px 'IBM Plex Mono',monospace;fill:var(--mut)">h = [1/3, 1/3, 1/3]</text>`;
 svg.innerHTML=s;
}
function heroLoop(ts){drawHero(ts/900);heroRAF=view==='home'?requestAnimationFrame(heroLoop):0}
const lessonScore=id=>{const q=prog(id).q,n=LESSONS[id].quiz.length,c=Object.values(q).filter(Boolean).length;return{c,n}};
function homePage(){
 return `<div class="page"><div class="hero"><div>
  <h1>مادة السيجنالز، معادلة معادلة وبالرسم</h1>
  <p>موقع مذاكرة للفاينال. في كل درس الشرح على اليمين خطوة بخطوة، والرسمة على الشمال بتتحرك معاه. وبعدها حل مسائل الشيتات زي السبورة، وفي الآخر تختبر نفسك.</p>
  <p>الشاشة اللي جنبك هي المادة كلها في سطر: إشارة <b class="cx">x[n]</b> داخلة على system اسمه <b class="ch">h[n]</b> وطالعة <b class="cy">y[n]</b>. الـ system هنا بياخد متوسط كل 3 عينات، فالإشارة بتطلع أنعم.</p>
  <div class="cta"><a class="btn main" href="#transform">ابدأ من الأول</a><a class="btn" href="#exam">امتحان تجريبي</a><a class="btn" href="#laws">ورقة القوانين</a></div>
 </div><div class="scope"><svg id="heroSvg" class="plot" viewBox="0 0 600 300" role="img" aria-label="x[n] داخلة على h[n] وطالعة y[n]"></svg></div></div>
 <section class="part"><h3>المادة في 5 Topics</h3><p class="intro">نفس تقسيم محاضرات الدكتور. العلامة الخضرا جنب الدرس هي عدد الأسئلة اللي جاوبتها صح فيه، ومتسجلة على جهازك.</p>
 <div class="topics">${TOPICS.map(t=>`<div class="tcard"><span class="num">${t.n}</span><h4>${t.title}</h4><ul>${t.lessons.map(id=>{const{c,n}=lessonScore(id);return `<li><a href="#${id}">${LESSONS[id].nav}${c?`<i>${c}/${n}</i>`:''}</a></li>`}).join('')}</ul></div>`).join('')}</div></section>
 <section class="part"><h3>تذاكر بالموقع إزاي؟</h3><div class="how">
  <div><b>اقرا الفكرة</b><span>جملتين قبل أي معادلة، عشان تعرف بنعمل إيه وليه.</span></div>
  <div><b>فكّك المعادلة</b><span>كل رمز ليه لون، ونفس اللون في الرسمة وفي الحل.</span></div>
  <div><b>العب في الرسمة</b><span>غيّر الأرقام وتوقّع الناتج قبل ما يظهر.</span></div>
  <div><b>حل مسائل الشيت</b><span>اكشف خطوة خطوة، وحاول تحل الجاية لوحدك الأول.</span></div>
  <div><b>اختبر نفسك</b><span>وفي الآخر خش الامتحان التجريبي اللي بيخلط كل المواضيع.</span></div>
 </div></section></div>`;
}
function lessonPage(id){
 const L=LESSONS[id],t=TOPIC_OF[id],k=ORDER.indexOf(id),prev=ORDER[k-1],next=ORDER[k+1];
 const ST=STORIES[id];
 return `<div class="page wide"><header class="lh"><div class="crumb"><span class="q">Topic ${t.n}</span> ${t.title}</div><h2>${L.title}</h2><p class="idea">${md(L.idea)}</p></header>
 <section class="story" id="story">
  <div class="scol">${ST.steps.map((s,i)=>`<article class="sstep" data-si="${i}" tabindex="0"><span class="sn">${i+1}</span><h4>${s.t}</h4><p>${md(s.d)}</p></article>`).join('')}<div class="send"></div></div>
  <div class="gcol"><div class="scard">
   <svg id="scene" class="scene" viewBox="0 0 640 400" role="img" aria-label="${esc(L.nav)}"></svg>
   <div class="sform" id="sform"></div>
   <div class="sbar"><button type="button" class="ib" id="sPrev" aria-label="الخطوة اللي فاتت">→</button><div class="dots" id="sDots">${ST.steps.map((_,i)=>`<button type="button" data-sd="${i}" aria-label="خطوة ${i+1}"></button>`).join('')}</div><button type="button" class="ib" id="sNext" aria-label="الخطوة الجاية">←</button><button type="button" class="pl" id="sPlay">▶ شغّل الشرح</button></div>
  </div></div>
 </section>
 <div class="narrow">
 ${L.viz.length?`<details class="lab" id="lab"><summary><span>جرّب بنفسك</span><small>افتح المعمل وغيّر الأرقام في الرسمة</small></summary><div class="stage">${L.viz.map(v=>md(V[v].html)).join('')}</div></details>`:''}
 <section class="part"><h3>حل مسائل الشيت خطوة بخطوة</h3><p class="hint">حاول تحل كل خطوة في دماغك الأول، وبعدين اكشفها.</p><ol class="steps" id="steps">${L.steps.map(([d,s])=>`<li><p>${md(d)}</p><div class="k">${tex(s,1)}</div></li>`).join('')}</ol>
 <div class="stepbar"><button class="btn main" type="button" id="stNext">الخطوة الجاية</button><button class="btn" type="button" id="stAll">اعرض الحل كله</button><button class="btn" type="button" id="stReset">من الأول</button></div></section>
 <section class="part"><h3>خد بالك</h3><ul class="pit">${L.pit.map(p=>`<li>${md(p)}</li>`).join('')}</ul></section>
 <section class="part"><h3>اختبر نفسك</h3><div class="quiz">${L.quiz.map((q,i)=>qHTML(id,i,`qq-${i}`)).join('')}</div></section>
 <div class="nextl">${prev?`<a class="btn" href="#${prev}">→ ${LESSONS[prev].nav}</a>`:'<a class="btn" href="#home">→ البداية</a>'}${next?`<a class="btn main" href="#${next}">${LESSONS[next].nav} ←</a>`:'<a class="btn main" href="#exam">الامتحان التجريبي ←</a>'}</div></div></div>`;
}

/* ================= story engine: الشرح يمين والرسمة شمال ================= */
const STORIES=window.STORIES||{},SCENES=window.SCENES||{};
let SI=0,scur=null,sRAF=0,sPlayT=0,sObs=null;
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function sTarget(i){const st=STORIES[view];return Object.assign({},SCENES[st.scene].init,...st.steps.slice(0,i+1).map(s=>s.p||{}))}
function sRender(p){const svg=$('scene');if(svg)svg.innerHTML=SCENES[STORIES[view].scene].draw(p)}
function goStep(i,instant){
 const st=STORIES[view];if(!st||!$('scene'))return;i=clamp(i,0,st.steps.length-1);const same=i===SI&&scur;SI=i;
 document.querySelectorAll('.sstep').forEach((e,k)=>e.classList.toggle('on',k===i));
 document.querySelectorAll('#sDots button').forEach((e,k)=>{e.classList.toggle('on',k===i);e.classList.toggle('past',k<i)});
 $('sform').innerHTML=tex(st.steps[i].k||LESSONS[view].f,1);
 $('sPrev').disabled=i===0;$('sNext').disabled=i===st.steps.length-1;
 if(same)return;
 const to=sTarget(i),from=scur||to,dur=instant||RM||!scur?0:(st.steps[i].dur||900);cancelAnimationFrame(sRAF);
 if(!dur){scur=to;sRender(to);return}
 const t0=performance.now();
 const tick=now=>{const e=ease(Math.min(1,(now-t0)/dur)),p={};for(const k in to)p[k]=typeof to[k]==='number'&&typeof from[k]==='number'?from[k]+(to[k]-from[k])*e:to[k];scur=p;sRender(p);if(e<1&&$('scene'))sRAF=requestAnimationFrame(tick)};
 sRAF=requestAnimationFrame(tick);
}
function sStopPlay(){clearTimeout(sPlayT);sPlayT=0;const b=$('sPlay');if(b)b.textContent='▶ شغّل الشرح'}
function sPlay(){
 if(sPlayT){sStopPlay();return}
 const n=STORIES[view].steps.length;if(SI>=n-1)goStep(0);
 const b=$('sPlay');b.textContent='❚❚ إيقاف';
 const nxt=()=>{if(!$('scene')){sPlayT=0;return}if(SI>=n-1){sStopPlay();return}goStep(SI+1);scrollStep(SI);sPlayT=setTimeout(nxt,(STORIES[view].steps[SI].dur||900)+2600)};
 sPlayT=setTimeout(nxt,1400);
}
function scrollStep(i){const el=document.querySelector(`.sstep[data-si="${i}"]`);if(!el)return;const wide=innerWidth>1000;if(wide)el.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'});else{const top=el.getBoundingClientRect().top+scrollY-(document.querySelector('.gcol').getBoundingClientRect().height+70);scrollTo({top,behavior:RM?'auto':'smooth'})}}
function initStory(){
 SI=0;scur=null;cancelAnimationFrame(sRAF);sStopPlay();if(sObs)sObs.disconnect();
 if(!STORIES[view])return;goStep(0,true);
 sObs=new IntersectionObserver(es=>{if(sPlayT)return;es.forEach(e=>{if(e.isIntersecting)goStep(+e.target.dataset.si)})},{rootMargin:innerWidth>1000?'-42% 0px -48% 0px':'-62% 0px -30% 0px'});
 document.querySelectorAll('.sstep').forEach(e=>sObs.observe(e));
}
function qHTML(id,i,dom,tag){const q=LESSONS[id].quiz[i];return `<div class="qq" id="${dom}">${tag?`<div class="qtag">${tag}</div>`:''}<p class="qt">${md(q.q)}</p><div class="opts">${q.o.map((o,j)=>`<button type="button" dir="auto" data-ql="${id}" data-qi="${i}" data-qo="${j}" data-qd="${dom}">${md(o)}</button>`).join('')}</div><div class="why" hidden></div></div>`}
function showAnswer(id,i,j,dom){
 const q=LESSONS[id].quiz[i],box=$(dom);if(!box)return;
 box.querySelectorAll('.opts button').forEach((b,k)=>{b.classList.toggle('right',k===q.a);b.classList.toggle('wrong',k===j&&j!==q.a)});
 const w=box.querySelector('.why');w.hidden=false;w.innerHTML=(j===q.a?'<b class="r">صح.</b> ':'<b class="w">مش دي.</b> الإجابة الصح باللون الأخضر. ')+md(q.why)+(dom.startsWith('ex')&&j!==q.a?` <a href="#${id}">راجع درس ${LESSONS[id].nav}</a>`:'');
}
function syncSteps(id){const n=S.steps[id]||1,li=[...$('steps').children];li.forEach((e,i)=>e.classList.toggle('hide',i>=n));$('stNext').disabled=n>=li.length;$('stNext').textContent=n>=li.length?'خلصت الحل':'الخطوة الجاية'}

/* exam */
function examBuild(){
 const pool=[];TOPICS.filter(t=>S.ex.topics.includes(t.n)).forEach(t=>t.lessons.forEach(id=>LESSONS[id].quiz.forEach((_,i)=>pool.push([id,i]))));
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 S.ex.qs=pool.slice(0,Math.min(S.ex.n,pool.length));S.ex.ans={};
}
function examPage(){
 const E=S.ex,done=Object.keys(E.ans).length,right=E.qs.filter(([id,i],k)=>E.ans[k]===LESSONS[id].quiz[i].a).length;
 return `<div class="page"><header class="lh"><h2>امتحان تجريبي</h2><p class="idea">أسئلة عشوائية من كل الدروس، بنفس نوع أسئلة الشيتات. اختار المواضيع وعدد الأسئلة وابدأ. كل مرة بتطلع أسئلة بترتيب مختلف.</p></header>
 <div class="stage noprint"><div class="ctl"><div class="seg" id="exT">${TOPICS.map(t=>`<button type="button" data-ext="${t.n}" aria-pressed="${E.topics.includes(t.n)}">Topic ${t.n}</button>`).join('')}</div>
 <label>عدد الأسئلة<select id="exN" data-bind="ex.n"><option>8</option><option>12</option><option>20</option><option>30</option></select></label><button class="btn main" type="button" id="exGo">امتحان جديد</button></div></div>
 ${E.qs.length?`<div class="quiz" style="margin-top:18px">${E.qs.map(([id,i],k)=>qHTML(id,i,'ex-'+k,`${k+1}. Topic ${TOPIC_OF[id].n} · ${LESSONS[id].nav}`)).join('')}</div>
 <div class="stage" style="margin-top:18px;text-align:center"><div class="score">${right} / ${E.qs.length}</div><p>${done<E.qs.length?`جاوبت ${done} من ${E.qs.length}. كمّل.`:right===E.qs.length?'ممتاز، كله صح.':right/E.qs.length>=0.7?'كويس جدًا. راجع الدروس اللي غلطت فيها من اللينكات تحت كل سؤال.':'راجع الدروس اللي غلطت فيها من اللينكات تحت كل سؤال، وجرّب امتحان جديد.'}</p></div>`:''}</div>`;
}
function lawsPage(){
 return `<div class="page"><header class="lh"><h2>ورقة القوانين</h2><p class="idea">كل القوانين اللي بتتسأل، متقسمة على الـ Topics. راجعها ليلة الامتحان.</p><button class="btn noprint" type="button" id="lawPrint">اطبعها</button></header>
 <div class="laws">${LAWS.map(g=>{const t=TOPICS.find(x=>x.n===g.n);return `<div class="lawt"><h3>Topic ${t.n} · ${t.title}</h3>${g.items.map(([f,l])=>`<div class="law"><div>${tex(f,1)}</div><span>${md(l)}</span></div>`).join('')}</div>`}).join('')}</div></div>`;
}

/* ================= routing ================= */
const get=p=>p.split('.').reduce((o,k)=>o[k],S);
const set=(p,v)=>{const ks=p.split('.'),l=ks.pop();ks.reduce((o,k)=>o[k],S)[l]=v};
function syncBinds(){document.querySelectorAll('[data-bind]').forEach(el=>{if(document.activeElement===el&&el.type==='text')return;const v=get(el.dataset.bind);if(v!==undefined)el.value=v})}
function drawViz(){if(!LESSONS[view])return;syncBinds();LESSONS[view].viz.forEach(v=>{try{V[v].draw()}catch(e){console.error(v,e)}})}
function navHTML(){
 return `<a class="spec" href="#home" ${view==='home'?'aria-current="page"':''}>البداية</a>`+TOPICS.map(t=>`<div class="tp">Topic ${t.n} · ${t.title}</div>`+t.lessons.map(id=>{const p=PROG[id],{c,n}=lessonScore(id);return `<a href="#${id}" ${id===view?'aria-current="page"':''}><span class="dot ${c===n?'done':p&&p.seen?'seen':''}"></span>${LESSONS[id].nav}</a>`}).join('')).join('')+`<div class="tp">مراجعة</div><a class="spec" href="#exam" ${view==='exam'?'aria-current="page"':''}>امتحان تجريبي</a><a class="spec" href="#laws" ${view==='laws'?'aria-current="page"':''}>ورقة القوانين</a>`;
}
function show(v,scroll){
 if(!LESSONS[v]&&!['home','exam','laws'].includes(v))v='home';
 view=v;cvStop();if(adcTimer){cancelAnimationFrame(adcTimer);adcTimer=0}
 const main=$('main');
 if(v==='home')main.innerHTML=homePage();
 else if(v==='exam'){if(!S.ex.qs.length)examBuild();main.innerHTML=examPage();syncBinds();Object.entries(S.ex.ans).forEach(([k,j])=>{const[id,i]=S.ex.qs[k];showAnswer(id,i,j,'ex-'+k)})}
 else if(v==='laws')main.innerHTML=lawsPage();
 else{main.innerHTML=lessonPage(v);prog(v).seen=1;saveProg();syncSteps(v);Object.entries(S.qa[v]||{}).forEach(([i,j])=>showAnswer(v,+i,j,'qq-'+i));const lab=$('lab');if(lab)lab.addEventListener('toggle',()=>{if(lab.open)requestAnimationFrame(drawViz)})}
 if(LESSONS[v])initStory();else{sStopPlay();if(sObs)sObs.disconnect()}
 $('nav').innerHTML=navHTML();
 const cur=$('nav').querySelector('[aria-current]');if(cur&&innerWidth<=1000)cur.scrollIntoView({block:'nearest',inline:'center'});
 if(scroll)scrollTo(0,0);
 if(v==='home'){if(RM)drawHero(0);else if(!heroRAF)heroRAF=requestAnimationFrame(heroLoop)}
 document.title=v==='home'?'معمل السيجنالز':(LESSONS[v]?LESSONS[v].nav:v==='exam'?'امتحان تجريبي':'ورقة القوانين')+' · معمل السيجنالز';
}

/* ================= events ================= */
document.addEventListener('input',e=>{
 const el=e.target,p=el.dataset.bind;
 if(el.dataset.rfl!==undefined){const v=parseInt(el.value);if(v>=1){S.rf.layers[+el.dataset.rfl][el.dataset.f]=v;V.rf.draw()}return}
 if(!p)return;
 let v=el.value;if(el.type==='range'||el.type==='number'||(el.tagName==='SELECT'&&!['tf.sig','bd.shape','dac.unit','c2.ker'].includes(p))){v=parseFloat(v);if(!Number.isFinite(v))return}
 set(p,v);
 if(p.startsWith('adc.'))S.adc.k=adcT();if(p.startsWith('cv.')&&p!=='cv.i')cvStop();if(p==='cv.i')cvStop();
 if(p==='bd.shape')S.bd.k=SHAPES[v].terms.length;
 if(p==='ex.n'){examBuild();show('exam');return}
 drawViz();
});
document.addEventListener('click',e=>{
 const ss=e.target.closest('.sstep');if(ss){sStopPlay();goStep(+ss.dataset.si);return}
 const el=e.target.closest('button,[data-c1o]');if(!el)return;const d=el.dataset,id=el.id;
 if(id==='sPrev'||id==='sNext'){sStopPlay();goStep(SI+(id==='sNext'?1:-1));scrollStep(SI);return}
 if(d.sd!==undefined){sStopPlay();goStep(+d.sd);scrollStep(SI);return}
 if(id==='sPlay')return sPlay();
 if(id==='stNext'){S.steps[view]=(S.steps[view]||1)+1;return syncSteps(view)}
 if(id==='stAll'){S.steps[view]=99;return syncSteps(view)}
 if(id==='stReset'){S.steps[view]=1;return syncSteps(view)}
 if(d.ql!==undefined){const lid=d.ql,i=+d.qi,j=+d.qo,dom=d.qd;
  if(dom.startsWith('ex')){const k=+dom.slice(3);if(S.ex.ans[k]===undefined){S.ex.ans[k]=j;const p=prog(lid);if(p.q[i]===undefined)p.q[i]=j===LESSONS[lid].quiz[i].a;saveProg()}return show('exam')}
  (S.qa[lid]=S.qa[lid]||{})[i]=j;const p=prog(lid);if(p.q[i]===undefined){p.q[i]=j===LESSONS[lid].quiz[i].a;saveProg();$('nav').innerHTML=navHTML()}
  return showAnswer(lid,i,j,dom)}
 if(id==='exGo'){examBuild();return show('exam')}
 if(d.ext){const n=+d.ext,T=S.ex.topics;S.ex.topics=T.includes(n)?(T.length>1?T.filter(x=>x!==n):T):[...T,n].sort();return show('exam')}
 if(id==='lawPrint'){try{print()}catch(e){}return}
 if(id==='cvPlay')return cvPlay();
 if(id==='cvPrev'||id==='cvNext'){cvStop();S.cv.i=Math.max(0,S.cv.i+(id==='cvNext'?1:-1));return drawViz()}
 if(id==='adcGo')return adcGo();
 if(id==='rfAddC'){S.rf.layers.push({t:'conv',K:3,S:1,D:1});return drawViz()}
 if(id==='rfAddP'){S.rf.layers.push({t:'pool',K:2,S:2,D:1});return drawViz()}
 if(d.rfx!==undefined){S.rf.layers.splice(+d.rfx,1);return drawViz()}
 if(d.rfp!==undefined){const p=RF_PRE[+d.rfp];S.rf.layers=p[1].map(l=>Object.assign({},l));S.rf.fs=p[2];return drawViz()}
 if(d.tfp!==undefined){const p=TF_PRE[+d.tfp];Object.assign(S.tf,{sig:p[0],A:p[1],a:p[2],b:p[3],c:p[4]});return drawViz()}
 if(d.tfdp!==undefined){const p=TFD_PRE[+d.tfdp];Object.assign(S.tfd,{a:p[0],b:p[1]});return drawViz()}
 if(d.eop!==undefined){const p=EO_PRE[+d.eop];S.eo.x=p[0];S.eo.s=p[1];return drawViz()}
 if(d.mode){cvStop();S.cv.mode=d.mode;S.cv.i=0;return drawViz()}
 if(d.cvp!==undefined){cvStop();const p=CV_PRE[+d.cvp];Object.assign(S.cv,{x:p[0],sx:p[1],h:p[2],sh:p[3],mode:p[4],i:0});return drawViz()}
 if(d.ctp!==undefined){S.ct.pre=+d.ctp;S.ct.t=CT_PRE[S.ct.pre].tr[0]+1.5;return drawViz()}
 if(d.ftk){S.ft.kind=d.ftk;return drawViz()}
 if(d.dtp!==undefined){const p=DT_PRE[+d.dtp];S.dt.x=p[0];S.dt.s=p[1];return drawViz()}
 if(d.dtw){S.dt.w=+d.dtw;return drawViz()}
 if(d.dacp!==undefined){const p=DAC_PRE[+d.dacp];Object.assign(S.dac,{bits:p[0],K:p[1],unit:p[2]});return drawViz()}
 if(d.bit!==undefined){const b=[...S.dac.bits];b[+d.bit]=b[+d.bit]==='1'?'0':'1';S.dac.bits=b.join('');return drawViz()}
 if(d.adcp!==undefined){const p=ADC_PRE[+d.adcp];Object.assign(S.adc,{VA:p[0],step:p[1],clk:p[2],VT:p[3],N:p[4]});S.adc.k=adcT();return drawViz()}
 if(d.ppp!==undefined){const p=PP_PRE[+d.ppp];Object.assign(S.pp,{x:p[0],w:p[1],b:p[2],S:p[3],P:p[4],o:0});return drawViz()}
 if(d.ppo!==undefined){S.pp.o=+d.ppo;return drawViz()}
 if(d.c1o!==undefined){S.c1.o=+d.c1o;return drawViz()}
 if(d.c1p!==undefined){const p=C1_PRE[+d.c1p];Object.assign(S.c1,{L:p[0],K:p[1],P:p[2],S:p[3],D:p[4],o:0});return drawViz()}
 if(d.pmd){S.pm.dim=d.pmd;return drawViz()}
 if(d.pmp!==undefined){const p=PM_PRE[+d.pmp];Object.assign(S.pm,{dim:p[1],cin:p[2],cout:p[3],K:p[4],L:p[5]||S.pm.L,H:p[6]||S.pm.H,P:p[7],S:p[8]});return drawViz()}
 if(d.c2p!==undefined){const p=C2_IMG[+d.c2p];S.c2.img=p[1]();S.c2.ker=p[2];S.c2.o=[0,0];S.c2.b=0;S.c2.S=1;return drawViz()}
 if(d.g){const r=+d.r,c=+d.c;
  if(d.g==='c2I'){const v=S.c2.img[r][c];S.c2.img[r][c]=CYC.find(x=>x>v)??0}
  else if(d.g==='c2Z'||d.g==='c2O')S.c2.o=[r,c];
  return drawViz()}
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='dacN'){const n=+el.value,b=S.dac.bits;S.dac.bits=b.length>=n?b.slice(-n):b.padStart(n,'0');drawViz()}
});
addEventListener('keydown',e=>{if(!STORIES[view]||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){sStopPlay();goStep(SI+(e.key==='ArrowLeft'?1:-1));scrollStep(SI);e.preventDefault()}});
addEventListener('hashchange',()=>show(location.hash.slice(1)||'home',true));
let rz=0,lastW=0;const ro=new ResizeObserver(()=>{const w=$('main').clientWidth;if(w===lastW)return;lastW=w;cancelAnimationFrame(rz);rz=requestAnimationFrame(drawViz)});ro.observe($('main'));

/* ================= boot ================= */
function start(data){
 S=JSON.parse(JSON.stringify(DEF));
 if(data&&typeof data==='object')for(const k in S){if(data[k]!==undefined)S[k]=typeof S[k]==='object'&&!Array.isArray(S[k])?Object.assign(S[k],data[k]):data[k]}
 show(location.hash.slice(1)||'home');
}
start({});
}
