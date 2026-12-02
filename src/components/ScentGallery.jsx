const stories = {
  "abnous": {
    "en": {
      "title": "Dark wood and saffron",
      "body": "The dry wood of ebony and oud gives Abnous its depth. Saffron brings warmth, with incense lending a smoky edge.",
      "caption": "Dark wood in a narrow beam of light",
      "scene": "beside pieces of wood in amber light"
    },
    "ar": {
      "title": "أخشاب داكنة وزعفران",
      "body": "يجمع أبنوس بين جفاف خشب الأبنوس وعمق العود. يضيف الزعفران دفئًا، ويترك البخور أثرًا دخانيًا.",
      "caption": "خشب داكن في حزمة ضوء دافئة",
      "scene": "بجوار قطع خشبية في ضوء دافئ"
    }
  },
  "asal": {
    "en": {
      "title": "Honey and tobacco",
      "body": "Honey gives Asal its golden sweetness. Tobacco brings a drier contrast, while amber and vanilla round out the accord.",
      "caption": "Honeycomb and tobacco leaf",
      "scene": "beside honeycomb and a tobacco leaf on linen"
    },
    "ar": {
      "title": "عسل وتبغ",
      "body": "للعسل حلاوة دافئة، يقابلها طابع التبغ الجاف. ويمنح العنبر والفانيليا عطر عسل نعومته.",
      "caption": "قرص عسل وورقة تبغ",
      "scene": "بجوار قرص عسل وورقة تبغ على قماش كتاني"
    }
  },
  "zahr": {
    "en": {
      "title": "Orange blossom and neroli",
      "body": "Orange blossom and neroli give Zahr its bright floral character. A soft woody note runs beneath the citrus.",
      "caption": "Orange blossom in morning light",
      "scene": "with a sliced orange and white blossoms on pale fabric"
    },
    "ar": {
      "title": "زهر البرتقال والنيرولي",
      "body": "يجمع زهر بين رقة زهر البرتقال وإشراقة النيرولي. وتحت نفحات الحمضيات تظهر لمسة خشبية ناعمة.",
      "caption": "زهر البرتقال في ضوء الصباح",
      "scene": "مع نصف برتقالة وأزهار بيضاء على قماش فاتح"
    }
  },
  "nahra": {
    "en": {
      "title": "Amber and smoke",
      "body": "Amber gives the house original its warmth. A quiet thread of smoke recalls stone holding the last heat of the day.",
      "caption": "Still water at dusk",
      "scene": "on a stone by still water at dusk"
    },
    "ar": {
      "title": "عنبر ودخان",
      "body": "يمنح العنبر عطر الدار الأصلي دفئه. وتذكّر لمسة الدخان الهادئة بحجر احتفظ بحرارة النهار حتى الغروب.",
      "caption": "مياه ساكنة عند الغروب",
      "scene": "على حجر بجوار مياه ساكنة عند الغروب"
    }
  }
};

export default function ScentGallery({ scent, ar }) {
  const story = stories[scent.slug][ar ? 'ar' : 'en'];
  const bottle = ar ? 'زجاجة ' + scent.ar : scent.name + ' bottle';
  return <section className="scent-gallery" aria-labelledby="gallery-title">
    <div className="scent-gallery__intro">
      <h2 className="display" id="gallery-title">{story.title}</h2>
      <p>{story.body}</p>
    </div>
    <div className="scent-gallery__photos">
      {['campaign', 'bottle'].map(view => {
        const campaign = view === 'campaign';
        const base = '/assets/gallery/' + scent.slug + '-' + view;
        const alt = campaign ? bottle + ' ' + story.scene : bottle;
        return <figure key={view}>
          <img width="960" height={campaign ? 1200 : 960} src={base + '-960.webp'} srcSet={base + '-480.webp 480w, ' + base + '-960.webp 960w'}
            sizes={campaign ? '(min-width: 820px) 48vw, 88vw' : '(min-width: 820px) 30vw, 72vw'}
            loading="lazy" decoding="async" alt={alt} />
          {campaign && <figcaption className="label">{story.caption}</figcaption>}
        </figure>;
      })}
    </div>
  </section>;
}
