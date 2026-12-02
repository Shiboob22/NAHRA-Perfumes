// Arabic is cursive: splitting into letters breaks joining, so chars fall back to words.
export const splitMode = (lang, kind) => (lang === 'ar' && kind === 'chars' ? 'words' : kind);
