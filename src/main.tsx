import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, useInView } from 'framer-motion';
import { CalendarDays, ChevronDown, Clock3, Heart, MapPin, Music2, Pause, Sparkles } from 'lucide-react';
import { invitation as c } from './config';
import './style.css';

const assetBase = import.meta.env.BASE_URL;

function Reveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef(null); const seen = useInView(ref, { once: true, margin: '-40px' });
  return <motion.div ref={ref} className={className} initial={{ opacity: 0, y: 22 }} animate={seen ? { opacity: 1, y: 0 } : {}} transition={{ duration: .75, ease: [.22, .8, .2, 1] }}>{children}</motion.div>;
}
function Divider() { return <div className="divider"><i /><span>✦</span><i /></div>; }
function Section({ children, id }: { children: React.ReactNode; id?: string }) { return <section id={id} className="section"><Reveal>{children}<Divider/></Reveal></section>; }
function HeartCanvas({ revealed, onReveal, date, time, labels }: { revealed: boolean; onReveal: () => void; date: string; time: string; labels: { saveDate: string; scratchHint: string } }) {
  const canvas = useRef<HTMLCanvasElement>(null); const drawing = useRef(false); const last = useRef(0); const previous = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const el = canvas.current; if (!el) return; const ctx = el.getContext('2d'); if (!ctx) return;
    const w = el.width = 360, h = el.height = 330;
    ctx.clearRect(0, 0, w, h);
    if (revealed) return;
    ctx.save(); ctx.beginPath(); ctx.moveTo(180, 298); ctx.bezierCurveTo(145, 270, 24, 180, 30, 105); ctx.bezierCurveTo(34, 30, 125, 23, 180, 94); ctx.bezierCurveTo(235, 23, 326, 30, 330, 105); ctx.bezierCurveTo(336, 180, 215, 270, 180, 298); ctx.closePath(); ctx.clip();
    const g = ctx.createLinearGradient(10, 5, 340, 310); g.addColorStop(0, '#91a17d'); g.addColorStop(.5, '#788b65'); g.addColorStop(1, '#617550'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    let seed = 13; for (let i = 0; i < 1600; i++) { seed = (seed * 16807) % 2147483647; const x = seed % w; seed = (seed * 16807) % 2147483647; const y = seed % h; ctx.fillStyle = i % 5 ? 'rgba(239,224,177,.26)' : 'rgba(255,250,226,.58)'; ctx.beginPath(); ctx.arc(x, y, i % 9 === 0 ? 1.3 : .65, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }, [revealed]);
  const scratch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (revealed) return; const el = canvas.current!, ctx = el.getContext('2d')!; const b = el.getBoundingClientRect();
    const point = { x: (e.clientX - b.left) * el.width / b.width, y: (e.clientY - b.top) * el.height / b.height };
    ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 48; ctx.beginPath();
    if (previous.current) { ctx.moveTo(previous.current.x, previous.current.y); ctx.lineTo(point.x, point.y); } else { ctx.moveTo(point.x, point.y); ctx.lineTo(point.x + .01, point.y); }
    ctx.stroke(); ctx.beginPath(); ctx.arc(point.x, point.y, 24, 0, Math.PI * 2); ctx.fill(); ctx.restore(); previous.current = point;
    const now = performance.now();
    if (now - last.current > 180) {
      last.current = now;
      const heart = new Path2D(); heart.moveTo(180, 298); heart.bezierCurveTo(145, 270, 24, 180, 30, 105); heart.bezierCurveTo(34, 30, 125, 23, 180, 94); heart.bezierCurveTo(235, 23, 326, 30, 330, 105); heart.bezierCurveTo(336, 180, 215, 270, 180, 298); heart.closePath();
      const pixels = ctx.getImageData(0, 0, el.width, el.height).data; let inside = 0; let cleared = 0;
      for (let y = 35; y < 300; y += 12) for (let x = 30; x < 331; x += 12) if (ctx.isPointInPath(heart, x, y)) { inside++; if (pixels[(y * el.width + x) * 4 + 3] < 64) cleared++; }
      if (inside && cleared / inside > .34) onReveal();
    }
  };
  return <div className={`scratch ${revealed ? 'revealed' : ''}`}><div className="under-heart"><span>{labels.saveDate}</span><b>{date}</b><small>{time}</small></div><canvas ref={canvas} onPointerDown={e => { drawing.current = true; previous.current = null; e.currentTarget.setPointerCapture(e.pointerId); scratch(e); }} onPointerMove={e => { if (drawing.current) scratch(e); }} onPointerUp={() => { drawing.current = false; previous.current = null; }} onPointerCancel={() => { drawing.current = false; previous.current = null; }} aria-label={labels.scratchHint}/>{!revealed && <span className="scratch-hint">{labels.scratchHint}</span>}</div>;
}
function App() {
  const [open, setOpen] = useState(false), [gateVisible, setGateVisible] = useState(true), [curtainsOpen, setCurtainsOpen] = useState(false), [revealed, setRevealed] = useState(false), [burst, setBurst] = useState(false), [slide, setSlide] = useState(0), [playing, setPlaying] = useState(false), [remaining, setRemaining] = useState({ d: 0, h: 0, m: 0, s: 0 });
  const [isUrdu, setIsUrdu] = useState(() => { try { return window.localStorage.getItem('invitation-language') === 'ur'; } catch { return false; } });
  const t = isUrdu ? c.urdu : c;
  const labels = isUrdu ? c.urdu.labels : c.labels;
  const galleryTitles = isUrdu ? c.urdu.galleryTitles : c.gallery.map(photo => photo.title);
  const audio = useRef<HTMLAudioElement>(null);
  const experienceStarted = useRef(false);
  useLayoutEffect(() => { const oldRestoration = window.history.scrollRestoration; window.history.scrollRestoration = 'manual'; window.scrollTo(0, 0); return () => { window.history.scrollRestoration = oldRestoration; }; }, []);
  useEffect(() => { const update = () => { const diff = Math.max(0, new Date(c.dateStart).getTime() - Date.now()); setRemaining({ d: Math.floor(diff / 86400000), h: Math.floor(diff / 3600000) % 24, m: Math.floor(diff / 60000) % 60, s: Math.floor(diff / 1000) % 60 }); }; update(); const t = setInterval(update, 1000); return () => clearInterval(t); }, []);
  useEffect(() => { const t = setInterval(() => setSlide(s => (s + 1) % c.gallery.length), 4500); return () => clearInterval(t); }, []);
  useEffect(() => { const title = `${t.names[0]} & ${t.names[1]} — ${t.eventType}`; document.title = title; document.documentElement.lang = isUrdu ? 'ur' : c.language; document.querySelector('meta[property="og:title"]')?.setAttribute('content', title); document.querySelector('meta[property="og:description"]')?.setAttribute('content', `${t.date} · ${t.eventType}`); try { window.localStorage.setItem('invitation-language', isUrdu ? 'ur' : 'en'); } catch {} }, [isUrdu]);
  const saveDate = () => { const start = new Date(c.dateStart); const end = new Date(start.getTime() + 5 * 3600000); const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); const couple = `${t.names[0]} & ${t.names[1]}`; const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//${couple}//Invitation//${isUrdu ? 'UR' : 'EN'}\nBEGIN:VEVENT\nDTSTART:${fmt(start)}\nDTEND:${fmt(end)}\nSUMMARY:${couple} — ${t.eventType}\nLOCATION:${t.venue}, ${t.address}\nDESCRIPTION:${t.welcome}\nEND:VEVENT\nEND:VCALENDAR`; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = `${c.names.join('-').toLowerCase()}-invitation.ics`; a.click(); URL.revokeObjectURL(a.href); };
  const eventTitle = `${t.names[0]} & ${t.names[1]} — ${t.eventType}`;
  const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(eventTitle)}&dates=${new Date(c.dateStart).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}/${new Date(new Date(c.dateStart).getTime() + 5 * 3600000).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}&location=${encodeURIComponent(t.venue + ', ' + t.address)}&details=${encodeURIComponent(t.welcome)}`;
  const startExperience = async () => { if (experienceStarted.current) return; experienceStarted.current = true; setOpen(true); window.setTimeout(() => { setGateVisible(false); setCurtainsOpen(true); }, 1300); if (c.musicUrl && audio.current) { try { await audio.current.play(); setPlaying(true); } catch {} } };
  const toggleMusic = async () => { if (!audio.current || !c.musicUrl) return; if (playing) { audio.current.pause(); setPlaying(false); } else { await audio.current.play(); setPlaying(true); } };
  const rsvp = c.rsvpNumber ? `https://wa.me/${c.rsvpNumber}?text=${encodeURIComponent(t.rsvpMessage)}` : '#rsvp';
  return <>
    <button className="language-toggle" type="button" dir="ltr" onClick={() => setIsUrdu(value => !value)} aria-label={isUrdu ? 'Switch to English' : 'اردو میں ترجمہ کریں'}>{isUrdu ? 'English' : 'اردو'}</button>
    {gateVisible && <div className={`gate ${open ? 'opening' : ''}`} dir={isUrdu ? 'rtl' : 'ltr'} onClick={startExperience}><div className="gate-door left" style={{ backgroundImage: `url("${assetBase}leaf-emboss.svg"), linear-gradient(135deg,#819272 0%,#778969 50%,#6b7e5d 100%)` }}/><div className="gate-door right" style={{ backgroundImage: `url("${assetBase}leaf-emboss.svg"), linear-gradient(135deg,#819272 0%,#778969 50%,#6b7e5d 100%)` }}/><div className="gate-seam"/><motion.div className="seal" animate={{ boxShadow: ['0 0 10px #c9a96e66', '0 0 27px #c9a96eaa', '0 0 10px #c9a96e66'] }} transition={{ repeat: Infinity, duration: 2.5 }}><small>{labels.weddingOf}</small><b>{t.initials[0]} <em>&</em> {t.initials[1]}</b><span>❧</span></motion.div><p>{labels.tapToOpen}</p></div>}
    <div className={`site ${curtainsOpen ? 'curtains-open' : ''}`} dir={isUrdu ? 'rtl' : 'ltr'} lang={isUrdu ? 'ur' : 'en'}>
      <div className="curtain curtain-left"/><div className="curtain curtain-right"/>
      <header className="hero" style={{ backgroundImage: `linear-gradient(rgba(247,241,232,.5),rgba(247,241,232,.5)), url("${assetBase}invitation-garden.png")` }}><div className="hero-art"><svg viewBox="0 0 420 190" preserveAspectRatio="xMidYMax meet"><path fill="#d6d5b2" d="M0 142Q80 112 132 140t102-4q72-28 186 9v45H0z"/><path fill="#647859" d="M20 160V70l-17 28 17-53 18 53-18-28v90zm367 0V62l-18 34 18-60 22 60-22-34v98zM70 164V91L55 115l15-47 16 47-16-24v73zm280 0V87l-16 27 16-51 18 51-18-27v77z"/><circle cx="210" cy="156" r="36" fill="#c9a96e" opacity=".75"/><circle cx="210" cy="156" r="28" fill="#ece1cb"/><path d="M196 160q14-22 28 0m-23 0h18" fill="none" stroke="#9c8253" strokeWidth="2"/><g fill="#d99e9c"><circle cx="101" cy="157" r="7"/><circle cx="119" cy="166" r="6"/><circle cx="304" cy="159" r="7"/><circle cx="322" cy="169" r="6"/></g><g fill="#f0d5cf"><circle cx="89" cy="170" r="5"/><circle cx="292" cy="173" r="5"/></g></svg></div><div className="hero-copy"><p className="bismillah" lang="ar" dir="rtl"><strong>{c.openingText}</strong></p><span className="eyebrow">✦ &nbsp; {t.eventType.toUpperCase()} &nbsp; ✦</span><p className="hero-intro">{t.heroLine}</p><h1>{t.names[0]}</h1><small>{t.parents[0]}</small><span className="amp">&amp;</span><h1 className="bride-name">{t.names[1]}</h1><small>{t.parents[1]}</small><p className="hero-date">{t.date} <span>·</span> {t.time}</p></div><a className="scroll" href="#welcome" aria-label={labels.scroll}><ChevronDown size={18}/></a></header>
      <main><Section id="welcome"><div className="heart-mark"><Heart size={17}/></div><p className="welcome">{t.welcome}</p></Section>
        <Section><h2>{revealed ? labels.foreverTitle : labels.scratchTitle}</h2><p className="subtle">{labels.scratchSub}</p><div className="scratch-wrap"><HeartCanvas revealed={revealed} onReveal={() => { if (!revealed) { setRevealed(true); setBurst(true); window.setTimeout(() => setBurst(false), 1250); } }} date={t.date} time={t.time} labels={labels}/>{burst && <div className="confetti" aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ left: `${8 + (i * 37) % 84}%`, '--delay': `${(i % 6) * -0.07}s`, '--turn': `${(i * 67) % 360}deg` } as React.CSSProperties}>✦</i>)}</div>}</div><div className="calendar-actions"><button className="button" onClick={saveDate}><CalendarDays size={16}/> {labels.saveDate}</button><a className="text-link" href={googleUrl} target="_blank" rel="noreferrer">{labels.addGoogle}</a></div></Section>
        <Section><h2>{labels.galleryTitle}</h2><p className="subtle">{labels.gallerySub}</p><div className="gallery" onTouchStart={e => { (e.currentTarget as HTMLDivElement).dataset.x = String(e.touches[0].clientX); }} onTouchEnd={e => { const dx = Number((e.currentTarget as HTMLDivElement).dataset.x) - e.changedTouches[0].clientX; if (Math.abs(dx) > 35) setSlide(s => (s + (dx > 0 ? 1 : 3)) % 4); }}><div className={`gallery-art ${c.gallery[slide].kind}`}><img src={c.gallery[slide].image} alt={galleryTitles[slide]}/><span>{galleryTitles[slide]}</span></div><button className="gallery-prev" onClick={() => setSlide((slide + 3) % 4)} aria-label={labels.previousPhoto}>‹</button><button className="gallery-next" onClick={() => setSlide((slide + 1) % 4)} aria-label={labels.nextPhoto}>›</button></div><div className="dots">{c.gallery.map((photo, i) => <button aria-label={`${isUrdu ? labels.galleryTitle : 'Show'} ${galleryTitles[i]}`} className={i === slide ? 'active' : ''} onClick={() => setSlide(i)} key={photo.title}/>)}</div></Section>
        <Section><h2>{labels.countdown}</h2>{remaining.d + remaining.h + remaining.m + remaining.s === 0 ? <span className="after">{labels.after}</span> : <div className="count-grid">{[[labels.days, remaining.d], [labels.hours, remaining.h], [labels.minutes, remaining.m], [labels.seconds, remaining.s]].map(([label, value]) => <div className="count-box" key={label}><strong>{String(value).padStart(2, '0')}</strong><span>{label}</span></div>)}</div>}</Section>
        <Section><h2><Clock3 className="heading-icon"/> {labels.timeline}</h2><div className="timeline">{t.timeline.map(([name, time, note]) => <article className="timeline-item" key={name}><div className="timeline-time">{time}</div><h3>{name}</h3><p>{note}</p></article>)}</div></Section>
        <Section><h2><MapPin className="heading-icon"/> {labels.venue}</h2><h3 className="venue-name">{t.venue}</h3><p>{t.address}</p><div className="map"><iframe title={labels.venue} loading="lazy" src={`https://maps.google.com/maps?q=${encodeURIComponent(c.mapQuery)}&output=embed`}/></div><a className="button outline" href={`https://maps.google.com/?q=${encodeURIComponent(c.mapQuery)}`} target="_blank" rel="noreferrer"><MapPin size={15}/> {labels.openMaps}</a></Section>
        <Section><h2>{labels.events}</h2><div className="event-cards">{t.preEvents.map(e => <article className="event-card" key={e.title}><Sparkles size={17}/><h3>{e.title}</h3><p>{e.date}</p><p>{e.venue}</p><small>{isUrdu ? 'لباس ·' : 'Attire ·'} {e.dress}</small></article>)}</div></Section>
        <Section><h2>{labels.attire}</h2><div className="dress-grid"><article><h3>{labels.women}</h3><p>{t.womenDress}</p></article><article><h3>{labels.men}</h3><p>{t.menDress}</p></article></div><div className="swatches"><i/><i/><i/><i/></div></Section>
        <Section><h2>{labels.familyNote}</h2><p>{t.extra}</p></Section>
        <Section id="rsvp"><h2>{labels.rsvp}</h2><p>{t.rsvpBy}</p>{c.rsvpNumber ? <a className="button rsvp" href={rsvp} target="_blank" rel="noreferrer">{labels.kindlyRsvp} <span>♥</span></a> : <p className="rsvp-note">{labels.rsvpDetails}</p>}<p className="subtle tiny">{isUrdu ? 'آپ کے ساتھ خوشیاں منانے کے منتظر ہیں۔' : 'We can’t wait to celebrate with you.'}</p></Section>
      </main><footer><div className="footer-monogram">{t.initials[0]} <span>&amp;</span> {t.initials[1]}</div><p>{labels.withLove} {t.host}</p><small>{t.date}</small><div className="petals">✧　❧　✧</div></footer>
    </div>
    {c.musicUrl && <><audio ref={audio} src={c.musicUrl} loop/><button className={`music-toggle ${playing ? 'spinning' : ''}`} onClick={toggleMusic} aria-label={playing ? labels.musicPause : labels.musicPlay}>{playing ? <Pause size={17}/> : <Music2 size={17}/>}</button></>}
  </>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
