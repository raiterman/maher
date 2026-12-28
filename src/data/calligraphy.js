// One phrase per page. `stem|rest` marks where the pen stretches the letter (kashida).
export const PHRASES = {
  home: {
    text: 'الحم|د لله',
    label: 'الحمد لله',
    note: {
      ar: 'ألا بذكر الله تطمئن القلوب',
      tr: 'Kalpler ancak Allah’ı anmakla huzur bulur.',
      en: 'In the remembrance of Allah do hearts find rest.',
      de: 'Im Gedenken Allahs finden die Herzen Ruhe.',
    },
  },
  bio: { text: 'رب زدني عل|ما', label: 'رب زدني علما' },
  events: { text: 'إن ش|اء الله', label: 'إن شاء الله' },
  media: { text: 'نور على ن|ور', label: 'نور على نور' },
  contact: { text: 'الس|لام عليكم', label: 'السلام عليكم' },
};

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

export function localizeDigits(value, lang) {
  return lang === 'ar' ? String(value).replace(/\d/g, (d) => ARABIC_DIGITS[d]) : String(value);
}
