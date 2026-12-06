/* Lernstand: im Claude-Konto (db, privat pro Nutzer) + lokale Kopie + Export/Import */
(function () {
  const LS_KEY = 'se-uml-lernstand-v1';
  const blank = () => ({
    v: 1, updated: 0,
    q: {},            // Frage-ID -> {r: richtig, f: falsch, l: letzte Antwort richtig?}
    exams: [],        // {d, s, n, sec}
    multi: {},        // Multiplizität -> gelesen (true)
    trainer: { ok: 0, no: 0 },
    ak: { ok: 0, no: 0 },
    git: { done: {}, cmds: 0 },
    pg: null,         // Playground-Modell
    pgChecks: 0,
    labs: {},         // Trainer-Punkte der Lernseiten
    notes: {}         // Thema -> Text
  });
  let state = blank();
  let db = null, ref = null, saveTimer = null, writing = false, again = false;
  const listeners = [];
  let mode = 'lokal';

  function readLocal() {
    try { const s = localStorage.getItem(LS_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  }
  function writeLocal() { try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) {} }
  function merge(base, inc) { return Object.assign(blank(), base || {}, inc || {}); }

  const loc = readLocal();
  if (loc) state = merge(loc);

  async function flush() {
    if (!ref) return;
    if (writing) { again = true; return; }
    writing = true;
    try { await ref.set({ json: JSON.stringify(state), updated: state.updated }); setMode('konto'); }
    catch (e) { setMode('lokal'); }
    writing = false;
    if (again) { again = false; flush(); }
  }
  function setMode(m) { mode = m; listeners.forEach(f => f('mode')); }

  const Store = {
    get s() { return state; },
    get mode() { return mode; },
    on(f) { listeners.push(f); },
    save() {
      state.updated = Date.now();
      writeLocal();
      clearTimeout(saveTimer);
      saveTimer = setTimeout(flush, 1200);
    },
    answer(id, ok) {
      const e = state.q[id] || { r: 0, f: 0 };
      ok ? e.r++ : e.f++;
      e.l = ok ? 1 : 0;
      state.q[id] = e;
      this.save();
    },
    exportJSON() { return JSON.stringify(state); },
    importJSON(txt) {
      const o = JSON.parse(txt);
      if (!o || typeof o !== 'object' || o.v !== 1) throw new Error('Keine gültige Lernstand-Datei');
      state = merge(o); this.save(); listeners.forEach(f => f('load'));
    },
    reset() { state = blank(); this.save(); listeners.forEach(f => f('load')); }
  };
  window.Store = Store;

  // Konto-Speicher verbinden (falls verfügbar)
  (async function connect() {
    try {
      if (!window.claude || !window.claude.use) return;
      const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!d || !u) return;
      const id = await u.id();
      if (!id) return;
      db = d; ref = db.doc('data/users/' + id + '/lernstand');
      const snap = await ref.get();
      if (snap.exists) {
        const body = snap.data();
        const remote = body && body.json ? JSON.parse(body.json) : null;
        if (remote && (remote.updated || 0) >= (state.updated || 0)) {
          state = merge(remote); writeLocal(); listeners.forEach(f => f('load'));
        } else { flush(); }
      } else if (state.updated) { flush(); }
      setMode('konto');
    } catch (e) { setMode('lokal'); }
  })();
})();
