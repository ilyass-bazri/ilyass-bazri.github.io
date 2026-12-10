import { useEffect, useRef, useState } from 'react';
import { layout, edgePath } from './diagram.js';
import './explorer.css';

function usePhone() {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const mq = matchMedia('(max-width: 640px)');
    const update = () => setPhone(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return phone;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => setReduced(matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  return reduced;
}

function Diagram({ project, lang, label, selected, onSelect }) {
  const phone = usePhone();
  const reduced = useReducedMotion();
  const { nodes, edges } = project.diagram;
  const { pos, w, h } = layout(nodes, phone);
  const near = new Set(selected ? [selected] : []);
  edges.forEach((e) => { if (e.from === selected || e.to === selected) { near.add(e.from); near.add(e.to); } });
  const pathId = (e) => `e-${project.slug}-${e.from}-${e.to}`;

  return (
    <svg key={`${project.slug}-${phone}`} className={`diagram${selected ? ' focus' : ''}`} viewBox={`0 0 ${w} ${h}`} role="group" aria-label={label}>
      <g>
        {edges.map((e, i) => {
          const A = pos[e.from], B = pos[e.to];
          const hit = e.from === selected || e.to === selected;
          return (
            <g key={pathId(e)}>
              <path id={pathId(e)} d={edgePath(A, B)} pathLength="1" style={{ '--i': i }}
                className={`edge${e.kind === 'infra' ? ' infra' : ''}${hit ? ' near' : ''}`} />
              {e.label && <text className="elabel" x={(A.x + B.x) / 2} y={(A.y + B.y) / 2 - 9}>{e.label}</text>}
            </g>
          );
        })}
      </g>
      {!reduced && (
        <g aria-hidden="true">
          {edges.filter((e) => e.kind !== 'infra').map((e, i) => {
            const begin = `${0.9 + i * 0.35}s`;
            return (
              <circle key={pathId(e)} r="0" className="packet">
                <animateMotion dur="2.2s" repeatCount="indefinite" begin={begin}><mpath href={`#${pathId(e)}`} /></animateMotion>
                <set attributeName="r" to="4" begin={begin} />
              </circle>
            );
          })}
        </g>
      )}
      <g>
        {nodes.map((n, i) => {
          const p = pos[n.id];
          const cls = `node${n.id === selected ? ' on' : ''}${near.has(n.id) ? ' near' : ''}`;
          const pick = () => onSelect(n.id);
          return (
            <g key={n.id} className={cls} style={{ '--i': i }} tabIndex={0} role="button"
              aria-pressed={n.id === selected} aria-label={`${n.label[lang]} — ${n.fact[lang]}`}
              onClick={pick} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } }}>
              <rect x={p.x - p.w / 2} y={p.y - p.h / 2} width={p.w} height={p.h} rx="12" />
              {p.w >= 120 && <circle cx={p.x - p.w / 2 + 14} cy={p.y} r="3.5" />}
              <text x={p.w >= 120 ? p.x + 6 : p.x} y={p.y} className={p.w < 120 ? 'small' : ''}>{n.label[lang]}</text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export default function ArchitectureExplorer({ projects, lang, t, single = false }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const tabs = useRef([]);
  const project = projects[index];
  const node = project.diagram.nodes.find((n) => n.id === selected);

  const choose = (i) => { setIndex(i); setSelected(null); };
  useEffect(() => { // the hero keyboard can open a project (event, or a pending pick if we hydrated later)
    if (single) return;
    const pick = (slug) => { const i = projects.findIndex((p) => p.slug === slug); if (i >= 0) choose(i); };
    if (window.__pickProject) pick(window.__pickProject);
    const on = (e) => pick(e.detail);
    window.addEventListener('select-project', on);
    return () => window.removeEventListener('select-project', on);
  }, []);
  const onTabKey = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (index + step + projects.length) % projects.length;
    choose(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className={single ? 'explorer' : 'explorer indexed'}>
      {!single && (
        <div className="tabs" role="tablist" aria-label={t.list} onKeyDown={onTabKey}>
          {projects.map((p, i) => (
            <button key={p.slug} ref={(el) => (tabs.current[i] = el)} type="button" role="tab" id={`tab-${p.slug}`}
              aria-selected={i === index} aria-controls="project-panel" tabIndex={i === index ? 0 : -1} onClick={() => choose(i)}>
              {p.short[lang]}
            </button>
          ))}
        </div>
      )}
      <div className="stage" id="project-panel" role={single ? undefined : 'tabpanel'} aria-labelledby={single ? undefined : `tab-${project.slug}`}>
        <div className="canvas">
          <Diagram project={project} lang={lang} label={t.diagram} selected={selected} onSelect={setSelected} />
          <p className="hint">{t.hint}</p>
        </div>
        <div className="info" key={project.slug}>
          {single ? null : <h3>{project.title[lang]}</h3>}
          <p className="ctx">{project.context[lang]}</p>
          <ul className="facts">{project.facts[lang].map((f) => <li key={f}>{f}</li>)}</ul>
          <p className="sel" aria-live="polite">
            {node ? <><b>{node.label[lang]}</b> — {node.fact[lang]}</> : t.pick}
          </p>
          <div className="stack">{project.stack.map((s) => <span key={s}>{s}</span>)}</div>
          <p className="links">
            {project.repoHref ? <a href={project.repoHref} rel="noopener">{t.code}</a> : <span>{project.repoNote?.[lang]}</span>}
            {!single && <a href={project.detailHref}>{t.details}</a>}
          </p>
        </div>
      </div>
    </div>
  );
}
