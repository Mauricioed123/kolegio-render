import {chromium} from 'playwright';
import fs from 'fs';
const [,,dir,w,nw,t1,fps]=process.argv;const W=+w,NW=+nw,T1=+t1,FPS=+fps||30;
const code=dir.split('/').pop();
const b=await chromium.launch();
const pg=await b.newPage({viewport:{width:1920,height:1080}});
await pg.goto('file://'+process.cwd()+'/'+dir+'/board_'+code+'.html');await pg.evaluate(()=>window.ready);
fs.mkdirSync('_frames',{recursive:true});
const n1=Math.round(T1*FPS);
for(let n=W;n<n1;n+=NW){
  await pg.evaluate(t=>window.drawFrame(t),n/FPS);
  fs.writeFileSync(`_frames/f${String(n).padStart(6,'0')}.jpg`,await pg.locator('canvas').screenshot({type:'jpeg',quality:93}));
}
await b.close();
