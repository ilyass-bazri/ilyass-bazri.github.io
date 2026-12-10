import { useEffect, useRef, useState } from 'react';
import './contact.css';

// Simple line icons (drawn here, no icon package). Brand marks: Simple Icons paths (CC0).
const ICONS = {
  email: <path d="M4 6h16v12H4z M4 7l8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />,
  linkedin: <path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z" />,
  github: <path fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3" />,
  location: <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z M12 12.2a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2z" fill="none" stroke="currentColor" strokeWidth="1.8" />,
  copy: <path d="M9 9h11v11H9z M5 15H4V4h11v1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />,
  open: <path d="M14 4h6v6 M20 4l-9 9 M18 14v6H4V6h6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />,
};
const Icon = ({ name }) => <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">{ICONS[name]}</svg>;

function JsonLines({ value, visible, highlight }) {
  const lines = JSON.stringify(value, null, 2).split('\n').slice(0, visible);
  return lines.map((line, i) => {
    const m = line.match(/^(\s*)"([^"]+)": (.*)$/);
    if (!m) return <div key={i}>{line}</div>;
    const [, indent, key, rest] = m;
    return (
      <div key={i} className={key === highlight ? 'hl' : undefined}>
        {indent}<span className="k">"{key}"</span>: <span className={rest.startsWith('"') ? 's' : undefined}>{rest}</span>
      </div>
    );
  });
}

export default function ContactPanel({ channels, endpoints, site, t }) {
  const keys = Object.keys(endpoints);
  const [key, setKey] = useState(keys[0]);
  const [typed, setTyped] = useState(0);   // characters of the curl command shown
  const [visible, setVisible] = useState(0); // JSON lines shown
  const [started, setStarted] = useState(false);
  const [hover, setHover] = useState(null);
  const [copied, setCopied] = useState('');
  const root = useRef(null);
  const command = `curl -s ${site}api/ilyass/${key}`;
  const total = JSON.stringify(endpoints[key], null, 2).split('\n').length;

  useEffect(() => { // start once the panel is on screen
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setStarted(true); o.disconnect(); } }, { threshold: 0.3 });
    o.observe(root.current);
    return () => o.disconnect();
  }, []);

  useEffect(() => { // type the command, then print the response line by line
    if (!started) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setTyped(command.length); setVisible(total); return; }
    setTyped(0); setVisible(0);
    let c = 0, l = 0;
    const id = setInterval(() => {
      if (c < command.length) setTyped((c += 2));
      else if (l < total) setVisible((l += 1));
      else clearInterval(id);
    }, 22);
    return () => clearInterval(id);
  }, [key, started]);

  const copy = async (value) => {
    try { await navigator.clipboard.writeText(value); setCopied(t.copied); }
    catch { setCopied(t.copyFailed); }
    setTimeout(() => setCopied(''), 2500);
  };
  const focusChannel = (c) => { setHover(c.key); if (c.key && key !== keys[0]) setKey(keys[0]); };

  return (
    <div className="cpanel" ref={root}>
      <div className="side">
      <ul className="channels">
        {channels.map((c) => (
          <li key={c.id} className={hover && hover === c.key ? 'active' : undefined}
            onMouseEnter={() => focusChannel(c)} onMouseLeave={() => setHover(null)}
            onFocus={() => focusChannel(c)} onBlur={() => setHover(null)}>
            <span className="ico"><Icon name={c.id} /></span>
            <span className="txt"><span className="lbl">{c.label}</span><span className="val">{c.value}</span></span>
            <span className="acts">
              {c.copy && (
                <button type="button" onClick={() => copy(c.copy)} aria-label={`${t.copy} : ${c.value}`} title={t.copy}>
                  <Icon name={copied === t.copied ? 'check' : 'copy'} />
                </button>
              )}
              {c.href && (
                <a href={c.href} rel="noopener" aria-label={`${c.action} : ${c.value}`} title={c.action}><Icon name="open" /></a>
              )}
            </span>
            <span className="port" aria-hidden="true" />
          </li>
        ))}
      </ul>
      <p className="status" role="status">{copied}</p>
      </div>

      <div className="term" role="region" aria-label={t.console}>
        <div className="bar">
          <span className="dots" aria-hidden="true"><i /><i /><i /></span>
          <div className="tabs" role="tablist">
            {keys.map((k) => (
              <button key={k} type="button" role="tab" aria-selected={k === key} onClick={() => setKey(k)}>/{k}</button>
            ))}
          </div>
        </div>
        <div className="screen" aria-hidden="true">
          <div className="cmd"><span className="prompt">$</span> {command.slice(0, typed)}<span className={`caret${visible ? ' off' : ''}`} /></div>
          {visible > 0 && <div className="ok">HTTP/1.1 200 OK · application/json</div>}
          <pre><JsonLines value={endpoints[key]} visible={visible} highlight={hover} /></pre>
        </div>
        <pre className="sr">{JSON.stringify(endpoints[key], null, 2)}</pre>
      </div>
    </div>
  );
}
