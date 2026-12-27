// Arrivo: la scena parte dal tavolo e sale al cielo. Qualsiasi gesto la conclude subito.
const radice = document.documentElement;
const scena = document.querySelector('.scena');
const luci = document.querySelector('.lampadine');
// Posizioni delle lampadine nella foto, in percentuale
[[56,85.4],[88,84],[22,26.6],[28.5,31.3],[57.1,21.5],[72,31.7],[97.2,16.8],[86.8,39.4],[48.4,44.8],[60.9,48],[97.4,43],[84,44],[27.3,54.9],[33.5,55.6],[38.3,55.3],[63,49.8],[79.6,55.1],[87,56],[90.8,56.5],[94.8,56]]
  .slice(2).forEach(([x, y], n) => {
    const i = document.createElement('i');
    i.style.cssText = `left:${x}%;top:${y}%;--n:${n}`;
    luci.append(i);
  });
if (radice.classList.contains('arrivo')) {
  if (scrollY > 40) radice.classList.remove('arrivo');
  else {
    const visibile = innerHeight - scena.parentElement.getBoundingClientRect().top;
    scena.style.setProperty('--giu', Math.min(0, visibile - scena.offsetHeight) + 'px');
    const basta = () => { radice.classList.remove('arrivo'); gesti.forEach(g => removeEventListener(g, basta)); };
    const gesti = ['wheel', 'touchmove', 'keydown', 'pointerdown', 'resize'];
    gesti.forEach(g => addEventListener(g, basta, { passive: true }));
    setTimeout(basta, 5600);
  }
}

// La frase diventa il messaggio
const $ = id => document.getElementById(id);
const oggi = new Date();
$('giorno').min = `${oggi.getFullYear()}-${String(oggi.getMonth() + 1).padStart(2, '0')}-${String(oggi.getDate()).padStart(2, '0')}`;
function componi() {
  const tipo = $('tipo').value, cena = tipo === 'una cena di gruppo', n = $('quanti').value.trim();
  document.querySelectorAll('.se-cena').forEach(e => { e.hidden = !cena; });
  document.querySelectorAll('.se-evento').forEach(e => { e.hidden = cena; });
  $('t-data').textContent = cena ? 'Prenotate per il gruppo' : 'Chiedete una data';
  $('quanti').placeholder = cena ? 'es. 26' : 'es. 120';
  const d = $('giorno').value && new Date($('giorno').value + 'T12:00');
  const data = d ? d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
  const q = $('quando').value.trim(), al = $('allergie').value.trim(), posto = $('posto');
  const testo = cena
    ? `Buongiorno, vorremmo organizzare una cena di gruppo da voi${data ? `, ${data}` : ''} alle ${$('ora').value}${n ? `, in ${n} persone` : ''}.${al ? ` A tavola avremo ${al}.` : ''} C’è posto?`
    : `Buongiorno, vorremmo organizzare ${tipo} da voi${q ? `, verso ${q}` : ''}${n ? `, in ${n} persone` : ''}. ${posto.value ? `Ci piacerebbe stare ${posto.selectedOptions[0].textContent}.` : 'Quale spazio ci consigliate?'} Ci sono date libere?`;
  // La foto dietro è quella dello spazio scelto; per la cena, la sala del ristorante
  const dietro = cena ? 'sale' : posto.value || 'oliveto';
  document.querySelectorAll('.sfondi img').forEach(i => i.classList.toggle('qui', i.dataset.posto === dietro));
  const num = parseInt(n, 10);
  $('avviso').textContent = cena ? (d && d.getDay() === 3 ? 'Di mercoledì chiamate prima di venire.' : '')
    : num > 350 && posto.value === 'sale' ? 'Al coperto i posti sono fino a 350.'
    : num < 20 ? 'Gli eventi partono da 20 invitati.'
    : num > 600 ? 'Gli invitati possono essere fino a 600.' : '';
  $('wa').href = 'https://wa.me/393486401605?text=' + encodeURIComponent(testo);
  $('mail').href = 'mailto:bentudemari@gmail.com?subject=' + encodeURIComponent(cena ? 'Cena di gruppo' : 'Richiesta di una data') + '&body=' + encodeURIComponent(testo);
}
// Senza i dati obbligatori il messaggio non parte: si dice cosa manca, sotto il campo giusto
const richiesti = {
  quando: v => v ? '' : 'Scrivete almeno il mese',
  giorno: v => !v ? 'Scegliete il giorno' : v < $('giorno').min ? 'Questo giorno è già passato' : '',
  quanti: v => parseInt(v, 10) > 0 ? '' : 'Scrivete quanti siete'
};
const scritte = {};
function segna(id, errore) {
  const e = $(id).nextElementSibling;
  scritte[id] ??= e.innerHTML;
  if (errore) e.textContent = errore; else e.innerHTML = scritte[id];
  if (errore) $(id).setAttribute('aria-invalid', 'true'); else $(id).removeAttribute('aria-invalid');
}
function controlla(e) {
  const mancano = Object.keys(richiesti).filter(id => {
    const errore = $(id).closest('[hidden]') ? '' : richiesti[id]($(id).value.trim());
    segna(id, errore);
    return errore;
  });
  if (mancano.length) { e.preventDefault(); $(mancano[0]).focus(); }
}
$('wa').addEventListener('click', controlla);
$('mail').addEventListener('click', controlla);
$('modulo').addEventListener('input', e => {
  if (e.target.id === 'quanti') e.target.value = e.target.value.replace(/\D/g, '');
  if (e.target.hasAttribute('aria-invalid')) segna(e.target.id, '');
  componi();
});
document.getElementById('modulo').addEventListener('submit', e => e.preventDefault());
componi();

// Le lampadine si ravvivano quando ci si passa vicino
if (matchMedia('(hover:hover) and (prefers-reduced-motion: no-preference)').matches) {
  const tutte = [...luci.children];
  scena.parentElement.addEventListener('pointermove', e => {
    const r = scena.getBoundingClientRect();
    tutte.forEach(l => {
      const x = r.left + r.width * parseFloat(l.style.left) / 100, y = r.top + r.height * parseFloat(l.style.top) / 100;
      l.style.opacity = Math.max(0, 1 - Math.hypot(e.clientX - x, e.clientY - y) / (r.width * .28)).toFixed(2);
    });
  }, { passive: true });
  scena.parentElement.addEventListener('pointerleave', () => tutte.forEach(l => { l.style.opacity = 0; }));
}

// Barra, torna su e menu
const barra = document.querySelector('.barra'), su = document.querySelector('.su'), menu = document.getElementById('menu');
let prima = scrollY;
const scorri = () => {
  if (Math.abs(scrollY - prima) > 6) { su.classList.toggle('sale-su', scrollY < prima); prima = scrollY; }
  barra.classList.toggle('ferma', scrollY > 90);
  su.classList.toggle('vista', scrollY > innerHeight);
};
addEventListener('scroll', scorri, { passive: true });
addEventListener('resize', scorri);
scorri();
document.querySelector('.apri').addEventListener('click', () => menu.showModal());
menu.addEventListener('click', e => { if (e.target.closest('a, .chiudi')) menu.close(); });
matchMedia('(min-width:1000px)').addEventListener('change', e => { if (e.matches) menu.close(); });

// La voce della sezione in cui ci si trova
const voci = [...document.querySelectorAll('.barra nav a')];
const qui = new IntersectionObserver(es => es.forEach(e => {
  const v = voci.find(a => a.hash === '#' + e.target.id);
  if (e.isIntersecting) v.setAttribute('aria-current', 'true'); else v.removeAttribute('aria-current');
}), { rootMargin: '-45% 0px -55% 0px' });
voci.forEach(a => qui.observe(document.querySelector(a.hash)));
