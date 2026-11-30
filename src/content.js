// TODO(client) placeholders still open — replace before launch:
//   wa.me/20XXXXXXXXXX           WA below (WhatsApp number, intl format, no +)
//   IG below                     Instagram handle (link is hidden until set)
const IG = ''; // TODO(client): Instagram handle without @ — the link stays hidden while empty
const WA = 'https://wa.me/20XXXXXXXXXX?text='; // TODO(client): WhatsApp number
const S = {
  en: {
    skip: 'Skip to content',
    nav: { scents: 'Scents', story: 'Story', craft: 'Craft', order: 'Order' },
    hero: { l1: 'Named for', l2: 'the river.', sub: 'Egypt has been making perfume along its river for five thousand years. Nahra brings the name home.', discover: 'Discover the four', caption: 'Cairo · No. 01–04 · 50 ml EDP', alt: 'The four NAHRA bottles — Abnous, Asal, Zahr and Nahra — on a limestone slab in warm Cairo light', altBottle: 'No. 04 NAHRA, 50 ml bottle with its arched paper label' },
    four: { kicker: 'No. 01–04', title: 'The four', intro: 'Four eaux de parfum, 50 ml each, blended in Cairo in small numbered batches.', house: 'House original', size: '50 ml · EDP', price: '650 EGP', order: 'Order' },
    story: {
      kicker: 'The story', alt: 'Worn limestone steps leading into the Nile at golden hour, a felucca sailing past the Cairo shore', caption: 'The Nile, Cairo',
      beats: [
        { title: 'The first scent', body: 'In Egyptian myth, the first scent in the world rose out of water. Perfume here has always started at the water’s edge.' },
        { title: 'The famous one', body: 'The most famous perfume of the ancient world was made in the Nile Delta, loved because it was strong and it lasted. Those are still the two things we ask of a perfume.' },
        { title: 'Still today', body: 'The jasmine inside the world’s great perfumes still grows on Nile water. The work along the river never stopped.' }
      ],
      quote: 'The river has always made perfume. We named ourselves after it.'
    },
    house: { kicker: 'The house original', line: 'The one we named the house after. Amber, slow smoke, warm stone at dusk.', alt: 'No. 04 NAHRA bottle, amber liquid, on dark stone in low evening light', macro: 'No. 04 NAHRA · Macro detail', macroAlt: 'Close-up of the black sphere cap, amber glass shoulder and paper label of No. 04 NAHRA' },
    craft: {
      kicker: 'The craft', title: 'Blended in Cairo. Batch by batch.', sub: 'How we blend stays in the house.',
      photo: 'Fingers holding the round NAHRA base sticker, batch number B-047 handwritten in ink',
      cols: [
        { h: 'Our own way of blending', p: 'Worked out in Cairo, and kept between us.' },
        { h: 'Eau de parfum strength', p: 'Made to stay with you from morning into the night.' },
        { h: 'Every bottle numbered', p: 'Each bottle carries a batch sticker, numbered by hand.' }
      ]
    },
    faq: {
      kicker: 'Questions', title: 'Honest answers',
      items: [
        { q: 'What does Nahra mean?', a: 'We coined it from نهر, the Arabic word for river. It isn’t in the dictionary. It’s ours.' },
        { q: 'Is this an ancient recipe?', a: 'No. The story is about the place, not the recipe. These are new perfumes, blended in Cairo today.' },
        { q: 'Are these copies?', a: 'Three are inspired by perfumes we love, and we say so openly. The fourth, No. 04 NAHRA, is our own.' },
        { q: 'Can I pray wearing perfume with alcohol?', a: 'Egypt’s Dar al-Ifta has ruled that alcohol in perfume is permitted.', link: 'Read the fatwa' }
      ]
    },
    order: { kicker: 'Order', wa: 'Order on WhatsApp', ig: 'Instagram · @{instagram}', delivery: 'Delivery across Egypt', pay: 'Payment: InstaPay', msg: 'Hello NAHRA, I’d like to order.', msgOne: (n, name) => `Hello NAHRA, I’d like to order No. ${n} ${name} (50 ml).`, label: (n, name) => `Order No. ${n} ${name} on WhatsApp` },
    foot: { made: 'Made in Cairo' }
  },
  ar: {
    skip: 'انتقل إلى المحتوى',
    nav: { scents: 'العطور', story: 'الحكاية', craft: 'الصنعة', order: 'اطلب' },
    hero: { l1: 'سُمّيت على اسم', l2: 'النهر.', sub: 'مصر تصنع العطر على ضفاف نهرها منذ خمسة آلاف عام. ونهرة تعيد الاسم إلى بيته.', discover: 'اكتشف الأربعة', caption: 'القاهرة · رقم ٠١–٠٤ · ٥٠ مل أو دو بارفان', alt: 'زجاجات نهرة الأربع — أبنوس وعسل وزهر ونهرة — على حجر جيري في ضوء القاهرة الدافئ', altBottle: 'نهرة رقم ٠٤، زجاجة ٥٠ مل بملصقها الورقي المقوّس' },
    four: { kicker: 'رقم ٠١–٠٤', title: 'الأربعة', intro: 'أربعة عطور أو دو بارفان، ٥٠ مل لكلٍّ منها، تُمزج في القاهرة على دفعات صغيرة مرقّمة.', house: 'عطر الدار', size: '٥٠ مل · أو دو بارفان', price: '٦٥٠ ج.م', order: 'اطلب' },
    story: {
      kicker: 'الحكاية', alt: 'درجات من الحجر الجيري تنزل إلى النيل في ساعة الغروب، وفلوكة تبحر أمام شاطئ القاهرة', caption: 'النيل، القاهرة',
      beats: [
        { title: 'أول عطر', body: 'في الأسطورة المصرية، خرج أول عطر في العالم من الماء. والعطر هنا بدأ دائماً عند حافة الماء.' },
        { title: 'الأشهر', body: 'أشهر عطر في العالم القديم صُنع في دلتا النيل، وأحبّه الناس لأنه كان قوياً ويدوم. وهذان ما زالا أهم ما نطلبه من العطر.' },
        { title: 'حتى اليوم', body: 'الياسمين الذي تحمله أعظم عطور العالم ما زال ينمو على ماء النيل. والعمل على ضفاف النهر لم يتوقف.' }
      ],
      quote: 'النهر يصنع العطر منذ الأزل. فسمّينا أنفسنا باسمه.'
    },
    house: { kicker: 'عطر الدار الأصلي', line: 'العطر الذي سمّينا الدار باسمه. عنبر، ودخان هادئ، وحجر دافئ عند الغروب.', alt: 'زجاجة نهرة رقم ٠٤ بسائلها العنبري على حجر داكن في ضوء المساء الخافت', macro: 'نهرة رقم ٠٤ · تفصيل عن قرب', macroAlt: 'لقطة قريبة للغطاء الكروي الأسود وكتف الزجاجة العنبري والملصق الورقي لعطر نهرة رقم ٠٤' },
    craft: {
      kicker: 'الصنعة', title: 'تُمزج في القاهرة. دفعة بعد دفعة.', sub: 'أما طريقة المزج فتبقى في الدار.',
      photo: 'أصابع تمسك ملصق قاعدة نهرة الدائري، ورقم الدفعة B-047 مكتوب بخط اليد',
      cols: [
        { h: 'طريقتنا الخاصة في المزج', p: 'طوّرناها في القاهرة، وتبقى بيننا.' },
        { h: 'تركيز أو دو بارفان', p: 'ليبقى معك من الصباح حتى الليل.' },
        { h: 'كل زجاجة مرقّمة', p: 'كل زجاجة تحمل ملصق دفعة، مرقّماً باليد.' }
      ]
    },
    faq: {
      kicker: 'أسئلة', title: 'إجابات صريحة',
      items: [
        { q: 'ماذا تعني نهرة؟', a: 'اسم صغناه من كلمة «نهر». ليس في القاموس، إنه اسمنا نحن.' },
        { q: 'هل هذه وصفة قديمة؟', a: 'لا. الحكاية عن المكان، لا عن الوصفة. هذه عطور جديدة تُمزج في القاهرة اليوم.' },
        { q: 'هل هذه نسخ مقلّدة؟', a: 'ثلاثة منها مستوحاة من عطور نحبّها، ونقول ذلك بوضوح. أما الرابع، نهرة رقم ٠٤، فهو عطرنا الخاص.' },
        { q: 'هل يمكنني الصلاة وأنا أضع عطراً فيه كحول؟', a: 'أفتت دار الإفتاء المصرية بأن الكحول في العطر جائز.', link: 'اقرأ الفتوى' }
      ]
    },
    order: { kicker: 'اطلب', wa: 'اطلب عبر واتساب', ig: 'إنستغرام · @{instagram}', delivery: 'توصيل لكل محافظات مصر', pay: 'الدفع: إنستاباي', msg: 'مرحباً نهرة، أريد أن أطلب.', msgOne: (n, name) => `مرحباً نهرة، أريد طلب رقم ${n} ${name} (٥٠ مل).`, label: (n, name) => `اطلب رقم ${n} ${name} عبر واتساب` },
    foot: { made: 'صُنع في القاهرة' }
  }
};
const SCENTS = [
  { num: '01', name: 'ABNOUS', ar: 'أبنوس', tint: '#8B6650', img: 'assets/label-01.png', photo: 'assets/scent-01.png',
    en: { line: 'Our dark one.', notes: 'Oud · saffron · incense' }, arT: { line: 'عطرنا الداكن.', notes: 'عود · زعفران · بخور' } },
  { num: '02', name: 'ASAL', ar: 'عسل', tint: '#CF9E5C', img: 'assets/label-02.png', photo: 'assets/scent-02.png',
    en: { line: 'Our warm one.', notes: 'Honey · tobacco, amber, vanilla' }, arT: { line: 'عطرنا الدافئ.', notes: 'عسل · تبغ، عنبر، فانيليا' } },
  { num: '03', name: 'ZAHR', ar: 'زهر', tint: '#E8DCB2', img: 'assets/label-03.png', photo: 'assets/scent-03.png',
    en: { line: 'Our light one.', notes: 'Orange blossom · neroli, woods' }, arT: { line: 'عطرنا الخفيف.', notes: 'زهر البرتقال · نيرولي، أخشاب' } },
  { num: '04', name: 'NAHRA', ar: 'نهرة', tint: '#B07E58', img: 'assets/label-04.png', photo: 'assets/scent-04.png', house: true,
    en: { line: 'The one that carries our name.', notes: 'Amber · smoke · river air' }, arT: { line: 'العطر الذي يحمل اسمنا.', notes: 'عنبر · دخان · نسيم النهر' } }
];
const ROMAN = ['I', 'II', 'III'];
const OFFS = ['0%', '30%', '12%'];

export { WA, IG, S, SCENTS, ROMAN, OFFS };
