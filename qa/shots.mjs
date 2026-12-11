import { dependency } from './dependencies.mjs';
import path from 'node:path';
import { mkdir } from 'node:fs/promises';
const { chromium } = (await dependency('playwright-core')).default;
import { root, pages, serve, mobile, executablePath, artifactName } from './server.mjs';

const routes = process.argv.slice(2);
const targets = routes.length ? routes : pages.filter(Boolean);
if (targets.some(route => !pages.includes(route))) throw Error('Unknown screenshot route');
const out = path.join(root,'screenshots');
await mkdir(out,{recursive:true});
const {server,origin}=await serve();
let browser;
try {
  browser=await chromium.launch({timeout:1800000,executablePath,args:['--no-sandbox']});
  for(const file of targets) for(const width of (file==="index.html" ? [360,390,430,1280] : [390,1280])) {
    const settings = width === 1280 ? {viewport:{width,height:800}} : mobile(width);
    const page=await browser.newPage({...settings,reducedMotion:'reduce'});
    page.setDefaultTimeout(1800000);
    await page.goto(origin+'/'+file);
    await page.evaluate(async () => {
      for (const img of document.images) img.loading='eager';
      await document.fonts.ready;
      const visible = [...document.images].filter(image => {
        const box = image.getBoundingClientRect();
        return box.top < innerHeight && box.bottom > 0 && box.left < innerWidth && box.right > 0;
      });
      await Promise.all(visible.map(image => image.decode()));
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    const base=path.join(out,artifactName(file)+'-'+width);
    await page.screenshot({path:base+'-fold.png',animations:'disabled'});
    if(file==='index.html' && width===390) {
      await page.getByRole('button',{name:'Open menu'}).click();
      await page.getByRole('dialog').waitFor({state:'visible'});
      await page.screenshot({path:path.join(out,'menu-open-390.png'),scale:'css',animations:'disabled'});
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => document.querySelector('.toggle').getAttribute('aria-expanded') === 'false');
      await page.evaluate(() => document.activeElement.blur());
    }
    if(width===390 || width===1280) {
      await page.evaluate(async()=>{
        for(const img of document.images) img.loading="eager";
        for(let y=0;y<document.body.scrollHeight;y+=innerHeight) {
          scrollTo(0,y);
          await new Promise(requestAnimationFrame);
        }
        await Promise.all([...document.images].map(im=>im.decode()));
        scrollTo(0,0);
        await new Promise(requestAnimationFrame);
      });
      if(file==='grooming-visit.html') {
        // Paint all eight photographic steps inside the capture viewport.
        const height=await page.evaluate(()=>document.documentElement.scrollHeight);
        await page.setViewportSize({width,height});
        await page.evaluate(async()=>{
          for(const image of document.images) image.decoding='sync';
          await Promise.all([...document.images].map(image=>image.decode()));
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        });
      }
      await page.screenshot({path:base+'-full.png',scale:'css',fullPage:true,animations:'disabled'});
    }
    await page.close();
  }
} finally {await browser?.close();server.close();}
