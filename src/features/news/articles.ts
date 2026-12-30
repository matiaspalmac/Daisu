import type { Locale } from 'next-intl';
import type { Language } from '@/components/ui/flag';

type Text = Record<Locale, string>;

interface License { name: string | Text; url: string }

export interface Article {
  /** Its address: /news/<slug> */
  slug: string;
  /** YYYY-MM-DD */
  date: string;
  /** In public/media/news, 3:2 */
  image: { src: string; alt: Text };
  /** The one shown when the page is shared, 1200x630 */
  shareImage: string;
  title: Text;
  /** For search engines: at most 160 characters */
  description: Text;
  summary: Text;
  /** Paragraphs separated by an empty line. Without it the page only has the summary. */
  body?: Text;
  /** The phrase in the language it teaches and in the others */
  learn: { lang: Language; phrase: Text };
  /** `transcript` is word for word what is heard */
  audio?: { src: string; lang: Language; transcript: string };
  sources: {
    outlet: string;
    author?: string;
    translator?: string;
    title: string;
    date: string;
    url: string;
    license: License;
    /** `summary`: our own words, the only choice when the license forbids changes (ND) */
    change: 'summary' | 'adapted' | 'translated';
  }[];
  /** Of our own text, when a source asks for the same one (SA) */
  license?: License;
}

/** News from other media, newest first. test/articles.test.ts checks the rules of the licenses. */
export const ARTICLES: Article[] = [{
  slug: 'house-o-home',
  date: '2026-12-30',
  image: {
    src: '/media/news/house-home.webp',
    alt: {
      es: 'Una persona con una llave y una caja mira extrañada una casa, y otra descansa feliz en un sillón con una manta.',
      en: 'One person holding a key and a box looks puzzled at a house, while another relaxes happily in an armchair with a blanket.',
      'pt-BR': 'Uma pessoa com uma chave e uma caixa olha confusa para uma casa, e outra descansa feliz numa poltrona com uma manta.',
    },
  },
  shareImage: '/media/news/og-house-home.jpg',
  title: {
    es: '«Vivienda» es la palabra del año. ¿Y en inglés, house o home?',
    en: 'Spanish picked “vivienda” as its word of the year. Is that house or home?',
    'pt-BR': '“Vivienda” é a palavra do ano em espanhol. E em inglês, house ou home?',
  },
  description: {
    es: '«Vivienda» es la palabra del año 2026 en español. En inglés la idea se reparte entre house y home: mira cuándo se usa cada una.',
    en: '“Vivienda” is Spanish\'s 2026 word of the year. English splits the idea into house and home: see when to use each one.',
    'pt-BR': '“Vivienda” é a palavra do ano de 2026 em espanhol. O inglês divide a ideia entre house e home: veja quando usar cada uma.',
  },
  summary: {
    es: 'FundéuRAE eligió «vivienda» como palabra del año 2026, por lo difícil que se ha vuelto encontrar una. El inglés reparte la idea en dos: «house» es el edificio y «home» es el lugar al que sientes que perteneces, aunque sea una habitación diminuta. Por eso se dice «go home» y nunca «go house».',
    en: 'FundéuRAE chose “vivienda” (housing) as its 2026 word of the year, because finding a place to live has become so hard. English splits the idea in two: a house is the building, and home is where you feel you belong, even if it\'s a tiny room. That\'s why you go home, but never “go house”.',
    'pt-BR': 'A FundéuRAE escolheu “vivienda” (moradia) como palavra do ano de 2026, porque ficou muito difícil encontrar uma. O inglês divide a ideia em duas: “house” é a construção e “home” é o lugar onde você se sente em casa, mesmo que seja um quartinho. Por isso se diz “go home”, e nunca “go house”.',
  },
  learn: {
    lang: 'en',
    phrase: {
      es: 'Me voy a casa.',
      en: 'I\'m going home.',
      'pt-BR': 'Vou pra casa.',
    },
  },
  audio: {
    src: '/media/news/house-home.mp3',
    lang: 'en',
    transcript: 'House or home? A house is a building. A home is wherever you feel you belong. It can be an apartment, a boat, or a tiny room. So you can go home, but you can\'t “go house”. Now you try: I\'m tired. I\'m going home.',
  },
  sources: [{
    outlet: 'FundéuRAE',
    title: 'vivienda, palabra del año 2026 de la FundéuRAE',
    date: '2026-12-17',
    url: 'https://www.fundeu.es/recomendacion/vivienda-palabra-del-ano-2026-de-la-fundeurae/',
    license: {
      name: 'CC BY-SA 3.0',
      url: 'https://creativecommons.org/licenses/by-sa/3.0/',
    },
    change: 'adapted',
  }, {
    outlet: 'VOA Learning English',
    author: 'Alice Bryant',
    title: 'House or Home - Which Is It?',
    date: '2019-01-25',
    url: 'https://learningenglish.voanews.com/a/house-or-home-/4757822.html',
    license: {
      name: {
        es: 'Dominio público',
        en: 'Public domain',
        'pt-BR': 'Domínio público',
      },
      url: 'https://learningenglish.voanews.com/p/6861.html',
    },
    change: 'adapted',
  }],
  license: {
    name: 'CC BY-SA 3.0',
    url: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
}, {
  slug: 'x-tudo',
  date: '2026-12-30',
  image: {
    src: '/media/news/x-tudo.webp',
    alt: {
      es: 'Un cocinero sirve orgulloso una hamburguesa gigante y otra persona la mira con la boca abierta.',
      en: 'A cook proudly serves a gigantic burger while another person stares at it open-mouthed.',
      'pt-BR': 'Um cozinheiro serve orgulhoso um hambúrguer gigante e outra pessoa olha de boca aberta.',
    },
  },
  shareImage: '/media/news/og-x-tudo.jpg',
  title: {
    es: '¿Qué es un «x-tudo»? La hamburguesa que enseña portugués',
    en: 'What\'s an “x-tudo”? The burger that teaches you Portuguese',
    'pt-BR': 'X-tudo: quando o “cheese” deixou de ser queijo',
  },
  description: {
    es: '¿Por qué en Brasil una hamburguesa con todo se llama «x-tudo»? La respuesta está en cómo suena «cheese». Aprende a pedirla en portugués.',
    en: 'Why is a burger with everything called an “x-tudo” in Brazil? It\'s all in how “cheese” sounds. Learn to order one in Portuguese.',
    'pt-BR': 'Por que x-tudo começa com x? O “cheese” do inglês virou “xis” na lanchonete. Entenda a história e aprenda a pedir em três idiomas.',
  },
  summary: {
    es: 'En los bares de Brasil, el «cheese» de «cheeseburger» ya casi no significa queso: sirve para nombrar cualquier sándwich a la plancha. Lo cuentan dos lingüistas en el Jornal da USP. De ahí salen x-bacon, x-frango y x-tudo, que lleva de todo. La letra x se llama «xis» en portugués, y suena casi como «cheese».',
    en: 'At snack bars in Brazil, the “cheese” in cheeseburger hardly means cheese any more: it\'s a label for any hot grilled sandwich. Two linguists explain it in Jornal da USP. That\'s how you get x-bacon, x-frango (chicken) and x-tudo, with everything on it. In Portuguese the letter x is called “xis”, which sounds a lot like “cheese”.',
    'pt-BR': 'Na lanchonete, “cheese” já quase não quer dizer queijo: virou um jeito de dar nome a qualquer sanduíche de chapa. Quem explica são dois linguistas no Jornal da USP. É daí que vêm x-bacon, x-frango e o x-tudo. E a letra x, o “xis”, soa quase como “cheese”.',
  },
  learn: {
    lang: 'pt',
    phrase: {
      es: '¿Me das una hamburguesa con todo, por favor?',
      en: 'Can I get a burger with everything, please?',
      'pt-BR': 'Me vê um x-tudo, por favor?',
    },
  },
  audio: {
    src: '/media/news/x-tudo.mp3',
    lang: 'pt',
    transcript: 'No Brasil, o “cheese” do cheeseburger virou “xis”. Tem xis-salada, xis-bacon, xis-frango... e o famoso xis-tudo, que vem com tudo mesmo! Agora é a sua vez de pedir: Oi! Me vê um xis-tudo, por favor?',
  },
  sources: [{
    outlet: 'Jornal da USP',
    author: 'Marcelo Módolo, Henrique Braga',
    title: 'Sintaxe na chapa quente: “cheese”, “egg” e a gramática do balcão',
    date: '2026-04-27',
    url: 'https://jornal.usp.br/artigos/sintaxe-na-chapa-quente-cheese-egg-e-a-gramatica-do-balcao/',
    license: {
      name: {
        es: 'Reproducción libre citando al medio y a la autoría',
        en: 'Free to republish with credit to the outlet and the authors',
        'pt-BR': 'Reprodução livre com crédito ao veículo e à autoria',
      },
      url: 'https://jornal.usp.br/',
    },
    change: 'summary',
  }],
}, {
  slug: 'irlandes-de-fiesta',
  date: '2026-12-30',
  image: {
    src: '/media/news/irlandes.webp',
    alt: {
      es: 'Una persona con auriculares pincha música mientras otras dos bailan y charlan junto a un micrófono.',
      en: 'A person wearing headphones plays music while two others dance and chat next to a microphone.',
      'pt-BR': 'Uma pessoa com fones de ouvido toca música enquanto outras duas dançam e conversam ao lado de um microfone.',
    },
  },
  shareImage: '/media/news/og-irlandes.jpg',
  title: {
    es: 'Sacar un idioma de clase y llevarlo de fiesta',
    en: 'Taking a language out of the classroom and into the party',
    'pt-BR': 'Tirar um idioma da sala de aula e levar pra festa',
  },
  description: {
    es: 'Fiestas de tecno, un pódcast y TikTok, casi siempre en irlandés: así saca Cúán de Búrca un idioma del aula para vivir en él.',
    en: 'Techno nights, a podcast and TikTok, almost always in Irish: how Cúán de Búrca takes a language out of the classroom.',
    'pt-BR': 'Festas de techno, podcast e TikTok, quase sempre em irlandês: assim Cúán de Búrca tira um idioma da sala de aula.',
  },
  summary: {
    es: 'Cúán de Búrca organiza fiestas de tecno, copresenta un pódcast sobre folclore y cuenta su día a día en TikTok, casi siempre en irlandés. Quiere sacar el idioma del aula y mostrar que se puede vivir en él. En el censo de 2022, casi 1,9 millones de personas dijeron que sabían hablarlo.',
    en: 'Cúán de Búrca runs techno nights, co-hosts a folklore podcast and shares his everyday life on TikTok, almost always in Irish. He wants to take the language out of the classroom and show that you can live in it. In the 2022 census, almost 1.9 million people said they could speak it.',
    'pt-BR': 'Cúán de Búrca organiza festas de techno, coapresenta um podcast sobre folclore e mostra o dia a dia no TikTok, quase sempre em irlandês. Ele quer tirar o idioma da sala de aula e mostrar que dá para viver nele. No censo de 2022, quase 1,9 milhão de pessoas disseram que sabiam falar irlandês.',
  },
  learn: {
    lang: 'es',
    phrase: {
      es: '¿Qué haces en el idioma que aprendes?',
      en: 'What do you do in the language you\'re learning?',
      'pt-BR': 'O que você faz no idioma que está aprendendo?',
    },
  },
  audio: {
    src: '/media/news/irlandes.mp3',
    lang: 'es',
    transcript: '¿Un idioma se aprende solo en clase? En Irlanda, un músico lo saca de fiesta: organiza noches de tecno, presenta un pódcast y sube vídeos de su día a día, todo en irlandés. Su idea es sencilla: un idioma vive cuando lo usas para vivir. ¿Y tú, qué haces en el idioma que aprendes?',
  },
  sources: [{
    outlet: 'Global Voices',
    author: 'Eduardo Avila',
    translator: 'Daiana Cristóbal',
    title: 'De las fiestas de música tecno a los pódcasts: Iniciativas del polifacético Cúán de Búrca para revitalizar el irlandés',
    date: '2026-12-19',
    url: 'https://es.globalvoices.org/2026/12/19/de-las-fiestas-de-musica-tecno-a-los-podcasts-las-iniciativas-del-polifacetico-cuan-de-burca-para-revitalizar-el-irlandes/',
    license: {
      name: 'CC BY 3.0',
      url: 'https://creativecommons.org/licenses/by/3.0/',
    },
    change: 'adapted',
  }],
}, {
  slug: 'miedo-a-equivocarse',
  date: '2026-12-30',
  image: {
    src: '/media/news/errores.webp',
    alt: {
      es: 'Una persona se ríe de su propio error y dos amigos se ríen con ella, con una taza apoyada en un libro de gramática.',
      en: 'A person laughs at their own mistake and two friends laugh along, with a mug resting on a grammar book.',
      'pt-BR': 'Uma pessoa ri do próprio erro e dois amigos riem junto, com uma caneca apoiada num livro de gramática.',
    },
  },
  shareImage: '/media/news/og-errores.jpg',
  title: {
    es: '¿Te da vergüenza equivocarte? No esperes a hablar perfecto',
    en: 'Embarrassed about mistakes? Don\'t wait until you\'re perfect',
    'pt-BR': 'Tem vergonha de errar? Não espere falar perfeito',
  },
  description: {
    es: 'Equivocarse no es un drama y no hace falta esperar a tener nivel para hablar. Dos mitos sobre aprender idiomas que conviene olvidar.',
    en: 'Mistakes are no big deal, and you don\'t have to reach a level before you speak. Two language-learning myths worth forgetting.',
    'pt-BR': 'Errar não é um drama, e ninguém precisa esperar ter nível para falar. Dois mitos sobre aprender idiomas que vale esquecer.',
  },
  summary: {
    es: 'Dos profesoras de la Universidad de Sheffield desmontan cinco mitos sobre aprender idiomas. Los dos que más nos gustan: los errores no son un drama, porque también los cometemos en nuestra propia lengua y nos entienden; y no hace falta aprender a solas ni esperar a tener nivel para hablar con otros.',
    en: 'Two lecturers at the University of Sheffield take apart five myths about learning languages. Our two favourites: mistakes are no big deal, because we make them in our own language too and people still understand; and you don\'t have to learn alone or reach a certain level before talking to others.',
    'pt-BR': 'Duas professoras da Universidade de Sheffield derrubam cinco mitos sobre aprender idiomas. Os dois de que mais gostamos: errar não é um drama, porque a gente também erra na própria língua e todo mundo entende; e ninguém precisa aprender sozinho nem esperar ter nível para conversar.',
  },
  learn: {
    lang: 'en',
    phrase: {
      es: 'Equivócate, ríete y vuelve a intentarlo.',
      en: 'Get it wrong, laugh, and try again.',
      'pt-BR': 'Erre, dê risada e tente de novo.',
    },
  },
  audio: {
    src: '/media/news/errores.mp3',
    lang: 'en',
    transcript: 'Afraid of making mistakes? Here\'s some good news: everyone makes them, even in their own language, and people still understand. So don\'t wait until you\'re ready. Find someone to talk to, get it wrong, laugh, and try again.',
  },
  sources: [{
    outlet: 'The Conversation',
    author: 'Abigail Parrish, Jessica Mary Bradley',
    title: 'Five myths about learning a new language – busted',
    date: '2025-12-29',
    url: 'https://theconversation.com/five-myths-about-learning-a-new-language-busted-266946',
    license: {
      name: 'CC BY-ND 4.0',
      url: 'https://creativecommons.org/licenses/by-nd/4.0/',
    },
    change: 'summary',
  }],
}];
