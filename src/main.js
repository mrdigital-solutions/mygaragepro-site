import './style.css';

const html = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Liens de paiement Stripe (réels, essai de 30 jours) */
const PAIEMENT = {
  mois: 'https://buy.stripe.com/aFa7sLebU4FN7nY7lq4sE06',
  an: 'https://buy.stripe.com/aFa14n3xg3BJ23EaxC4sE07',
};
$('#payerMois').href = PAIEMENT.mois;
$('#payerAn').href = PAIEMENT.an;

/* Coordonnées de contact */
const CONTACT = { email: 'contact@mrdigitalsolutions.fr', whatsapp: '33668139751' };
$('#lienWhatsapp').href = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent('Bonjour, je souhaite une démo de MyGarage Pro.')}`;

/* Le formulaire prépare le message WhatsApp : aucune donnée n'est envoyée à un serveur. */
$('#formDemande').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target.elements;
  const texte = `Demande de démo MyGarage Pro\nNom : ${f.nom.value}\nGarage : ${f.garage.value}\nTéléphone : ${f.tel.value}\nVille : ${f.ville.value}\n${f.message.value}`;
  if (CONTACT.whatsapp) window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(texte)}`, '_blank', 'noopener');
  else location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Démo MyGarage Pro – ' + f.garage.value)}&body=${encodeURIComponent(texte)}`;
});

/* En-tête : se cache en descendant, revient en remontant, se resserre après le haut de page */
const entete = $('#entete');
let dernierY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY;
  entete.classList.toggle('compact', y > 60);
  entete.classList.toggle('cache', y > 400 && y > dernierY + 4);
  if (y < dernierY - 4) entete.classList.remove('cache');
  dernierY = y;
}, { passive: true });

/* Téléphone : le bouton Démo du haut n'apparaît qu'une fois passés ceux de l'accueil */
const actions = $('#actionsHeros');
if ('IntersectionObserver' in window && actions) {
  new IntersectionObserver(([e]) => html.classList.toggle('cta-visible', !e.isIntersecting)).observe(actions);
} else html.classList.add('cta-visible');

/* Captures : clic ou Entrée = ouverture en grand */
const dimensionner = new ResizeObserver(entries => {
  for (const {target, contentRect} of entries) {
    const cadre = target.querySelector('iframe');
    cadre.style.transform = 'scale(' + contentRect.width / Number(cadre.width) + ')';
  }
});
document.querySelectorAll('.apercu').forEach(el => dimensionner.observe(el));
function ouvrir(cible) {
  const extrait = $('.apercu', cible);
  const img = $('img', cible);
  const f = document.createElement('div');
  f.className = 'agrandi' + (cible.classList.contains('tel') ? ' mobile' : '');
  f.setAttribute('role', 'dialog');
  f.setAttribute('aria-modal', 'true');
  f.setAttribute('aria-label', img?.alt || cible.getAttribute('aria-label'));
  f.innerHTML = '<button type="button" aria-label="Fermer">×</button>';
  const g = extrait ? extrait.cloneNode(true) : new Image();
  if (extrait) {
    g.querySelector('iframe').loading = 'eager';
    dimensionner.observe(g);
  } else {
    g.src = cible.dataset.grand || img.currentSrc || img.src;
    g.alt = img.alt;
  }
  f.appendChild(g);
  const fermer = () => {
    if (extrait) dimensionner.unobserve(g);
    f.classList.remove('ouvert');
    document.removeEventListener('keydown', clavier);
    window.__lenis?.start();
    setTimeout(() => { f.remove(); cible.focus(); }, 250);
  };
  const clavier = (e) => { if (e.key === 'Escape') fermer(); };
  f.addEventListener('click', fermer);
  document.addEventListener('keydown', clavier);
  document.body.appendChild(f);
  window.__lenis?.stop();
  requestAnimationFrame(() => f.classList.add('ouvert'));
  $('button', f).focus();
}
$$('.capture-zoom').forEach((c) => {
  c.tabIndex = 0;
  c.setAttribute('role', 'button');
  c.title = 'Agrandir';
  c.addEventListener('click', () => ouvrir(c));
  c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrir(c); } });
});

/* Animations : chargées seulement sur ordinateur, sans mouvement réduit */
if (html.classList.contains('anim')) {
  import('./anim.js').then((m) => m.demarrer()).catch(() => html.classList.add('anim-pret'));
}
