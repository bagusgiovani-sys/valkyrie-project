import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import data from './data.json';
import planHtml from './plan.html?raw';
import Storybook from './RotatableBook.jsx';
import './styles.css';

const { decks, images, names, dates } = data;
const asset = (path) => `${import.meta.env.BASE_URL}website/${path}`;
const covers = [
  ['Meet the', 'Rainforest', 'An adventure in nature, building and big ideas.'],
  ['Our Canopy', 'Build', 'A rainforest home for VALKYRIE'],
  ['Operation', 'Exodus', 'Build a frame and explore a branch-gripping claw.'],
  ['The Story of', 'VALKYRIE', 'A story, a LEGO world and a plan to share.'],
  ['The Lost Story', '& LEGO World', 'Tell five scenes. Decorate our rainforest world.'],
  ['The Story &', 'Interactive Poster', 'Bring our story and rainforest exhibition to life.'],
];

function Splash({ reducedMotion }) {
  return <motion.div className="splash" role="status" aria-label="Opening VALKYRIE lesson studio" exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.65 }}>
    <div className="splash-grain" />
    <motion.div className="splash-orbit orbit-one" animate={{ rotate: 360 }} transition={{ duration: 7, ease: 'linear', repeat: Infinity }} />
    <motion.div className="splash-orbit orbit-two" animate={{ rotate: -360 }} transition={{ duration: 10, ease: 'linear', repeat: Infinity }} />
    {[0,1,2,3,4,5].map(i => <motion.span key={i} className={`splash-firefly firefly-${i}`} aria-hidden="true" animate={{ y: [0, -35, 0], opacity: [0.2, 1, 0.2], scale: [0.6, 1.3, 0.6] }} transition={{ duration: 2.2 + i * 0.25, delay: i * 0.12, repeat: Infinity, ease: 'easeInOut' }}>✦</motion.span>)}
    <motion.div className="splash-content" initial={reducedMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
      <div className="splash-eyebrow">FLL EXPLORE <span>✦</span> BIOGLOW</div>
      <motion.div className="splash-emblem" initial={{ scale: 0.35, rotate: -25, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1, y: [0, -12, 0] }} transition={{ scale: { duration: 1, type: 'spring' }, rotate: { duration: 1 }, opacity: { duration: 0.6 }, y: { duration: 2.2, ease: 'easeInOut', repeat: Infinity } }} aria-hidden="true">
        <svg viewBox="0 0 180 180" fill="none"><circle cx="90" cy="90" r="65" stroke="currentColor" strokeWidth="1" opacity=".4"/><circle cx="90" cy="90" r="51" stroke="currentColor" strokeWidth="1" opacity=".3"/><path d="M90 143V68M90 102C72 97 62 86 59 68C76 70 86 78 90 91M90 115C106 108 117 96 120 80C104 82 94 91 90 103M90 68C79 58 80 46 90 35C100 46 101 58 90 68Z" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/><path d="M45 125C61 134 72 137 90 137C108 137 119 134 135 125" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M39 54l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5ZM140 94l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z" fill="currentColor"/></svg>
      </motion.div>
      <div className="splash-kicker">A LITTLE WORLD OF BIG IDEAS</div>
      <h1>PROJECT <em>VALKYRIE</em></h1>
      <p>Stories, discovery &amp; a rainforest worth protecting.</p>
      <div className="splash-loading"><span>PREPARING YOUR ADVENTURE</span><div className="splash-track"><motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: reducedMotion ? 0 : 2.8, ease: 'easeInOut' }} /></div></div>
    </motion.div>
    <div className="splash-footer"><span>KODECOON SETIABUDI</span><span>EXPLORE · CREATE · SHARE</span></div>
  </motion.div>;
}

function BookSpread({ lesson, index, reducedMotion, preview = false }) {
  const slide = decks[lesson][index];
  const isCover = index === 0;
  const background = asset(isCover && lesson === 1 ? images.l2_painted_cover : images[slide.art] || images.l1_07);
  const animate = !preview && !reducedMotion;
  return <motion.div className="book-spread" initial={animate ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
    <article className="book-paper book-paper-left">
      <div className="paper-topline"><span>VALKYRIE FIELD STORIES</span><span>LESSON {String(lesson + 1).padStart(2, '0')}</span></div>
      <motion.div className="book-text" initial={animate ? { opacity: 0, y: 16 } : false} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16, duration: 0.55 }}>
        <div className="book-chapter">{isCover ? 'A NEW ADVENTURE' : slide.ch}</div>
        <h2><span>{isCover ? covers[lesson][0] : slide.title}</span><strong>{isCover ? covers[lesson][1] : slide.accent}</strong></h2>
        <div className="book-underline" aria-hidden="true" />
        <p>{isCover ? covers[lesson][2] : slide.lead}</p>
      </motion.div>
      <div className="paper-footer"><span>✦ KODECOON EXPLORERS</span><span>{String(index * 2 + 1).padStart(2, '0')}</span></div>
    </article>
    <div className="book-paper book-paper-right">
      <div className="paper-topline"><span>AN ILLUSTRATED DISCOVERY</span><span>✧</span></div>
      <div className="popup-scene"><div className="popup-backdrop" />
        <motion.div className="popup-art" initial={animate ? { opacity: 0, rotateX: -26, y: 28, scale: 0.92 } : false} animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }} transition={{ delay: 0.25, duration: 0.8, type: 'spring', bounce: 0.24 }}>
          <img className={slide.ch === 'THE ANCIENT TABLET' ? 'tablet-reference' : ''} src={slide.poster ? asset(images.poster) : background} alt={slide.poster ? 'VALKYRIE project poster and rainforest model' : `${slide.photo ? 'Project reference' : 'Illustration'}: ${slide.title} ${slide.accent}`} />
        </motion.div>
        <div className="popup-fold" aria-hidden="true" />
        <motion.div className="paper-leaf leaf-one" aria-hidden="true" initial={animate ? { rotate: -55, scale: 0.5 } : false} animate={{ rotate: -27, scale: 1 }} transition={{ delay: 0.42, type: 'spring', duration: 1 }} />
        <motion.div className="paper-leaf leaf-two" aria-hidden="true" initial={animate ? { rotate: 55, scale: 0.5 } : false} animate={{ rotate: 27, scale: 1 }} transition={{ delay: 0.5, type: 'spring', duration: 1 }} />
        <div className="paper-spark spark-one" aria-hidden="true">✦</div><div className="paper-spark spark-two" aria-hidden="true">✧</div>
      </div>
      <div className="paper-footer"><span>{slide.photo ? 'FROM OUR PROJECT' : 'A RAINFOREST STORY'}</span><span>{String(index * 2 + 2).padStart(2, '0')}</span></div>
    </div>
  </motion.div>;
}

function App() {
  const [lesson, setLesson] = useState(0);
  const [index, setIndex] = useState(0);
  const [notes, setNotes] = useState(false);
  const [plan, setPlan] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [bookOpen, setBookOpen] = useState(false);
  const [pageTurning, setPageTurning] = useState(false);
  const reducedMotion = useReducedMotion();
  const slide = decks[lesson][index];

  function selectLesson(next) { setLesson(next); setIndex(0); setNotes(false); setBookOpen(false); setPageTurning(false); }
  function go(next) { setIndex(Math.max(0, Math.min(decks[lesson].length - 1, next))); }

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 3200);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  useEffect(() => {
    function onKeyDown(event) {
      if (plan || !bookOpen || pageTurning || event.altKey || event.ctrlKey || event.metaKey || ['SELECT', 'BUTTON', 'INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      if (['ArrowRight', 'PageDown'].includes(event.key)) { event.preventDefault(); go(index + 1); }
      if (['ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); go(index - 1); }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [plan, lesson, index, bookOpen, pageTurning]);

  return <>
    <AnimatePresence>{showSplash && <Splash reducedMotion={reducedMotion} />}</AnimatePresence>
    <motion.header className="bar" initial={false} animate={{ opacity: showSplash && !reducedMotion ? 0 : 1, y: showSplash && !reducedMotion ? -18 : 0 }} transition={{ duration: 0.55 }}><div className="brand">✦ &nbsp; FLL EXPLORE <small>BIOGLOW / KODECOON STB</small></div><nav className="tabs" aria-label="Sections">{[{ label: 'Lessons', value: false }, { label: 'Lesson plan', value: true }].map(tab => <motion.button key={tab.label} aria-selected={plan === tab.value} onClick={() => setPlan(tab.value)} whileTap={reducedMotion ? undefined : { scale: 0.94 }}>{plan === tab.value && <motion.span className="tab-indicator" layoutId="active-tab" transition={{ type: 'spring', stiffness: 320, damping: 28 }} />}<span className="tab-label">{tab.label}</span></motion.button>)}</nav></motion.header>
    <main className="container">
      <AnimatePresence mode="wait" initial={false}>
      {!plan ? <motion.section key="lessons" id="lessons" initial={{ opacity: 0, y: reducedMotion ? 0 : 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reducedMotion ? 0 : -16 }} transition={{ duration: 0.38, ease: 'easeOut' }}>
        <motion.div className="heading" initial={false} animate={{ opacity: showSplash && !reducedMotion ? 0 : 1, y: showSplash && !reducedMotion ? 15 : 0 }} transition={{ delay: 0.1, duration: 0.55 }}><div><div className="kicker">DISCOVER · BUILD · SHARE</div><h1>Choose a lesson</h1><p>Pick a lesson, then guide the adventure one slide at a time.</p></div></motion.div>
        <div className="lesson-list">{names.map((name, i) => <motion.button key={name} className="lesson" aria-pressed={i === lesson} onClick={() => selectLesson(i)} initial={false} animate={{ opacity: showSplash && !reducedMotion ? 0 : 1, y: showSplash && !reducedMotion ? 18 : 0 }} transition={{ delay: showSplash || reducedMotion ? 0 : 0.15 + i * 0.07, duration: 0.45 }} whileHover={reducedMotion ? undefined : { y: -4 }} whileTap={reducedMotion ? undefined : { scale: 0.97 }}><span className="num">{String(i + 1).padStart(2, '0')}</span><span><strong>{name}</strong><small>{dates[i]} · {decks[i].length} slides</small></span></motion.button>)}</div>
        <Storybook key={lesson} pageKey={`${lesson}-${index}`} pageOrder={lesson * 100 + index} reducedMotion={reducedMotion} open={bookOpen} onOpen={() => setBookOpen(true)} onTurningChange={setPageTurning} onFlipRequest={(direction) => go(index + direction)} canPrevious={index > 0} canNext={index < decks[lesson].length - 1} nextPreview={index + 1 < decks[lesson].length ? <BookSpread lesson={lesson} index={index + 1} reducedMotion={reducedMotion} preview /> : null} previousPreview={index > 0 ? <BookSpread lesson={lesson} index={index - 1} reducedMotion={reducedMotion} preview /> : null} coverImage={asset(images[decks[lesson][0].art] || images.l1_07)} coverTitle={names[lesson]} lessonNumber={lesson + 1}>
          <BookSpread key={`${lesson}-${index}`} lesson={lesson} index={index} reducedMotion={reducedMotion} />
        </Storybook>
        <AnimatePresence>{notes && <motion.aside className="coach-page-notes" initial={reducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><strong>COACH NOTES</strong><p>{slide.note}</p></motion.aside>}</AnimatePresence>
        <fieldset className="controls" disabled={!bookOpen || pageTurning}><div className="controlgroup"><button type="button" disabled={index === 0} onClick={() => go(index - 1)} aria-label="Previous slide">← Previous</button><button type="button" disabled={index === decks[lesson].length - 1} onClick={() => go(index + 1)} aria-label="Next slide">Next →</button><span className="counter" aria-live="polite">{index + 1} / {decks[lesson].length}</span></div><div className="controlgroup"><select aria-label="Jump to slide" value={index} onChange={(event) => go(Number(event.target.value))}>{decks[lesson].map((item, i) => <option key={i} value={i}>{i + 1}. {item.title} {item.accent}</option>)}</select><button aria-pressed={notes} onClick={() => setNotes(!notes)}>Coach notes</button><button type="button" onClick={() => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()} aria-label="Toggle fullscreen">Fullscreen</button></div></fieldset>
        <p className="hint">Drag a page across the book, use the buttons, or press the arrow keys. Illustrations are ideas, not building instructions.</p>
      </motion.section> :
      <motion.section key="plan" id="plan" className="plan" initial={{ opacity: 0, y: reducedMotion ? 0 : 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reducedMotion ? 0 : -16 }} transition={{ duration: 0.42, ease: 'easeOut' }} style={{'--plan-image': `url("${asset(images.yggdrasil_painted)}")`}} dangerouslySetInnerHTML={{ __html: planHtml }} />}
      </AnimatePresence>
    </main>
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
