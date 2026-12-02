export const SCENTS = [
  { num: '01', slug: 'abnous', name: 'ABNOUS', ar: 'أبنوس', tint: '#8B6650', img: 'assets/label-01.png', photo: 'assets/scent-01.png',
    en: { descriptor: 'Dry woods', campaignAlt: 'Abnous beside dark wood in a narrow beam of amber light', line: 'Dry ebony and oud, warmed by saffron and incense.', notes: 'Ebony · oud, saffron, incense' }, arT: { descriptor: 'أخشاب جافة', campaignAlt: 'زجاجة أبنوس بجوار قطع خشب داكنة في ضوء كهرماني', line: 'خشب الأبنوس والعود يدفئهما الزعفران والبخور.', notes: 'أبنوس · عود، زعفران، بخور' } },
  { num: '02', slug: 'asal', name: 'ASAL', ar: 'عسل', tint: '#CF9E5C', img: 'assets/label-02.png', photo: 'assets/scent-02.png',
    en: { descriptor: 'Honey & tobacco', campaignAlt: 'Asal beside honeycomb and a tobacco leaf on linen', line: 'Golden honey meets dry tobacco leaf.', notes: 'Honey · tobacco, amber, vanilla' }, arT: { descriptor: 'عسل وتبغ', campaignAlt: 'زجاجة عسل بجوار قرص عسل وورقة تبغ على الكتّان', line: 'حلاوة العسل تقابلها نفحة تبغ جافة.', notes: 'عسل · تبغ، عنبر، فانيليا' } },
  { num: '03', slug: 'zahr', name: 'ZAHR', ar: 'زهر', tint: '#E8DCB2', img: 'assets/label-03.png', photo: 'assets/scent-03.png',
    en: { descriptor: 'Orange blossom', campaignAlt: 'Zahr with orange blossom and sliced citrus on pale linen', line: 'Orange blossom and neroli over soft woods.', notes: 'Orange blossom · neroli, woods' }, arT: { descriptor: 'زهر البرتقال', campaignAlt: 'زجاجة زهر بجوار زهر البرتقال وشريحة برتقال على كتّان فاتح', line: 'زهر البرتقال والنيرولي فوق نفحات خشبية ناعمة.', notes: 'زهر البرتقال · نيرولي، أخشاب' } },
  { num: '04', slug: 'nahra', name: 'NAHRA', ar: 'نهرة', tint: '#B07E58', img: 'assets/label-04.png', photo: 'assets/scent-04.png', house: true,
    en: { descriptor: 'Amber & smoke', campaignAlt: 'No. 04 NAHRA on a stone by still water at dusk', line: 'The one that carries our name.', notes: 'Amber, smoke' }, arT: { descriptor: 'عنبر ودخان', campaignAlt: 'زجاجة نهرة رقم ٠٤ على حجر بجوار الماء عند الغروب', line: 'العطر الذي يحمل اسمنا.', notes: 'عنبر، دخان' } }
];

export const scentPath = scent => '/scents/' + scent.slug;
export function bottleAlt(scent, ar) {
  return ar ? `زجاجة عطر ${scent.ar} رقم ${scent.num} على حجر جيري` : `No. ${scent.num} ${scent.name} bottle on limestone`;
}
