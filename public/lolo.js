// Lolo the axolotl, for the pages outside the map. Needs rough.js loaded first.
// drawLolo(svg, {sleepy}) draws into an <svg viewBox="-62 -56 124 112">.
// Gills sway with CSS (.lolo-gill) and stop for reduced motion. Add class "thinking" to the svg to wiggle faster.
(()=>{
const GILLS=[['--design',-1,-20,-46,-40],['--sys',-1,-9,-55,-18],['--air',-1,2,-50,6],['--auto',1,-20,46,-40],['--ai',1,-9,55,-18],['--make',1,2,50,6]];
const FALLBACK={'--design':'#e2a400','--sys':'#2f5fb3','--air':'#2e9466','--auto':'#2aa7bd','--ai':'#8a6fd6','--make':'#e04f8c'};
const st=document.createElement('style');
st.textContent=`.lolo-gill{animation:lologill 2.6s ease-in-out infinite}.thinking .lolo-gill{animation-duration:.7s}
@keyframes lologill{50%{transform:rotate(7deg)}}
.lolo-wave{animation:lolowave 1.6s ease-in-out infinite;transform-origin:-18px 24px}@keyframes lolowave{50%{transform:rotate(-14deg)}}
@media (prefers-reduced-motion:reduce){.lolo-gill,.lolo-wave{animation:none}}`;
document.head.append(st);
window.drawLolo=function(el,opt={}){
  if(!window.rough||!el)return;
  const NS='http://www.w3.org/2000/svg',mk=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
  const css=getComputedStyle(document.documentElement),cv=v=>css.getPropertyValue(v).trim()||FALLBACK[v];
  const ink='#3a2a22',paper='#fffbf2',pink='#f2a0b4',r=rough.svg(el),o={roughness:1.3,seed:opt.seed||5,stroke:ink,strokeWidth:1.8,bowing:1.2};
  const hand=(g,x,y,a)=>[-0.7,0,0.7].forEach(d=>g.append(r.line(x,y,x+Math.cos(a+d)*5,y+Math.sin(a+d)*5,{...o,strokeWidth:1.4})));
  GILLS.forEach(([v,sd,by,tx,ty],k)=>{const bx=sd*27,c=cv(v),g=mk('g',{class:'lolo-gill',style:`transform-origin:${bx}px ${by}px;animation-delay:${-k*.37}s`});el.append(g);
    g.append(r.curve([[bx,by],[(bx+tx)/2,(by+ty)/2-6],[tx,ty]],{...o,stroke:c,strokeWidth:3.4,roughness:1}));
    [.35,.6,.85].forEach(t=>{const x=bx+(tx-bx)*t,y=by+(ty-by)*t-5*Math.sin(Math.PI*t),a=Math.atan2(ty-by,tx-bx);g.append(r.line(x,y,x+Math.cos(a-1.3*sd)*6*sd,y+Math.sin(a-1.3*sd)*6,{...o,stroke:c,strokeWidth:2,roughness:.8}))})});
  el.append(r.path('M12 30 C30 40 48 38 52 22 C54 14 46 12 44 20 C40 30 26 30 16 22',{...o,fill:pink,fillStyle:'hachure',hachureGap:3.6,fillWeight:1.3,hachureAngle:30}));
  el.append(r.linearPath([[-10,38],[-12,48],[-18,50]],o));el.append(r.linearPath([[8,38],[9,48],[15,50]],o));
  el.append(r.ellipse(0,26,40,30,{...o,fill:pink,fillStyle:'hachure',hachureGap:3.4,fillWeight:1.4,hachureAngle:-38}));
  el.append(r.ellipse(0,-6,62,46,{...o,fill:pink,fillStyle:'hachure',hachureGap:3.4,fillWeight:1.5,hachureAngle:-38}));
  [['--ai',-7,26],['--air',0,31],['--make',7,26]].forEach(([v,x,y])=>el.append(r.circle(x,y,4,{...o,stroke:'none',fill:cv(v),fillStyle:'solid'})));
  el.append(r.ellipse(-21,4,8,4,{...o,stroke:'none',fill:'#d9534f',fillStyle:'zigzag',hachureGap:2.2,fillWeight:1}));el.append(r.ellipse(21,4,8,4,{...o,stroke:'none',fill:'#d9534f',fillStyle:'zigzag',hachureGap:2.2,fillWeight:1}));
  if(opt.sleepy){el.append(r.curve([[-20,-9],[-15,-5],[-10,-9]],{...o,strokeWidth:2}));el.append(r.curve([[10,-9],[15,-5],[20,-9]],{...o,strokeWidth:2}));el.append(r.curve([[-8,4],[0,7],[8,4]],o));
    el.append(r.curve([[-18,26],[-24,34],[-22,40]],o));el.append(r.curve([[18,26],[24,34],[22,40]],o));return}
  [-15,15].forEach(x=>{el.append(r.circle(x,-9,9,{...o,fill:ink,fillStyle:'solid',strokeWidth:1}));el.append(mk('circle',{cx:x+2,cy:-11,r:1.6,fill:paper}))});
  el.append(r.curve([[-13,3],[-6,8],[0,9],[6,8],[13,3]],o));
  const wv=mk('g',{class:opt.still?'':'lolo-wave'});el.append(wv);wv.append(r.curve([[-18,24],[-28,20],[-34,10],[-34,2]],o));hand(wv,-34,2,-1.6);
  el.append(r.curve([[18,26],[26,32],[28,40]],o));hand(el,28,40,1.4);
};
})();
