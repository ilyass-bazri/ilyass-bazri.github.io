import { useEffect, useRef, useState } from 'react';
import './device.css';

// Floating monitor + keyboard. Keycaps = top-5 skills. Pressing one sends a packet up the cable,
// the screen "queries" the projects using that skill, and a click opens that project in the explorer.
export default function HeroDevice({ skills, projects, t }) {
  const [skill, setSkill] = useState(skills[0]);
  const [typed, setTyped] = useState(Infinity); // SSR / first paint: full text, no typing
  const scene = useRef(null);
  const keys = useRef({});
  const screen = useRef(null);
  const reduced = useRef(false);
  const query = `GET /projets?stack=${encodeURIComponent(skill)}`;
  const matches = projects.filter((p) => p.stack.includes(skill));

  useEffect(() => { reduced.current = matchMedia('(prefers-reduced-motion: reduce)').matches; }, []);

  useEffect(() => { // tilt toward the pointer (desktop, motion allowed)
    const el = scene.current;
    if (reduced.current || !matchMedia('(hover: hover)').matches) return;
    let frame;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => { el.style.setProperty('--ry', `${x * 14}deg`); el.style.setProperty('--rx', `${-y * 10}deg`); });
    };
    const leave = () => { el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, []);

  useEffect(() => { // type the query after a key press
    if (typed === Infinity) return;
    if (typed >= query.length) return;
    const id = setTimeout(() => setTyped((n) => n + 2), 18);
    return () => clearTimeout(id);
  }, [typed, query]);

  const press = (s) => {
    setSkill(s);
    if (reduced.current) { setTyped(Infinity); return; }
    setTyped(0);
    // packet: from the keycap to the bottom of the screen
    const k = keys.current[s].getBoundingClientRect(), sc = screen.current.getBoundingClientRect(), base = scene.current.getBoundingClientRect();
    const dot = document.createElement('span');
    dot.className = 'packet';
    scene.current.appendChild(dot);
    const from = [k.left + k.width / 2 - base.left, k.top - base.top];
    const to = [sc.left + sc.width / 2 - base.left, sc.bottom - base.top - 6];
    dot.animate([
      { transform: `translate(${from[0]}px, ${from[1]}px) scale(.6)`, opacity: 0 },
      { transform: `translate(${from[0]}px, ${from[1] - 10}px) scale(1)`, opacity: 1, offset: .15 },
      { transform: `translate(${to[0]}px, ${to[1]}px) scale(1)`, opacity: 1, offset: .9 },
      { transform: `translate(${to[0]}px, ${to[1]}px) scale(.2)`, opacity: 0 },
    ], { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => dot.remove();
  };

  const open = (slug) => {
    window.__pickProject = slug;
    window.dispatchEvent(new CustomEvent('select-project', { detail: slug }));
    document.getElementById('projets')?.scrollIntoView({ behavior: reduced.current ? 'auto' : 'smooth' });
  };
  const done = typed >= query.length;

  return (
    <div className="device" ref={scene}>
      <div className="rig">
        <div className="monitor">
          <div className="screen" ref={screen}>
            <div className="sbar" aria-hidden="true"><i /><i /><i /><span>api.ilyass</span></div>
            <p className="q"><span className="pr" aria-hidden="true">$</span> {query.slice(0, typed)}{!done && <span className="cur" />}</p>
            {done && (
              <>
                <p className="ok">200 OK · {matches.length} {matches.length > 1 ? t.projects : t.project}</p>
                <ul className="res" aria-live="polite">
                  {matches.map((p) => (
                    <li key={p.slug}><button type="button" onClick={() => open(p.slug)}>{p.short}</button></li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <div className="neck" aria-hidden="true" />
          <div className="foot" aria-hidden="true" />
        </div>
        <div className="cable" aria-hidden="true" />
        <div className="keyboard" role="group" aria-label={t.keyboard}>
          {skills.map((s) => (
            <button key={s} type="button" ref={(el) => (keys.current[s] = el)} className={s === skill ? 'key on' : 'key'}
              aria-pressed={s === skill} onClick={() => press(s)}>{s}</button>
          ))}
        </div>
      </div>
      <p className="tip">{t.tip}</p>
    </div>
  );
}
