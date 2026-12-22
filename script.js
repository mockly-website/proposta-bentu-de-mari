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
const tipo = document.getElementById('tipo'), quando = document.getElementById('quando'), quanti = document.getElementById('quanti');
function componi() {
  const q = quando.value.trim(), n = quanti.value.trim();
  const testo = `Buongiorno, vorremmo festeggiare ${tipo.value} da voi${q ? `, verso ${q}` : ''}${n ? `, in ${n} persone` : ''}. Ci sono date libere?`;
  document.getElementById('wa').href = 'https://wa.me/393486401605?text=' + encodeURIComponent(testo);
  document.getElementById('mail').href = 'mailto:bentudemari@gmail.com?subject=' + encodeURIComponent('Richiesta di una data') + '&body=' + encodeURIComponent(testo);
}
document.getElementById('modulo').addEventListener('input', componi);
document.getElementById('modulo').addEventListener('submit', e => e.preventDefault());
componi();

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
