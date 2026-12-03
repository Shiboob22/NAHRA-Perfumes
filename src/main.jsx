import './styles.css';
import './components/dusk.css';

const root = document.getElementById('root');
const initialLang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
const interactions = ['pointerdown', 'keydown', 'click'];
let loading;

function activate() {
  if (loading) return;
  loading = import('./hydrate.jsx').then(({ mount }) => {
    mount(root, initialLang, window.takeNahraLanguageChoice?.());
    delete window.takeNahraLanguageChoice;
  }).catch(error => {
    console.error('NAHRA interactive controls could not load.', error);
  }).finally(() => {
    for (const event of interactions) document.removeEventListener(event, activate, true);
    window.removeEventListener('scroll', activate);
  });
}

const navigation = performance.getEntriesByType('navigation')[0];
const mightRestoreScroll = navigation?.type === 'reload' || navigation?.type === 'back_forward';
if (!root.firstElementChild || location.hash || (mightRestoreScroll && window.scrollY > 0)) {
  activate();
} else {
  for (const event of interactions) document.addEventListener(event, activate, { capture: true, once: true });
  window.addEventListener('scroll', activate, { passive: true, once: true });

  // Let the pre-rendered hero paint before loading and parsing the React app.
  const afterPaint = () => requestAnimationFrame(() => requestAnimationFrame(activate));
  const hero = root.querySelector('.hero__image');
  if (hero?.decode) hero.decode().then(afterPaint, afterPaint);
  else afterPaint();
}
