
import { chromium } from 'playwright';
import fs from 'fs';
const FPS=30, W=1440, H=740;
const BASE='https://llm-cost-optimizer-six.vercel.app';
const REPORT='BamAF8T7EtL99VxGhx3yag';
const OUT='public/frames/main';
const STOP=process.env.STOP||'';
fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const SENTENCE='A customer support chatbot that handles about 80,000 chats a day. Each chat sends about 1,500 tokens and gets about 300 back. It runs on GPT-6.2 Sol.';
const INTAKE={lines:[{line:{model:'gpt-6.2-sol',requests:2400000,inputTokens:1500,outputTokens:300,task:'chat',quality:'good',repeatShare:0.5,delayShare:0,usesCaching:false,usesBatch:false},inferred:['quality','repeatPct','waitPct']}]};

const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,colorScheme:'light'});
await ctx.addInitScript(()=>{
  window.__anim=new Map();
  window.__stepAnims=(now)=>{
    for(const a of document.getAnimations()){
      let r=window.__anim.get(a);
      if(!r){ r={t0:now}; window.__anim.set(a,r); try{a.pause();}catch(e){} try{a.currentTime=0;}catch(e){} }
      else { try{a.currentTime=now-r.t0;}catch(e){} }
    }
  };
  const st=document.createElement('style'); st.textContent='html{scroll-behavior:auto!important} *{caret-color:transparent}';
  document.addEventListener('DOMContentLoaded',()=>document.head.appendChild(st));
});
const page=await ctx.newPage();
await page.clock.install({time:new Date('2026-12-21T09:00:00Z')});
let release; const gate=new Promise(r=>release=r);
await page.route('**/api/intake',async route=>{ await gate; await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(INTAKE)}); });
await page.route('**/api/reports',async route=>{ if(route.request().method()==='POST') await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({id:REPORT})}); else await route.continue(); });

let idx=0; const marks={}; const cursor=[]; const clicks=[]; const keys=[];
let cur={x:W+60,y:H-80,down:false}; let curTween=null; let scrollTween=null; let scrollY=0;
const ease=t=>t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const mark=n=>{marks[n]=idx;};
let nextAdv=0;
async function tick(){
  const now=idx*1000/FPS;
  if(curTween){ const k=Math.min(1,(idx-curTween.i0)/curTween.n); const e=ease(k); const t=e;
    const {p0,p1,c}=curTween; const u=1-t;
    cur.x=u*u*p0.x+2*u*t*c.x+t*t*p1.x; cur.y=u*u*p0.y+2*u*t*c.y+t*t*p1.y;
    await page.mouse.move(cur.x,cur.y); if(k>=1) curTween=null; }
  if(scrollTween){ const k=Math.min(1,(idx-scrollTween.i0)/scrollTween.n); scrollY=scrollTween.y0+(scrollTween.y1-scrollTween.y0)*ease(k); if(k>=1) scrollTween=null; }
  await page.clock.runFor(idx%3===1?34:33);
  await page.evaluate(({n,y})=>{ if(y!=null) window.scrollTo(0,y); window.__stepAnims&&window.__stepAnims(n); },{n:now,y:scrollTween||scrollY?scrollY:null});
  await page.screenshot({path:OUT+'/f'+String(idx).padStart(5,'0')+'.jpg',type:'jpeg',quality:92,caret:'initial'});
  cursor.push([Math.round(cur.x*10)/10,Math.round(cur.y*10)/10,cur.down?1:0]);
  idx++;
}
const wait=async s=>{ const n=Math.round(s*FPS); for(let i=0;i<n;i++) await tick(); };
const moveTo=(x,y,s)=>{ const p0={x:cur.x,y:cur.y}, p1={x,y}; const dx=p1.x-p0.x, dy=p1.y-p0.y; const d=Math.hypot(dx,dy)||1;
  const c={x:(p0.x+p1.x)/2-dy/d*d*0.08, y:(p0.y+p1.y)/2+dx/d*d*0.08};
  curTween={p0,p1,c,i0:idx,n:Math.max(2,Math.round((s??Math.min(1.3,0.45+d/1400))*FPS))}; };
const scrollToY=(y,s)=>{ scrollTween={y0:scrollY,y1:y,i0:idx,n:Math.max(1,Math.round(s*FPS))}; };
const center=async loc=>{ const bb=await loc.first().boundingBox(); return {x:bb.x+bb.width/2,y:bb.y+bb.height/2,bb}; };
async function goCursor(loc,s){ const c=await center(loc); moveTo(c.x,c.y,s); const n=curTween.n; await wait(n/FPS+0.05); return c; }
async function click(loc,s,name){ const c=await goCursor(loc,s); cur.down=true; await page.mouse.down(); await wait(0.07); clicks.push(idx); if(name) mark(name); await page.mouse.up(); cur.down=false; return c; }
async function typeText(text,cps){
  let t=0; const sched=[]; for(const ch of text){ let g=1/cps*(0.6+Math.random()*0.9); if(ch===' ') g*=1.1; if(ch==='.'||ch===',') g+=0.18; t+=g; sched.push([t,ch]); }
  const t0=idx/FPS; let i=0; const total=sched[sched.length-1][0];
  while(i<sched.length){ const now=idx/FPS-t0; while(i<sched.length&&sched[i][0]<=now){ await page.keyboard.type(sched[i][1]); keys.push(t0+sched[i][0]); i++; } await tick(); }
}
const save=()=>fs.writeFileSync('src/meta.json',JSON.stringify({fps:FPS,w:W,h:H,total:idx,marks,cursor,clicks,keys,sentence:SENTENCE}));

await page.goto(BASE,{waitUntil:'domcontentloaded',timeout:60000});
await page.waitForSelector('textarea',{timeout:60000});
await page.waitForFunction(()=>{const t=document.querySelector('textarea');return t&&Object.keys(t).some(k=>k.startsWith('__reactProps'))},null,{timeout:60000});
await page.waitForTimeout(600);
const nowMs=await page.evaluate(()=>Date.now()); await page.clock.pauseAt(new Date(nowMs+500));
await wait(0.8); mark('home'); await wait(0.6);
// describe
const ta=page.locator('textarea').first();
await click(ta,0.9,'clickText'); await wait(0.35);
mark('typeStart'); await typeText(SENTENCE,21); mark('typeEnd'); await wait(0.6);
if(STOP==='type'){save();await b.close();process.exit(0);}
// estimate
await click(page.getByRole('button',{name:/estimate savings/i}),0.8,'estimate');
moveTo(cur.x+120,cur.y+90,1.2);
await wait(1.7); mark('release'); release();
await wait(3.2); mark('filled'); await wait(1.0);
if(STOP==='fill'){save();await b.close();process.exit(0);}
// review
const rb=page.getByRole('button',{name:/review and calculate/i});
const rbb=await rb.boundingBox(); const targetY=Math.max(0,scrollY+rbb.y-H+160);
scrollToY(targetY,1.1); await wait(1.3);
await click(rb,0.8,'review');
for(let i=0;i<60;i++){ await tick(); if(page.url().includes('/review')) break; }
scrollY=0; await wait(0.3); mark('reviewScreen'); await wait(2.6);
await click(page.getByRole('button',{name:/looks right/i}),0.9,'looksRight'); await wait(0.8);
await click(page.getByRole('button',{name:/calculate savings/i}),0.9,'calculate');
for(let i=0;i<80;i++){ await tick(); if(page.url().includes('/results')) break; }
scrollY=0; await wait(0.2); mark('results'); await wait(3.0);
if(STOP==='results'){save();await b.close();process.exit(0);}
// savings bars
cursor.length; 
scrollToY(430,1.1); await wait(1.2); mark('bars'); await wait(2.6);
// line by line
scrollToY(985,1.2); await wait(1.3); mark('lines'); await wait(4.0);
// compare + chart
const cmp=page.getByText('Compare the top options',{exact:false}).first();
await click(cmp,0.9,'compare'); await wait(0.9);
const chartToggle=page.getByText('Show cost against quality',{exact:false}).first();
const cbb=await chartToggle.boundingBox();
scrollToY(scrollY+cbb.y-60,1.0); await wait(1.2);
await click(chartToggle,0.8,'chartOpen'); await wait(1.0);
mark('chart'); await wait(4.5);
// call CTA
const ctaEl=page.getByText('Want help capturing this?',{exact:false}).first();
const ebb=await ctaEl.boundingBox(); scrollToY(scrollY+ebb.y-90,1.1); await wait(1.2); mark('cta'); await wait(2.4);
// share
scrollToY(0,1.2); await wait(1.4);
await click(page.getByRole('button',{name:'Share this report'}),0.9,'share');
for(let i=0;i<30;i++){ await tick(); }
mark('shared'); await wait(2.2);
// shared page
await page.goto(BASE+'/r/'+REPORT,{waitUntil:'load',timeout:60000}); scrollY=0; for(let i=0;i<6;i++){ await page.waitForTimeout(150); await page.clock.runFor(100);} 
await wait(0.4); mark('sharedPage'); await wait(2.4);
scrollToY(380,1.4); await wait(1.6); await wait(1.4);
mark('end');
save();
console.log('frames',idx,JSON.stringify(marks));
await b.close();
