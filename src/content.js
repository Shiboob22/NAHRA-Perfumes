import { SCENTS } from './lib/scents.js';
// TODO(client) placeholders still open — replace before launch:
//   IG below                     Instagram handle (link is hidden until set)
const IG = ''; // TODO(client): Instagram handle without @ — the link stays hidden while empty
const number = import.meta.env.VITE_WHATSAPP_NUMBER?.trim();
const WA = /^[1-9]\d{6,14}$/.test(number ?? '') ? `https://wa.me/${number}?text=` : '';
const S = {
  en: {
    skip: 'Skip to content',
    nav: { scents: 'Scents', story: 'Story', craft: 'Craft', order: 'Order' },
    hero: { l1: 'Named for', l2: 'the river.', sub: 'Four eaux de parfum, blended in small batches in Cairo.', discover: 'Explore the four scents', caption: 'Cairo · No. 01–04 · 50 ml EDP', alt: 'The four NAHRA bottles — Abnous, Asal, Zahr and Nahra — on a limestone slab in warm Cairo light', altBottle: 'No. 04 NAHRA, 50 ml bottle with its arched paper label', posterAlt: 'Limestone steps beside a river with a distant sailboat at sunset', playFilm: 'Play film', pauseFilm: 'Pause film' },
    four: { kicker: 'No. 01–04', title: 'The four scents', intro: 'Four eaux de parfum, 50 ml each, blended in Cairo in small numbered batches.', house: 'House original', size: '50 ml · EDP', price: '650 EGP', order: 'Order' },
    story: {
      kicker: 'The story', opening: 'We blend NAHRA’s perfumes in Cairo, on the banks of the Nile.', alt: 'Worn limestone steps leading into the Nile at golden hour, a felucca sailing past the Cairo shore', caption: 'The Nile, Cairo · Nahr means river in Arabic',
      beats: [
        { title: 'The first scent', body: 'In Egyptian myth, the first scent rose from water.' },
        { title: 'Perfume in the Nile Delta', body: 'Ancient perfumers in the Nile Delta made fragrances prized for their depth and staying power.' },
        { title: 'Still today', body: 'In the Delta today, growers still gather jasmine blossoms for perfume.' }
      ],
      quote: 'Every scent carries a trace of its place.'
    },
    house: { kicker: 'The house original', line: 'Amber, slow smoke, warm stone at dusk.', size: '50 ml · Eau de parfum', alt: 'No. 04 NAHRA bottle, amber liquid, on dark stone in low evening light', macro: 'Amber glass beneath the black sphere cap.', macroAlt: 'Close-up of the black sphere cap, amber glass shoulder and paper label of No. 04 NAHRA' },
    craft: {
      kicker: 'The craft', title: 'Blended in Cairo. Batch by batch.', sub: 'We write the batch number by hand on every bottle’s label.',
      photo: 'A hand writing batch number B-047 in ink on the arched No. 04 NAHRA label, the bottle behind',
      detail: 'Eau de parfum'
    },
    faq: {
      title: 'Questions',
      items: [
        { q: 'Which scent is the house original?', a: 'No. 04 NAHRA is our house original. Abnous, Asal, and Zahr are inspired by perfumes we love.' },
        { q: 'Is this an ancient recipe?', a: 'No. The story is about the place, not the recipe. These are new perfumes, blended in Cairo today.' },
        { q: 'Where do you deliver, and how can I pay?', a: 'We deliver across Egypt. You can pay with InstaPay.' },
        { q: 'Can I pray wearing perfume with alcohol?', a: 'Egypt’s Dar al-Ifta has ruled that alcohol in perfume is permitted.', link: 'Read the fatwa' }
      ]
    },
    order: { infoTitle: 'Delivery & payment', availability: 'Ordering opens soon.', volume: '50 ml', wa: 'Order on WhatsApp', ig: 'Instagram · @{instagram}', delivery: 'Delivery across Egypt', pay: 'Payment: InstaPay', msg: 'Hello NAHRA, I’d like to order.', msgOne: (n, name) => `Hello NAHRA, I’d like to order No. ${n} ${name} (50 ml).`, label: (n, name) => `Order No. ${n} ${name} on WhatsApp` },
    foot: { made: 'Made in Cairo' }
  },
  ar: {
    skip: 'انتقل إلى المحتوى',
    nav: { scents: 'العطور', story: 'الحكاية', craft: 'الصنعة', order: 'اطلب' },
    hero: { l1: 'من النهر', l2: 'أخذنا اسمنا.', sub: 'أربعة عطور بتركيز أو دو بارفان، نمزجها في القاهرة على دفعات صغيرة.', discover: 'اكتشف العطور الأربعة', caption: 'القاهرة · رقم ٠١–٠٤ · ٥٠ مل أو دو بارفان', alt: 'زجاجات نهرة الأربع — أبنوس وعسل وزهر ونهرة — على حجر جيري في ضوء القاهرة الدافئ', altBottle: 'نهرة رقم ٠٤، زجاجة ٥٠ مل بملصقها الورقي المقوّس', posterAlt: 'درجات من الحجر الجيري على ضفة النهر، وفلوكة في البعيد عند الغروب', playFilm: 'تشغيل الفيلم', pauseFilm: 'إيقاف الفيلم مؤقتًا' },
    four: { kicker: 'رقم ٠١–٠٤', title: 'العطور الأربعة', intro: 'أربعة عطور أو دو بارفان، ٥٠ مل لكلٍّ منها، تُمزج في القاهرة على دفعات صغيرة مرقّمة.', house: 'عطر الدار', size: '٥٠ مل · أو دو بارفان', price: '٦٥٠ ج.م', order: 'اطلب' },
    story: {
      kicker: 'الحكاية', opening: 'على ضفاف النيل في القاهرة، نمزج عطور نهرة.', alt: 'درجات من الحجر الجيري تنزل إلى النيل في ساعة الغروب، وفلوكة تبحر أمام شاطئ القاهرة', caption: 'النيل، القاهرة',
      beats: [
        { title: 'أول عطر', body: 'في الأسطورة المصرية، خرج أول عطر في العالم من الماء. والعطر هنا بدأ دائماً عند حافة الماء.' },
        { title: 'العطر في دلتا النيل', body: 'صنع العطّارون في دلتا النيل قديماً عطوراً عُرفت بقوّتها وثباتها. وهما صفتان نبحث عنهما اليوم حين نمزج عطورنا في القاهرة.' },
        { title: 'حتى اليوم', body: 'ما زال الياسمين ينمو في دلتا النيل، وتُجمع أزهاره لصناعة العطور.' }
      ],
      quote: 'لكلّ عطرٍ أثرٌ من المكان.'
    },
    house: { kicker: 'عطر الدار الأصلي', line: 'عنبر، ودخان هادئ، وحجر دافئ عند الغروب.', size: '٥٠ مل · أو دو بارفان', alt: 'زجاجة نهرة رقم ٠٤ بسائلها العنبري على حجر داكن في ضوء المساء الخافت', macro: 'زجاج كهرماني أسفل الغطاء الأسود الكروي.', macroAlt: 'لقطة قريبة للغطاء الكروي الأسود وكتف الزجاجة العنبري والملصق الورقي لعطر نهرة رقم ٠٤' },
    craft: {
      kicker: 'الصنعة', title: 'تُمزج في القاهرة. دفعة بعد دفعة.', sub: 'نكتب رقم الدفعة بخط اليد على ملصق كل زجاجة.',
      photo: 'يد تكتب رقم الدفعة B-047 بالحبر على ملصق نهرة رقم ٠٤ المقوّس، والزجاجة خلفه',
      detail: 'أو دو بارفان'
    },
    faq: {
      title: 'أسئلة',
      items: [
        { q: 'أيّ عطر هو عطر الدار الأصلي؟', a: 'نهرة رقم ٠٤ هو عطر الدار الأصلي. أما أبنوس وعسل وزهر فمستوحاة من عطور نحبّها.' },
        { q: 'هل هذه وصفة قديمة؟', a: 'لا. الحكاية عن المكان، لا عن الوصفة. هذه عطور جديدة تُمزج في القاهرة اليوم.' },
        { q: 'أين توصلون الطلبات، وكيف أدفع؟', a: 'نوصّل إلى جميع محافظات مصر. ويمكنك الدفع عبر إنستاباي.' },
        { q: 'هل يمكنني الصلاة وأنا أضع عطراً فيه كحول؟', a: 'أفتت دار الإفتاء المصرية بأن الكحول في العطر جائز.', link: 'اقرأ الفتوى' }
      ]
    },
    order: { infoTitle: 'التوصيل والدفع', availability: 'نستقبل الطلبات قريبًا.', volume: '٥٠ مل', wa: 'اطلب عبر واتساب', ig: 'إنستغرام · @{instagram}', delivery: 'توصيل لكل محافظات مصر', pay: 'الدفع عبر إنستاباي', msg: 'مرحباً نهرة، أريد أن أطلب.', msgOne: (n, name) => `مرحباً نهرة، أريد طلب رقم ${n} ${name} (٥٠ مل).`, label: (n, name) => `اطلب رقم ${n} ${name} عبر واتساب` },
    foot: { made: 'صُنع في القاهرة' }
  }
};
const ROMAN = ['I', 'II', 'III'];
const OFFS = ['0%', '30%', '12%'];

export { WA, IG, S, SCENTS, ROMAN, OFFS };
