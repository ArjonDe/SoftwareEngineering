/* UML-Renderer (SVG) + Mermaid-Generator
   Modell: {classes:[{id,name,kind:'class'|'interface'|'abstract',attrs:[],ops:[],x,y}],
            rels:[{a,b,t:'assoc'|'agg'|'comp'|'gen'|'real'|'dep',ma,mb,label}]}
   agg/comp: a = Ganzes (Raute bei a). gen/real: a = Kind/Implementierung, b = Oberklasse/Interface (Dreieck bei b).
   ma = Multiplizität am Ende von a, mb = am Ende von b. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CW = 7.3, LH = 18;

  function boxSize(c) {
    const lines = [c.name, ...(c.attrs || []), ...(c.ops || [])];
    if (c.kind === 'interface') lines.push('«interface»');
    const w = Math.max(104, Math.max(...lines.map(l => String(l).length)) * CW + 26);
    const head = c.kind === 'interface' || c.kind === 'abstract' ? 44 : 30;
    const a = (c.attrs || []).length, o = (c.ops || []).length;
    const h = head + (a ? a * LH + 8 : 10) + (c.kind === 'interface' && !o ? 0 : (o ? o * LH + 8 : 10));
    return { w: Math.round(w), h: Math.round(h), head };
  }

  function layout(model) {
    let x = 20;
    model.classes.forEach(c => {
      const s = boxSize(c); c._w = s.w; c._h = s.h; c._head = s.head;
      if (c.x == null) { c.x = x; c.y = 40; x += s.w + 150; }
    });
  }

  function clip(c, tx, ty) { // Schnittpunkt Linie Mitte->Ziel mit Rechteck
    const cx = c.x + c._w / 2, cy = c.y + c._h / 2;
    const dx = tx - cx, dy = ty - cy;
    if (!dx && !dy) return { x: cx, y: cy };
    const sx = (c._w / 2) / Math.abs(dx || 1e-9), sy = (c._h / 2) / Math.abs(dy || 1e-9);
    const s = Math.min(sx, sy);
    return { x: cx + dx * s, y: cy + dy * s };
  }

  function memberText(m) {
    const s = String(m);
    const st = s.startsWith('_') && s.endsWith('_'); // statisch: _name_
    return { t: st ? s.slice(1, -1) : s, st };
  }

  function classSVG(c, sel) {
    const ab = c.kind === 'abstract', itf = c.kind === 'interface';
    let y = c.y;
    let g = `<g class="u-cls${sel ? ' sel' : ''}" data-id="${esc(c.id)}">`;
    g += `<rect x="${c.x}" y="${c.y}" width="${c._w}" height="${c._h}" rx="2" class="u-box"/>`;
    if (itf) g += `<text x="${c.x + c._w / 2}" y="${y + 17}" class="u-st">«interface»</text>`;
    if (ab) g += `<text x="${c.x + c._w / 2}" y="${y + 17}" class="u-st">{abstract}</text>`;
    g += `<text x="${c.x + c._w / 2}" y="${y + (itf || ab ? 35 : 20)}" class="u-name${ab ? ' it' : ''}">${esc(c.name)}</text>`;
    y += c._head;
    g += `<line x1="${c.x}" y1="${y}" x2="${c.x + c._w}" y2="${y}" class="u-sep"/>`;
    const a = c.attrs || [], o = c.ops || [];
    a.forEach((m, i) => { const mt = memberText(m); g += `<text x="${c.x + 10}" y="${y + 17 + i * LH}" class="u-mem${mt.st ? ' ul' : ''}">${esc(mt.t)}</text>`; });
    y += a.length ? a.length * LH + 8 : 10;
    if (!(itf && !o.length)) {
      g += `<line x1="${c.x}" y1="${y}" x2="${c.x + c._w}" y2="${y}" class="u-sep"/>`;
      o.forEach((m, i) => { const mt = memberText(m); g += `<text x="${c.x + 10}" y="${y + 17 + i * LH}" class="u-mem${mt.st ? ' ul' : ''}${/\{abstract\}/.test(m) ? ' it' : ''}">${esc(mt.t)}</text>`; });
    }
    return g + '</g>';
  }

  function relSVG(r, A, B, sel) {
    const cA = { x: A.x + A._w / 2, y: A.y + A._h / 2 }, cB = { x: B.x + B._w / 2, y: B.y + B._h / 2 };
    let p = clip(A, cB.x, cB.y), q = clip(B, cA.x, cA.y);
    if (A === B) return '';
    const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    let s = `<g class="u-rel${sel ? ' sel' : ''}" data-rel="${esc(r.id || '')}">`;
    const dashed = r.t === 'real' || r.t === 'dep';
    let p1 = { ...p }, q1 = { ...q };
    if (r.t === 'agg' || r.t === 'comp') p1 = { x: p.x + ux * 22, y: p.y + uy * 22 };
    if (r.t === 'gen' || r.t === 'real') q1 = { x: q.x - ux * 16, y: q.y - uy * 16 };
    s += `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" class="u-hit"/>`;
    s += `<line x1="${p1.x}" y1="${p1.y}" x2="${q1.x}" y2="${q1.y}" class="u-line${dashed ? ' dash' : ''}"/>`;
    if (r.t === 'agg' || r.t === 'comp') {
      const m = { x: p.x + ux * 11, y: p.y + uy * 11 }, e = { x: p.x + ux * 22, y: p.y + uy * 22 };
      const pts = [p, { x: m.x + nx * 7, y: m.y + ny * 7 }, e, { x: m.x - nx * 7, y: m.y - ny * 7 }].map(o => o.x.toFixed(1) + ',' + o.y.toFixed(1)).join(' ');
      s += `<polygon points="${pts}" class="${r.t === 'comp' ? 'u-fill' : 'u-hollow'}"/>`;
    }
    if (r.t === 'gen' || r.t === 'real') {
      const b = { x: q.x - ux * 16, y: q.y - uy * 16 };
      const pts = [q, { x: b.x + nx * 9, y: b.y + ny * 9 }, { x: b.x - nx * 9, y: b.y - ny * 9 }].map(o => o.x.toFixed(1) + ',' + o.y.toFixed(1)).join(' ');
      s += `<polygon points="${pts}" class="u-hollow"/>`;
    }
    if (r.t === 'dep' || r.nav) {
      const b = { x: q.x - ux * 12, y: q.y - uy * 12 };
      s += `<polyline points="${b.x + nx * 7},${b.y + ny * 7} ${q.x},${q.y} ${b.x - nx * 7},${b.y - ny * 7}" class="u-line"/>`;
    }
    const lab = (pt, dir, txt, side) => {
      if (!txt) return '';
      const base = (r.t === 'agg' || r.t === 'comp') && side === 'a' ? 32 : 16;
      const C = side === 'a' ? A : B, hw = String(txt).length * 4.2 + 3;
      const hits = (x, y) => x + hw > C.x && x - hw < C.x + C._w && y > C.y - 1 && y - 13 < C.y + C._h;
      let x, y;
      // erst beide Seiten der Linie probieren, dann weiter von der Klasse weg
      outer: for (let off = base; off <= base + 48; off += 8) {
        for (const sgn of [1, -1]) {
          x = pt.x + dir * ux * off + sgn * nx * 13; y = pt.y + dir * uy * off + sgn * ny * 13 + 4;
          if (!hits(x, y)) break outer;
        }
      }
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="u-mult${txt === '?' ? ' q' : ''}">${esc(txt)}</text>`;
    };
    if (r.t !== 'gen' && r.t !== 'real') { s += lab(p, 1, r.ma, 'a'); s += lab(q, -1, r.mb, 'b'); }
    if (r.label) s += `<text x="${(p.x + q.x) / 2 - nx * 12}" y="${(p.y + q.y) / 2 - ny * 12 + 4}" class="u-lab">${esc(r.label)}</text>`;
    if (r.t === 'dep' && r.stereo) s += `<text x="${(p.x + q.x) / 2 - nx * 12}" y="${(p.y + q.y) / 2 - ny * 12 + 4}" class="u-lab">«${esc(r.stereo)}»</text>`;
    return s + '</g>';
  }

  function svg(model, opt) {
    opt = opt || {};
    layout(model);
    const byId = {}; model.classes.forEach(c => byId[c.id] = c);
    let maxX = 0, maxY = 0;
    model.classes.forEach(c => { maxX = Math.max(maxX, c.x + c._w); maxY = Math.max(maxY, c.y + c._h); });
    const W = opt.width || maxX + 30, H = opt.height || maxY + 40;
    let body = '';
    (model.rels || []).forEach(r => { if (byId[r.a] && byId[r.b]) body += relSVG(r, byId[r.a], byId[r.b], opt.selRel === r.id); });
    model.classes.forEach(c => body += classSVG(c, opt.sel === c.id));
    const vb = opt.fixed ? `0 0 ${W} ${H}` : `0 0 ${W} ${H}`;
    return `<svg class="uml" viewBox="${vb}" ${opt.fixed ? `width="${W}" height="${H}"` : `style="max-width:${W}px"`} role="img" aria-label="${esc(opt.alt || 'UML-Klassendiagramm')}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  }

  /* ---------- Mermaid ---------- */
  const mid = n => String(n).replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss').replace(/[^A-Za-z0-9_]/g, '_') || 'K';
  function mermaid(model) {
    const out = ['classDiagram'];
    const name = {};
    model.classes.forEach(c => {
      const id = mid(c.name); name[c.id] = id;
      const lbl = id !== c.name ? `["${c.name}"]` : '';
      const mem = [...(c.attrs || []), ...(c.ops || [])].map(m => {
        let s = String(m), st = false;
        if (s.startsWith('_') && s.endsWith('_')) { s = s.slice(1, -1); st = true; }
        s = s.replace(/\s*\{abstract\}/, '*');
        return '    ' + s + (st ? '$' : '');
      });
      const ann = c.kind === 'interface' ? ['    <<interface>>'] : c.kind === 'abstract' ? ['    <<abstract>>'] : [];
      if (mem.length || ann.length) out.push(`  class ${id}${lbl} {`, ...ann, ...mem, '  }');
      else out.push(`  class ${id}${lbl}`);
    });
    (model.rels || []).forEach(r => {
      const A = name[r.a], B = name[r.b]; if (!A || !B) return;
      const q = m => m ? ` "${m}"` : '';
      const lab = r.label ? ` : ${r.label}` : '';
      if (r.t === 'gen') out.push(`  ${B} <|-- ${A}`);
      else if (r.t === 'real') out.push(`  ${B} <|.. ${A}`);
      else if (r.t === 'dep') out.push(`  ${A} ..> ${B}${lab}`);
      else {
        const arrow = r.t === 'comp' ? '*--' : r.t === 'agg' ? 'o--' : (r.nav ? '-->' : '--');
        out.push(`  ${A}${q(r.ma)} ${arrow}${q(r.mb)} ${B}${lab}`);
      }
    });
    return out.join('\n');
  }

  /* Hilfsfunktionen für Multiplizitäten */
  function parseMult(m) {
    m = String(m || '').trim();
    if (m === '*' || m === '0..*' || m === 'n') return { lo: 0, hi: Infinity };
    if (/^\d+$/.test(m)) return { lo: +m, hi: +m };
    const x = m.match(/^(\d+)\s*\.\.\s*(\d+|\*|n)$/);
    if (!x) return null;
    const lo = +x[1], hi = x[2] === '*' || x[2] === 'n' ? Infinity : +x[2];
    if (hi < lo) return null;
    return { lo, hi };
  }
  function normMult(m) { const p = parseMult(m); if (!p) return null; return p.lo + '..' + (p.hi === Infinity ? '*' : p.hi); }

  window.UML = { svg, mermaid, esc, parseMult, normMult, boxSize, layout };
})();
