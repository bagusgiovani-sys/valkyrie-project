import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { toCanvas } from 'html-to-image';

// One perspective scene contains the boards, spine, page stacks and the turning leaf.
export default function RotatableBook({ pageKey, pageOrder, open, onOpen, onTurningChange, onFlipRequest, canPrevious, canNext, nextPreview, previousPreview, coverImage, coverTitle, lessonNumber, children }) {
  const canvasRef = useRef(null);
  const sourceRef = useRef(null);
  const nextRef = useRef(null);
  const previousRef = useRef(null);
  const sceneRef = useRef(null);
  const pointer = useRef(null);
  const previous = useRef({ pageKey, pageOrder });
  const savedPage = useRef(children);
  const adjacent = useRef(new Map());
  const [displayKey, setDisplayKey] = useState(pageKey);
  const [angles, setAngles] = useState({ x: -14, y: -18, z: 0 });
  const [rotateMode, setRotateMode] = useState(false);
  const [error, setError] = useState(false);
  if (displayKey === pageKey) savedPage.current = children;

  function showCachedSpread(model, targetOrder){
    const pair=adjacent.current.get(targetOrder);if(!pair)return;
    model.leftMat.map?.dispose();model.rightMat.map?.dispose();
    model.leftMat.map=pair.left.clone();model.rightMat.map=pair.right.clone();
    model.leftMat.map.needsUpdate=true;model.rightMat.map.needsUpdate=true;
    model.leftMat.needsUpdate=true;model.rightMat.needsUpdate=true;
  }

  // The stationary page beneath the moving leaf belongs to the destination spread.
  // Keep the original texture so an unfinished drag can return to the current spread.
  function revealUnderPage(model, direction, targetOrder){
    const pair=adjacent.current.get(targetOrder);
    const material=direction>0?model.rightMat:model.leftMat;
    if(!pair || !material.map)return null;
    const original=material.map.clone();original.needsUpdate=true;
    material.map.dispose();material.map=(direction>0?pair.right:pair.left).clone();
    material.map.needsUpdate=true;material.needsUpdate=true;
    return {material,original};
  }

  useEffect(()=>{
    if(!open)return;
    let cancelled=false;
    async function capture(ref,key){
      const pages=ref.current?.querySelectorAll('.book-paper');if(!pages||pages.length!==2)return;
      await Promise.all(Array.from(ref.current.querySelectorAll('img'),image=>image.decode().catch(()=>{})));
      const canvases=await Promise.all(Array.from(pages,page=>toCanvas(page,{pixelRatio:1.5,cacheBust:false})));
      if(cancelled)return;
      const old=adjacent.current.get(key);old?.left.dispose();old?.right.dispose();
      const left=new THREE.CanvasTexture(canvases[0]);const right=new THREE.CanvasTexture(canvases[1]);
      left.colorSpace=THREE.SRGBColorSpace;right.colorSpace=THREE.SRGBColorSpace;adjacent.current.set(key,{left,right});
    }
    Promise.all([capture(nextRef,pageOrder+1),capture(previousRef,pageOrder-1)]).catch(error=>console.warn('Unable to prepare adjacent pages',error));
    return()=>{cancelled=true;};
  },[pageOrder,open]);
  useEffect(()=>()=>{adjacent.current.forEach(pair=>{pair.left.dispose();pair.right.dispose();});adjacent.current.clear();},[]);

  useEffect(() => {
    let renderer, observer, frame;
    let disposed = false;
    const geometries = [], materials = [], textures = [];
    try {
      const canvas = canvasRef.current;
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
      scene.add(new THREE.HemisphereLight('#fff9e8', '#786047', 2.1));
      const light = new THREE.DirectionalLight('#fff4df', 2.4); light.position.set(-9, 12, 20); scene.add(light);
      const root = new THREE.Group(); scene.add(root);
      const book = new THREE.Group(); root.add(book);
      const paper = new THREE.MeshStandardMaterial({ color: '#f6e9cd', roughness: 0.92 });
      const edge = new THREE.MeshStandardMaterial({ color: '#ded0ad', roughness: 1 });
      const leather = new THREE.MeshStandardMaterial({ color: '#235442', roughness: 0.9 });
      const inner = new THREE.MeshStandardMaterial({ color: '#d5bd8b', roughness: 0.95 });
      materials.push(paper, edge, leather, inner);
      function box(w,h,d,mat,x,y,z,parent=book) {
        const geo = new THREE.BoxGeometry(w,h,d); geometries.push(geo);
        const mesh = new THREE.Mesh(geo,mat); mesh.position.set(x,y,z); parent.add(mesh); return mesh;
      }
      // Thick boards and individual sheets provide real visible edges from every angle.
      box(8.25,10.5,0.32,leather,4,0,-0.34);
      box(8.05,10.24,0.52,edge,4,0,0.02);
      // The opened cover's inner face reaches z=0.53; keep its paper stack above it.
      const leftStack = new THREE.Group(); leftStack.position.z = 0.27; book.add(leftStack);
      box(8.25,10.5,0.32,leather,-4,0,-0.34,leftStack);
      box(8.05,10.24,0.52,edge,-4,0,0.02,leftStack);
      for (let i=0;i<12;i++) {
        box(7.98,10.15,0.018,paper,4,0,-0.21+i*0.043);
        box(7.98,10.15,0.018,paper,-4,0,-0.21+i*0.043,leftStack);
      }
      box(0.42,10.55,0.75,leather,0,0,-0.12);
      const pageGeometry = new THREE.PlaneGeometry(7.9,10.05); geometries.push(pageGeometry);
      const leftMat = new THREE.MeshBasicMaterial({ color: '#fff9eb' });
      const rightMat = new THREE.MeshBasicMaterial({ color: '#fff9eb' }); materials.push(leftMat,rightMat);
      const leftPage = new THREE.Mesh(pageGeometry,leftMat); leftPage.position.set(-4,0,0.31); leftStack.add(leftPage);
      const rightPage = new THREE.Mesh(pageGeometry,rightMat); rightPage.position.set(4,0,0.31); book.add(rightPage);

      const coverCanvas = document.createElement('canvas'); coverCanvas.width=800; coverCanvas.height=1000;
      const ctx = coverCanvas.getContext('2d');
      const gradient = ctx.createLinearGradient(0,0,800,1000); gradient.addColorStop(0,'#367a5e'); gradient.addColorStop(1,'#0d392f');
      ctx.fillStyle=gradient; ctx.fillRect(0,0,800,1000); ctx.strokeStyle='#dfc789'; ctx.lineWidth=8; ctx.strokeRect(38,38,724,924);
      ctx.textAlign='center'; ctx.fillStyle='#dce8cf'; ctx.font='bold 27px Georgia'; ctx.fillText('THE VALKYRIE FIELD STORIES',400,105);
      ctx.fillStyle='#f1ce83'; ctx.fillText(`LESSON ${String(lessonNumber).padStart(2,'0')}`,400,170);
      ctx.fillStyle='#fff0bf'; ctx.font='bold 54px Georgia'; let line='', y=245;
      for (const word of coverTitle.split(' ')) { const next=line?`${line} ${word}`:word; if(ctx.measureText(next).width>650 && line){ctx.fillText(line,400,y);y+=65;line=word;}else line=next; } if(line)ctx.fillText(line,400,y);
      ctx.font='bold 24px Georgia'; ctx.fillStyle='#dce8cf'; ctx.fillText('KODECOON · FLL EXPLORE',400,925);
      const coverTexture=new THREE.CanvasTexture(coverCanvas); coverTexture.colorSpace=THREE.SRGBColorSpace; textures.push(coverTexture);
      const coverArt=new Image(); coverArt.onload=()=>{if(disposed)return;ctx.fillStyle='#dfc998';ctx.fillRect(140,375,520,430);ctx.save();ctx.beginPath();ctx.rect(150,385,500,410);ctx.clip();const scale=Math.max(500/coverArt.width,410/coverArt.height);ctx.drawImage(coverArt,400-coverArt.width*scale/2,590-coverArt.height*scale/2,coverArt.width*scale,coverArt.height*scale);ctx.restore();coverTexture.needsUpdate=true;}; coverArt.src=coverImage;
      const coverFace=new THREE.MeshStandardMaterial({map:coverTexture,roughness:0.85}); materials.push(coverFace);
      const coverPivot=new THREE.Group(); coverPivot.position.z=0.37; book.add(coverPivot);
      const coverGeo=new THREE.BoxGeometry(8.25,10.5,0.32); coverGeo.translate(4,0,0); geometries.push(coverGeo);
      coverPivot.add(new THREE.Mesh(coverGeo,[leather,leather,leather,leather,coverFace,inner]));

      const leafGeo=new THREE.PlaneGeometry(7.9,10.05,48,8); leafGeo.translate(3.95,0,0); geometries.push(leafGeo);
      // Match the stationary pages' material so the same texture keeps the same color while turning.
      const leafFront=new THREE.MeshBasicMaterial({color:'#fff9eb',side:THREE.FrontSide});
      const leafBack=new THREE.MeshBasicMaterial({color:'#fff9eb',side:THREE.BackSide}); materials.push(leafFront,leafBack);
      const leaf=new THREE.Group(); leaf.position.z=0.72; leaf.add(new THREE.Mesh(leafGeo,leafFront),new THREE.Mesh(leafGeo,leafBack)); leaf.visible=false; book.add(leaf);
      const model={root,book,leftStack,leftMat,rightMat,coverPivot,leaf,leafGeo,leafFront,leafBack,openProgress:0,opening:0,turn:null};
      sceneRef.current=model;
      function resize(){const w=canvas.clientWidth||1,h=canvas.clientHeight||1;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.set(0,0,Math.max(13/(2*Math.tan(THREE.MathUtils.degToRad(17.5))),19/(2*Math.tan(THREE.MathUtils.degToRad(17.5))*camera.aspect))+2);camera.lookAt(0,0,0);camera.updateProjectionMatrix();}
      observer=new ResizeObserver(resize);observer.observe(canvas);resize();
      function render(now){
        if(model.opening){const t=Math.min((now-model.opening)/1250,1);model.openProgress=(1-Math.cos(Math.PI*t))/2;if(t===1)model.opening=0;}
        const p=model.openProgress; model.book.position.x=-4*(1-p); model.coverPivot.rotation.y=-Math.PI*p; model.leftStack.visible=p>0.5;
        if(model.turn){const turn=model.turn,t=turn.mode==='drag'?0:Math.min((now-turn.start)/turn.duration,1),q=turn.mode==='drag'?turn.progress:turn.from+(turn.to-turn.from)*(1-Math.cos(Math.PI*t))/2;turn.progress=q;leaf.visible=turn.mode==='drag'||t<1;leaf.rotation.y=-Math.PI*(turn.direction>0?q:1-q);
          const positions=leafGeo.attributes.position;for(let i=0;i<positions.count;i++){const u=positions.getX(i)/7.9;positions.setZ(i,Math.sin(Math.PI*q)*Math.sin(Math.PI*u)*0.9*Math.cos(leaf.rotation.y));}positions.needsUpdate=true;leafGeo.computeVertexNormals();
          if(turn.key&&q>=0.5&&!turn.swapped){turn.swapped=true;showCachedSpread(model,turn.targetOrder);setDisplayKey(turn.key);} if(turn.mode!=='drag'&&t===1){if(turn.key&&!turn.swapped){showCachedSpread(model,turn.targetOrder);setDisplayKey(turn.key);}if(turn.underlay){if(!turn.key){turn.underlay.material.map?.dispose();turn.underlay.material.map=turn.underlay.original;turn.underlay.material.map.needsUpdate=true;turn.underlay.material.needsUpdate=true;}else turn.underlay.original.dispose();}leaf.visible=false;model.turn=null;onTurningChange(false);}}
        renderer.render(scene,camera);frame=requestAnimationFrame(render);
      }
      frame=requestAnimationFrame(render);
      return ()=>{disposed=true;cancelAnimationFrame(frame);observer?.disconnect();model.turn?.underlay?.original.dispose();sceneRef.current=null;geometries.forEach(g=>g.dispose());materials.forEach(m=>{m.map?.dispose();m.dispose();});textures.forEach(t=>t.dispose());renderer.dispose();};
    } catch(error){console.error('3D book could not start',error);setError(true);renderer?.dispose();}
  },[coverImage,coverTitle,lessonNumber,onTurningChange]);

  useEffect(()=>{const model=sceneRef.current;if(!model)return;if(open){model.opening=performance.now();}else{model.opening=0;model.openProgress=0;}},[open]);
  useEffect(()=>{const model=sceneRef.current;if(model)model.root.rotation.set(...[angles.x,angles.y,angles.z].map(THREE.MathUtils.degToRad));},[angles]);

  useEffect(()=>{
    if(!open || error)return; let cancelled=false;
    const timer=window.setTimeout(async()=>{
      const pages=sourceRef.current?.querySelectorAll('.book-paper'); if(!pages || pages.length!==2 || !sceneRef.current)return;
      try{const snapshots=await Promise.all(Array.from(pages,node=>toCanvas(node,{pixelRatio:1.5,cacheBust:false}))); if(cancelled||!sceneRef.current||sceneRef.current.turn)return;
        [sceneRef.current.leftMat,sceneRef.current.rightMat].forEach((material,i)=>{material.map?.dispose();material.map=new THREE.CanvasTexture(snapshots[i]);material.map.colorSpace=THREE.SRGBColorSpace;material.needsUpdate=true;});
      }catch(err){console.error('Unable to render book pages',err);setError(true);}
    },850);return()=>{cancelled=true;window.clearTimeout(timer);};
  },[displayKey,open,error]);

  function setLeafTextures(model,direction,targetOrder){
    const current=direction>0?model.rightMat.map:model.leftMat.map;
    const pair=adjacent.current.get(targetOrder);
    const destination=direction>0?pair?.left:pair?.right;
    if(!current||!destination)return false;
    model.leafFront.map?.dispose();model.leafBack.map?.dispose();model.leafFront.map=(direction>0?current:destination).clone();model.leafBack.map=(direction>0?destination:current).clone();
    model.leafFront.map.needsUpdate=true;model.leafBack.map.repeat.x=-1;model.leafBack.map.offset.x=1;model.leafBack.map.needsUpdate=true;model.leafFront.needsUpdate=true;model.leafBack.needsUpdate=true;return true;
  }

  useEffect(()=>{
    if(previous.current.pageKey===pageKey)return;
    const direction=pageOrder>=previous.current.pageOrder?1:-1;previous.current={pageKey,pageOrder};const model=sceneRef.current;
    if(!model || !model.leftMat.map || !model.rightMat.map){setDisplayKey(pageKey);onTurningChange(false);return;}
    onTurningChange(true);
    if(model.turn?.manual){model.turn.key=pageKey;if(model.turn.progress>=0.5){model.turn.swapped=true;showCachedSpread(model,pageOrder);setDisplayKey(pageKey);}return;}
    if(!setLeafTextures(model,direction,pageOrder)){setDisplayKey(pageKey);onTurningChange(false);return;}
    const underlay=revealUnderPage(model,direction,pageOrder);
    model.turn={key:pageKey,targetOrder:pageOrder,direction,start:performance.now(),duration:1250,from:0,to:1,progress:0,mode:'animate',swapped:false,underlay};
  },[pageKey,pageOrder,onTurningChange]);

  function down(e){const rect=e.currentTarget.getBoundingClientRect();const direction=e.clientX>rect.left+rect.width/2?1:-1;const model=sceneRef.current;
    if(rotateMode){pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,shift:e.shiftKey,rotate:true};}
    else if(!open){pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};}
    else if(model&&!model.turn&&((direction>0&&canNext)||(direction<0&&canPrevious))&&setLeafTextures(model,direction,pageOrder+direction)){const underlay=revealUnderPage(model,direction,pageOrder+direction);model.turn={manual:true,direction,targetOrder:pageOrder+direction,progress:0,mode:'drag',key:null,swapped:false,underlay};pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY,start:e.clientX,width:rect.width,direction,flip:true,moved:false};onTurningChange(true);}
    else return;
    e.currentTarget.setPointerCapture(e.pointerId);}
  function move(e){const p=pointer.current;if(!p||p.id!==e.pointerId)return;if(p.flip){if(sceneRef.current?.turn)sceneRef.current.turn.progress=THREE.MathUtils.clamp((p.start-e.clientX)*p.direction/p.width,0,1);return;}const dx=e.clientX-p.x,dy=e.clientY-p.y;if(Math.abs(dx)+Math.abs(dy)>2)p.moved=true;p.x=e.clientX;p.y=e.clientY;if(!p.rotate)return;
    const wrap=value=>((value+180)%360+360)%360-180;
    setAngles(a=>p.shift?{...a,z:wrap(a.z+dx*0.6)}:{...a,x:wrap(a.x+dy*0.5),y:wrap(a.y+dx*0.5)});
  }
  function up(e){const p=pointer.current;if(!p||p.id!==e.pointerId)return;pointer.current=null;if(p.flip&&sceneRef.current?.turn){const turn=sceneRef.current.turn;const commit=turn.progress>0.22;turn.from=turn.progress;turn.to=commit?1:0;turn.start=performance.now();turn.duration=Math.max(250,1250*Math.abs(turn.to-turn.from));turn.mode='animate';if(commit)onFlipRequest(p.direction);return;}if(!p.rotate&&!p.moved&&!open)onOpen();}
  function cancel(){const p=pointer.current;pointer.current=null;const turn=sceneRef.current?.turn;if(p?.flip&&turn){turn.from=turn.progress;turn.to=0;turn.start=performance.now();turn.duration=350;turn.mode='animate';}}
  function change(axis,value){setAngles(a=>({...a,[axis]:Number(value)}));}
  function toggleRotation(){if(rotateMode)setAngles({x:-14,y:-18,z:0});setRotateMode(value=>!value);}

  return <div className="rotatable-book">
    <canvas ref={canvasRef} className="real-book-canvas" role="img" aria-label={rotateMode ? 'Three-dimensional book. Drag to rotate.' : 'Three-dimensional book. Drag a page to turn it.'} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} />
    <div className="book-rotation-controls" aria-label="Book controls"><button type="button" onClick={toggleRotation} aria-pressed={rotateMode}>{rotateMode ? 'Done rotating' : 'Rotate book'}</button>{rotateMode && <>{['x','y','z'].map(axis=><label key={axis}><span>{axis.toUpperCase()}</span><input type="range" min="-180" max="180" value={angles[axis]} onChange={e=>change(axis,e.target.value)} aria-label={`Rotate ${axis.toUpperCase()} axis`} /><output>{angles[axis]}°</output></label>)}<button type="button" onClick={()=>setAngles({x:-14,y:-18,z:0})}>Reset view</button></>}</div>
    <p className="book-rotation-hint">{rotateMode ? 'Drag to rotate · Hold Shift and drag to roll · Use the sliders to turn each axis' : open ? 'Drag a page across to turn it, or use the previous and next controls.' : 'Click the closed book to open it.'}</p>
    <div className="book-texture-source" ref={sourceRef} aria-hidden="true"><div className="storybook-page">{displayKey===pageKey?children:savedPage.current}</div></div>
    {nextPreview&&<div className="book-texture-source" ref={nextRef} aria-hidden="true"><div className="storybook-page">{nextPreview}</div></div>}
    {previousPreview&&<div className="book-texture-source" ref={previousRef} aria-hidden="true"><div className="storybook-page">{previousPreview}</div></div>}
    {error&&<p className="book-render-error">The 3D book could not start in this browser. Check WebGL support and reload.</p>}
  </div>;
}
