import { esc } from './lib.js';

/** Task 1 charts. The same numbers are always available in a table. */
export function chart(c) {
  const W = 600, H = 320, L = 46, R = 10, T = 14, B = 34, line = c.type === 'line', max = Math.ceil(Math.max(...c.series.flatMap(s => s[1])) / 10) * 10, y = v => T + (H - T - B) * (1 - v / max); let g = '';
  const grid = max / 10 > 8 ? max / 5 : 10; for (let v = 0; v <= max; v += grid) g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${y(v) + 5}" text-anchor="end">${v}</text>`;
  const inner = line ? 20 : 0, step = (W - L - R - inner * 2) / (line ? c.x.length - 1 : c.x.length), px = i => L + inner + step * (line ? i : i + 0.5), color = i => `var(--s${i + 1})`;
  c.x.forEach((x, i) => { g += `<text x="${px(i)}" y="${H - 10}" text-anchor="middle">${esc(x)}</text>`; });
  c.series.forEach(([name, d], s) => {
    if (line) g += `<polyline fill="none" stroke="${color(s)}" stroke-width="2" points="${d.map((v, i) => `${px(i)},${y(v)}`).join(' ')}"/>`;
    d.forEach((v, i) => {
      const w = 24, x = px(i) - (c.series.length * (w + 2)) / 2 + s * (w + 2);
      g += `<g class="hit"><title>${esc(name)}, ${esc(c.x[i])}: ${v}${esc(c.unit)}</title>${line ? `<circle cx="${px(i)}" cy="${y(v)}" r="14" fill="transparent"/><circle cx="${px(i)}" cy="${y(v)}" r="5" fill="${color(s)}" stroke="var(--card)" stroke-width="2"/>` : `<path d="M${x},${y(0)}V${y(v) + 4}q0,-4 4,-4h${w - 8}q4,0 4,4V${y(0)}z" fill="${color(s)}"/>`}</g>`;
    });
  });
  return `<p class="small">${c.series.map(([n], i) => `<span class="key"><i style="background:${color(i)}"></i>${esc(n)}</span>`).join('')}</p><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Chart. The same numbers are in the table below.">${g}</svg><details><summary>Show the numbers in a table (${esc(c.unit)})</summary><div class="scroll"><table><tr><th></th>${c.x.map(x => `<th>${esc(x)}</th>`).join('')}</tr>${c.series.map(([n, d]) => `<tr><td>${esc(n)}</td>${d.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</table></div></details>`;
}
