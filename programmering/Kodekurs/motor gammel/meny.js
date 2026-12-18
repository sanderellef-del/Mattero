/* ============================================================
   MENY – felles for alle sider i programmeringsressursen.
   Brukes slik, rett etter <body> på hver side:
     <script src="motor/meny.js" data-side="1"></script>
   data-side er kapittelnummeret, eller "oppgaver" for oppgavebanken.

   NÅR ET NYTT KAPITTEL ER KLART: endre klar:false til klar:true under.
   ============================================================ */
(() => {
  const SIDER = [
    {id:'1', tittel:'Datatyper, variabler og utskrift',     fil:'kapittel1.html', klar:true},
    {id:'2', tittel:'Sannhetspåstander og betingelser',     fil:'kapittel2.html', klar:false},
    {id:'3', tittel:'Løkker',                               fil:'kapittel3.html', klar:false},
    {id:'4', tittel:'Funksjoner',                           fil:'kapittel4.html', klar:false},
    {id:'5', tittel:'Lister og plotting',                   fil:'kapittel5.html', klar:false},
    {id:'6', tittel:'Funksjonsdrøfting med programmering',  fil:'kapittel6.html', klar:false},
    {id:'oppgaver', tittel:'Oppgaver',                      fil:'oppgaver.html',  klar:false}
  ];
  const NOKKEL = 'programmering-fullfort';   // hvilke kapitler som er fullført (localStorage)
  const her = document.currentScript.dataset.side;

  /* ---------- Utseende (kan flyttes til stil/stil.css) ---------- */
  const stil = document.createElement('style');
  stil.textContent = `
.meny{position:fixed;inset:0 auto 0 0;width:272px;z-index:40;background:var(--bg);border-right:1px solid var(--line);padding:20px 12px;overflow-y:auto}
.meny-tittel{font-weight:800;font-size:20px;padding:0 12px;margin:0 0 14px}
.meny ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}
.meny li.skille{border-top:2px solid var(--line);margin-top:10px;padding-top:12px}
.meny-lenke{display:flex;gap:12px;align-items:center;min-height:52px;padding:8px 12px;border-radius:12px;color:var(--ink);text-decoration:none;font-size:16px;font-weight:600;line-height:1.25}
a.meny-lenke:hover{background:var(--bg2)}
.meny-lenke:focus-visible,.menyknapp:focus-visible{outline:3px solid var(--int);outline-offset:2px}
.meny-lenke .mnr{flex:none;width:32px;height:32px;border-radius:9px;background:var(--bg2);display:flex;align-items:center;justify-content:center;font-weight:800}
.meny-lenke .mt{flex:1}
.meny-lenke .mt small{display:block;font-size:13px;font-weight:600;color:var(--mute)}
.meny-lenke[aria-current],a.meny-lenke[aria-current]:hover{background:var(--int-bg)}
.meny-lenke[aria-current] .mnr{background:var(--ink);color:var(--bg)}
.meny-lenke.ikke-klar{color:var(--mute);cursor:default}
.meny-hake{flex:none;width:24px;height:24px;border-radius:50%;background:var(--str);color:light-dark(#fff,#10131a);display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800}
.meny-hake[hidden]{display:none}
.menyknapp{display:none;background:var(--bg2);color:var(--ink);border:2px solid var(--line);border-radius:12px;padding:6px 14px;min-height:44px;font-weight:800}
.menyknapp.los{position:fixed;top:12px;left:12px;z-index:30}
.menyslor{position:fixed;inset:0;z-index:39;background:rgb(0 0 0/.45)}
.menyslor[hidden]{display:none}
@media(min-width:1000px){body{padding-left:272px}.menyslor{display:none}}
@media(max-width:999.98px){
  .menyknapp{display:block}
  .meny{width:min(300px,86vw);transform:translateX(-100%);visibility:hidden;transition:transform .25s,visibility .25s}
  .meny.apen{transform:none;visibility:visible}
}
@media print{.meny,.menyknapp,.menyslor{display:none}body{padding-left:0}}`;
  document.head.append(stil);

  /* ---------- Bygg menyen ---------- */
  const nav = document.createElement('nav');
  nav.className = 'meny'; nav.id = 'meny'; nav.setAttribute('aria-label', 'Kapitler');
  nav.innerHTML = '<p class="meny-tittel">Programmering</p><ul>' + SIDER.map(s => {
    const kap = s.id !== 'oppgaver', aktiv = s.id === her, apen = s.klar || aktiv;
    const inni = `<span class="mnr" aria-hidden="true">${kap ? s.id : '✎'}</span>` +
      `<span class="mt">${kap ? `<small>Kapittel ${s.id}${apen ? '' : ' · kommer'}</small>` : apen ? '' : '<small>Kommer</small>'}${s.tittel}</span>` +
      (kap ? `<span class="meny-hake" data-kap="${s.id}" role="img" aria-label="Fullført" hidden>✓</span>` : '');
    return `<li${kap ? '' : ' class="skille"'}>` + (apen
      ? `<a class="meny-lenke" href="${s.fil}"${aktiv ? ' aria-current="page"' : ''}>${inni}</a>`
      : `<span class="meny-lenke ikke-klar">${inni}</span>`) + '</li>';
  }).join('') + '</ul>';
  const slor = document.createElement('div');
  slor.className = 'menyslor'; slor.hidden = true;
  document.currentScript.after(nav, slor);

  /* ---------- Grønne haker ---------- */
  const les = () => { try { return JSON.parse(localStorage.getItem(NOKKEL)) || {}; } catch (e) { return {}; } };
  const visHaker = (f = les()) => nav.querySelectorAll('.meny-hake').forEach(h => { h.hidden = !f[h.dataset.kap]; });
  visHaker();
  addEventListener('storage', () => visHaker());   // oppdaterer også når et kapittel fullføres i en annen fane

  // Kapittelsidene kaller Meny.settFullfort(kapittelnummer, true/false)
  window.Meny = {
    settFullfort(nr, ja) {
      const f = les();
      if (ja) f[nr] = true; else delete f[nr];
      try { localStorage.setItem(NOKKEL, JSON.stringify(f)); } catch (e) {}
      visHaker(f);
    }
  };

  /* ---------- Menyknapp på små skjermer ---------- */
  const knapp = document.createElement('button');
  knapp.type = 'button'; knapp.className = 'menyknapp'; knapp.textContent = '☰ Meny';
  knapp.setAttribute('aria-controls', 'meny'); knapp.setAttribute('aria-expanded', 'false');
  const vis = apen => {
    nav.classList.toggle('apen', apen); slor.hidden = !apen; knapp.setAttribute('aria-expanded', apen);
    if (apen) nav.querySelector('a').focus(); else knapp.focus();
  };
  const erApen = () => nav.classList.contains('apen');
  knapp.onclick = () => vis(!erApen());
  slor.onclick = () => vis(false);
  addEventListener('keydown', e => { if (e.key === 'Escape' && erApen()) vis(false); });
  document.addEventListener('DOMContentLoaded', () => {
    const topp = document.querySelector('.topp-inn');
    if (topp) topp.prepend(knapp); else { knapp.classList.add('los'); document.body.append(knapp); }
  });
})();
