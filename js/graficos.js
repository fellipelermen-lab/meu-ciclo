import { esc } from './util.js';

// Gráfico de barras verticais, uma série. pontos: [{ rotulo, valor (segundos), dica }]
export function graficoBarras(pontos, largura = 640) {
  const W = Math.round(largura), H = 220, L = 40, R = 8, T = 12, B = 26;
  const n = pontos.length || 1;
  const maxH = Math.max(1, Math.ceil(Math.max(...pontos.map(p => p.valor), 0) / 3600));
  const passoH = maxH <= 4 ? 1 : maxH <= 8 ? 2 : Math.ceil(maxH / 4);
  const topo = Math.ceil(maxH / passoH) * passoH;
  const y = v => T + (H - T - B) * (1 - v / (topo * 3600));
  const faixa = (W - L - R) / n;
  const bw = Math.max(2, Math.min(28, faixa - 2));
  const cadaRotulo = Math.ceil(n / 8);

  let grade = '';
  for (let h = 0; h <= topo; h += passoH) {
    const yy = y(h * 3600);
    grade += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" class="g-grade"/>`
      + `<text x="${L - 8}" y="${yy + 4}" text-anchor="end" class="g-eixo">${h}h</text>`;
  }

  let barras = '';
  pontos.forEach((p, i) => {
    const cx = L + faixa * i + faixa / 2;
    const x0 = cx - bw / 2;
    const base = y(0);
    const alt = base - y(p.valor);
    if (alt > 0.5) {
      const r = Math.min(4, bw / 2, alt);
      barras += `<path class="g-barra" d="M${x0},${base} V${base - alt + r} Q${x0},${base - alt} ${x0 + r},${base - alt} H${x0 + bw - r} Q${x0 + bw},${base - alt} ${x0 + bw},${base - alt + r} V${base} Z"/>`;
    }
    barras += `<rect class="g-alvo" x="${L + faixa * i}" y="${T}" width="${faixa}" height="${H - T - B}" data-dica="${esc(p.dica)}"/>`;
    if (i % cadaRotulo === 0) barras += `<text x="${cx}" y="${H - 8}" text-anchor="middle" class="g-eixo">${esc(p.rotulo)}</text>`;
  });

  return `<svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="Horas estudadas por período">${grade}${barras}</svg>`;
}
