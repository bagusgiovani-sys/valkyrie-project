import fs from 'node:fs/promises';
import path from 'node:path';
const root = process.cwd();
const workspace = path.join(root,'outputs/manual-valkyrie-print/presentations/script-slides');
const pages = JSON.parse(await fs.readFile(path.join(workspace,'data.json'),'utf8'));
const project = JSON.parse(await fs.readFile(path.join(root,'src/data.json'),'utf8'));

export default async function createScriptSlide(presentation, ctx) {
  const n = ctx.slideNumber;
  const page = pages[n-1];
  const slide = presentation.slides.add();
  const shape = (x,y,w,h,fill) => ctx.addShape(slide,{left:x,top:y,width:w,height:h,fill,line:ctx.line('#00000000',0)});
  const text = (str,x,y,w,h,size,color='#274b3c',bold=false,face='Arial') => ctx.addText(slide,{text:str,left:x,top:y,width:w,height:h,fontSize:size,color,bold,typeface:face,fill:'#00000000',insets:{left:0,right:0,top:0,bottom:0}});
  shape(0,0,1400,990,'#fffdf7');
  shape(0,0,1400,18,'#326853');
  shape(80,83,9,36,'#bb7045');
  text(page.section,106,83,1000,38,24,'#a15b3b',true);
  text(page.title,80,138,1210,87,52,'#224e3d',true,'Georgia');
  text(page.cue,82,232,1200,44,25,'#71816a');
  shape(80,287,1240,2,'#dce5d5');
  const top=320;
  const total=560;
  const rowH=total/page.lines.length;
  page.lines.forEach(([speaker,words],i)=>{
    const y=top+i*rowH;
    const nameColor=speaker==='ELEANOR'?'#286a55':speaker==='THORIQ'?'#b15f3f':'#7b6136';
    text(speaker,y>=0?82:82,y,790,34,24,nameColor,true);
    const font=page.lines.length===3?35:38;
    text(words,82,y+43,790,rowH-50,font,'#263a30',false,'Arial');
  });
  const imagePath=path.join(root,'website',project.images[page.image]);
  shape(925,331,385,445,'#e9eedf');
  await ctx.addImage(slide,{path:imagePath,left:938,top:344,width:359,height:419,fit:'cover',alt:`Illustration for ${page.title}`});
  text('VALKYRIE  /  PRESENTATION SCRIPT',82,921,1040,28,17,'#78907b',true);
  text(`${String(n).padStart(2,'0')} / ${String(pages.length).padStart(2,'0')}`,1220,921,100,28,17,'#78907b',true);
  return slide;
}
