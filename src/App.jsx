import { useRef } from 'react';
import { S, WA } from './content.js';
import { useLang } from './lib/lang.js';
import { useDeferredMotion } from './lib/useDeferredMotion.js';
import River from './components/River.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import DuskCollection from './components/DuskCollection.jsx';
import { useBreakpoints } from './lib/useBreakpoints.js';
import Intro from './components/Intro.jsx';
import House from './components/House.jsx';
import Story from './components/Story.jsx';
import Craft from './components/Craft.jsx';
import Faq from './components/Faq.jsx';
import Order from './components/Order.jsx';
import Footer from './components/Footer.jsx';

export default function App({ initialLang = 'en', requestedLang }) {
  const rootRef = useRef(null), refreshMotionRef = useRef(null);
  const Motion = useDeferredMotion();
  const [lang, setLang, fadeRef] = useLang(initialLang, requestedLang);

  const t = S[lang], ar = lang === 'ar';
  const { narrow } = useBreakpoints();
  const ctx = { narrow, orderTitle: WA ? t.nav.order : t.order.infoTitle, t, lang, ar, dir: ar ? 'rtl' : 'ltr', arrow: ar ? '←' : '→', waMain: WA && WA + encodeURIComponent(t.order.msg) };

  return (
    <div ref={rootRef} className="root" dir={ctx.dir} lang={lang}>
      <Intro />
      <River rootRef={rootRef} contentRef={fadeRef} lang={lang} refreshRef={refreshMotionRef} />
      <div ref={fadeRef} style={{ transition: 'opacity 200ms ease' }}>
        <a href="#main" className="skip">{t.skip}</a>
        <Header {...ctx} setLang={setLang} />
        <main id="main" tabIndex={-1}>
          <Hero {...ctx} />
          <DuskCollection {...ctx} />
          <House {...ctx} />
          <Story {...ctx} />
          <Craft {...ctx} />
          <Faq {...ctx} />
          <Order {...ctx} />
        </main>
        <Footer {...ctx} />
      </div>
      {Motion && <Motion rootRef={rootRef} lang={lang} refreshRef={refreshMotionRef} />}
    </div>
  );
}
