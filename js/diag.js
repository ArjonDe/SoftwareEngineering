/* Zeichenbibliothek für Verhaltens-, Use-Case-, Komponenten- und Prozessdiagramme (SVG, ohne Abhängigkeiten) */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  let uid = 0;

  function wrap(w, h, inner, alt, cls) {
    const id = 'dg' + (++uid);
    const defs = `<defs>
      <marker id="${id}f" viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="u-fill"/></marker>
      <marker id="${id}o" viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="10" markerHeight="10" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10" class="u-line" style="stroke-width:1.4"/></marker>
      <marker id="${id}t" viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--teal)"/></marker></defs>`;
    return `<svg class="uml dg ${cls || ''}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt || 'Diagramm')}" style="max-width:${w}px">${defs.replace(/\{id\}/g, id)}${inner(id)}</svg>`;
  }

  /* Text mit Zeilenumbruch in Box */
  function lines(t, max) {
    const words = String(t).split(' '), out = [];
    let cur = '';
    words.forEach(w => { if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); });
    if (cur) out.push(cur);
    return out;
  }
  function textBlock(x, y, t, max, cls, lh) {
    const L = lines(t, max || 16), h = lh || 15, y0 = y - (L.length - 1) * h / 2;
    return `<text class="${cls || 'dg-t'}" x="${x}" y="${y0}" dominant-baseline="middle">${L.map((l, i) => `<tspan x="${x}" y="${y0 + i * h}">${esc(l)}</tspan>`).join('')}</text>`;
  }

  /* ---------- Geometrie ---------- */
  const SZ = { act: [140, 44], state: [140, 42], start: [18, 18], end: [24, 24], dec: [28, 28], merge: [28, 28], fork: [130, 7], join: [130, 7] };
  function size(n) { if (n.t === 'fork' || n.t === 'join') return n.vert ? [7, n.len || 110] : [n.len || 130, 7]; return [n.w || SZ[n.t][0], n.h || SZ[n.t][1]]; }
  function clip(n, px, py) {
    const [w, h] = size(n), dx = px - n.x, dy = py - n.y;
    if (!dx && !dy) return [n.x, n.y];
    if (n.t === 'start' || n.t === 'end') { const r = w / 2, d = Math.hypot(dx, dy); return [n.x + dx / d * r, n.y + dy / d * r]; }
    if (n.t === 'dec' || n.t === 'merge') { const k = 1 / (Math.abs(dx) / (w / 2) + Math.abs(dy) / (h / 2)); return [n.x + dx * k, n.y + dy * k]; }
    if (n.t === 'fork' || n.t === 'join') {
      if (n.vert) return [n.x + Math.sign(dx) * w / 2, Math.max(n.y - h / 2 + 6, Math.min(n.y + h / 2 - 6, py))];
      return [Math.max(n.x - w / 2 + 6, Math.min(n.x + w / 2 - 6, px)), n.y + Math.sign(dy || 1) * h / 2];
    }
    const k = Math.min(Math.abs(dx) ? (w / 2) / Math.abs(dx) : 1e9, Math.abs(dy) ? (h / 2) / Math.abs(dy) : 1e9);
    return [n.x + dx * k, n.y + dy * k];
  }
  function edgePath(A, B, via) {
    const pts = (via || []).slice();
    const first = pts.length ? pts[0] : [B.x, B.y];
    const last = pts.length ? pts[pts.length - 1] : [A.x, A.y];
    let s = clip(A, first[0], first[1]);
    let e = clip(B, last[0], last[1]);
    if ((A.t === 'fork' || A.t === 'join') && !A.vert && !pts.length) s = [Math.max(A.x - size(A)[0] / 2 + 6, Math.min(A.x + size(A)[0] / 2 - 6, B.x)), A.y + Math.sign(B.y - A.y || 1) * 3.5];
    if ((B.t === 'fork' || B.t === 'join') && !B.vert && !pts.length) e = [Math.max(B.x - size(B)[0] / 2 + 6, Math.min(B.x + size(B)[0] / 2 - 6, A.x)), B.y - Math.sign(B.y - A.y || 1) * 3.5];
    const all = [s, ...pts, e];
    return all;
  }
  const pstr = P => 'M' + P.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L');
  function mid(P) {
    // Mittelpunkt des längsten Segments
    let best = 0, bi = 0;
    for (let i = 0; i < P.length - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (l > best) { best = l; bi = i; } }
    return [(P[bi][0] + P[bi + 1][0]) / 2, (P[bi][1] + P[bi + 1][1]) / 2];
  }

  /* ---------- Aktivitätsdiagramm ---------- */
  // spec: {w,h,title,lanes:[{name,x,w}],nodes:[{id,t,x,y,label}],edges:[{a,b,g,via,gx,gy}]}
  // opt: {tok:{edgeIndex:n}, on:{nodeId:true}, hot:{nodeId:true}, clickable:true}
  function act(spec, opt) {
    opt = opt || {};
    const N = {}; spec.nodes.forEach(n => N[n.id] = n);
    return wrap(spec.w, spec.h, id => {
      let s = '';
      if (spec.title) s += `<rect x="4" y="4" width="${spec.w - 8}" height="${spec.h - 8}" rx="16" class="dg-frame"/><text class="dg-tt" x="18" y="24">${esc(spec.title)}</text>`;
      (spec.lanes || []).forEach(l => { s += `<rect x="${l.x}" y="34" width="${l.w}" height="${spec.h - 42}" class="dg-lane"/><text class="dg-lt" x="${l.x + l.w / 2}" y="52">${esc(l.name)}</text>`; });
      spec.edges.forEach((e, i) => {
        const P = edgePath(N[e.a], N[e.b], e.via), hot = opt.tok && opt.tok[i];
        s += `<path d="${pstr(P)}" class="u-line${hot ? ' dg-hot' : ''}" marker-end="url(#${id}${hot ? 't' : 'f'})"/>`;
        if (e.g) { const m = e.gx != null ? [e.gx, e.gy] : mid(P); s += `<text class="dg-g" x="${m[0] + (e.gdx || 8)}" y="${m[1] + (e.gdy || 0)}">[${esc(e.g)}]</text>`; }
        if (hot) { const q = P[P.length - 1], p = P[P.length - 2], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, tx = q[0] - (q[0] - p[0]) / d * 16, ty = q[1] - (q[1] - p[1]) / d * 16; s += `<g class="dg-token"><circle cx="${tx}" cy="${ty}" r="8"/>${opt.tok[i] > 1 ? `<text x="${tx}" y="${ty + 1}">${opt.tok[i]}</text>` : ''}</g>`; }
      });
      spec.nodes.forEach(n => {
        const [w, h] = size(n), on = opt.on && opt.on[n.id] ? ' dg-on' : '', hot = opt.hot && opt.hot[n.id] ? ' dg-sel' : '';
        const da = opt.clickable && opt.on && opt.on[n.id] ? ` data-node="${n.id}" tabindex="0" role="button" aria-label="${esc((n.label || n.t) + ' ausführen')}"` : '';
        s += `<g class="dg-n${on}${hot}"${da}>`;
        if (n.t === 'act') s += `<rect x="${n.x - w / 2}" y="${n.y - h / 2}" width="${w}" height="${h}" rx="14" class="u-box"/>` + textBlock(n.x, n.y, n.label, 18);
        else if (n.t === 'start') s += `<circle cx="${n.x}" cy="${n.y}" r="${w / 2}" class="u-fill"/>`;
        else if (n.t === 'end') s += `<circle cx="${n.x}" cy="${n.y}" r="${w / 2}" class="u-hollow"/><circle cx="${n.x}" cy="${n.y}" r="${w / 2 - 5}" class="u-fill"/>`;
        else if (n.t === 'dec' || n.t === 'merge') s += `<path d="M${n.x},${n.y - h / 2} L${n.x + w / 2},${n.y} L${n.x},${n.y + h / 2} L${n.x - w / 2},${n.y} z" class="u-hollow"/>`;
        else if (n.t === 'fork' || n.t === 'join') s += `<rect x="${n.x - w / 2}" y="${n.y - h / 2}" width="${w}" height="${h}" class="u-fill"/>`;
        if (n.note) s += `<text class="dg-g" x="${n.x + w / 2 + 6}" y="${n.y + 4}">${esc(n.note)}</text>`;
        s += '</g>';
      });
      return s;
    }, opt.alt || ('Aktivitätsdiagramm ' + (spec.title || '')));
  }

  /* ---------- Zustandsdiagramm ---------- */
  // spec: {w,h,states:[{id,name,x,y,w,h,inner}],start:{x,y,to},finals:[{id,x,y}],comps:[{name,x,y,w,h}],tr:[{a,b,ev,bend,lx,ly,via}]}
  function fsm(spec, opt) {
    opt = opt || {};
    const N = {};
    spec.states.forEach(s => N[s.id] = Object.assign({ t: 'state' }, s, { w: s.w || 140, h: s.h || (s.inner ? 52 + 15 * s.inner.length : 42) }));
    (spec.finals || []).forEach(f => N[f.id] = Object.assign({ t: 'end' }, f));
    N.__start = { t: 'start', x: spec.start.x, y: spec.start.y };
    (spec.comps || []).forEach(c => N[c.id] = { t: 'state', x: c.x + c.w / 2, y: c.y + c.h / 2, w: c.w, h: c.h });
    const trs = [{ a: '__start', b: spec.start.to, ev: '' }].concat(spec.tr);
    return wrap(spec.w, spec.h, id => {
      let s = '';
      (spec.comps || []).forEach(c => { s += `<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="16" class="dg-comp${opt.cur === c.id ? ' dg-cur' : ''}"/><text class="dg-tt" x="${c.x + 12}" y="${c.y + 20}">${esc(c.name)}</text>`; });
      trs.forEach((t, i) => {
        const A = N[t.a], B = N[t.b], hot = opt.hotTr === i - 1;
        let P, lab;
        if (t.a === t.b) { // Schleife über dem Zustand
          const x = A.x, y = A.y - A.h / 2;
          const d = `M${x - 22},${y} C${x - 40},${y - 48} ${x + 40},${y - 48} ${x + 22},${y}`;
          s += `<path d="${d}" class="u-line${hot ? ' dg-hot' : ''}" marker-end="url(#${id}${hot ? 't' : 'f'})"/>`;
          lab = [x, y - 44];
        } else if (t.bend) {
          const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1;
          const cx = mx - dy / L * t.bend, cy = my + dx / L * t.bend;
          const s0 = clip(A, cx, cy), e0 = clip(B, cx, cy);
          s += `<path d="M${s0[0]},${s0[1]} Q${cx},${cy} ${e0[0]},${e0[1]}" class="u-line${hot ? ' dg-hot' : ''}" marker-end="url(#${id}${hot ? 't' : 'f'})"/>`;
          lab = [(s0[0] + 2 * cx + e0[0]) / 4, (s0[1] + 2 * cy + e0[1]) / 4];
        } else {
          P = edgePath(A, B, t.via);
          s += `<path d="${pstr(P)}" class="u-line${hot ? ' dg-hot' : ''}" marker-end="url(#${id}${hot ? 't' : 'f'})"/>`;
          lab = mid(P);
        }
        if (t.ev) { const lx = t.lx != null ? t.lx : lab[0], ly = t.ly != null ? t.ly : lab[1] - 6; s += `<text class="dg-ev" x="${lx}" y="${ly}">${esc(t.ev)}</text>`; }
      });
      Object.values(N).forEach(n => {
        if (n.t === 'start') s += `<circle cx="${n.x}" cy="${n.y}" r="9" class="u-fill"/>`;
        else if (n.t === 'end') s += `<g class="${opt.cur === n.id ? 'dg-cur' : ''}"><circle cx="${n.x}" cy="${n.y}" r="12" class="u-hollow"/><circle cx="${n.x}" cy="${n.y}" r="7" class="u-fill"/></g>`;
      });
      spec.states.forEach(st => {
        const n = N[st.id], cur = opt.cur === st.id;
        s += `<g class="${cur ? 'dg-cur' : ''}"><rect x="${n.x - n.w / 2}" y="${n.y - n.h / 2}" width="${n.w}" height="${n.h}" rx="16" class="u-box"/>`;
        if (st.inner) { s += `<text class="dg-t" style="font-weight:700" x="${n.x}" y="${n.y - n.h / 2 + 16}">${esc(st.name)}</text><line x1="${n.x - n.w / 2}" x2="${n.x + n.w / 2}" y1="${n.y - n.h / 2 + 26}" y2="${n.y - n.h / 2 + 26}" class="u-sep"/>` + st.inner.map((l, i) => `<text class="dg-m" x="${n.x - n.w / 2 + 10}" y="${n.y - n.h / 2 + 42 + i * 15}">${esc(l)}</text>`).join(''); }
        else s += textBlock(n.x, n.y, st.name, 18);
        s += '</g>';
      });
      return s;
    }, opt.alt || 'Zustandsdiagramm');
  }
  // Ereignisfolge prüfen: liefert {ok, reason, path}
  function runFsm(m, seq) {
    let cur = m.start.to; const path = [cur];
    for (let i = 0; i < seq.length; i++) {
      if (m.finals.some(f => f.id === cur)) return { ok: false, reason: 2, path, at: i };
      const t = m.tr.find(t => (t.a === cur || (m.parent && m.parent[cur] === t.a)) && t.ev === seq[i]);
      if (!t) return { ok: false, reason: 3, path, at: i };
      cur = t.b; path.push(cur);
    }
    if (m.finals.some(f => f.id === cur)) return { ok: true, reason: 0, path };
    return { ok: false, reason: 1, path };
  }

  /* ---------- Sequenzdiagramm ---------- */
  // spec: {objs:['a: A',...], msgs:[{f,t,l,k:'sync'|'async'|'ret'|'create'}], bars:[{o,a,b}], destroy:{o,at}}
  function seq(spec, opt) {
    opt = opt || {};
    const n = spec.objs.length, gap = spec.gap || 190, w = 40 + n * gap, top = 20, rowH = 46;
    const h = top + 56 + spec.msgs.length * rowH + 40;
    const X = i => 20 + gap / 2 + i * gap, Y = j => top + 70 + j * rowH;
    return wrap(w, h, id => {
      let s = '';
      spec.objs.forEach((o, i) => {
        const end = spec.destroy && spec.destroy.o === i ? Y(spec.destroy.at) : h - 16;
        s += `<rect x="${X(i) - 78}" y="${top}" width="156" height="34" class="u-box"/><text class="dg-t" x="${X(i)}" y="${top + 18}" dominant-baseline="middle" style="text-decoration:underline">${esc(o)}</text>`;
        s += `<line x1="${X(i)}" x2="${X(i)}" y1="${top + 34}" y2="${end}" class="u-line dash"/>`;
        if (spec.destroy && spec.destroy.o === i) s += `<path d="M${X(i) - 10},${end - 10} L${X(i) + 10},${end + 10} M${X(i) + 10},${end - 10} L${X(i) - 10},${end + 10}" class="u-line" style="stroke-width:2.2"/>`;
      });
      const autoBars = () => {
        const used = {}, out = [];
        spec.msgs.forEach((m, i) => {
          if (m.k !== 'sync') return;
          const j = spec.msgs.findIndex((r, k) => k > i && !used[k] && r.k === 'ret' && r.f === m.t && r.t === m.f);
          if (j > 0) { used[j] = true; out.push({ o: m.t, a: i, b: j }); }
        });
        return out;
      };
      (spec.bars || autoBars()).forEach(b => { s += `<rect x="${X(b.o) - 6}" y="${Y(b.a) - 10}" width="12" height="${Y(b.b) - Y(b.a) + 20}" class="u-box"/>`; });
      spec.msgs.forEach((m, j) => {
        const x1 = X(m.f) + (m.f < m.t ? 6 : -6), x2 = X(m.t) + (m.f < m.t ? -6 : 6), y = Y(j);
        const dash = m.k === 'ret' ? ' dash' : '', mk = m.k === 'sync' || m.k === 'create' ? 'f' : 'o';
        const cls = opt.hl === j ? ' dg-hot' : '';
        s += `<path d="M${x1},${y} L${x2},${y}" class="u-line${dash}${cls}" marker-end="url(#${id}${opt.hl === j ? 't' : mk})"/>`;
        s += `<text class="dg-ev" x="${(x1 + x2) / 2}" y="${y - 7}">${esc(m.l || '')}</text>`;
      });
      return s;
    }, opt.alt || 'Sequenzdiagramm');
  }

  /* ---------- Use-Case-Diagramm ---------- */
  // spec: {w,h,sys:{x,y,w,h,name}, actors:[{id,name,x,y}], ucs:[{id,name,x,y,w}], links:[{a,b,k:'assoc'|'include'|'extend'|'gen'}]}
  function uc(spec, opt) {
    opt = opt || {};
    const N = {};
    spec.actors.forEach(a => N[a.id] = { t: 'act', x: a.x, y: a.y + 6, w: 50, h: 80 });
    spec.ucs.forEach(u => N[u.id] = { t: 'ell', x: u.x, y: u.y, w: u.w || 150, h: 46 });
    const clipE = (n, px, py) => {
      if (n.t !== 'ell') return clip({ t: 'act', x: n.x, y: n.y, w: n.w, h: n.h }, px, py);
      const dx = px - n.x, dy = py - n.y, a = n.w / 2, b = n.h / 2, k = 1 / Math.sqrt(dx * dx / (a * a) + dy * dy / (b * b));
      return [n.x + dx * k, n.y + dy * k];
    };
    return wrap(spec.w, spec.h, id => {
      let s = `<rect x="${spec.sys.x}" y="${spec.sys.y}" width="${spec.sys.w}" height="${spec.sys.h}" class="dg-sys"/><text class="dg-tt" x="${spec.sys.x + spec.sys.w / 2}" y="${spec.sys.y + 22}" style="text-anchor:middle">${esc(spec.sys.name)}</text>`;
      spec.links.forEach((l, i) => {
        const A = N[l.a], B = N[l.b], s0 = clipE(A, B.x, B.y), e0 = clipE(B, A.x, A.y);
        const hot = opt.hl === i ? ' dg-hot' : '';
        if (l.k === 'assoc') s += `<path d="M${s0[0]},${s0[1]} L${e0[0]},${e0[1]}" class="u-line${hot}"/>`;
        else if (l.k === 'gen') s += `<path d="M${s0[0]},${s0[1]} L${e0[0]},${e0[1]}" class="u-line${hot}"/>`;
        else {
          s += `<path d="M${s0[0]},${s0[1]} L${e0[0]},${e0[1]}" class="u-line dash${hot}" marker-end="url(#${id}${opt.hl === i ? 't' : 'o'})"/>`;
          const mx = (s0[0] + e0[0]) / 2, my = (s0[1] + e0[1]) / 2;
          s += `<text class="dg-ev" x="${mx + (l.dx || 0)}" y="${my - 6 + (l.dy || 0)}">${l.k === '?' ? '«???»' : '«' + l.k + '»'}</text>`;
        }
      });
      spec.actors.forEach(a => {
        const x = a.x, y = a.y;
        s += `<g class="dg-actor"><circle cx="${x}" cy="${y - 22}" r="9" class="u-hollow"/><path d="M${x},${y - 13} L${x},${y + 12} M${x - 16},${y - 4} L${x + 16},${y - 4} M${x},${y + 12} L${x - 12},${y + 30} M${x},${y + 12} L${x + 12},${y + 30}" class="u-line"/>` + textBlock(x, y + 46, a.name, 14) + '</g>';
      });
      spec.ucs.forEach(u => { const n = N[u.id]; s += `<ellipse cx="${n.x}" cy="${n.y}" rx="${n.w / 2}" ry="${n.h / 2}" class="u-box"/>` + textBlock(n.x, n.y, u.name, 20, 'dg-t', 14); });
      return s;
    }, opt.alt || 'Use-Case-Diagramm');
  }

  /* ---------- Komponentendiagramm ---------- */
  // spec: {w,h, comps:[{id,name,x,y,w,h}], prov:[{c,name,side,dx,dy}], req:[{c,name,to}], wires:[]}
  function comp(spec, opt) {
    opt = opt || {};
    return wrap(spec.w, spec.h, id => {
      let s = '';
      const C = {}; spec.comps.forEach(c => C[c.id] = c);
      spec.comps.forEach(c => {
        s += `<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" class="u-box"/>`;
        s += `<rect x="${c.x + c.w - 26}" y="${c.y + 8}" width="16" height="20" class="u-hollow"/><rect x="${c.x + c.w - 30}" y="${c.y + 12}" width="8" height="4" class="u-hollow"/><rect x="${c.x + c.w - 30}" y="${c.y + 20}" width="8" height="4" class="u-hollow"/>`;
        s += `<text class="dg-st" x="${c.x + c.w / 2 - 8}" y="${c.y + 18}">«component»</text>` + textBlock(c.x + c.w / 2 - 8, c.y + c.h / 2 + 8, c.name, 18);
      });
      (spec.links || []).forEach(l => {
        // Lolli an Anbieter, Socket am Nutzer, verbunden
        const P = C[l.prov], R = C[l.req];
        const px = l.side === 'left' ? P.x - 34 : P.x + P.w + 34, py = P.y + P.h / 2 + (l.dy || 0);
        const bx = l.side === 'left' ? P.x : P.x + P.w;
        s += `<line x1="${bx}" y1="${py}" x2="${px + (l.side === 'left' ? 9 : -9)}" y2="${py}" class="u-line"/><circle cx="${px}" cy="${py}" r="9" class="u-hollow"/>`;
        s += `<text class="dg-ev" x="${px}" y="${py - 16}">${esc(l.name)}</text>`;
        if (R) {
          const rx = l.side === 'left' ? R.x + R.w : R.x, sx = px + (l.side === 'left' ? -15 : 15);
          s += `<path d="M${sx + (l.side === 'left' ? -1 : 1) * 0},${py - 14} A14,14 0 0 ${l.side === 'left' ? 0 : 1} ${sx},${py + 14}" class="u-line" style="stroke-width:1.6"/>`;
          s += `<path d="M${rx},${R.y + R.h / 2 + (l.rdy || 0)} L${(rx + sx) / 2},${R.y + R.h / 2 + (l.rdy || 0)} L${(rx + sx) / 2},${py} L${sx + (l.side === 'left' ? -14 : 14) * 0},${py}" class="u-line"/>`;
        }
      });
      (spec.reqOnly || []).forEach(r => {
        const R = C[r.c], x = r.side === 'left' ? R.x - 30 : R.x + R.w + 30, y = R.y + R.h / 2 + (r.dy || 0);
        s += `<line x1="${r.side === 'left' ? R.x : R.x + R.w}" y1="${y}" x2="${x}" y2="${y}" class="u-line"/><path d="M${x + (r.side === 'left' ? -8 : 8)},${y - 13} A13,13 0 0 ${r.side === 'left' ? 1 : 0} ${x + (r.side === 'left' ? -8 : 8)},${y + 13}" class="u-line" style="stroke-width:1.6"/><text class="dg-ev" x="${x}" y="${y - 18}">${esc(r.name)}</text>`;
      });
      (spec.provOnly || []).forEach(r => {
        const R = C[r.c], x = r.side === 'left' ? R.x - 34 : R.x + R.w + 34, y = R.y + R.h / 2 + (r.dy || 0);
        s += `<line x1="${r.side === 'left' ? R.x : R.x + R.w}" y1="${y}" x2="${x + (r.side === 'left' ? 9 : -9)}" y2="${y}" class="u-line"/><circle cx="${x}" cy="${y}" r="9" class="u-hollow"/><text class="dg-ev" x="${x}" y="${y - 16}">${esc(r.name)}</text>`;
      });
      return s;
    }, opt.alt || 'Komponentendiagramm');
  }

  /* ---------- Prozessmodelle ---------- */
  function waterfall(hl) {
    const P = ['Requirements Analysis', 'System & Software Design', 'Implementation & Unit Testing', 'Integration & System Testing', 'Operation & Maintenance'];
    return wrap(760, 330, id => P.map((p, i) => {
      const x = 20 + i * 140, y = 20 + i * 58, on = hl === i;
      return `<rect x="${x}" y="${y}" width="190" height="44" rx="6" class="${on ? 'dg-pon' : 'u-box'}"/>` + textBlock(x + 95, y + 22, p, 22, on ? 'dg-t dg-pont' : 'dg-t') +
        (i < P.length - 1 ? `<path d="M${x + 190},${y + 22} L${x + 215},${y + 22} L${x + 215},${y + 58}" class="u-line" marker-end="url(#${id}f)"/>` : '');
    }).join(''), 'Wasserfallmodell nach Sommerville');
  }
  function vmodel(hl) {
    const L = ['Requirements Elicitation', 'System Modeling', 'Architecture Design', 'Software Design'];
    const R = ['Acceptance Testing', 'System Testing', 'Integration Testing', 'Unit Testing'];
    return wrap(780, 370, id => {
      let s = '';
      const W = 175, H = 42, st = 56, lx = i => 20 + i * st, rx = i => 780 - 20 - W - i * st, y = i => 20 + i * 66;
      const box = (x, yy, p, on) => `<rect x="${x}" y="${yy}" width="${W}" height="${H}" rx="6" class="${on ? 'dg-pon' : 'u-box'}"/>` + textBlock(x + W / 2, yy + H / 2, p, 22, on ? 'dg-t dg-pont' : 'dg-t');
      L.forEach((p, i) => { s += box(lx(i), y(i), p, hl === i); });
      R.forEach((p, i) => {
        const on = hl === i, yy = y(i) + H / 2;
        s += box(rx(i), y(i), p, on);
        s += `<path d="M${lx(i) + W + 4},${yy} L${rx(i) - 8},${yy}" class="u-line dash${on ? ' dg-hot' : ''}" marker-end="url(#${id}${on ? 't' : 'o'})"/>`;
        if (rx(i) - lx(i) - W > 90) s += `<text class="dg-g" x="390" y="${yy - 7}" style="text-anchor:middle">Testbasis</text>`;
      });
      s += `<rect x="300" y="${y(3) + 66}" width="180" height="${H}" rx="6" class="u-box"/>` + textBlock(390, y(3) + 66 + H / 2, 'Implementation', 22);
      s += `<path d="M${lx(3) + W / 2},${y(3) + H} L310,${y(3) + 66 + H / 2}" class="u-line" marker-end="url(#${id}f)"/><path d="M470,${y(3) + 66 + H / 2} L${rx(3) + W / 2},${y(3) + H + 2}" class="u-line" marker-end="url(#${id}f)"/>`;
      return s;
    }, 'V-Modell: jede linke Phase ist Testbasis der gegenüberliegenden Teststufe');
  }

  window.DG = { act, fsm, runFsm, seq, uc, comp, waterfall, vmodel, wrap, esc, textBlock };
})();
