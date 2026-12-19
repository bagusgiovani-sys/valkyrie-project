import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import * as THREE from 'three';
import { toCanvas } from 'html-to-image';

// The artwork and text remain ordinary HTML; Three.js supplies the book and turning leaf.
export default function Storybook({ pageKey, pageOrder, reducedMotion, open, onOpen, onTurningChange, onFlipRequest, canPrevious, canNext, coverImage, coverTitle, lessonNumber, children }) {
  const shell = useRef(null);
  const frameCanvas = useRef(null);
  const turnCanvas = useRef(null);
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
        if (turn.current.mode !== 'idle' && turn.current.swapped) {
          const back = turn.current.backMaterial;
          back.map?.dispose(); back.map = turn.current.leftMaterial.map.clone(); back.map.repeat.x = -1; back.map.offset.x = 1; back.map.needsUpdate = true; back.needsUpdate = true;
        }
        turn.current.leftPage.visible = true; turn.current.rightPage.visible = true;
      } catch (error) { console.warn('Could not render a page texture.', error); setWebglAvailable(false); }
    }, 650);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [displayPageKey, open, webglAvailable]);

  function startSheet(direction) {
    const state = turn.current;
    if (!state) return false;
    const source = direction > 0 ? state.rightMaterial.map : state.leftMaterial.map;
    if (!source) return false;
    state.texture.dispose(); state.texture = source.clone(); state.texture.needsUpdate = true;
    state.material.map = state.texture; state.material.needsUpdate = true;
    state.backMaterial.map?.dispose(); state.backMaterial.map = source.clone(); state.backMaterial.map.repeat.x = -1; state.backMaterial.map.offset.x = 1; state.backMaterial.map.needsUpdate = true; state.backMaterial.needsUpdate = true;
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
    } else if (state && startSheet(direction)) {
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
    if ((direction > 0 && !canNext) || (direction < 0 && !canPrevious) || !startSheet(direction)) return;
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
    <motion.button type="button" className="book-closed-cover" onClick={onOpen} disabled={open} aria-label={`Open lesson ${lessonNumber}: ${coverTitle}`} initial={false} animate={open ? (reducedMotion ? { opacity: 0 } : { left: ['25%', '50%', '50%'], rotateY: [0, 0, -165], opacity: [1, 1, 0] }) : { left: '25%', rotateY: 0, opacity: 1 }} transition={{ duration: reducedMotion ? 0.15 : 1.15, times: [0, 0.25, 1], ease: 'easeInOut' }} style={{ pointerEvents: open ? 'none' : 'auto' }}>
      <span className="cover-inner-border" />
      <span className="cover-overline">THE VALKYRIE FIELD STORIES</span>
      <span className="cover-lesson">LESSON {String(lessonNumber).padStart(2, '0')}</span>
      <span className="cover-book-title">{coverTitle}</span>
      <span className="cover-illustration"><img src={coverImage} alt="" /></span>
      <span className="cover-open-label">OPEN THE BOOK <span aria-hidden="true">↗</span></span>
      <span className="cover-bottom">KODECOON · FLL EXPLORE</span>
    </motion.button>
  </div>;
}
