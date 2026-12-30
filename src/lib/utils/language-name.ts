/** The name of a language inside a sentence: only English keeps the capital letter. */
export const languageInSentence = (name: string, locale: string) => (locale === 'en' ? name : name.toLocaleLowerCase(locale))
