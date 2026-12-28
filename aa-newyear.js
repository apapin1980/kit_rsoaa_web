(function(){
"use strict";

const bottom=true; // хвоя в конце страницы
const kit=document.getElementById('aa-map-kit');
if(!kit || document.getElementById('aany-top'))return;
const host=document.createElement('div');
host.id='aany-top';
kit.before(host);
const root=host.attachShadow({mode:'open'});
let footer,flakes,resize,timer,cleanup;
function season(){
 const d=new Date(),m=d.getMonth()+1;
 return (m===12 && d.getDate()>=15) || (m===1 && d.getDate()<15);
}
function draw(canvas,low){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 const scale=Math.min(2,devicePixelRatio||1);
 canvas.width=w*scale;canvas.height=h*scale;
 const c=canvas.getContext('2d');
 c.scale(scale,scale);
 if(low){c.translate(0,h);c.scale(1,-1)}
 const u=h/(low?34:88);
 c.scale(u,u);
 const W=w/u;
 let seed=105;
 function r(){seed=seed*16807%2147483647;return seed/2147483647}
 function line(x,y,X,Y,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 function dot(x,y,a,color){c.fillStyle=color;c.beginPath();c.arc(x,y,a,0,Math.PI*2);c.fill()}
 c.fillStyle='#073b32';c.fillRect(0,0,W,13);
 function twig(x,y,angle,len,k){
 c.save();c.translate(x,y);c.rotate(angle);
 line(0,0,len,0,'#70512a',1.3);
 for(let j=0;j<len;j+=.55){
 const a=5+r()*10,b=(r()-.5)*3;
 const color=['#082f25','#10553d','#21704c','#39835d','#70a36c','#a0c68e'][Math.floor(r()*3)+k];
 line(j,b,j+a*.8,b+(j%2<1?1:-1)*a*(.2+r()*.65),color,.6+r()*.65)
 }
 c.restore()
 }
 for(let k=0;k<3;k++)for(let x=-45;x<W+45;x+=8){
 const dir=r()<.5?1:-1;
 twig(x,-5+r()*11,1.57+dir*(.2+r()*1.25),16+r()*24-k*6,k)
 }
 for(let x=0;x<W;x+=19+r()*12){
 const y=13+10*Math.sin(x*.058);
 const g=c.createRadialGradient(x,y,0,x,y,10);
 g.addColorStop(0,'#fffada');g.addColorStop(.24,'#ffd772');g.addColorStop(1,'#ffb30000');
 dot(x,y,10,g);dot(x,y,1.7,'#fffbe8')
 }
 if(low)return;
 const n=Math.max(4,Math.round(W/66)),step=W/n;
 for(let i=0;i<n;i++){
 const x=(i+.48)*step,y=[54,38,48,35,55,42][i%6],a=Math.min(step*.32,[18,11,15,10,19,13][i%6]);
 const colors=[['#ff6a63','#d51937','#610724'],['#fffbd1','#edac38','#934000'],['#79ceff','#2063be','#092558'],['#ffffff','#deeef5','#8199aa']][i%4];
 line(x,5,x,y,'#efc465',1);
 c.fillStyle='#dea839';c.fillRect(x-4,y-a-4,8,7);
 line(x-3,y-a-3,x+3,y-a-3,'#fff3a4',1.6);
 const g=c.createRadialGradient(x-a*.38,y-a*.48,0,x,y,a);
 colors.forEach((v,j)=>g.addColorStop(j*.5,v));
 c.shadowColor='#00203855';c.shadowBlur=5;c.shadowOffsetY=3;
 dot(x,y,a,g);c.shadowColor='transparent';
 dot(x-a*.38,y-a*.49,a*.16,'#ffffffaa');
 c.beginPath();c.arc(x,y,a*.84,.55,2.4);c.strokeStyle='#ffecac';c.lineWidth=1;c.stroke();
 for(let j=-2;j<=2;j++)dot(x+j*a*.28,y+a*(.57-.045*j*j),1,'#fff3c3')
 }
}
function start(){
 root.innerHTML=`<style>
 :host{display:block;position:relative;padding-bottom:31px;background:#d6ecfc}
 canvas{display:block;width:100%;height:clamp(67px,11vw,96px);pointer-events:none}
 button{position:absolute;right:10px;bottom:2px;min-height:40px;touch-action:manipulation;box-shadow:0 2px 6px #16477616;border:1px solid #c8dcec;background:#fffffff5;border-radius:22px;padding:7px 12px;color:#164776;font:600 13px Arial;cursor:pointer}
 </style><canvas aria-hidden="true"></canvas><button type="button"></button>`;
 const top=root.querySelector('canvas'),btn=root.querySelector('button');
 footer=document.createElement('div');
 if(bottom){
 footer.style.cssText='display:block;pointer-events:none;background:#d6ecfc';
 footer.attachShadow({mode:'open'}).innerHTML='<canvas aria-hidden="true" style="display:block;width:100%;height:32px"></canvas>';
 (document.getElementById('allrecords')||document.body).append(footer)
 }
 flakes=document.createElement('div');
 flakes.setAttribute('aria-hidden','true');
 flakes.style.cssText='position:fixed;inset:0;pointer-events:none!important;overflow:hidden;z-index:0';
 document.body.append(flakes);
 const sky=flakes.attachShadow({mode:'open'});
 sky.innerHTML=`<style>
 i{position:absolute;pointer-events:none;top:-35px;font:normal 18px Arial;color:#8cd3f9;text-shadow:0 0 2px white;animation:fall linear infinite}
 @keyframes fall{0%{transform:translate(0,0)}50%{transform:translate(24px,55vh) rotate(95deg)}100%{transform:translate(-12px,calc(100vh + 70px)) rotate(195deg)}}
 @media(max-width:600px){i:nth-of-type(n+23){display:none}}
 </style>`;
 for(let i=0;i<48;i++){
 const f=document.createElement('i');
 f.textContent=i%3?'❄':'•';
 f.style.cssText='left:'+Math.random()*100+'%;opacity:'+(0.31+Math.random()*.32)+';font-size:'+(11+Math.random()*13)+'px;animation-duration:'+(10+Math.random()*14)+'s;animation-delay:-'+Math.random()*24+'s';
 sky.append(f)
 }
 // Маска исключает интерактивные зоны. Карту только читаем.
 const map=document.getElementById('aa-map-kit');
 let frame=0;
 function mask(){
   frame=0;
   if(!flakes||flakes.style.display==='none')return;
   let path='M0 0H'+innerWidth+'V'+innerHeight+'H0Z';
   for(const e of [btn,...(map?.shadowRoot?.querySelectorAll('.site-header,.search-block,.map-bottom,#mapSound,.help')||[])]){
     const b=e.getBoundingClientRect();
     if(!b.width||b.bottom<0||b.top>innerHeight)continue;
     path+='M'+b.left+' '+b.top+'H'+b.right+'V'+b.bottom+'H'+b.left+'Z';
   }
   flakes.style.clipPath='path(evenodd, "'+path+'")';
   const voice=map?.shadowRoot?.getElementById('voiceBtn');
   flakes.style.bottom=voice?Math.max(0,innerHeight-voice.getBoundingClientRect().top+5)+'px':'0';
 }
 function schedule(){if(!frame&&flakes.style.display!=='none')frame=requestAnimationFrame(mask)}
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function snow(on){
 flakes.style.display=on?'block':'none';
 btn.textContent=on?'❄ Выключить снег':'❄ Включить снег';
 btn.setAttribute('aria-pressed',String(on));
   if(on)schedule();
   btn.onclick=()=>{try{localStorage.setItem('aa.ny.snow',on?'off':'on')}catch{} snow(!on)}
 }
 let pref;
 try{pref=localStorage.getItem('aa.ny.snow')}catch{}
 snow(!motion.matches&&pref!=='off');
 const reduce=()=>{if(motion.matches)snow(false)};
 motion.addEventListener?.('change',reduce);
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule);
 cleanup=()=>{removeEventListener('scroll',schedule);removeEventListener('resize',schedule);motion.removeEventListener?.('change',reduce);cancelAnimationFrame(frame)};
 function paint(){draw(top,false);if(bottom)draw(footer.shadowRoot.firstChild,true)}
 paint();
 resize=new ResizeObserver(items=>{schedule();if(items.some(i=>i.target===top)){clearTimeout(timer);timer=setTimeout(paint,100)}});
 resize.observe(top);
 if(map)resize.observe(map);
}
function check(){
 if(season()){if(!flakes)start()}
 else if(flakes){cleanup();resize.disconnect();clearTimeout(timer);footer.remove();flakes.remove();flakes=null;root.innerHTML=''}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',check,{once:true});else check();
document.addEventListener('visibilitychange',check);setInterval(check,60000);
})();
