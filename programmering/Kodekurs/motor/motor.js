/* ============================================================
   MOTOR – felles for alle kapitler.
   Bygger siden ut fra KAPITTEL i innhold/kapittelX.js, kjører Python
   og lagrer fremdriften. Innhold endres ikke her.
   ============================================================ */
{
const KAP = KAPITTEL;   // fra innhold/kapittelX.js
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const TYPENAVN = {str:'tekst (str)', int:'heltall (int)', float:'desimaltall (float)', feil:'feilmelding'};

/* ---------- Siden bygges ---------- */
document.body.insertAdjacentHTML('beforeend', `<div class="topp"><div class="topp-inn">
  <span class="kap">Kapittel ${KAP.nr}</span><span class="tit">${esc(KAP.tittel)}</span>
  <span class="pystatus" id="pystatus">Python lastes …</span>
  <div class="fremdrift"><div class="bar"><i id="bar"></i></div><span id="fremtekst">0 %</span></div>
</div></div>
<header class="hero"><div class="hero-inn">
  <h1>${esc(KAP.overskrift)}</h1>
  <p class="under">${esc(KAP.ingress)}</p>
  <div class="fargekode">
    <span class="dt str"><b>"hei"</b> tekst (str)</span>
    <span class="dt int"><b>17</b> heltall (int)</span>
    <span class="dt float"><b>2.5</b> desimaltall (float)</span>
    <span class="dt feil"><b>Error</b> feil</span>
  </div>
  <div class="kortforklaring">
    <span><i style="background:var(--card)"></i>Gjett</span>
    <span><i style="background:var(--c-forkl)"></i>Forklaring</span>
    <span><i style="background:var(--c-eks)"></i>Eksempel</span>
    <span><i style="background:var(--c-feil)"></i>Typiske feil</span>
    <span><i style="background:var(--c-oppg)"></i>Oppgaver</span>
  </div>
  <details class="maal"><summary>Læringsmål – Jeg kan …</summary><ul id="maal-liste"></ul></details>
</div></header>

<main>
  <div class="delhode"><h2>Del 1 · Ny kunnskap</h2><span>${esc(KAP.tid || '')}</span><button class="lenkeknapp" id="visalle">Lærer: vis alle kort</button></div>
  <div id="del1"></div>
  <div class="kort" id="del1-slutt" hidden><div class="setning">Del 1 er ferdig. Nå skal du bruke det du har lært.</div><a class="prim" href="#del2" style="display:inline-block;text-decoration:none">Til oppgavene ↓</a></div>



  <div class="delhode" id="del2"><h2>Del 2 · Oppgaver</h2><span>${esc(KAP.del2tekst || 'Velg selv rekkefølge.')}</span></div>
  <div class="oversikt" id="oversikt"></div>
  <div id="oppgaver"></div>

  <section class="slutt" id="slutt">
    <h2>Hva kan du nå?</h2>
    <p style="margin:0 0 14px;color:var(--mute)">Kryss av det du mener du kan.</p>
    <div class="jegkan" id="jegkan"></div>
    <p id="alleKryss" style="font-weight:800;color:var(--str);font-size:19px" hidden>Sterkt! ${KAP.nr < 6 ? `Du er klar for kapittel ${KAP.nr + 1}.` : 'Du har fullført det siste kapittelet.'}</p>
  </section>
  <div class="fot"><span>Prototyp · Kapittel ${KAP.nr} av 6 · Fremdriften lagres bare i denne nettleseren.</span><button class="sek" id="nullstill">Nullstill fremdrift</button></div>
</main>
<div id="overlayrot"></div>`);

/* ---------- Fremdrift (localStorage) ---------- */
const LS = `programmering-kap${KAP.nr}-v2`;   // egen nøkkel per kapittel
let state = {done:{}, maal:{}, drafts:{}, lag:null, visAlle:false};
try { const s = JSON.parse(localStorage.getItem(LS)); if (s && s.done) state = Object.assign(state, s); } catch (e) {}
const save = () => { try { localStorage.setItem(LS, JSON.stringify(state)); } catch (e) {} };

/* ---------- Fargekoding av kode ---------- */
function hl(code) {
  const re = /("[^"\n]*"?|'[^'\n]*'?)|(#[^\n]*)|(\b\d+\.\d*|\.\d+\b)|(\b\d+\b)|\b(print|int|round|float|str|input|type)\b|\b(and|or|not|if|elif|else|for|in|while|def|return|True|False|None)\b/g;
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    const cls = m[1] ? 's' : m[2] ? 'c' : m[3] ? 'f' : m[4] ? 'i' : m[5] ? 'fn' : 'kw';
    out += `<span class="${cls}">${esc(m[0])}</span>`;
    last = re.lastIndex;
  }
  return out + esc(code.slice(last));
}
// Tekst med `kode` i backticks: koden fargelegges
const fmt = s => String(s).split('`').map((d, i) => i % 2 ? `<code>${hl(d)}</code>` : esc(d)).join('');
const terminal = (ut, dtype, lapp) => `<div class="terminal t-${dtype}"><pre>${esc(ut)}</pre><span class="lapp">${esc(lapp || TYPENAVN[dtype] || '')}</span></div>`;
const inndataLapp = v => `<div class="inndatalapp">Brukeren skriver <code>${esc(v)}</code></div>`;

/* ---------- Python-koden som kjører elevens program, input() og skjulte tester ---------- */
const PY_OPPSETT = String.raw`import sys, io, json

class _TrengerInput(Exception):
    pass

class _Tee:
    def __init__(self, *strommer):
        self.strommer = strommer
    def write(self, x):
        for s in self.strommer:
            s.write(x)
        return len(x)
    def flush(self):
        pass

def _kjor(kode, svar):
    alt = io.StringIO()
    ren = io.StringIO()
    old = sys.stdout
    sys.stdout = _Tee(alt, ren)
    g = {"__name__": "__main__"}
    ko = [str(x) for x in svar]
    def _input(prompt=""):
        prompt = str(prompt)
        alt.write(prompt)
        if not ko:
            raise _TrengerInput(prompt)
        v = ko.pop(0)
        alt.write(v + "\n")
        return v
    g["input"] = _input
    err = None
    trenger = None
    try:
        exec(compile(kode, "<din kode>", "exec"), g)
    except _TrengerInput as e:
        trenger = e.args[0]
    except SyntaxError as e:
        err = [type(e).__name__, str(e.msg), e.lineno]
    except BaseException as e:
        line = None
        tb = e.__traceback__
        while tb is not None:
            if tb.tb_frame.f_code.co_filename == "<din kode>":
                line = tb.tb_lineno
            tb = tb.tb_next
        err = [type(e).__name__, str(e), line]
    finally:
        sys.stdout = old
    return alt.getvalue(), ren.getvalue(), err, trenger, g

def _prov(kode, svar):
    alt, ren, err, trenger, g = _kjor(kode, svar)
    navn = err[0] if err else ("ForLiteInput" if trenger is not None else None)
    return alt, ren, navn

def __run(kode, test, svar_json):
    alt, ren, err, trenger, g = _kjor(kode, json.loads(svar_json))
    res = {"out": alt, "err": err, "trenger": trenger, "ok": None, "msg": None, "krav": None}
    if err is None and trenger is None and test:
        t = {k: v for k, v in g.items() if not k.startswith("__")}
        t.update({"__utdata": alt, "__print": ren, "__kode": kode, "__prov": lambda s: _prov(kode, s)})
        try:
            exec(test, t)
            res["ok"] = bool(t.get("__ok"))
            m = t.get("__msg")
            res["msg"] = None if m is None else str(m)
            k = t.get("__krav")
            if k:
                res["krav"] = [[str(a), bool(b)] for a, b in k]
        except BaseException:
            res["ok"] = False
            res["msg"] = "Sjekken fant ikke det den lette etter. Har du brukt riktige variabelnavn?"
    return json.dumps(res)
`;

/* ---------- Python i Web Worker (Pyodide) ---------- */
const PY = (() => {
  const setup = PY_OPPSETT;
  const src = `importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
let py = null, klar = null;
onmessage = async (e) => {
  const d = e.data;
  if (d.type === 'init') {
    klar = (async () => { py = await loadPyodide({indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/"}); py.runPython(d.setup); postMessage({type:'ready'}); })()
      .catch(err => postMessage({type:'fail', msg:String(err)}));
    return;
  }
  if (d.type === 'run') {
    await klar;
    try {
      py.globals.set('__k', d.kode); py.globals.set('__t', d.test || ''); py.globals.set('__s', d.svar || '[]');
      const r = py.runPython('__run(__k, __t, __s)');
      postMessage(Object.assign({type:'result', id:d.id}, JSON.parse(r)));
    } catch (err) { postMessage({type:'result', id:d.id, out:'', err:['InternFeil', String(err), null]}); }
  }
};`;
  const url = URL.createObjectURL(new Blob([src], {type:'text/javascript'}));
  let w, klar = false, naa = null, ko = [], nesteId = 1, timer = null;
  const lyttere = new Set();
  const status = s => { klar = s === 'klar'; lyttere.forEach(f => f(s)); };
  function start() {
    try { w = new Worker(url); } catch (e) { status('feil'); return; }
    status('laster');
    w.onmessage = e => {
      const d = e.data;
      if (d.type === 'ready') { status('klar'); pump(); }
      else if (d.type === 'fail') status('feil');
      else if (d.type === 'result' && naa && d.id === naa.id) { clearTimeout(timer); const c = naa; naa = null; c.resolve(d); pump(); }
    };
    w.onerror = () => status('feil');
    w.postMessage({type:'init', setup});
  }
  function pump() {
    if (naa || !ko.length || !klar) return;
    naa = ko.shift();
    naa.onStart && naa.onStart();
    w.postMessage({type:'run', id:naa.id, kode:naa.kode, test:naa.test, svar:JSON.stringify(naa.svar || [])});
    timer = setTimeout(() => stopp('Tidsgrense'), 5000);
  }
  function stopp(grunn) {
    if (!naa) return;
    clearTimeout(timer); const c = naa; naa = null;
    w.terminate();
    c.resolve({out:'', err:[grunn, '', null], stoppet:true});
    start();
  }
  start();
  return {
    run: (kode, test, svar, onStart) => new Promise(resolve => { ko.push({id:nesteId++, kode, test, svar, resolve, onStart}); pump(); }),
    stopp: () => stopp('Stoppet'),
    onStatus: f => lyttere.add(f),
    get klar() { return klar; }
  };
})();
PY.onStatus(s => {
  const p = $('#pystatus');
  p.className = 'pystatus ' + (s === 'klar' ? 'klar' : s === 'feil' ? 'feil' : '');
  p.textContent = s === 'klar' ? 'Python: Klar!' : s === 'feil' ? 'Python kunne ikke lastes' : 'Python lastes …';
});

/* ---------- Feilmeldinger på norsk ---------- */
const FEIL = {
  SyntaxError: `Python forstår ikke denne linjen. Har du husket ${KAP.nr > 1 ? 'kolon, ' : ''}parenteser og anførselstegn?`,
  IndentationError: KAP.nr > 1 ? 'Linjen har feil innrykk. Linjer som hører sammen, må ha like mange mellomrom først.' : 'Linjen har feil innrykk. Fjern mellomrom først på linjen.',
  NameError: 'Python kjenner ikke dette navnet. Er det stavet likt overalt? Tekst må ha anførselstegn.',
  TypeError: 'Du blander datatyper, for eksempel tekst og tall.',
  ZeroDivisionError: 'Du kan ikke dele på null.',
  ValueError: 'Teksten kan ikke gjøres om til et tall av denne typen.',
  Tidsgrense: 'Programmet brukte mer enn 5 sekunder og ble stoppet.',
  Stoppet: 'Du stoppet programmet.'
};
function norskFeil(navn, melding) {
  melding = melding || '';
  if (navn === 'ValueError' && /int\(\)/.test(melding)) return 'int() kan bare gjøre om tekst som er et helt tall. Er det et desimaltall eller et ord?';
  if (navn === 'ValueError' && /to float/.test(melding)) return 'float() forstår ikke denne teksten. Har du brukt komma i stedet for punktum, eller skrevet et ord?';
  if (navn === 'TypeError' && /concatenate str/.test(melding)) return 'Du kan ikke legge sammen tekst og tall. Husk at input() alltid gir tekst.';
  if (navn === 'TypeError' && /multiply sequence/.test(melding)) return 'Du ganger tekst med tekst. Husk at input() alltid gir tekst.';
  return FEIL[navn] || 'Noe gikk galt.';
}
function feilHtml([navn, melding, linje], overstyr) {
  const norsk = overstyr || norskFeil(navn, melding);
  if (navn === 'Tidsgrense' || navn === 'Stoppet') return `<div class="feilboks"><b>Stoppet</b><p>${esc(norsk)}</p></div>`;
  return `<div class="feilboks"><b>Feil${linje ? ' på linje ' + linje : ''}</b><p>${esc(norsk)}</p><code>${esc(navn + (melding ? ': ' + melding : ''))}</code></div>`;
}
function sjekkHtml(r) {
  if (r.ok == null) return '';
  let h = `<div class="sjekk ${r.ok ? 'ja' : 'nei'}">${r.ok ? '✓ ' : ''}${esc(r.msg || (r.ok ? 'Riktig!' : 'Ikke helt ennå.'))}`;
  if (r.krav) h += '<ul>' + r.krav.map(([t, o]) => `<li class="${o ? 'ok' : ''}">${esc(t)}</li>`).join('') + '</ul>';
  return h + '</div>';
}
// Konsoll: viser utskrift; svarene brukeren skrev farges grønt
function konsollHtml(out, svar) {
  const linjer = String(out || '').split('\n');
  let si = 0;
  const html = linjer.map(l => {
    if (si < svar.length && l.endsWith(svar[si]) ) { const s = svar[si++]; return esc(l.slice(0, l.length - s.length)) + `<span class="svar">${esc(s)}</span>`; }
    return esc(l);
  }).join('\n');
  return html;
}

/* ---------- Kodeeditor ---------- */
// Farger desimaltall oransje. Tilstandsløst overlegg (krav i CodeMirror 5).
const floatOverlay = {
  token(stream) {
    if (stream.match(/^"[^"]*"?/) || stream.match(/^'[^']*'?/)) return null;
    if (stream.peek() === '#') { stream.skipToEnd(); return null; }
    if (stream.match(/^\d+\.\d*/)) return 'flyt';
    if (stream.match(/^\w+/)) return null;
    stream.next(); return null;
  }
};
function lagEditor(host, opt) {
  // opt: {id, start, test, hint[], losning, onOk()}
  host.innerHTML = `<div class="ed"><textarea spellcheck="false" aria-label="Kodeeditor"></textarea></div>
    <div class="knapper"><button class="kjor">▶ Kjør</button><button class="stopp" hidden>■ Stopp</button><button class="sek tilb">↺ Tilbakestill</button>${opt.hint && opt.hint.length ? '<button class="sek hintb">Vis hint</button>' : ''}<button class="sek losb" hidden>Vis løsningsforslag</button></div>
    <div class="hintboks" hidden></div><div class="utfelt" hidden></div>`;
  const ta = $('textarea', host);
  ta.value = state.drafts[opt.id] ?? opt.start;
  ta.rows = Math.max(4, ta.value.split('\n').length + 1);
  let cm = null, feilLinje = null, forsok = 0, hintNr = 0, svar = [];
  if (window.CodeMirror) {
    try {
      cm = CodeMirror.fromTextArea(ta, {mode:'python', lineNumbers:true, indentUnit:4, tabSize:4, viewportMargin:Infinity,
        extraKeys:{'Ctrl-Enter': () => kjor(), 'Cmd-Enter': () => kjor(), Tab: c => c.replaceSelection('    ')}});
      try { cm.addOverlay(floatOverlay); } catch (e) { console.warn('Fargelegging av desimaltall slått av:', e); }
    } catch (e) {
      console.warn('CodeMirror feilet, bruker enkel editor:', e);
      if (cm) { try { cm.toTextArea(); } catch (_) {} }
      cm = null;
    }
  }
  if (!cm) ta.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') kjor(); });
  const get = () => cm ? cm.getValue() : ta.value;
  const set = v => cm ? cm.setValue(v) : (ta.value = v);
  let lagreT;
  const endret = () => { if (feilLinje != null && cm) { cm.removeLineClass(feilLinje, 'background', 'feil-linje'); feilLinje = null; }
    clearTimeout(lagreT); lagreT = setTimeout(() => { state.drafts[opt.id] = get(); save(); }, 400); };
  cm ? cm.on('change', endret) : ta.addEventListener('input', endret);

  const ut = $('.utfelt', host), kjorB = $('.kjor', host), stoppB = $('.stopp', host), losB = $('.losb', host), hb = $('.hintboks', host);
  async function kjor(fortsett) {
    if (fortsett !== true) { svar = []; forsok++; endret(); }
    ut.hidden = false;
    const vent = `<div class="tittel">Utdata</div><div class="konsoll"><pre>${PY.klar ? 'Kjører …' : 'Venter på Python …'}</pre></div>`;
    if (fortsett !== true) ut.innerHTML = vent;
    kjorB.disabled = true; stoppB.hidden = false;
    const r = await PY.run(get(), opt.test, svar);
    kjorB.disabled = false; stoppB.hidden = true;
    let h = `<div class="tittel">Utdata</div><div class="konsoll">`;
    if (r.trenger != null) {
      const out = r.out.slice(0, r.out.length - r.trenger.length);
      h += `<pre>${konsollHtml(out, svar)}</pre><form class="innrad"><label for="inn-${esc(opt.id)}">${esc(r.trenger)}</label><input id="inn-${esc(opt.id)}" autocomplete="off"><button>Enter ↵</button></form><div class="innhint">Programmet venter på svaret ditt.</div></div>`;
      ut.innerHTML = h;
      const f = $('form', ut), inp = $('input', ut);
      f.onsubmit = e => { e.preventDefault(); svar.push(inp.value); kjor(true); };
      inp.focus({preventScroll:true});
      return;
    }
    h += `<pre>${konsollHtml(r.out, svar) || '<span class="c">(ingen utskrift)</span>'}</pre></div>`;
    if (r.err) {
      h += feilHtml(r.err);
      if (cm && r.err[2]) { feilLinje = r.err[2] - 1; cm.addLineClass(feilLinje, 'background', 'feil-linje'); }
    }
    h += sjekkHtml(r);
    ut.innerHTML = h;
    if (r.ok || (!opt.test && !r.err && !r.stoppet)) opt.onOk && opt.onOk();
    if (opt.losning && (r.ok || forsok >= 3)) losB.hidden = false;
  }
  kjorB.onclick = () => kjor();
  stoppB.onclick = () => PY.stopp();
  $('.tilb', host).onclick = () => { set(opt.start); delete state.drafts[opt.id]; save(); ut.hidden = true; };
  const hintB = $('.hintb', host);
  if (hintB) hintB.onclick = () => {
    hb.hidden = false;
    hb.insertAdjacentHTML('beforeend', `<p><b>Hint ${hintNr + 1}:</b> ${fmt(opt.hint[hintNr])}</p>`);
    hintNr++;
    if (hintNr >= opt.hint.length) { hintB.hidden = true; if (opt.losning) losB.hidden = false; }
  };
  losB.onclick = () => { hb.hidden = false; hb.insertAdjacentHTML('beforeend', `<p><b>Løsningsforslag:</b></p><pre>${hl(opt.losning)}</pre>`); losB.hidden = true; };
  return {refresh: () => cm && cm.refresh(), get};
}

/* ---------- Kort i del 1 ---------- */
const kortTopp = (type, navn, tema) => `<div class="kort-topp"><span class="ktype k-${type}">${navn}</span>${tema ? `<span class="tema">${esc(tema)}</span>` : ''}</div>`;
function nesteKnapp(tekst, onNeste) {
  const b = el('button', 'neste', tekst || 'Neste →');
  b.onclick = () => { b.remove(); onNeste && onNeste(); };
  return b;
}

function kortGjett(c, {onNeste, iOppgave} = {}) {
  const k = el('div', 'kort');
  k.innerHTML = (iOppgave ? '' : kortTopp('gjett', 'Gjett') + '<p class="spm">Hva svarer Python?</p>') +
    `<pre class="kode stor">${hl(c.kode)}</pre>${c.inndata ? inndataLapp(c.inndata) : ''}
    <div class="alts">${c.alt.map((a, i) => `<button class="alt" data-i="${i}">${esc(a)}</button>`).join('')}</div>
    <div class="rad"><button class="kjor" disabled>▶ Kjør</button><span class="vent">Velg et svar først</span></div>
    <div class="resultat" hidden></div>`;
  const alts = [...k.querySelectorAll('.alt')], kjorB = $('.kjor', k), vent = $('.vent', k);
  let valgt = null;
  alts.forEach(b => b.onclick = () => { valgt = +b.dataset.i; alts.forEach(x => x.classList.toggle('valgt', x === b)); kjorB.disabled = false; vent.textContent = 'Trykk Kjør for å se svaret'; });
  function avslor(v) {
    alts.forEach((b, i) => { b.disabled = true; b.classList.remove('valgt'); if (i === c.svar) b.classList.add('rett'); else if (i === v) b.classList.add('galt'); });
    const rad = $('.rad', k); if (rad) rad.remove();
    const r = $('.resultat', k); r.hidden = false;
    const rett = v === c.svar;
    r.innerHTML = `<div style="font-size:13px;font-weight:700;color:var(--mute);margin-bottom:4px">Python svarer:</div>${terminal(c.utdata, c.dtype, c.lapp)}
      <p class="dom ${rett ? 'ja' : 'nei'}">${rett ? 'Riktig!' : 'Ikke helt – se hva Python svarte.'}</p>
      <p class="etter">${fmt(c.etter)}</p>`;
    if (onNeste) r.append(nesteKnapp(null, onNeste));
  }
  kjorB.onclick = () => {
    kjorB.disabled = true; kjorB.textContent = 'Kjører …';
    setTimeout(() => { state.done[c.id] = {valg: valgt}; save(); oppdaterFremdrift(); avslor(valgt); k.dispatchEvent(new CustomEvent('ferdig')); }, 350);
  };
  if (state.done[c.id]) avslor(state.done[c.id].valg ?? c.svar);
  return k;
}

function eksRad(e) {
  return `<div class="eksrad"><div><pre class="kode">${hl(e.kode)}</pre>${e.inndata ? `<div style="margin-top:8px">${inndataLapp(e.inndata)}</div>` : ''}</div><span class="pil">→</span><span class="chip t-${e.dtype}">${esc(e.res)}</span>${e.merk ? `<div class="merk">${fmt(e.merk)}</div>` : ''}</div>`;
}

function kortForklar(c, {onNeste}) {
  const k = el('div', 'kort bg-forkl');
  let h = kortTopp('forkl', 'Forklaring') + `<p class="setning">${fmt(c.setning)}</p>`;
  if (c.visTyper) h += `<div class="typer">
      <div class="typekort str"><h3>tekst (str)</h3><div class="ex"><code>"hei"</code><code>"2"</code></div></div>
      <div class="typekort int"><h3>heltall (int)</h3><div class="ex"><code>2</code><code>17</code></div></div>
      <div class="typekort float"><h3>desimaltall (float)</h3><div class="ex"><code>2.5</code><code>3.0</code></div></div></div>`;
  if (c.definer) { const d = c.definer; h += `<div class="definer"><div class="def-kode"><span>${esc(d.navn)}</span><span class="lik">=</span><span class="${d.dtype === 'str' ? 's' : d.dtype === 'float' ? 'f' : 'i'}">${esc(d.verdi)}</span></div>
      <div class="def-lapper"><div><b>Venstre side</b>navnet</div><div><b>Høyre side</b>verdien</div></div>
      <div class="def-pil">${fmt(d.tekst)}</div></div>`; }
  if (c.eks) h += c.eks.map(eksRad).join('');
  if (c.sammenlign) h += `<div class="sammenlign">${c.sammenlign.map(s => `<div><b>${esc(s.tekst)}</b><code>${esc(s.verdi)}</code></div>`).join('')}</div>`;
  if (c.fotnote) h += `<p class="fotnote">${fmt(c.fotnote)}</p>`;
  k.innerHTML = h;
  if (onNeste) k.append(nesteKnapp('Skjønner! →', onNeste));
  return k;
}

function kortVariabel(c, {onNeste}) {
  const k = el('div', 'kort bg-forkl');
  k.innerHTML = kortTopp('forkl', 'Forklaring', 'Modell') + `<p class="setning">${fmt(c.setning)}</p>
    <div class="varlek">
      <div><div class="varkode">${c.linjer.map(l => `<div>${hl(l)}</div>`).join('')}</div>
        <p class="trinntekst">Trykk «Neste trinn» for å kjøre koden linje for linje.</p>
        <div class="rad"><button class="sek tilbakeb" disabled>◀ Tilbake</button><button class="prim nesteb">Neste trinn ▶</button></div></div>
      <div class="boksscene">
        <div class="varboks vb-tom"><span class="navnelapp">${esc(c.navn || 'pris')}</span><span class="innhold"></span></div>
        <div class="varut"><div class="tittel">Utskrift</div><pre></pre></div>
      </div>
    </div><p class="fotnote">${fmt(c.fotnote)}</p>`;
  const linjer = [...k.querySelectorAll('.varkode div')], boks = $('.varboks', k), inn = $('.innhold', boks), utp = $('.varut pre', k),
        tekst = $('.trinntekst', k), nesteB = $('.nesteb', k), tilbB = $('.tilbakeb', k);
  let trinn = -1, nesteVist = false;
  function vis(n, anim) {
    trinn = n;
    linjer.forEach((l, i) => { l.classList.toggle('naa', n >= 0 && i === c.trinn[n].linje); l.classList.toggle('ferdig', n >= 0 && i < c.trinn[n].linje); });
    const t = c.trinn[n];
    const forrige = n > 0 ? c.trinn[n - 1].verdi : null;
    boks.className = 'varboks ' + (t ? 'vb-' + t.t : 'vb-tom');
    inn.textContent = t ? t.verdi : '';
    if (anim && t && t.verdi !== forrige) { inn.classList.remove('slipp'); void inn.offsetWidth; inn.classList.add('slipp'); }
    if (anim && t && t.hent) { boks.classList.remove('hent'); void boks.offsetWidth; boks.classList.add('hent'); }
    utp.textContent = c.trinn.slice(0, n + 1).filter(x => x.ut).map(x => x.ut).join('\n');
    utp.className = '';
    utp.style.color = t && t.ut ? `var(--${t.t})` : '';
    tekst.innerHTML = t ? fmt(t.tekst) : 'Trykk «Neste trinn» for å kjøre koden linje for linje.';
    tilbB.disabled = n < 0;
    nesteB.disabled = n >= c.trinn.length - 1;
    if (n >= c.trinn.length - 1 && onNeste && !nesteVist) { nesteVist = true; k.append(nesteKnapp('Skjønner! →', onNeste)); }
  }
  nesteB.onclick = () => vis(trinn + 1, true);
  tilbB.onclick = () => vis(trinn - 1, false);
  if (state.done[c.id]) vis(c.trinn.length - 1, false);
  return k;
}

function kortEksempel(c, {onNeste}) {
  const k = el('div', 'kort bg-eks');
  k.innerHTML = kortTopp('eks', 'Eksempel') + `<p class="setning">${fmt(c.setning)}</p><div class="edhost"></div><p class="vent" style="margin:6px 0 14px">${fmt(c.oppfordring || '')}</p>`;
  const api = lagEditor($('.edhost', k), {id:'d1-' + c.id, start:c.kode});
  k._refresh = api.refresh;   // CodeMirror må tegnes på nytt når kortet er satt inn på siden
  if (onNeste) k.append(nesteKnapp('Videre →', onNeste));
  return k;
}

function kortFeilfeller(c, {onNeste}) {
  const k = el('div', 'kort bg-feil');
  k.innerHTML = kortTopp('feilf', 'Typiske feil') + `<div class="feilgrid">${c.kort.map(f =>
    `<div class="feilkort"><pre class="kode">${hl(f.kode)}</pre>${f.inndata ? inndataLapp(f.inndata) : ''}${terminal(f.ut, f.dtype)}<p>${fmt(f.setning)}</p></div>`).join('')}</div>`;
  if (onNeste) k.append(nesteKnapp('Ferdig med del 1 ✓', onNeste));
  return k;
}

const KORT = {gjett:kortGjett, forklar:kortForklar, variabel:kortVariabel, eksempel:kortEksempel, feilfeller:kortFeilfeller};

let vist = 0;
function utvidDel1(scrollTil) {
  const host = $('#del1');
  const skalScrolle = scrollTil;
  while (vist < KAP.del1.length) {
    const c = KAP.del1[vist];
    const ferdig = !!state.done[c.id];
    const erSiste = vist === KAP.del1.length - 1;
    const onNeste = () => { if (!state.done[c.id]) { state.done[c.id] = true; save(); oppdaterFremdrift(); } utvidDel1(true); };
    const k = KORT[c.type](c, {onNeste: ferdig && !erSiste ? null : onNeste});
    k.id = 'kort-' + c.id;
    let mål = k;
    if (c.blokk) {
      const [bokstav, navn] = c.blokk.includes(' · ') ? c.blokk.split(' · ') : [null, c.blokk];
      const b = el('div', 'blokk', `${bokstav ? `<span class="bokstav">${esc(bokstav)}</span>` : ''}<h3>${esc(navn)}</h3>`);
      host.append(b); mål = b;
    }
    host.append(k);
    if (k._refresh) requestAnimationFrame(k._refresh);
    vist++;
    if (scrollTil) { const m = mål; requestAnimationFrame(() => m.scrollIntoView({behavior:'smooth', block:'start'})); scrollTil = false; }
    if (!ferdig && !state.visAlle) break;
  }
  const alleFerdig = KAP.del1.every(c => state.done[c.id]);
  $('#del1-slutt').hidden = !alleFerdig;
  if (alleFerdig && skalScrolle && scrollTil) $('#del1-slutt').scrollIntoView({behavior:'smooth', block:'center'});
}
$('#visalle').onclick = () => {
  state.visAlle = !state.visAlle; save();
  $('#del1').innerHTML = ''; vist = 0; utvidDel1(false);
  $('#visalle').textContent = state.visAlle ? 'Lærer: vis ett og ett kort' : 'Lærer: vis alle kort';
};
if (state.visAlle) $('#visalle').textContent = 'Lærer: vis ett og ett kort';

/* ---------- Del 2: oppgavetyper ---------- */
function delTypevalg(d, ferdig) {
  const w = el('div', 'typetab');
  const VALG = [['str', 'tekst'], ['int', 'heltall'], ['float', 'desimaltall'], ['feil', 'feilmelding']];
  const løst = new Set(state.done[d.id] ? d.rader.map((_, i) => i) : (state.drafts[d.id] || []));
  d.rader.forEach((r, i) => {
    const rad = el('div', 'typerad');
    rad.innerHTML = `<pre class="kode">${hl(r.kode)}</pre><div class="typeknapper">${VALG.map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('')}<span class="res"></span></div>`;
    const knapper = [...rad.querySelectorAll('button')], res = $('.res', rad);
    const vis = () => {
      knapper.forEach(b => { b.disabled = true; if (b.dataset.k === r.svar) { b.classList.add('rett'); b.style.setProperty('--tc', `var(--${r.svar === 'feil' ? 'err' : r.svar})`); } });
      res.innerHTML = `<span class="chip t-${r.svar}" style="font-size:16px">${esc(r.res)}</span>`;
    };
    knapper.forEach(b => b.onclick = () => {
      if (b.dataset.k === r.svar) {
        vis(); løst.add(i); state.drafts[d.id] = [...løst]; save();
        if (løst.size === d.rader.length) ferdig();
      } else { b.classList.remove('galt'); void b.offsetWidth; b.classList.add('galt'); }
    });
    if (løst.has(i)) vis();
    w.append(rad);
  });
  return w;
}

function delFlervalg(d, ferdig) {
  const w = el('div');
  w.innerHTML = `<div class="flervalg">${d.valg.map((v, i) => `<button data-i="${i}">${esc(v.t)}</button>`).join('')}</div><p class="fv-svar"></p>`;
  const kn = [...w.querySelectorAll('button')], svar = $('.fv-svar', w);
  const velg = i => {
    const v = d.valg[i];
    kn[i].classList.add(v.rett ? 'rett' : 'galt');
    svar.innerHTML = fmt(v.hvorfor + (v.rett ? '' : ' Prøv igjen.'));
    svar.style.color = v.rett ? 'var(--str)' : 'var(--err)';
    if (v.rett) { kn.forEach(b => b.disabled = true); ferdig(); }
  };
  kn.forEach((b, i) => b.onclick = () => velg(i));
  if (state.done[d.id]) velg(d.valg.findIndex(v => v.rett));
  return w;
}

function delKode(d, ferdig) {
  const w = el('div');
  if (d.ideer) w.append(el('div', 'ideer', d.ideer.map(x => `<span>${esc(x)}</span>`).join('')));
  const host = el('div'); w.append(host);
  const api = lagEditor(host, {id:d.id, start:d.start, test:d.test, hint:d.hint, losning:d.losning, onOk:ferdig});
  w._refresh = api.refresh;
  return w;
}

function delGjett(d, ferdig) {
  const k = kortGjett(d, {iOppgave:true});
  k.addEventListener('ferdig', ferdig);
  return k;
}

function delSorter(d, ferdig) {
  const w = el('div');
  let rekke = (state.drafts[d.id] || d.start).slice();
  w.innerHTML = `<ol class="sorter" aria-label="Kodelinjer"></ol><div class="knapper"><button class="kjor sjekkb">▶ Sjekk og kjør</button></div><div class="utfelt" hidden></div>`;
  const ol = $('.sorter', w), ut = $('.utfelt', w);
  function tegn() {
    ol.innerHTML = rekke.map((li, pos) => `<li draggable="true" data-pos="${pos}"><span class="grip" aria-hidden="true">⋮⋮</span><pre class="kode">${hl(d.linjer[li])}</pre><span class="pk"><button data-flytt="-1" aria-label="Flytt opp" ${pos === 0 ? 'disabled' : ''}>↑</button><button data-flytt="1" aria-label="Flytt ned" ${pos === rekke.length - 1 ? 'disabled' : ''}>↓</button></span></li>`).join('');
  }
  function flytt(fra, til) { if (til < 0 || til >= rekke.length || fra === til) return; const [x] = rekke.splice(fra, 1); rekke.splice(til, 0, x); state.drafts[d.id] = rekke; save(); tegn(); }
  ol.addEventListener('click', e => { const b = e.target.closest('button[data-flytt]'); if (!b) return; const pos = +b.closest('li').dataset.pos; flytt(pos, pos + +b.dataset.flytt); });
  let fra = null;
  ol.addEventListener('dragstart', e => { const li = e.target.closest('li'); if (!li) return; fra = +li.dataset.pos; li.classList.add('drar'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'linje'); });
  ol.addEventListener('dragover', e => e.preventDefault());
  ol.addEventListener('drop', e => { e.preventDefault(); const li = e.target.closest('li'); if (li && fra != null) flytt(fra, +li.dataset.pos); fra = null; });
  ol.addEventListener('dragend', () => { fra = null; ol.querySelectorAll('.drar').forEach(x => x.classList.remove('drar')); });
  tegn();
  $('.sjekkb', w).onclick = async () => {
    const kode = rekke.map(i => d.linjer[i]).join('\n');
    ut.hidden = false; ut.innerHTML = `<div class="konsoll"><pre>${PY.klar ? 'Kjører …' : 'Venter på Python …'}</pre></div>`;
    let r, brukt;
    for (const sv of [d.svar, ...(d.svarAlt || [])]) { brukt = sv; r = await PY.run(kode, d.test, sv); if (!r.err || r.err[0] !== 'ValueError') break; }
    let h = `<div class="tittel">Utdata – brukeren skriver ${brukt.map(esc).join(' og ')}</div><div class="konsoll"><pre>${konsollHtml(r.out, brukt)}</pre></div>`;
    if (r.err) h += feilHtml(r.err, r.err[0] === 'NameError' ? 'En variabel brukes før den har fått en verdi. Prøv en annen rekkefølge.' : null);
    h += sjekkHtml(r);
    ut.innerHTML = h;
    if (r.ok) ferdig();
  };
  return w;
}

function delKnekk(d, ferdig) {
  const w = el('div');
  const lagret = state.drafts[d.id] || {};
  const rader = [...d.prov, null];
  w.innerHTML = `<pre class="kode">${hl(d.kode)}</pre><div class="knekk">${rader.map((p, i) => `
    <div class="knekkrad" data-i="${i}">
      <div class="inn"><span class="lab">${p == null ? 'Ditt eget forsøk' : 'Brukeren skriver'}</span>${p == null ? `<input class="egen" aria-label="Ditt eget forsøk" placeholder="Skriv noe" value="${esc(lagret.egen || '')}">` : `<code>${esc(p)}</code>`}</div>
      <div class="gj"><span class="lab" style="width:100%">Gjett</span><button data-g="ok">Virker</button><button data-g="feil">Feilmelding</button></div>
      <div><button class="prim provb" disabled>Prøv</button></div>
      <div class="res"></div>
      <input class="hvorfor" placeholder="Hvorfor?" aria-label="Hvorfor?" value="${esc((lagret[i] && lagret[i].hvorfor) || '')}">
    </div>`).join('')}</div>`;
  const lagre = () => { state.drafts[d.id] = lagret; save(); };
  w.querySelectorAll('.knekkrad').forEach(rad => {
    const i = +rad.dataset.i, p = rader[i], gb = [...rad.querySelectorAll('.gj button')], provB = $('.provb', rad), res = $('.res', rad);
    const L = lagret[i] = lagret[i] || {};
    const velg = g => { L.gjett = g; gb.forEach(b => b.classList.toggle('valgt', b.dataset.g === g)); provB.disabled = false; };
    gb.forEach(b => b.onclick = () => { velg(b.dataset.g); lagre(); });
    const visRes = () => {
      const riktig = L.gjett === (L.feil ? 'feil' : 'ok');
      res.classList.add('vis');
      res.innerHTML = `<span class="ut ${L.feil ? 'feil' : 'ok'}">${esc(L.ut)}</span><span class="dom ${riktig ? 'ja' : 'nei'}">${riktig ? 'Du gjettet riktig' : 'Ikke det du gjettet'}</span>${L.feil ? `<span style="width:100%">${esc(L.norsk)}</span>` : ''}`;
    };
    provB.onclick = async () => {
      const verdi = p == null ? $('.egen', rad).value : p;
      if (p == null) { lagret.egen = verdi; }
      res.classList.add('vis'); res.textContent = PY.klar ? 'Kjører …' : 'Venter på Python …';
      const r = await PY.run(d.kode, '', [verdi]);
      if (r.err) { L.feil = true; L.ut = r.err[0]; L.norsk = norskFeil(r.err[0], r.err[1]); }
      else { L.feil = false; L.ut = r.out.split('\n').filter(Boolean).pop() || ''; }
      L.provd = true; lagre(); visRes();
      if (d.prov.every((_, j) => lagret[j] && lagret[j].provd)) ferdig();
    };
    $('.hvorfor', rad).addEventListener('input', e => { L.hvorfor = e.target.value; lagre(); });
    if (L.gjett) velg(L.gjett);
    if (L.provd) visRes();
  });
  return w;
}

function delLagkort(d, ferdig) {
  const w = el('div');
  const lag = state.lag || {alt:['', '', ''], forkl:'', inn:''};
  w.innerHTML = `<div class="lagskjema">
      <label>1. Skriv koden (én til tre linjer)</label><div class="edhost"></div>
      <label for="lag-inn">2. Bruker koden input()? Skriv hva brukeren svarer</label>
      <input id="lag-inn" placeholder="(la stå tom hvis koden ikke bruker input)" value="${esc(lag.inn || '')}">
      <label>3. Tre svaralternativer – ett av dem skal være riktig</label>
      <div class="altinput">${[0, 1, 2].map(i => `<input id="lag-alt-${i}" aria-label="Alternativ ${i + 1}" placeholder="Alternativ ${i + 1}" value="${esc(lag.alt[i] || '')}">`).join('')}</div>
      <label for="lag-forkl">4. Forklar hvorfor svaret blir som det blir</label>
      <textarea id="lag-forkl" placeholder="Fordi …">${esc(lag.forkl || '')}</textarea>
      <div class="rad"><button class="prim lagb">Lag kortet</button></div>
    </div><div class="lagut"></div>`;
  const ed = lagEditor($('.edhost', w), {id:'o9-kode', start:'tall = input("Skriv et tall: ")\nprint(tall * 2)'});
  w._refresh = ed.refresh;
  const lagre = () => { state.lag = {alt:[0, 1, 2].map(i => $('#lag-alt-' + i, w).value), forkl:$('#lag-forkl', w).value, inn:$('#lag-inn', w).value}; save(); };
  w.addEventListener('input', e => { if (e.target.closest('.lagskjema') && e.target.matches('input,textarea')) lagre(); });
  const ut = $('.lagut', w);
  $('.lagb', w).onclick = () => {
    lagre();
    const kode = ed.get().trim(), alt = state.lag.alt.map(s => s.trim()).filter(Boolean);
    if (!kode || alt.length < 2) { ut.innerHTML = '<p class="dom nei">Skriv kode og minst to alternativer først.</p>'; return; }
    ut.innerHTML = ''; ut.append(byggLagkort(kode, alt, state.lag.forkl, state.lag.inn.trim(), ferdig, false));
  };
  return w;
}
function byggLagkort(kode, alt, forkl, inn, ferdig, storskjerm) {
  const k = el('div', 'lagkort');
  k.innerHTML = `<div class="forfatter">Gjettekort laget av en medelev</div><p class="spm">Hva svarer Python?</p>
    <pre class="kode stor">${hl(kode)}</pre>${inn ? inndataLapp(inn) : ''}
    <div class="alts">${alt.map((a, i) => `<button class="alt" data-i="${i}">${esc(a)}</button>`).join('')}</div>
    <div class="rad"><button class="kjor">▶ Kjør</button>${storskjerm ? '' : '<button class="sek visfram">Vis på storskjerm</button>'}</div>
    <div class="resultat" hidden></div>`;
  const alts = [...k.querySelectorAll('.alt')], res = $('.resultat', k);
  let valgt = null;
  alts.forEach(b => b.onclick = () => { valgt = +b.dataset.i; alts.forEach(x => x.classList.toggle('valgt', x === b)); });
  $('.kjor', k).onclick = async () => {
    res.hidden = false; res.innerHTML = `<p class="vent">${PY.klar ? 'Kjører …' : 'Venter på Python …'}</p>`;
    const r = await PY.run(kode, '', inn ? Array(20).fill(inn) : []);
    if (r.trenger != null) { res.innerHTML = '<p class="dom nei">Koden bruker input(). Skriv hva brukeren svarer i punkt 2, og lag kortet på nytt.</p>'; return; }
    const ren = String(r.out || '').split('\n').map(l => inn && l.endsWith(inn) ? '' : l).filter(Boolean).join('\n');
    const ut = r.err ? r.err[0] + (r.err[1] ? ': ' + r.err[1] : '') : ren;
    const norm = s => s.trim().replace(/^["']|["']$/g, '').toLowerCase();
    const treff = alts.findIndex(b => r.err ? /feil|error/i.test(b.textContent) : norm(b.textContent) === norm(ut));
    alts.forEach((b, i) => { b.classList.remove('valgt', 'rett', 'galt'); if (i === treff) b.classList.add('rett'); else if (i === valgt) b.classList.add('galt'); });
    const t = ut.trim(), dtype = r.err ? 'feil' : /^-?\d+$/.test(t) ? 'int' : /^-?\d*\.\d+(e[-+]?\d+)?$/.test(t) ? 'float' : 'str';
    res.innerHTML = terminal(ut || '(ingen utskrift)', dtype, r.err ? 'feilmelding' : 'Python svarer') +
      (treff < 0 ? '<p class="dom nei">Ingen av alternativene stemmer helt med det Python svarer. Var det meningen?</p>' : '') +
      (forkl ? `<p class="etter"><b>Forklaring:</b> ${esc(forkl)}</p>` : '');
    ferdig && ferdig();
  };
  const vf = $('.visfram', k);
  if (vf) vf.onclick = () => visStorskjerm(kode, alt, forkl, inn);
  return k;
}
function visStorskjerm(kode, alt, forkl, inn) {
  const rot = $('#overlayrot');
  rot.innerHTML = '';
  const o = el('div', 'overlay');
  o.append(byggLagkort(kode, alt, forkl, inn, null, true));
  const lukk = el('button', 'sek lukk', 'Lukk ✕');
  const esck = e => { if (e.key === 'Escape') steng(); };
  const steng = () => { rot.innerHTML = ''; document.removeEventListener('keydown', esck); };
  lukk.onclick = steng; document.addEventListener('keydown', esck);
  rot.append(o, lukk); lukk.focus();
}

const DELER = {typevalg:delTypevalg, flervalg:delFlervalg, kode:delKode, gjett:delGjett, sorter:delSorter, knekk:delKnekk, lagkort:delLagkort};

/* ---------- Del 2: oversikt og oppgavekort ---------- */
const oppgFerdig = o => o.deler.filter(d => !d.ekstra).every(d => state.done[d.id]);
function byggDel2() {
  const ov = $('#oversikt'), liste = $('#oppgaver');
  KAP.del2.forEach(o => {
    const rask = o.tag === 'Rask';
    const chips = `<span class="ktype k-${o.kc}">${esc(o.type)}</span><span class="tag ${rask ? 'rask' : 'dyp'}">${esc(o.tag)}</span>`;
    const f = el('button', 'flis' + (oppgFerdig(o) ? ' ferdig' : ''), `<span class="nr">${o.nr}</span><span class="ft">${esc(o.tittel)}</span><span class="chips">${chips}</span><span class="hake">✓</span>`);
    f.id = 'flis-' + o.nr;
    ov.append(f);

    const a = el('article', 'oppg' + (oppgFerdig(o) ? ' ferdig' : ''));
    a.id = 'oppg-' + o.nr;
    a.innerHTML = `<button class="oppg-hode" aria-expanded="false"><span class="nr">${o.nr}</span><span class="ht"><span class="ft">${esc(o.tittel)}</span><span class="chips">${chips}<span class="ide">${esc(o.ide)}</span></span></span><span class="hake">✓</span></button><div class="oppg-kropp" hidden></div>`;
    liste.append(a);
    const hode = $('.oppg-hode', a), kropp = $('.oppg-kropp', a);
    let bygd = false;
    const deler = [];
    const apne = vis => {
      kropp.hidden = !vis; hode.setAttribute('aria-expanded', vis);
      if (vis && !bygd) {
        bygd = true;
        kropp.innerHTML = `<p class="fortelling">${fmt(o.fortelling)}</p>`;
        o.deler.forEach((d, i) => {
          const dw = el('div', 'del');
          const bokst = o.deler.length > 1 ? `<span class="bokst">${'abcdefg'[i]}</span>` : '';
          if (bokst || d.tekst) dw.innerHTML = `<h4>${bokst}<span>${fmt(d.tekst || '')}</span><span class="dhake">${state.done[d.id] ? '✓' : ''}</span></h4>`;
          const ferdig = () => {
            if (!state.done[d.id]) state.done[d.id] = true;
            save();
            const dh = $('.dhake', dw); if (dh) dh.textContent = '✓';
            const ok = oppgFerdig(o);
            a.classList.toggle('ferdig', ok); f.classList.toggle('ferdig', ok);
            oppdaterFremdrift();
          };
          const innhold = DELER[d.type](d, ferdig);
          dw.append(innhold); kropp.append(dw); deler.push(innhold);
        });
      }
      if (vis) requestAnimationFrame(() => deler.forEach(x => x._refresh && x._refresh()));
    };
    hode.onclick = () => apne(kropp.hidden);
    f.onclick = () => { apne(true); a.scrollIntoView({behavior:'smooth', block:'start'}); };
  });
}

/* ---------- Jeg kan + fremdrift ---------- */
function byggMaal() {
  $('#maal-liste').innerHTML = KAP.maal.map(m => `<li>${esc(m)}</li>`).join('');
  const jk = $('#jegkan');
  jk.innerHTML = KAP.maal.map((m, i) => `<label><input type="checkbox" id="maal-${i}" ${state.maal[i] ? 'checked' : ''}><span>${esc(m)}</span></label>`).join('');
  jk.addEventListener('change', e => { const i = +e.target.id.split('-')[1]; state.maal[i] = e.target.checked; save(); oppdaterFremdrift(); });
}
function oppdaterFremdrift() {
  const ids = [...KAP.del1.map(c => c.id), ...KAP.del2.flatMap(o => o.deler.filter(d => !d.ekstra).map(d => d.id))];
  const n = ids.filter(id => state.done[id]).length;
  const d1 = KAP.del1.filter(c => state.done[c.id]).length;
  const d2 = KAP.del2.filter(oppgFerdig).length;
  const pst = Math.round(100 * n / ids.length);
  $('#bar').style.width = pst + '%';
  $('#fremtekst').textContent = `${pst} % · Del 1: ${d1}/${KAP.del1.length} kort · Del 2: ${d2}/${KAP.del2.length} oppgaver`;
  const alleMaal = KAP.maal.every((_, i) => state.maal[i]);
  $('#alleKryss').hidden = !alleMaal;
  // Fullført kapittel (grønn hake i menyen): alle «Rask»-oppgaver løst og alle «Jeg kan»-mål krysset av
  if (window.Meny) Meny.settFullfort(KAP.nr, alleMaal && KAP.del2.filter(o => o.tag === 'Rask').every(oppgFerdig));
}
let bekreft = false;
$('#nullstill').onclick = e => {
  if (!bekreft) { bekreft = true; e.target.textContent = 'Klikk igjen for å nullstille alt'; setTimeout(() => { bekreft = false; e.target.textContent = 'Nullstill fremdrift'; }, 4000); return; }
  state = {done:{}, maal:{}, drafts:{}, lag:null, visAlle:false}; save(); location.reload();
};

byggMaal();
utvidDel1(false);
byggDel2();
oppdaterFremdrift();
}
