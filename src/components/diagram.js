// Turns the `layer` numbers from the fact files into box positions.
// Desktop: layers are columns (left → right). Phone: layers are rows (top → bottom).
export const DESKTOP = { boxW: 172, boxH: 50 };
export const PHONE = { w: 360, rowH: 116, boxH: 46, pad: 8, gap: 8 };

export function layout(nodes, vertical) {
  const layers = [...new Set(nodes.map((n) => n.layer))].sort((a, b) => a - b);
  const byLayer = layers.map((l) => nodes.filter((n) => n.layer === l));
  const pos = {};
  if (!vertical) {
    const { boxW, boxH } = DESKTOP;
    const w = Math.max(800, layers.length * 215); // 4+ columns get more room so long labels fit
    const h = Math.max(220, Math.max(...byLayer.map((g) => g.length)) * 110); // no empty band on 1-row diagrams
    byLayer.forEach((group, li) => {
      const x = ((li + 0.5) * w) / layers.length;
      group.forEach((n, j) => (pos[n.id] = { x, y: ((j + 0.5) * h) / group.length, w: boxW, h: boxH }));
    });
    return { pos, w, h };
  }
  const { w, rowH, boxH, pad, gap } = PHONE;
  byLayer.forEach((group, li) => {
    const boxW = Math.min(200, (w - 2 * pad - (group.length - 1) * gap) / group.length);
    const total = group.length * boxW + (group.length - 1) * gap;
    group.forEach((n, j) => (pos[n.id] = { x: (w - total) / 2 + boxW / 2 + j * (boxW + gap), y: (li + 0.5) * rowH, w: boxW, h: boxH }));
  });
  return { pos, w, h: layers.length * rowH };
}

// Curved arrow between two boxes; the tangent follows the main direction.
export function edgePath(A, B) {
  const dx = B.x - A.x, dy = B.y - A.y;
  if (Math.abs(dx) >= Math.abs(dy)) {
    const s = Math.sign(dx), x1 = A.x + (s * A.w) / 2, x2 = B.x - (s * B.w) / 2, m = (x2 - x1) / 2;
    return `M${x1} ${A.y} C${x1 + m} ${A.y} ${x2 - m} ${B.y} ${x2} ${B.y}`;
  }
  const s = Math.sign(dy), y1 = A.y + (s * A.h) / 2, y2 = B.y - (s * B.h) / 2, m = (y2 - y1) / 2;
  return `M${A.x} ${y1} C${A.x} ${y1 + m} ${B.x} ${y2 - m} ${B.x} ${y2}`;
}
