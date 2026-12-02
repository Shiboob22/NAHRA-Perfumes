import { SCENTS, scentPath, bottleAlt } from './scents.js';

export const share = {
  en: {
    title: 'NAHRA · نهرة — Perfume, blended in Cairo',
    description: 'Discover four eaux de parfum from NAHRA, blended in small batches in Cairo. Each bottle holds 50 ml.',
    imageAlt: 'The four NAHRA perfume bottles on limestone in Cairo light',
    locale: 'en_US',
  },
  ar: {
    title: 'نهرة · عطور تُمزج في القاهرة',
    description: 'اكتشف عطور نهرة الأربعة. نمزجها في القاهرة على دفعات صغيرة، في زجاجات سعة كل منها ٥٠ مل.',
    imageAlt: 'زجاجات عطور نهرة الأربعة على حجر جيري في ضوء القاهرة',
    locale: 'ar_EG',
  },
};

export const pagePaths = ['/scents', ...SCENTS.map(scentPath), '/delivery'];
export function pageShare(path, lang) {
  const base = share[lang], ar = lang === 'ar';
  const scent = SCENTS.find(item => scentPath(item) === path);
  if (scent && !scent.house) {
    const name = ar ? scent.ar : scent.name;
    const copy = ar ? scent.arT : scent.en;
    return { ...base, title: name + ' · ' + (ar ? 'نهرة' : 'NAHRA'), description: copy.notes + (ar ? ' · ٥٠ مل' : ' · 50 ml eau de parfum'),
      image: 'scent-' + scent.num, imageAlt: bottleAlt(scent, ar) };
  }
  const pages = {
    '/scents': [ar ? 'العطور الأربعة' : 'The four scents', base.description],
    '/scents/nahra': [ar ? 'نهرة رقم ٠٤' : 'No. 04 NAHRA', ar ? 'عطر الدار الأصلي. عنبر ودخان هادئ، ٥٠ مل.' : 'The house original. Amber and slow smoke, blended in Cairo. 50 ml eau de parfum.'],
    '/delivery': [ar ? 'التوصيل والدفع' : 'Delivery & payment', ar ? 'توصيل عطور نهرة في مصر والدفع عبر إنستاباي.' : 'Delivery across Egypt and payment with InstaPay.'],
  };
  const page = pages[path];
  return { ...base, ...(page && { title: page[0] + ' · ' + (ar ? 'نهرة' : 'NAHRA'), description: page[1] }),
    image: path === '/scents/nahra' ? 'feature-04' : 'hero-collection',
    imageAlt: path === '/scents/nahra' ? (ar ? 'زجاجة عطر نهرة رقم ٠٤' : 'No. 04 NAHRA on dark stone') : base.imageAlt };
}
