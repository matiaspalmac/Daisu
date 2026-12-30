export type ResourceType = 'textbooks' | 'videos' | 'articles' | 'links';
export type ResourceLang = 'es' | 'en' | 'pt';

/** Real, free-to-open sites only. No `lang` means it covers several languages. */
export const RESOURCES: { type: ResourceType; title: string; url: string; lang?: ResourceLang }[] = [
  { type: 'textbooks', title: 'Lingolia Español', url: 'https://espanol.lingolia.com/es/', lang: 'es' },
  { type: 'textbooks', title: 'Spanish Proficiency Exercises', url: 'https://www.laits.utexas.edu/spe/', lang: 'es' },
  { type: 'textbooks', title: 'English Grammar Today', url: 'https://dictionary.cambridge.org/grammar/british-grammar/', lang: 'en' },
  { type: 'textbooks', title: 'Lingolia English', url: 'https://english.lingolia.com/en/', lang: 'en' },
  { type: 'textbooks', title: 'Português para principiantes', url: 'https://wisc.pb.unizin.org/portuguese/', lang: 'pt' },
  { type: 'textbooks', title: 'ClicaBrasil', url: 'https://utexas.pressbooks.pub/clicabrasil/', lang: 'pt' },
  { type: 'videos', title: 'Dreaming Spanish', url: 'https://www.youtube.com/@DreamingSpanish', lang: 'es' },
  { type: 'videos', title: 'Easy Spanish', url: 'https://www.youtube.com/@EasySpanish', lang: 'es' },
  { type: 'videos', title: 'Español con Juan', url: 'https://www.youtube.com/@EspanolconJuan', lang: 'es' },
  { type: 'videos', title: 'BBC Learning English', url: 'https://www.youtube.com/@bbclearningenglish', lang: 'en' },
  { type: 'videos', title: "Rachel's English", url: 'https://www.youtube.com/@rachelsenglish', lang: 'en' },
  { type: 'videos', title: 'Speaking Brazilian', url: 'https://www.youtube.com/@SpeakingBrazilian', lang: 'pt' },
  { type: 'articles', title: 'Lecturas paso a paso', url: 'https://cvc.cervantes.es/aula/lecturas/', lang: 'es' },
  { type: 'articles', title: 'FundéuRAE', url: 'https://www.fundeu.es/', lang: 'es' },
  { type: 'articles', title: 'BBC Mundo', url: 'https://www.bbc.com/mundo', lang: 'es' },
  { type: 'articles', title: 'News in Levels', url: 'https://www.newsinlevels.com/', lang: 'en' },
  { type: 'articles', title: 'BBC Brasil', url: 'https://www.bbc.com/portuguese', lang: 'pt' },
  { type: 'articles', title: 'Ciberdúvidas da Língua Portuguesa', url: 'https://ciberduvidas.iscte-iul.pt/', lang: 'pt' },
  { type: 'links', title: 'Anki', url: 'https://apps.ankiweb.net/' },
  { type: 'links', title: 'Forvo', url: 'https://forvo.com/' },
  { type: 'links', title: 'Duolingo', url: 'https://www.duolingo.com/' },
  { type: 'links', title: 'italki', url: 'https://www.italki.com/' },
  { type: 'links', title: 'Tandem', url: 'https://tandem.net/' },
  { type: 'links', title: 'BBC Learning English', url: 'https://www.bbc.co.uk/learningenglish', lang: 'en' },
  { type: 'links', title: 'Conjuguemos', url: 'https://conjuguemos.com/' },
];
