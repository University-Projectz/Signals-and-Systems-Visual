/* ======================================================================
   الرسومات المتحركة اللي على الشمال. كل scene بتاخد قيم (p) وترجّع SVG
   على مساحة 640 × 400. الـ engine في app.js بيعمل tween للقيم بين الخطوات.
   ====================================================================== */
(function(){
const CX='#4cc3ff',CH='#ff9f43',CY='#ff6b9a',CP='#c9b6ff',CG='#6fe3b4',CR='#ff6b6b',CM='#8193a7',CL='#1c2a38',CI='#e9eff5',CB='#0b121a';
const ar=s=>'\u202B'+s+'\u202C';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const f2=v=>{const n=Math.round(v*100)/100;return String(Object.is(n,-0)?0:n).replace('-','−')};
const rng=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
const P=pts=>pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('');
const glow=(d,c,w=3,op=1)=>op<=0.01?'':`<g opacity="${op.toFixed(3)}"><path d="${d}" fill="none" stroke="${c}" stroke-width="${w*4}" stroke-opacity=".13" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" fill="${o.c||CM}" font-size="${o.s||14}"${o.a?` text-anchor="${o.a}"`:''}${o.w?` font-weight="${o.w}"`:''}${o.m?' font-family="IBM Plex Mono,monospace"':''}${o.op!==undefined?` opacity="${Math.max(0,o.op).toFixed(3)}"`:''}>${s}</text>`;
function plot(x0,x1,v0,v1,L,R,Tp,B){return{X:t=>L+(t-x0)/(x1-x0)*(R-L),Y:v=>B-(v-v0)/(v1-v0)*(B-Tp),L,R,T:Tp,B}}
function axes(F,x0,x1,step,o={}){
 let s='';for(let t=Math.ceil(x0/step)*step;t<=x1+1e-9;t+=step){s+=`<line x1="${F.X(t)}" x2="${F.X(t)}" y1="${F.T}" y2="${F.B}" stroke="${CL}" stroke-width="1"/>`;if(o.ticks!==false)s+=T(F.X(t),F.B+16,f2(t),{a:'middle',s:11,m:1})}
 const y0=F.Y(0);if(y0>=F.T&&y0<=F.B)s+=`<line x1="${F.L}" x2="${F.R}" y1="${y0}" y2="${y0}" stroke="#3a4c5f" stroke-width="1.4"/>`;
 if(x0<=0&&x1>=0)s+=`<line x1="${F.X(0)}" x2="${F.X(0)}" y1="${F.T}" y2="${F.B}" stroke="#3a4c5f" stroke-width="1.4"/>`;
 return s;
}
function stem(x,y0,y,c,op=1,val,r=5.5,big){if(op<=0.01)return'';return `<g opacity="${op.toFixed(3)}"><line x1="${x}" x2="${x}" y1="${y0}" y2="${y}" stroke="${c}" stroke-width="${big?10:9}" stroke-opacity=".12"/><line x1="${x}" x2="${x}" y1="${y0}" y2="${y}" stroke="${c}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${big?7.5:r}" fill="${c}"/>${val!==undefined?T(x,y<=y0?y-11:y+21,val,{a:'middle',c:CI,s:12,m:1}):''}</g>`}
function arrow(x1,y1,x2,y2,c,w=2.6,op=1){const L=Math.hypot(x2-x1,y2-y1);if(L<2||op<=0.01)return'';const ux=(x2-x1)/L,uy=(y2-y1)/L,s=Math.min(12,L*.45),bx=x2-ux*s,by=y2-uy*s;return `<g opacity="${op}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${c}" stroke-width="${w*3.5}" stroke-opacity=".12" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><polygon points="${x2},${y2} ${bx-uy*s*.5},${by+ux*s*.5} ${bx+uy*s*.5},${by-ux*s*.5}" fill="${c}"/></g>`}
const cell=(x,y,w,h,v,o={})=>`<g opacity="${(o.op??1).toFixed(3)}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r??8}" fill="${o.fill||'#111b26'}" stroke="${o.stroke||'#2a3a4c'}" stroke-width="${o.sw||1.4}"${o.dash?' stroke-dasharray="4 3"':''}/>${v!==undefined?T(x+w/2,y+h/2+5,v,{a:'middle',c:o.tc||CI,s:o.s||15,m:1}):''}</g>`;
const tint=(v,mx)=>{if(!v)return'#111b26';const a=Math.min(1,Math.abs(v)/mx);return v>0?`rgba(255,107,154,${(0.18+0.62*a).toFixed(2)})`:`rgba(76,195,255,${(0.18+0.62*a).toFixed(2)})`};
const piS=w=>{const f=w/Math.PI;for(const [v,s] of [[0,'0'],[0.25,'π/4'],[0.5,'π/2'],[0.75,'3π/4'],[1,'π']])if(Math.abs(Math.abs(f)-v)<0.01)return (f<0&&v?'−':'')+s;return f2(f)+'π'};
const cS=(re,im)=>{const a=Math.round(re*100)/100,b=Math.round(im*100)/100;if(!b)return f2(a);if(!a)return (b<0?'−':'')+Math.abs(b)+'j';return f2(a)+(b<0?' − ':' + ')+Math.abs(b)+'j'};

const SC={};

/* ---------- Topic 1: transformations ---------- */
SC.tf={init:{A:1,a:1,b:0,c:0,conn:0,zr:0},draw(p){
 const F=plot(-6,6,-3.2,3.4,36,624,28,356);let s=axes(F,-6,6,1);
 const f=t=>t<0?0:t<1?1:t<3?2:0,y=t=>p.A*f(p.a*t+p.b)+p.c,ts=rng(-6,6,1200);
 const ok=Math.abs(p.a)>0.15,nb=[0,1,3].map(t0=>(t0-p.b)/p.a);
 if(p.zr>0.01&&ok){const lo=Math.max(-6,Math.min(nb[0],nb[2])),hi=Math.min(6,Math.max(nb[0],nb[2]));
  s+=`<rect x="${F.L}" y="${F.T}" width="${Math.max(0,F.X(lo)-F.L)}" height="${F.B-F.T}" fill="${CH}" opacity="${(0.1*p.zr).toFixed(3)}"/><rect x="${F.X(hi)}" y="${F.T}" width="${Math.max(0,F.R-F.X(hi))}" height="${F.B-F.T}" fill="${CH}" opacity="${(0.1*p.zr).toFixed(3)}"/>`;
  s+=T((F.L+F.X(lo))/2,F.T+22,ar('أكيد صفر'),{a:'middle',c:CH,op:p.zr,w:700})+T((F.R+F.X(hi))/2,F.T+22,ar('أكيد صفر'),{a:'middle',c:CH,op:p.zr,w:700})}
 s+=glow(P(ts.map(t=>[F.X(t),F.Y(f(t))])),CX,2,.35);
 if(p.conn>0.01&&ok)nb.forEach(t=>{if(t>=-6&&t<=6)s+=`<line x1="${F.X(t)}" x2="${F.X(t)}" y1="${F.T}" y2="${F.B}" stroke="${CY}" stroke-dasharray="5 5" opacity="${(0.55*p.conn).toFixed(3)}"/>`+T(F.X(t),F.B-6,f2(t),{a:'middle',c:CY,s:12,m:1,op:p.conn})});
 s+=glow(P(ts.map(t=>[F.X(t),F.Y(y(t))])),CY,3.4);
 s+=T(48,48,'p(t)',{c:CX,w:700,s:15,m:1});
 const sg=v=>v<0?' − ':' + ';
 const lab=`${p.A===1?'':f2(p.A)}p(${Math.abs(p.a-1)<.01?'':Math.abs(p.a+1)<.01?'−':f2(p.a)}t${Math.abs(p.b)<.01?'':sg(p.b)+f2(Math.abs(p.b))})${Math.abs(p.c)<.01?'':sg(p.c)+f2(Math.abs(p.c))}`;
 s+=T(48,72,'y(t) = '+lab,{c:CY,w:700,s:15,m:1});
 return s;
}};

SC.eo={init:{flip:0,ghost:0,e:0,o:0,sum:0},draw(p){
 const xv={'-2':2,'-1':1,'0':4,'1':3,'2':0,'3':6},v=n=>xv[n]||0,X=n=>330+n*78,A=11;let s='';
 const lane=(y0,lab,c,op)=>`<line x1="70" x2="610" y1="${y0}" y2="${y0}" stroke="#3a4c5f" stroke-width="1.3" opacity="${Math.max(.25,op)}"/>`+T(20,y0-30,lab,{c,w:700,s:15,m:1,op:Math.max(.25,op)});
 s+=`<line x1="${X(0)}" x2="${X(0)}" y1="20" y2="388" stroke="${CL}" stroke-width="1.5" stroke-dasharray="4 4"/>`;
 s+=lane(115,'x[n]',CX,1)+lane(250,'xₑ[n]',CY,p.e)+lane(375,'xₒ[n]',CP,p.o);
 for(let n=-3;n<=3;n++)s+=T(X(n),132,n,{a:'middle',s:11,m:1});
 for(let n=-2;n<=3;n++){s+=stem(X(n),115,115-v(n)*A,CX,1,v(n));const pos=lerp(n,-n,p.flip);if(p.ghost>0.01)s+=stem(X(pos)+8,115,115-v(n)*A,CH,p.ghost*0.95,undefined,4.5)}
 for(let n=-3;n<=3;n++){const e=(v(n)+v(-n))/2,o=(v(n)-v(-n))/2;s+=stem(X(n),250,250-e*A,CY,p.e,f2(e));s+=stem(X(n),375,375-o*A*1.2,CP,p.o,f2(o))}
 if(p.ghost>0.01)s+=T(620,40,'x[−n]',{a:'end',c:CH,w:700,s:15,m:1,op:p.ghost});
 if(p.sum>0.01)s+=`<rect x="420" y="20" width="200" height="34" rx="17" fill="rgba(111,227,180,.12)" stroke="${CG}" opacity="${p.sum}"/>`+T(520,42,'xₑ + xₒ = x  ✓',{a:'middle',c:CG,w:700,s:14,m:1,op:p.sum});
 return s;
}};

/* ---------- Topic 2 ---------- */
const GT=[['r',1,0],['r',-1,2],['r',-1,4],['r',1,6]],TC=[CX,CH,CP,CG];
const term=([k,c,t0])=>t=>t<t0?0:c*(k==='r'?t-t0:1);
SC.build={init:{d:0,u:0,r:0,k:0},draw(p){
 const F=plot(-1,8,-4.6,3.4,36,624,28,356);let s=axes(F,-1,8,1);
 const base=1-clamp(p.k,0,1),ts=rng(-1,8,450);
 if(p.d*base>0.01){s+=arrow(F.X(0),F.Y(0),F.X(0),F.Y(2.3),CP,3,p.d*base)+T(F.X(0)+10,F.Y(2.3)+4,'δ(t)',{c:CP,w:700,s:14,m:1,op:p.d*base})}
 s+=glow(P([[F.X(-1),F.Y(0)],[F.X(0),F.Y(0)],[F.X(0),F.Y(1)],[F.X(8),F.Y(1)]]),CX,3,p.u*base);
 if(p.u*base>0.01)s+=T(F.X(6.6),F.Y(1)-10,'u(t)',{c:CX,w:700,s:14,m:1,op:p.u*base});
 s+=glow(P([[F.X(-1),F.Y(0)],[F.X(0),F.Y(0)],[F.X(3.3),F.Y(3.3)]]),CH,3,p.r*base);
 if(p.r*base>0.01)s+=T(F.X(3.3)+8,F.Y(3.2),'r(t)',{c:CH,w:700,s:14,m:1,op:p.r*base});
 if(p.k>0.01){const n=Math.floor(p.k+1e-6),fr=p.k-n,fs=GT.map(term);
  for(let j=0;j<Math.min(4,Math.ceil(p.k-1e-6));j++){const op=j<n?0.75:0.75*fr;s+=`<path d="${P(ts.map(t=>[F.X(t),F.Y(clamp(fs[j](t),-4.6,3.4))]))}" fill="none" stroke="${TC[j]}" stroke-width="2" stroke-dasharray="7 5" opacity="${op.toFixed(3)}"/>`}
  const g=t=>fs.slice(0,n).reduce((a,f)=>a+f(t),0)+(n<4?fr*fs[n](t):0);
  s+=glow(P(ts.map(t=>[F.X(t),F.Y(clamp(g(t),-4.6,3.4))])),CY,3.6,Math.min(1,p.k));
  s+=T(48,48,'g(t)',{c:CY,w:700,s:15,m:1,op:Math.min(1,p.k)});
  [0,2,4,6].forEach((t0,j)=>{if(j<n+(fr>0.5?1:0))s+=`<circle cx="${F.X(t0)}" cy="${F.Y(g(t0))}" r="5" fill="none" stroke="${TC[j]}" stroke-width="2"/>`});
 }
 return s;
}};

SC.conv={init:{flip:0,shift:0,prod:0,yshow:-99,all:0},draw(p){
 const xs={'-1':1,'0':3,'1':0,'2':2},hs=[2,1,1],ys={'-1':2,'0':7,'1':4,'2':7,'3':2,'4':2};
 const X=k=>330+k*56,L1=100,L2=200,L3=282,L4=372;let s='';
 const aligned=p.flip>0.97&&Math.abs(p.shift-Math.round(p.shift))<0.04,n=Math.round(p.shift);
 const kp=hs.map((v,j)=>({j,v,pos:lerp(j,-j,p.flip)+p.shift}));
 if(p.flip>0.5)kp.forEach(q=>{const has=xs[Math.round(q.pos)]!==undefined;s+=`<rect x="${X(q.pos)-24}" y="${L1-72}" width="48" height="${L3-L1+86}" rx="10" fill="${CH}" opacity="${((has?0.1:0.04)*p.flip).toFixed(3)}"/>`});
 if(p.yshow>-50&&aligned)s+=`<rect x="${X(n)-24}" y="${L4-74}" width="48" height="86" rx="10" fill="${CY}" opacity=".13"/>`;
 [[L1,'x[k]',CX],[L2,p.flip>0.5?(aligned&&p.prod>0?`h[${n}−k]`:'h[−k]'):'h[k]',CH],[L3,'x·h',CP],[L4,'y[n]',CY]].forEach(([y,l,c],i)=>{const op=i===2?Math.max(.25,p.prod):i===3?(p.yshow>-50?1:.25):1;s+=`<line x1="50" x2="620" y1="${y}" y2="${y}" stroke="#3a4c5f" stroke-width="1.3" opacity="${op}"/>`+T(14,y-34,l,{c,w:700,s:14,m:1,op})});
 for(let k=-5;k<=5;k++)s+=T(X(k),L4+18,k,{a:'middle',s:11,m:1});
 Object.entries(xs).forEach(([k,v])=>s+=stem(X(+k),L1,L1-v*17,CX,1,v));
 kp.forEach(q=>s+=stem(X(q.pos),L2,L2-q.v*22,CH,1,q.v));
 if(aligned&&p.prod>0.01)kp.forEach(q=>{const k=Math.round(q.pos),xv=xs[k];if(xv!==undefined)s+=stem(X(k),L3,L3-xv*q.v*7,CP,p.prod,xv*q.v)});
 const m=Math.floor(Math.min(p.yshow,p.shift)+0.04);
 Object.entries(ys).forEach(([k,v])=>{const on=+k<=m&&p.yshow>-50;s+=stem(X(+k),L4,L4-v*8.5,CY,on?1:0.12,on?v:undefined,5.5,on&&+k===n&&aligned)});
 if(p.all>0.01)s+=`<rect x="420" y="12" width="205" height="34" rx="17" fill="rgba(111,227,180,.12)" stroke="${CG}" opacity="${p.all}"/>`+T(522,34,'Σy = 24 = 6 × 4 ✓',{a:'middle',c:CG,w:700,s:14,m:1,op:p.all});
 return s;
}};

SC.ctc={init:{flip:0,t:0,area:0,trace:0},draw(p){
 const F=plot(-4,7,-0.25,1.95,36,624,24,160),G=plot(-4,7,-0.2,2.5,36,624,212,366);let s=axes(F,-4,7,1)+axes(G,-4,7,1);
 const t=p.t,f=p.flip,a=lerp(0,t,f),b=lerp(3,t-3,f),lo=Math.min(a,b),hi=Math.max(a,b);
 if(p.area>0.01&&f>0.97){const ol=Math.max(0,lo),oh=Math.min(2,hi);if(oh>ol)s+=`<rect x="${F.X(ol)}" y="${F.Y(1)}" width="${F.X(oh)-F.X(ol)}" height="${F.Y(0)-F.Y(1)}" fill="${CP}" opacity="${(0.5*p.area).toFixed(3)}"/>`}
 s+=glow(P([[F.X(-4),F.Y(0)],[F.X(0),F.Y(0)],[F.X(0),F.Y(1)],[F.X(2),F.Y(1)],[F.X(2),F.Y(0)],[F.X(7),F.Y(0)]]),CX,3);
 s+=glow(P([[F.X(-4),F.Y(0)],[F.X(lo),F.Y(0)],[F.X(lo),F.Y(1.12)],[F.X(hi),F.Y(1.12)],[F.X(hi),F.Y(0)],[F.X(7),F.Y(0)]]),CH,2.6);
 if(f>0.5)s+=`<line x1="${F.X(t)}" x2="${F.X(t)}" y1="${F.T}" y2="${F.B}" stroke="${CI}" stroke-dasharray="3 4" opacity=".55"/>`+T(F.X(t)+6,F.T+12,'t',{c:CI,s:13,m:1});
 s+=T(46,40,'x(τ)',{c:CX,w:700,s:14,m:1})+T(46,60,f>0.5?'h(t−τ)':'h(τ)',{c:CH,w:700,s:14,m:1})+T(F.R,F.B-6,'τ',{a:'end',s:13});
 const yt=v=>v<0?0:v<2?v:v<3?2:v<5?5-v:0,ts=rng(-4,7,440);
 s+=glow(P(ts.map(v=>[G.X(v),G.Y(yt(v))])),CY,2.6,0.2*p.trace);
 if(p.trace>0.01){const up=ts.filter(v=>v<=t);if(up.length>1)s+=glow(P(up.concat([t]).map(v=>[G.X(v),G.Y(yt(v))])),CY,3.6,p.trace);s+=`<circle cx="${G.X(t)}" cy="${G.Y(yt(t))}" r="7" fill="${CY}" opacity="${p.trace}"/>`+T(G.X(t),G.Y(yt(t))-14,f2(yt(t)),{a:'middle',c:CI,s:13,m:1,op:p.trace})}
 s+=T(46,232,'y(t)',{c:CY,w:700,s:14,m:1})+T(G.R,G.B-6,'t',{a:'end',s:13});
 return s;
}};

SC.lti={init:{e0:1,e1:0,e2:0,neg:0,area:0},draw(p){
 const F=plot(-3,5,-1.1,3.2,36,624,30,356);let s='';
 if(p.neg>0.01)s+=`<rect x="${F.X(-3)}" y="${F.T}" width="${F.X(0)-F.X(-3)}" height="${F.B-F.T}" fill="${CR}" opacity="${(0.1*p.neg).toFixed(3)}"/>`+T((F.X(-3)+F.X(0))/2,F.T+24,ar('قبل الصفر (المستقبل)'),{a:'middle',c:CR,w:700,op:p.neg});
 s+=axes(F,-3,5,1);
 const fs=[[t=>t<0?0:Math.exp(-t)*Math.cos(2*t),CX,'e^(−t)cos(2t)u(t)'],[t=>t>=-1&&t<=1?1:0,CH,'u(t+1) − u(t−1)'],[t=>t<0?0:Math.min(Math.exp(0.5*t),3.2),CY,'e^(0.5t)u(t)']],ts=rng(-3,5,640);
 fs.forEach(([f,c,l],i)=>{const op=p['e'+i];if(op<=0.01)return;
  if(p.area>0.01)s+=`<path d="${P([[F.X(-3),F.Y(0)],...ts.map(t=>[F.X(t),F.Y(Math.abs(f(t)))]),[F.X(5),F.Y(0)]])}Z" fill="${c}" opacity="${(0.22*p.area*op).toFixed(3)}"/>`;
  s+=glow(P(ts.map(t=>[F.X(t),F.Y(f(t))])),c,3,op)+T(612,48,'h(t) = '+l,{a:'end',c,w:700,s:15,m:1,op})});
 if(p.e2>0.5)s+=arrow(F.X(4.2),F.Y(2.2),F.X(4.6),F.Y(3.1),CY,2.4,p.e2)+T(F.X(3.5),F.Y(2.6),'→ ∞',{c:CY,w:700,s:15,m:1,op:p.e2});
 return s;
}};

/* ---------- Topic 3 ---------- */
SC.ft={init:{T:2,kind:0,a:3,mk0:0,mk:0},draw(p){
 const F=plot(-1,5,-0.2,1.3,30,300,60,330),G=plot(-15,15,-0.15,4.4,340,624,60,330),G2=plot(-15,15,-0.012,0.36,340,624,60,330);
 let s=axes(F,-1,5,1)+axes(G,-15,15,5);const ro=1-p.kind,eo=p.kind,ts=rng(-1,5,500),ws=rng(-15,15,600);
 s+=glow(P([[F.X(-1),F.Y(0)],[F.X(0),F.Y(0)],[F.X(0),F.Y(1)],[F.X(p.T),F.Y(1)],[F.X(p.T),F.Y(0)],[F.X(5),F.Y(0)]]),CX,3,ro);
 s+=glow(P(ts.map(t=>[F.X(t),F.Y(t<0?0:Math.exp(-p.a*t))])),CX,3,eo);
 const mr=w=>Math.abs(w)<1e-6?p.T:Math.abs(2*Math.sin(w*p.T/2)/w);
 s+=glow(P(ws.map(w=>[G.X(w),G.Y(mr(w))])),CY,3,ro);
 s+=glow(P(ws.map(w=>[G2.X(w),G2.Y(1/Math.hypot(p.a,w))])),CY,3,eo);
 if(ro>0.01){const z=2*Math.PI/p.T;[z,-z].forEach(v=>{if(Math.abs(v)<=15)s+=`<line x1="${G.X(v)}" x2="${G.X(v)}" y1="${G.T}" y2="${G.B}" stroke="${CH}" stroke-dasharray="5 5" opacity="${(0.6*ro).toFixed(3)}"/>`});if(z<=15)s+=T(G.X(z)+5,G.B-10,'2π/T',{c:CH,s:12,m:1,op:ro})}
 if(p.mk0>0.01&&ro>0.01)s+=`<circle cx="${G.X(0)}" cy="${G.Y(p.T)}" r="7" fill="${CY}" opacity="${(p.mk0*ro).toFixed(3)}"/>`+T(G.X(0)+12,G.Y(p.T)-8,'X(0) = '+f2(p.T),{c:CI,w:700,s:14,m:1,op:p.mk0*ro});
 if(p.mk>0.01){const v=1/Math.hypot(p.a,3);s+=`<line x1="${G2.X(3)}" x2="${G2.X(3)}" y1="${G2.T}" y2="${G2.B}" stroke="${CI}" stroke-dasharray="3 4" opacity="${(0.5*p.mk).toFixed(3)}"/><circle cx="${G2.X(3)}" cy="${G2.Y(v)}" r="7" fill="${CY}" opacity="${p.mk}"/>`+T(G2.X(3)+10,G2.Y(v)-10,'|X(3)| = '+v.toFixed(3),{c:CI,w:700,s:14,m:1,op:p.mk})}
 s+=T(40,44,ro>0.5?`x(t): pulse T = ${f2(p.T)}`:`x(t) = e^(−${f2(p.a)}t)u(t)`,{c:CX,w:700,s:14,m:1})+T(350,44,'|X(ω)|',{c:CY,w:700,s:14,m:1});
 s+=T(165,384,ar('الزمن'),{a:'middle',s:13})+T(482,384,ar('التردد ω'),{a:'middle',s:13});
 return s;
}};

SC.dtft={init:{w:0,trace:0},draw(p){
 const x=[1,2,1],cx=180,cy=205,sc=36;let s=`<circle cx="${cx}" cy="${cy}" r="${4*sc}" fill="none" stroke="${CL}" stroke-width="1.5" stroke-dasharray="4 5"/><line x1="20" x2="340" y1="${cy}" y2="${cy}" stroke="#3a4c5f"/><line x1="${cx}" x2="${cx}" y1="45" y2="365" stroke="#3a4c5f"/>`+T(330,cy-8,'Re',{a:'end',s:12})+T(cx+8,58,'Im',{s:12});
 let zr=0,zi=0;x.forEach((v,n)=>{const a=[cx+zr*sc,cy-zi*sc];zr+=v*Math.cos(p.w*n);zi-=v*Math.sin(p.w*n);const b=[cx+zr*sc,cy-zi*sc];s+=arrow(a[0],a[1],b[0],b[1],CX,3);if(Math.hypot(b[0]-a[0],b[1]-a[1])>24)s+=T((a[0]+b[0])/2+10,(a[1]+b[1])/2-8,'n='+n,{c:CX,s:12,m:1})});
 s+=arrow(cx,cy,cx+zr*sc,cy-zi*sc,CY,4.2);
 const G=plot(-Math.PI,Math.PI,-0.2,4.6,372,624,60,330),mag=w=>Math.hypot(1+2*Math.cos(w)+Math.cos(2*w),2*Math.sin(w)+Math.sin(2*w)),ws=rng(-Math.PI,Math.PI,400);
 s+=`<line x1="${G.L}" x2="${G.R}" y1="${G.Y(0)}" y2="${G.Y(0)}" stroke="#3a4c5f"/><line x1="${G.X(0)}" x2="${G.X(0)}" y1="${G.T}" y2="${G.B}" stroke="${CL}"/>`;
 [[-Math.PI,'−π'],[0,'0'],[Math.PI,'π']].forEach(([v,l])=>s+=T(G.X(v),G.B+18,l,{a:'middle',s:12,m:1}));
 s+=glow(P(ws.map(w=>[G.X(w),G.Y(mag(w))])),CY,2.4,0.22+0.1*p.trace);
 const seg=ws.filter(w=>p.w>=0?w>=0&&w<=p.w:w<=0&&w>=p.w);if(seg.length>1&&p.trace>0.01)s+=glow(P(seg.map(w=>[G.X(w),G.Y(mag(w))])),CY,3.4,p.trace);
 s+=`<line x1="${G.X(p.w)}" x2="${G.X(p.w)}" y1="${G.T}" y2="${G.B}" stroke="${CH}" stroke-width="1.6"/><circle cx="${G.X(p.w)}" cy="${G.Y(mag(p.w))}" r="7" fill="${CY}"/>`;
 s+=T(380,44,'|X(e^jΩ)|',{c:CY,w:700,s:14,m:1})+T(20,44,'Ω = '+piS(p.w),{c:CH,w:700,s:16,m:1})+T(20,385,'X = '+cS(zr,zi),{c:CY,w:700,s:16,m:1})+T(340,385,'|X| = '+f2(Math.hypot(zr,zi)),{a:'end',c:CI,w:700,s:15,m:1});
 return s;
}};

/* ---------- Topic 4 ---------- */
SC.dac={init:{code:29,wop:0,stack:0,v:0,fs:0,res:0},draw(p){
 const code=Math.round(p.code),bits=code.toString(2).padStart(5,'0');let s='';
 [...bits].forEach((b,i)=>{const x=140+i*76,on=b==='1',w=2**(4-i);s+=cell(x,26,62,62,b,{fill:on?'rgba(76,195,255,.85)':'#0e1823',stroke:on?CX:'#2a3a4c',tc:on?'#04121c':CM,s:26});s+=T(x+31,108,w,{a:'middle',c:on?CI:CM,s:14,m:1,op:p.wop})+T(x+31,124,'2'+'⁴³²¹⁰'[i],{a:'middle',s:11,m:1,op:p.wop*0.8})});
 if(p.stack>0.01){const u=430/31;let x=105;const segs=[...bits].map((b,i)=>b==='1'?2**(4-i):0).filter(Boolean);
  segs.forEach((w,i)=>{const wd=w*u*p.stack;s+=`<rect x="${x}" y="146" width="${Math.max(0,wd-3)}" height="34" rx="6" fill="${[CX,CH,CP,CG,CY][i%5]}" opacity=".85"/>`;if(wd>22)s+=T(x+wd/2,168,w,{a:'middle',c:'#08111a',w:700,s:14,m:1});x+=wd});
  s+=T(x+10,169,'D = '+segs.reduce((a,b)=>a+b,0),{c:CI,w:700,s:16,m:1,op:p.stack})}
 const F=plot(0,32,0,16.8,80,600,214,372),pts=[];for(let c=0;c<32;c++)pts.push([F.X(c),F.Y(0.5*c)],[F.X(c+1),F.Y(0.5*c)]);
 s+=`<g opacity="${(0.25+0.75*p.v).toFixed(3)}"><line x1="${F.L}" x2="${F.R}" y1="${F.B}" y2="${F.B}" stroke="#3a4c5f"/><line x1="${F.L}" x2="${F.L}" y1="${F.T}" y2="${F.B}" stroke="#3a4c5f"/>${glow(P(pts),CX,2.2)}</g>`;
 if(p.v>0.01){const px=F.X(p.code+0.5),py=F.Y(0.5*p.code);s+=`<g opacity="${p.v}"><line x1="${F.L}" x2="${px}" y1="${py}" y2="${py}" stroke="${CY}" stroke-dasharray="4 4"/><circle cx="${px}" cy="${py}" r="7" fill="${CY}"/></g>`+T(F.L-8,py+5,f2(0.5*p.code)+' V',{a:'end',c:CY,w:700,s:14,m:1,op:p.v})}
 if(p.fs>0.01)s+=`<line x1="${F.L}" x2="${F.R}" y1="${F.Y(15.5)}" y2="${F.Y(15.5)}" stroke="${CH}" stroke-dasharray="6 5" opacity="${p.fs}"/>`+T(F.R,F.Y(15.5)-8,'F.S. = 15.5 V',{a:'end',c:CH,w:700,s:13,m:1,op:p.fs});
 if(p.res>0.01){const c=20,x1=F.X(c+1),y1=F.Y(0.5*c),y2=F.Y(0.5*(c+1));s+=`<g opacity="${p.res}"><line x1="${x1+10}" x2="${x1+10}" y1="${y1}" y2="${y2}" stroke="${CG}" stroke-width="2.5"/><line x1="${x1+4}" x2="${x1+16}" y1="${y1}" y2="${y1}" stroke="${CG}" stroke-width="2.5"/><line x1="${x1+4}" x2="${x1+16}" y1="${y2}" y2="${y2}" stroke="${CG}" stroke-width="2.5"/></g>`+T(x1+22,(y1+y2)/2+5,'K = 0.5 V',{c:CG,w:700,s:13,m:1,op:p.res})}
 s+=T(F.R,F.B+18,ar('الكود من 0 لـ 31'),{a:'end',s:12});
 return s;
}};

SC.adc={init:{k:0,va:0,cmp:0,done:0},draw(p){
 const k=Math.floor(p.k+1e-6),st=0.01,F=plot(0,410,0,4.5,64,612,96,370);let s='';
 s+=`<line x1="${F.L}" x2="${F.R}" y1="${F.B}" y2="${F.B}" stroke="#3a4c5f"/><line x1="${F.L}" x2="${F.L}" y1="${F.T}" y2="${F.B}" stroke="#3a4c5f"/>`;
 for(let v=1;v<=4;v++)s+=`<line x1="${F.L}" x2="${F.R}" y1="${F.Y(v)}" y2="${F.Y(v)}" stroke="${CL}"/>`+T(F.L-8,F.Y(v)+4,v+' V',{a:'end',s:11,m:1});
 s+=`<line x1="${F.L}" x2="${F.R}" y1="${F.Y(3.728)}" y2="${F.Y(3.728)}" stroke="${CH}" stroke-width="2.4" stroke-dasharray="8 6" opacity="${p.va}"/>`+T(F.R,F.Y(3.728)-10,'VA = 3.728 V',{a:'end',c:CH,w:700,s:14,m:1,op:p.va});
 const pts=[[F.X(0),F.Y(0)]];for(let c=1;c<=k;c++)pts.push([F.X(c),F.Y(st*(c-1))],[F.X(c),F.Y(st*c)]);
 if(k>0)s+=glow(P(pts),CX,2.4);s+=`<circle cx="${F.X(k)}" cy="${F.Y(st*k)}" r="7" fill="${p.done>0.5?CY:CX}"/>`;
 const b=k.toString(2).padStart(10,'0');[...b].forEach((d,i)=>s+=cell(300+i*31,18,27,34,d,{fill:d==='1'?'rgba(76,195,255,.8)':'#0e1823',stroke:d==='1'?CX:'#2a3a4c',tc:d==='1'?'#04121c':CM,s:15,r:6}));
 s+=T(20,32,ar('العداد')+' = '+k,{c:CI,w:700,s:15})+T(20,56,'VAX = '+(st*k).toFixed(2)+' V',{c:CX,w:700,s:15,m:1});
 if(p.cmp>0.01||p.done>0.01){const dn=p.done>0.5;s+=`<rect x="300" y="62" width="306" height="26" rx="13" fill="${dn?'rgba(255,107,154,.14)':'rgba(255,159,67,.1)'}" stroke="${dn?CY:CH}" opacity="${Math.max(p.cmp,p.done)}"/>`+T(453,80,dn?ar('VAX ≥ VA ← الـ comparator وقف العد'):ar('VAX < VA ← كمّل عد'),{a:'middle',c:dn?CY:CH,w:700,s:13,op:Math.max(p.cmp,p.done)})}
 s+=T(F.R,F.B+18,'clock pulses',{a:'end',s:12});
 return s;
}};

/* ---------- Topic 5 ---------- */
SC.c1d={init:{pos:0,win:0,zr:-1,relu:0,pool:0},draw(p){
 const x=[4,1,-2,3,0,2,-1,5],w=[1,0,-2],z=[8,-5,-2,-1,2,-8],rl=z.map(v=>Math.max(0,v)),mp=[8,0,2],cw=62,x0=72,X=i=>x0+i*cw;let s='';
 const lab=(y,l,c,op=1)=>T(14,y+33,l,{c,w:700,s:13,m:1,op});
 s+=lab(30,'x',CX)+lab(118,'w',CH,p.win)+lab(190,'z',CY)+lab(270,'ReLU',CG,Math.max(.25,p.relu))+lab(345,'Max',CP,Math.max(.25,p.pool));
 x.forEach((v,i)=>s+=cell(X(i),30,cw-8,48,v,{fill:tint(v,5),stroke:'#2a3a4c'}));
 if(p.win>0.01){const wx=X(p.pos)-5;s+=`<g opacity="${p.win.toFixed(3)}"><rect x="${wx}" y="22" width="${3*cw+2}" height="146" rx="12" fill="rgba(255,159,67,.07)" stroke="${CH}" stroke-width="2.4"/></g>`;w.forEach((v,i)=>s+=cell(X(p.pos)+i*cw,110,cw-8,42,v,{fill:'rgba(255,159,67,.16)',stroke:CH,op:p.win}));
  s+=arrow(X(p.pos)+1.5*cw-4,170,X(p.pos)+1.5*cw-4,188,CH,2.4,p.win)}
 const m=Math.floor(Math.min(p.zr,p.pos)+0.04);
 z.forEach((v,i)=>{const on=i<=m&&p.zr>=0;s+=cell(X(i+1),190,cw-8,48,on?v:'',{fill:on?tint(v,8):'#0e1823',stroke:on&&i===Math.round(p.pos)&&p.win>0.5?CY:'#2a3a4c',sw:on&&i===Math.round(p.pos)&&p.win>0.5?2.4:1.4})});
 rl.forEach((v,i)=>s+=cell(X(i+1),270,cw-8,48,v,{fill:tint(v,8),op:p.relu}));
 if(p.relu>0.01)z.forEach((v,i)=>{if(v<0)s+=T(X(i+1)+cw/2-4,264,'0',{a:'middle',c:CG,s:11,m:1,op:p.relu})});
 mp.forEach((v,i)=>s+=cell(X(1+2*i),345,2*cw-8,46,v,{fill:tint(v,8),stroke:CP,op:p.pool}));
 return s;
}};

SC.rf={init:{top:0,l2:0,l1:0,brk:0},draw(p){
 const X=i=>84+(i+2)*36.6,yI=330,y1=220,y2=105;let s='';
 const lab=(y,l,op)=>T(16,y+5,l,{c:CI,w:700,s:13,op});
 s+=lab(yI,ar('الدخل'),1)+lab(y1,ar('طبقة 1'),Math.max(.35,p.l2))+lab(y2,ar('طبقة 2'),Math.max(.35,p.top));
 if(p.l2>0.01)for(let j=0;j<5;j++)s+=`<line x1="${X(4)}" y1="${y2}" x2="${X(j+2)}" y2="${y1}" stroke="${CH}" stroke-width="2" opacity="${(0.7*p.l2).toFixed(3)}"/>`;
 if(p.l1>0.01)for(let j=0;j<5;j++)for(let q=0;q<5;q++)s+=`<line x1="${X(j+2)}" y1="${y1}" x2="${X(j+q)}" y2="${yI}" stroke="${CX}" stroke-width="1.5" opacity="${(0.45*p.l1).toFixed(3)}"/>`;
 for(let i=-2;i<=10;i++){const on=i>=0&&i<=8;s+=`<circle cx="${X(i)}" cy="${yI}" r="11" fill="${on?`rgba(76,195,255,${(0.15+0.8*p.l1).toFixed(2)})`:'#162231'}" stroke="${on&&p.l1>0.5?CX:'#2a3a4c'}" stroke-width="1.5"/>`}
 for(let i=0;i<=8;i++){const on=i>=2&&i<=6;s+=`<circle cx="${X(i)}" cy="${y1}" r="11" fill="${on?`rgba(255,159,67,${(0.15+0.8*p.l2).toFixed(2)})`:'#162231'}" stroke="${on&&p.l2>0.5?CH:'#2a3a4c'}" stroke-width="1.5"/>`}
 for(let i=2;i<=6;i++)s+=`<circle cx="${X(i)}" cy="${y2}" r="11" fill="${i===4?`rgba(255,107,154,${(0.2+0.8*p.top).toFixed(2)})`:'#162231'}" stroke="${i===4&&p.top>0.5?CY:'#2a3a4c'}" stroke-width="1.5"/>`;
 if(p.brk>0.01)s+=`<g opacity="${p.brk}"><path d="M${X(0)} ${yI+22}v10H${X(8)}v-10" fill="none" stroke="${CG}" stroke-width="2.4"/></g>`+T((X(0)+X(8))/2,yI+52,ar('9 عينات = 8 مسافات = 4 ms'),{a:'middle',c:CG,w:700,s:14,op:p.brk});
 s+=T(624,40,'R = '+(p.l1>0.5?9:p.l2>0.5?5:1),{a:'end',c:CY,w:700,s:18,m:1});
 return s;
}};

SC.c2d={init:{r:0,c:0,win:0,zr:-1,relu:0},draw(p){
 const I=[[1,2,0,1],[0,1,3,1],[2,0,1,0],[1,1,0,2]],K=[[1,0,-1],[1,0,-1],[1,0,-1]],Z=[[-1,1],[-1,-1]],cs=58,ix=24,iy=70;let s='';
 s+=T(ix,48,ar('الصورة'),{c:CI,w:700,s:14})+T(300,48,ar('الكيرنل'),{c:CI,w:700,s:14})+T(470,48,ar('الخرج'),{c:CI,w:700,s:14});
 I.forEach((row,r)=>row.forEach((v,c)=>s+=cell(ix+c*cs,iy+r*cs,cs-6,cs-6,v,{fill:`rgba(233,239,245,${(0.05+0.25*v/3).toFixed(2)})`})));
 if(p.win>0.01)s+=`<rect x="${ix+p.c*cs-4}" y="${iy+p.r*cs-4}" width="${3*cs+2}" height="${3*cs+2}" rx="12" fill="rgba(255,159,67,.08)" stroke="${CH}" stroke-width="2.6" opacity="${p.win.toFixed(3)}"/>`;
 K.forEach((row,r)=>row.forEach((v,c)=>s+=cell(300+c*44,iy+20+r*44,40,40,v,{fill:tint(v,1),s:14})));
 const m=Math.floor(p.zr+0.04);
 Z.forEach((row,r)=>row.forEach((v,c)=>{const idx=r*2+c,on=idx<=m&&p.zr>=0,cur=on&&p.win>0.5&&r===Math.round(p.r)&&c===Math.round(p.c);const rv=Math.max(0,v),shown=p.relu>0.5?rv:v;s+=cell(470+c*66,iy+20+r*66,60,60,on?shown:'',{fill:on?tint(shown,1.2):'#0e1823',stroke:cur?CY:'#2a3a4c',sw:cur?2.6:1.4,s:18})}));
 if(p.win>0.01){const r=Math.round(p.r),c=Math.round(p.c);s+=arrow(ix+(p.c+1.5)*cs,iy+(p.r+3)*cs+6,470+c*66+30,iy+20+r*66+66,CH,2.2,p.win*0.7)}
 if(p.relu>0.01)s+=T(536,iy+176,'ReLU: max(0, z)',{a:'middle',c:CG,w:700,s:14,m:1,op:p.relu});
 return s;
}};

window.SCENES=SC;
})();
