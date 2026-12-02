export const SCENTS = [
  { num: '01', slug: 'abnous', name: 'ABNOUS', ar: 'أبنوس', tint: '#8B6650', img: 'assets/label-01.png', photo: 'assets/scent-01.png',
    en: { line: 'Our dark one.', notes: 'Ebony · oud, saffron, incense' }, arT: { line: 'عطرنا الداكن.', notes: 'أبنوس · عود، زعفران، بخور' } },
  { num: '02', slug: 'asal', name: 'ASAL', ar: 'عسل', tint: '#CF9E5C', img: 'assets/label-02.png', photo: 'assets/scent-02.png',
    en: { line: 'Our warm one.', notes: 'Honey · tobacco, amber, vanilla' }, arT: { line: 'عطرنا الدافئ.', notes: 'عسل · تبغ، عنبر، فانيليا' } },
  { num: '03', slug: 'zahr', name: 'ZAHR', ar: 'زهر', tint: '#E8DCB2', img: 'assets/label-03.png', photo: 'assets/scent-03.png',
    en: { line: 'Our light one.', notes: 'Orange blossom · neroli, woods' }, arT: { line: 'عطرنا الخفيف.', notes: 'زهر البرتقال · نيرولي، أخشاب' } },
  { num: '04', slug: 'nahra', name: 'NAHRA', ar: 'نهرة', tint: '#B07E58', img: 'assets/label-04.png', photo: 'assets/scent-04.png', house: true,
    en: { line: 'The one that carries our name.', notes: 'Amber, smoke' }, arT: { line: 'العطر الذي يحمل اسمنا.', notes: 'عنبر، دخان' } }
];

export const scentPath = scent => '/scents/' + scent.slug;
export function bottleAlt(scent, ar) {
  return ar ? `زجاجة عطر ${scent.ar} رقم ${scent.num} على حجر جيري` : `No. ${scent.num} ${scent.name} bottle on limestone`;
}
