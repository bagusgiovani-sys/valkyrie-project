import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import * as THREE from 'three';
import { toCanvas } from 'html-to-image';

// The artwork and text remain ordinary HTML; Three.js supplies the book and turning leaf.
export default function Storybook({ pageKey, pageOrder, reducedMotion, open, onOpen, onTurningChange, onFlipRequest, canPrevious, canNext, nextPage, previousPage, previousImage, coverImage, coverTitle, lessonNumber, children }) {
  const shell = useRef(null);
  const frameCanvas = useRef(null);
  const turnCanvas = useRef(null);
  const coverCanvas = useRef(null);
  const coverModel = useRef(null);
  const pageTextures = useRef(new Map());
  const turn = useRef(null);
  const previous = useRef({ pageKey, pageOrder });
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [displayPageKey, setDisplayPageKey] = useState(pageKey);
  const lastPage = useRef(children);
  const pageElement = useRef(null);
  const dragging = useRef(null);
  const manualTurn = useRef(false);
  if (displayPageKey === pageKey) lastPage.current = children;

  useEffect(() => {
    let cancelled = false;
    function wrap(ctx, text, x, y, maxWidth, lineHeight) {
      for (const paragraph of text.split('\n')) {
        let line = '';
        for (const word of paragraph.split(' ')) {
          const test = line ? `${line} ${word}` : word;
          if (ctx.measureText(test).width > maxWidth && line) { ctx.fillText(line, x, y); y += lineHeight; line = word; } else line = test;
        }
        if (line) ctx.fillText(line, x, y);
        y += lineHeight;
      }
      return y;
    }
    function paper() {
      const canvas = document.createElement('canvas'); canvas.width = 800; canvas.height = 900;
      const ctx = canvas.getContext('2d'); ctx.fillStyle = '#f8efd8'; ctx.fillRect(0, 0, 800, 900);
      ctx.fillStyle = '#8b876c'; ctx.font = 'bold 20px Georgia'; ctx.fillText('VALKYRIE FIELD STORIES', 70, 62);
      return { canvas, ctx };
    }
    function install(name, canvas) {
      if (cancelled) return;
      const key = pageOrder + (name === 'next' ? 1 : -1);
      pageTextures.current.get(key)?.dispose(); const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; pageTextures.current.set(key, tex);
    }
    if (nextPage) {
      const {canvas, ctx} = paper(); ctx.fillStyle = '#b36947'; ctx.font = 'bold 23px Georgia'; ctx.fillText(nextPage.ch || '', 80, 195);
      ctx.fillStyle = '#2f5040'; ctx.font = 'bold 52px Georgia'; let y = wrap(ctx, nextPage.title, 80, 280, 640, 67);
      ctx.fillStyle = '#a85e37'; y = wrap(ctx, nextPage.accent, 80, y + 4, 640, 67);
      ctx.fillStyle = '#315342'; ctx.font = '30px Georgia'; wrap(ctx, nextPage.lead, 80, y + 35, 640, 46);
      install('next', canvas);
    }
    if (previousPage && previousImage) {
      const {canvas, ctx} = paper(); const img = new Image();
      img.onload = () => { const ratio = Math.max(700 / img.width, 700 / img.height); const w = img.width * ratio, h = img.height * ratio; ctx.save(); ctx.beginPath(); ctx.rect(50, 100, 700, 700); ctx.clip(); ctx.drawImage(img, (800-w)/2, 100+(700-h)/2, w, h); ctx.restore(); install('previous', canvas); };
      img.src = previousImage;
    }
    return () => { cancelled = true; };
  }, [nextPage, previousPage, previousImage, pageOrder]);

  useEffect(() => () => { pageTextures.current.forEach(texture => texture.dispose()); pageTextures.current.clear(); }, []);

  useEffect(() => {
    let frameRenderer;
    let turnRenderer;
    let observer;
    let frameId;
    const geometries = [];
    const materials = [];
    try {
      frameRenderer = new THREE.WebGLRenderer({ canvas: frameCanvas.current, alpha: true, antialias: true });
      turnRenderer = new THREE.WebGLRenderer({ canvas: turnCanvas.current, alpha: true, antialias: true });
      frameRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      turnRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      const frameScene = new THREE.Scene();
      const turnScene = new THREE.Scene();
      const frameCamera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
      frameCamera.position.set(0, 0, 18);
      const turnCamera = new THREE.OrthographicCamera(-8, 8, 4.5, -4.5, 0.1, 100);
      turnCamera.position.set(0, 0, 20);
      const makeBox = (width, height, depth, color, z, x = 0) => {
        const geometry = new THREE.BoxGeometry(width, height, depth);
        const material = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
        geometries.push(geometry); materials.push(material);
        const mesh = new THREE.Mesh(geometry, material); mesh.position.set(x, 0, z); frameScene.add(mesh);
      };
      makeBox(15.65, 9.42, 0.48, '#704733', -0.3);
      makeBox(15.36, 9.18, 0.35, '#d1b98c', 0.01);
      makeBox(7.57, 9.08, 0.2, '#f7e9c6', 0.22, -3.83);
      makeBox(7.57, 9.08, 0.2, '#f7e9c6', 0.22, 3.83);
      makeBox(0.18, 9.1, 0.16, '#a58a66', 0.31);
      frameScene.add(new THREE.AmbientLight('#fff1cf', 2));
      const light = new THREE.DirectionalLight('#ffffff', 2); light.position.set(-5, 8, 12); frameScene.add(light);

      const geometry = new THREE.PlaneGeometry(8, 9, 40, 4);
      geometry.translate(4, 0, 0);
      const paper = document.createElement('canvas'); paper.width = 16; paper.height = 16;
      const ctx = paper.getContext('2d'); ctx.fillStyle = '#f6ebce'; ctx.fillRect(0, 0, 16, 16);
      const texture = new THREE.CanvasTexture(paper); texture.colorSpace = THREE.SRGBColorSpace;
      const material = new THREE.MeshStandardMaterial({ map: texture, side: THREE.FrontSide, transparent: true, opacity: 1, roughness: 0.9, depthWrite: false });
      const backMaterial = new THREE.MeshStandardMaterial({ side: THREE.BackSide, transparent: true, opacity: 1, roughness: 0.9, depthWrite: false, color: '#f6ebce' });
      geometries.push(geometry); materials.push(material, backMaterial);
      turnScene.add(new THREE.AmbientLight('#fff3db', 2));
      const pageLight = new THREE.DirectionalLight('#ffffff', 2); pageLight.position.set(-3, 5, 12); turnScene.add(pageLight);
      const leaf = new THREE.Group(); leaf.add(new THREE.Mesh(geometry, material), new THREE.Mesh(geometry, backMaterial)); leaf.visible = false; turnScene.add(leaf);
      const pageGeometry = new THREE.PlaneGeometry(8, 9);
      const leftMaterial = new THREE.MeshBasicMaterial({ color: '#f6ebce' });
      const rightMaterial = new THREE.MeshBasicMaterial({ color: '#f6ebce' });
      geometries.push(pageGeometry); materials.push(leftMaterial, rightMaterial);
      const leftPage = new THREE.Mesh(pageGeometry, leftMaterial); leftPage.position.set(-4, 0, -0.05);
      const rightPage = new THREE.Mesh(pageGeometry, rightMaterial); rightPage.position.set(4, 0, -0.05);
      leftPage.visible = false; rightPage.visible = false;
      turnScene.add(leftPage, rightPage);
      turn.current = { leaf, leftPage, rightPage, start: 0, direction: 1, texture, material, backMaterial, leftMaterial, rightMaterial, progress: 0, mode: 'idle', pending: null, swapped: false };

      function resize() {
        const width = shell.current?.clientWidth || 1;
        const height = shell.current?.clientHeight || 1;
        frameRenderer.setSize(width, height, false);
        frameCamera.aspect = width / height;
        // Stretch the paper stack to fit the taller mobile book without clipping the pages.
        frameScene.scale.y = (15.65 / 9.42) / frameCamera.aspect;
        frameCamera.position.z = 15.65 / (2 * Math.tan(THREE.MathUtils.degToRad(17.5)) * frameCamera.aspect) + 0.8;
        frameCamera.updateProjectionMatrix();
        const page = turnCanvas.current.parentElement;
        turnRenderer.setSize(page.clientWidth, page.clientHeight, false);
        turnCamera.updateProjectionMatrix();
      }
      observer = new ResizeObserver(resize); observer.observe(shell.current); resize();
      function render(now) {
        const state = turn.current;
        if (state && state.mode !== 'idle') {
          if (state.mode === 'animate') {
            const time = Math.min((now - state.start) / state.duration, 1);
            const eased = (1 - Math.cos(Math.PI * time)) / 2;
            state.progress = state.from + (state.to - state.from) * eased;
            if (time >= 1) { state.mode = 'idle'; leaf.visible = false; if (state.pending && !state.swapped) setDisplayPageKey(state.pending); state.pending = null; onTurningChange(false); }
          }
          const progress = state.progress;
          if (state.mode !== 'idle') leaf.visible = true;
          leaf.rotation.y = state.direction > 0 ? -Math.PI * progress : Math.PI * (1 - progress);
          material.opacity = 1;
          const positions = geometry.attributes.position;
          for (let i = 0; i < positions.count; i++) {
            const alongPage = positions.getX(i) / 8;
            positions.setZ(i, Math.sin(Math.PI * progress) * Math.sin(Math.PI * alongPage) * 1.6);
          }
          positions.needsUpdate = true;
          geometry.computeVertexNormals();
          if (state.pending && !state.swapped && progress >= 0.5) { state.swapped = true; setDisplayPageKey(state.pending); }
        }
        frameRenderer.render(frameScene, frameCamera);
        turnRenderer.render(turnScene, turnCamera);
        frameId = requestAnimationFrame(render);
      }
      frameId = requestAnimationFrame(render);
    } catch (error) {
      console.warn('3D book unavailable; using the illustrated frame.', error);
      setWebglAvailable(false);
    }
    return () => {
      cancelAnimationFrame(frameId); observer?.disconnect(); turn.current?.texture?.dispose(); turn.current?.backMaterial.map?.dispose(); turn.current?.leftMaterial.map?.dispose(); turn.current?.rightMaterial.map?.dispose(); turn.current = null;
      geometries.forEach(item => item.dispose()); materials.forEach(item => item.dispose());
      frameRenderer?.dispose(); turnRenderer?.dispose();
    };
  }, []);

  useEffect(() => {
    let renderer;
    let frame;
    let observer;
    let disposed = false;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: coverCanvas.current, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100); camera.position.set(0, 0, 18);
      scene.add(new THREE.AmbientLight('#fff5df', 2));
      const light = new THREE.DirectionalLight('#ffffff', 2); light.position.set(-5, 8, 10); scene.add(light);
      const imageCanvas = document.createElement('canvas'); imageCanvas.width = 800; imageCanvas.height = 1000;
      const ctx = imageCanvas.getContext('2d');
      const gradient = ctx.createLinearGradient(0, 0, 800, 1000); gradient.addColorStop(0, '#37765a'); gradient.addColorStop(1, '#0b392e');
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, 800, 1000); ctx.strokeStyle = '#d6bd80'; ctx.lineWidth = 7; ctx.strokeRect(35, 35, 730, 930);
      ctx.textAlign = 'center'; ctx.fillStyle = '#d8e5c7'; ctx.font = 'bold 25px Georgia'; ctx.fillText('THE VALKYRIE FIELD STORIES', 400, 100);
      ctx.fillStyle = '#efcf85'; ctx.font = 'bold 26px Georgia'; ctx.fillText(`LESSON ${String(lessonNumber).padStart(2, '0')}`, 400, 165);
      ctx.fillStyle = '#fff1c7'; ctx.font = 'bold 58px Georgia';
      const words = coverTitle.split(' '); let line = '', y = 240;
      for (const word of words) { const test = line ? `${line} ${word}` : word; if (ctx.measureText(test).width > 660 && line) { ctx.fillText(line, 400, y); y += 68; line = word; } else line = test; }
      if (line) ctx.fillText(line, 400, y);
      ctx.font = 'bold 23px Georgia'; ctx.fillStyle = '#d8e5c7'; ctx.fillText('KODECOON  ·  FLL EXPLORE', 400, 930);
      const coverTexture = new THREE.CanvasTexture(imageCanvas); coverTexture.colorSpace = THREE.SRGBColorSpace;
      const art = new Image(); art.onload = () => { if (disposed) return; ctx.fillStyle = '#e4d1a1'; ctx.fillRect(140, 375, 520, 435); ctx.save(); ctx.beginPath(); ctx.rect(150, 385, 500, 415); ctx.clip(); const ratio = Math.max(500 / art.width, 415 / art.height); ctx.drawImage(art, 400 - art.width * ratio / 2, 592 - art.height * ratio / 2, art.width * ratio, art.height * ratio); ctx.restore(); coverTexture.needsUpdate = true; }; art.src = coverImage;
      const geometry = new THREE.BoxGeometry(7.4, 9.2, 0.55); geometry.translate(3.7, 0, 0);
      const edge = new THREE.MeshStandardMaterial({ color: '#64462e', roughness: 0.92 });
      const front = new THREE.MeshStandardMaterial({ map: coverTexture, roughness: 0.85 });
      const mesh = new THREE.Mesh(geometry, [edge, edge, edge, edge, front, edge]);
      const group = new THREE.Group(); group.position.x = -3.7; group.rotation.x = -0.09; group.rotation.z = -0.025; group.add(mesh); scene.add(group);
      coverModel.current = { start: 0, group, canvas: coverCanvas.current };
      function resize() { const width = shell.current?.clientWidth || 1, height = shell.current?.clientHeight || 1; renderer.setSize(width, height, false); camera.aspect = width / height; camera.position.z = Math.max(17, 9.8 / (2 * Math.tan(THREE.MathUtils.degToRad(17.5)))); camera.updateProjectionMatrix(); }
      observer = new ResizeObserver(resize); observer.observe(shell.current); resize();
      function render(now) {
        const model = coverModel.current;
        if (model?.start) { const t = Math.min((now - model.start) / 1400, 1); const ease = (1 - Math.cos(Math.PI * t)) / 2; group.position.x = -3.7 + 3.7 * Math.min(t * 3, 1); group.rotation.y = -Math.PI * ease; model.canvas.style.opacity = String(t > 0.72 ? (1 - t) / 0.28 : 1); if (t === 1) model.start = 0; }
        renderer.render(scene, camera); frame = requestAnimationFrame(render);
      }
      frame = requestAnimationFrame(render);
      return () => { disposed = true; cancelAnimationFrame(frame); observer?.disconnect(); coverModel.current = null; geometry.dispose(); edge.dispose(); front.dispose(); coverTexture.dispose(); renderer.dispose(); };
    } catch (error) { console.warn('3D cover unavailable.', error); setWebglAvailable(false); renderer?.dispose(); }
  }, [coverImage, coverTitle, lessonNumber]);

  useEffect(() => {
    const model = coverModel.current;
    if (!model) return;
    if (open) model.start = performance.now();
    else { model.start = 0; model.group.position.x = -3.7; model.group.rotation.y = 0; model.canvas.style.opacity = '1'; }
  }, [open]);

  useEffect(() => {
    if (!open || !webglAvailable) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const pages = pageElement.current?.querySelectorAll('.book-paper');
      if (!pages || pages.length !== 2 || !turn.current) return;
      try {
        const canvases = await Promise.all(Array.from(pages, page => toCanvas(page, { pixelRatio: 1.5, cacheBust: false })));
        if (cancelled || !turn.current) return;
        [turn.current.leftMaterial, turn.current.rightMaterial].forEach((mat, i) => {
          mat.map?.dispose(); mat.map = new THREE.CanvasTexture(canvases[i]); mat.map.colorSpace = THREE.SRGBColorSpace; mat.needsUpdate = true;
        });
        turn.current.leftPage.visible = true; turn.current.rightPage.visible = true;
      } catch (error) { console.warn('Could not render a page texture.', error); setWebglAvailable(false); }
    }, 650);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [displayPageKey, open, webglAvailable]);

  function startSheet(direction, targetOrder) {
    const state = turn.current;
    if (!state) return false;
    const source = direction > 0 ? state.rightMaterial.map : state.leftMaterial.map;
    const destination = pageTextures.current.get(targetOrder);
    if (!source || !destination) return false;
    state.texture.dispose(); state.texture = (direction > 0 ? source : destination).clone(); state.texture.needsUpdate = true;
    state.material.map = state.texture; state.material.needsUpdate = true;
    state.backMaterial.map?.dispose(); state.backMaterial.map = (direction > 0 ? destination : source).clone(); state.backMaterial.map.repeat.x = -1; state.backMaterial.map.offset.x = 1; state.backMaterial.map.needsUpdate = true; state.backMaterial.needsUpdate = true;
    state.direction = direction; state.progress = 0; state.swapped = false; state.leaf.visible = true;
    return true;
  }
  function animateSheet(state, target) {
    state.from = state.progress; state.to = target; state.start = performance.now();
    state.duration = Math.max(280, 1200 * Math.abs(target - state.progress)); state.mode = 'animate';
  }

  useEffect(() => {
    if (previous.current.pageKey === pageKey) return;
    const direction = pageOrder >= previous.current.pageOrder ? 1 : -1;
    previous.current = { pageKey, pageOrder };
    onTurningChange(true);
    const state = turn.current;
    if (manualTurn.current && state) {
      manualTurn.current = false; state.pending = pageKey;
      if (state.progress >= 0.5 && !state.swapped) { state.swapped = true; setDisplayPageKey(pageKey); }
    } else if (state && startSheet(direction, pageOrder)) {
      state.pending = pageKey; animateSheet(state, 1);
    } else {
      const swap = window.setTimeout(() => setDisplayPageKey(pageKey), 550);
      const finish = window.setTimeout(() => onTurningChange(false), 1100);
      return () => { window.clearTimeout(swap); window.clearTimeout(finish); onTurningChange(false); };
    }
  }, [pageKey, pageOrder, onTurningChange]);

  function pointerDown(event) {
    if (!open || !webglAvailable || !turn.current || turn.current.mode !== 'idle') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const direction = event.clientX >= rect.left + rect.width / 2 ? 1 : -1;
    if ((direction > 0 && !canNext) || (direction < 0 && !canPrevious) || !startSheet(direction, pageOrder + direction)) return;
    event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId);
    dragging.current = { id: event.pointerId, start: event.clientX, width: rect.width, direction };
    turn.current.mode = 'drag'; onTurningChange(true);
  }
  function pointerMove(event) {
    const drag = dragging.current; const state = turn.current;
    if (!drag || !state || drag.id !== event.pointerId) return;
    state.progress = THREE.MathUtils.clamp((drag.start - event.clientX) * drag.direction / drag.width, 0, 1);
  }
  function pointerUp(event) {
    const drag = dragging.current; const state = turn.current;
    if (!drag || !state || drag.id !== event.pointerId) return;
    dragging.current = null;
    if (state.progress > 0.22) { manualTurn.current = true; animateSheet(state, 1); onFlipRequest(drag.direction); }
    else { state.pending = null; animateSheet(state, 0); }
  }
  function pointerCancel(event) {
    if (!dragging.current || dragging.current.id !== event.pointerId || !turn.current) return;
    dragging.current = null;
    turn.current.pending = null;
    animateSheet(turn.current, 0);
  }

  return <div className={'storybook' + (open ? ' is-open' : ' is-closed')} ref={shell}>
    <motion.canvas className="book-frame-canvas" ref={frameCanvas} aria-hidden="true" initial={false} animate={{ opacity: open ? 1 : 0 }} transition={{ duration: 0.45 }} />
    <motion.div className="storybook-page" ref={pageElement} initial={false} animate={{ opacity: open ? 1 : 0 }} transition={{ duration: reducedMotion ? 0 : 0.55, delay: open && !reducedMotion ? 0.22 : 0 }} aria-hidden={!open} inert={!open}>{displayPageKey === pageKey ? children : lastPage.current}<canvas className="book-turn-canvas" ref={turnCanvas} aria-hidden="true" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerCancel} />{!webglAvailable && open && <motion.div key={pageKey} className="fallback-page-turn" aria-hidden="true" initial={{ rotateY: 0, opacity: 1 }} animate={{ rotateY: -180, opacity: [1, 1, 0] }} transition={{ duration: 1.1, ease: 'easeInOut' }} />}</motion.div>
    <canvas ref={coverCanvas} className="book-cover-canvas" role="button" tabIndex={open ? -1 : 0} aria-label={`Open lesson ${lessonNumber}: ${coverTitle}`} onClick={() => !open && onOpen()} onKeyDown={(event) => { if (!open && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onOpen(); } }} style={{ pointerEvents: open || !webglAvailable ? 'none' : 'auto' }} />
    {!webglAvailable && <motion.button type="button" className="book-closed-cover" onClick={onOpen} disabled={open} aria-label={`Open lesson ${lessonNumber}: ${coverTitle}`} initial={false} animate={{ opacity: open ? 0 : 1 }} style={{ pointerEvents: open ? 'none' : 'auto' }}>
      <span className="cover-inner-border" />
      <span className="cover-overline">THE VALKYRIE FIELD STORIES</span>
      <span className="cover-lesson">LESSON {String(lessonNumber).padStart(2, '0')}</span>
      <span className="cover-book-title">{coverTitle}</span>
      <span className="cover-illustration"><img src={coverImage} alt="" /></span>
      <span className="cover-bottom">KODECOON · FLL EXPLORE</span>
    </motion.button>}
  </div>;
}
