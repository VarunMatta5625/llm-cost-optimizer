
import { chromium } from 'playwright';
import fs from 'fs';
const FPS=30; const BASE='https://llm-cost-optimizer-six.vercel.app'; const OUT='public/frames/mobile';
fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const state=JSON.parse(fs.readFileSync('captures/state.json'));
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:375,height:812},deviceScaleFactor:3,isMobile:true,hasTouch:true,colorScheme:'light'});
await ctx.addInitScript(s=>{for(const [k,v] of Object.entries(s)) localStorage.setItem(k,v);
  window.__anim=new Map();
  window.__stepAnims=(now)=>{ for(const a of document.getAnimations()){ let r=window.__anim.get(a); if(!r){ r={t0:now}; window.__anim.set(a,r); try{a.pause();}catch(e){} try{a.currentTime=0;}catch(e){} } else { try{a.currentTime=now-r.t0;}catch(e){} } } };
},state);
const page=await ctx.newPage();
await page.clock.install({time:new Date('2026-12-21T09:00:00Z')});
await page.goto(BASE+'/results',{waitUntil:'domcontentloaded',timeout:60000});
await page.waitForSelector('h1',{timeout:60000});
await page.waitForTimeout(1500);
const nowMs=await page.evaluate(()=>Date.now()); await page.clock.pauseAt(new Date(nowMs+500));
let idx=0, scrollY=0, tw=null;
const ease=t=>t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
async function tick(){
  if(tw){ const k=Math.min(1,(idx-tw.i0)/tw.n); scrollY=tw.y0+(tw.y1-tw.y0)*ease(k); if(k>=1) tw=null; }
  await page.clock.runFor(idx%3===1?34:33);
  await page.evaluate(({n,y})=>{ window.scrollTo(0,y); window.__stepAnims(n); },{n:idx*1000/FPS,y:scrollY});
  await page.screenshot({path:OUT+'/f'+String(idx).padStart(5,'0')+'.jpg',type:'jpeg',quality:92});
  idx++;
}
const wait=async s=>{ for(let i=0;i<Math.round(s*FPS);i++) await tick(); };
const scrollTo=(y,s)=>{ tw={y0:scrollY,y1:y,i0:idx,n:Math.round(s*FPS)}; };
await wait(1.6); scrollTo(620,1.5); await wait(2.4); scrollTo(1250,1.5); await wait(2.2);
console.log('mobile frames',idx);
await b.close();
