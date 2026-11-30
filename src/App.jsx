import { useRef, useState } from 'react';
import { S, WA } from './content.js';
import { useLang } from './lib/lang.js';
import { useBreakpoints } from './lib/useBreakpoints.js';
import { useSmoothScroll, useHeroIntro, useScrollMotion, prefersReduced, skipIntro } from './lib/motion.js';
import { shouldPlayIntro } from './lib/intro.js';
import Intro from './components/Intro.jsx';
import River from './components/River.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Scents from './components/Scents.jsx';
import House from './components/House.jsx';
import Story from './components/Story.jsx';
import Craft from './components/Craft.jsx';
import Faq from './components/Faq.jsx';
import Order from './components/Order.jsx';
import Footer from './components/Footer.jsx';

const safeSession = () => { try { return window.sessionStorage; } catch { return null; } };
// Module scope on purpose: shouldPlayIntro writes storage, so it must run exactly once (StrictMode-safe).
const PLAY_INTRO = typeof window !== 'undefined' && shouldPlayIntro({ reduced: prefersReduced(), storage: safeSession() });
if (!PLAY_INTRO) skipIntro();

export default function App() {
  const [introOn, setIntroOn] = useState(PLAY_INTRO);
  const rootRef = useRef(null);
  const [lang, setLang, fadeRef] = useLang('en');
  const { narrow, stack, portrait } = useBreakpoints();
  const heroMode = !stack ? 'wide' : portrait ? 'stack' : 'mid';
  const layoutKey = `${lang}|${narrow}|${heroMode}`;

  useSmoothScroll();
  useHeroIntro(rootRef, lang);
  useScrollMotion(rootRef, layoutKey, lang);

  const t = S[lang], ar = lang === 'ar';
  const ctx = { t, lang, ar, narrow, dir: ar ? 'rtl' : 'ltr', arrow: ar ? '←' : '→', waMain: WA + encodeURIComponent(t.order.msg) };

  return (
    <div ref={rootRef} className="root" dir={ctx.dir} lang={lang}>
      {introOn && <Intro onEnd={() => setIntroOn(false)} />}
      <River rootRef={rootRef} lang={lang} layoutKey={layoutKey} />
      <div ref={fadeRef} style={{ transition: 'opacity 200ms ease' }}>
        <a href="#main" className="skip">{t.skip}</a>
        <Header {...ctx} setLang={setLang} />
        <main id="main">
          <Hero {...ctx} mode={heroMode} />
          <Scents {...ctx} />
          <House {...ctx} />
          <Story {...ctx} />
          <Craft {...ctx} />
          <Faq {...ctx} />
          <Order {...ctx} />
        </main>
        <Footer {...ctx} />
      </div>
    </div>
  );
}
