import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import {
  BookIcon, CaretLeftIcon, CaretRightIcon, ChatCircleIcon, FileTextIcon, SparkleIcon,
  StarIcon, VideoIcon,
} from '@phosphor-icons/react/ssr';
import { Link } from '@/i18n/routing';
import { RESOURCES } from '@/features/resources/resources';
import { pageMetadata } from '@/i18n/metadata';

const langData: Record<string, {
    name: string; emoji: string; color: string; greeting: string;
    fact: string;
    resources: { icon: typeof BookIcon; title: string; desc: string; href: string }[];
    tips: string[];
}> = {
    es: {
        name: 'Español', emoji: '🇪🇸', color: '#c8102e', 
        greeting: '¡Hola! ¡Bienvenido al mundo del español!',
        fact: 'El español es el segundo idioma más hablado en el mundo con más de 534 millones de hablantes nativos.',
        resources: [
            { icon: ChatCircleIcon, title: 'Sala de chat en Español', desc: 'Habla con hablantes nativos en tiempo real', href: '/chat' },
            { icon: BookIcon, title: 'Libros de texto', desc: 'Desde A1 hasta C2', href: '/resources/textbooks' },
            { icon: VideoIcon, title: 'Videos de práctica', desc: 'Aprende viendo y escuchando', href: '/resources/videos' },
            { icon: FileTextIcon, title: 'Artículos', desc: 'Lee sobre la cultura hispana', href: '/resources/articles' },
        ],
        tips: [
            'Practica 20 minutos al día — la constancia es clave',
            'Ve series en español con subtítulos en español',
            'Busca un compañero de intercambio nativo',
            'Aprende las 1000 palabras más comunes primero',
        ],
    },
    en: {
        name: 'English', emoji: '🇬🇧', color: '#012169', 
        greeting: 'Hello! Welcome to the English learning journey!',
        fact: 'English is the world\'s most widely spoken language with over 1.1 billion speakers globally.',
        resources: [
            { icon: ChatCircleIcon, title: 'English Chat Room', desc: 'Talk with native speakers in real time', href: '/chat' },
            { icon: BookIcon, title: 'Textbooks', desc: 'From A1 to C2 levels', href: '/resources/textbooks' },
            { icon: VideoIcon, title: 'Practice Videos', desc: 'Learn by watching and listening', href: '/resources/videos' },
            { icon: FileTextIcon, title: 'Articles', desc: 'Read about English culture', href: '/resources/articles' },
        ],
        tips: [
            'Practice listening with podcasts daily',
            'Watch movies in English with English subtitles',
            'Focus on pronunciation from the beginning',
            'Join the English chat room and speak without fear',
        ],
    },
    pt: {
        name: 'Português', emoji: '🇧🇷', color: '#009c3b', 
        greeting: 'Olá! Bem-vindo ao mundo do português!',
        fact: 'O português é falado por mais de 234 milhões de pessoas em 9 países diferentes.',
        resources: [
            { icon: ChatCircleIcon, title: 'Sala de chat em Português', desc: 'Fale com falantes nativos em tempo real', href: '/chat' },
            { icon: BookIcon, title: 'Livros didáticos', desc: 'Do A1 ao C2', href: '/resources/textbooks' },
            { icon: VideoIcon, title: 'Vídeos de prática', desc: 'Aprenda vendo e ouvindo', href: '/resources/videos' },
            { icon: FileTextIcon, title: 'Artigos', desc: 'Leia sobre a cultura lusófona', href: '/resources/articles' },
        ],
        tips: [
            'Ouça músicas brasileiras ou portuguesas todo dia',
            'Assista séries em português no Netflix',
            'Pratique com falantes nativos no chat',
            'Aprenda o alfabeto fonético primeiro',
        ],
    },
};

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(langData).map(id => ({ id }));

export async function generateMetadata({ params }: PageProps<'/[locale]/languages/[id]'>) {
    const { id } = await params;
    if (!(id in langData)) notFound();
    return pageMetadata(id as 'es' | 'en' | 'pt', `/languages/${id}`)();
}

export default async function LanguagePage({ params }: PageProps<'/[locale]/languages/[id]'>) {
    const { id } = await params;
    const lang = langData[id];
    if (!lang) notFound();
    const t = await getTranslations('LanguagesPage');
    const books = RESOURCES.filter(r => r.type === 'textbooks' && r.lang === id);

    return (
        <div className="min-h-screen py-10 px-4" style={{ background: 'var(--bg)' }}>
            <div className="max-w-3xl mx-auto">

                {/* Back */}
                <Link href="/languages" className="inline-flex items-center gap-1.5 text-sm mb-6" style={{ color: 'var(--text2)' }}>
                    <CaretLeftIcon size={15} /> {t('intro.back')}
                </Link>

                {/* Hero */}
                <div className="rise rounded-3xl p-8 mb-6 text-center overflow-hidden relative"
                    style={{ background: '#6C4DE6' }}>
                    <div className="absolute inset-0 opacity-5" style={{ backgroundImage: `radial-gradient(circle at 30% 50%, ${lang.color} 0%, transparent 60%)` }} />
                    <div className="relative">
                        <span className="text-6xl mb-4 block text-white">{lang.emoji}</span>
                        <h1 className="text-3xl font-bold mb-2" style={{ color: '#ffffff' }}>{lang.greeting}</h1>
                        <p className="text-sm max-w-lg mx-auto" style={{ color: '#ffffff' }}>{lang.fact}</p>
                    </div>
                </div>

                {/* Quick actions */}
                <div className="rise grid grid-cols-2 gap-3 mb-6">
                    <Link href="/chat">
                        <div className="p-4 rounded-2xl flex items-center gap-3 transition-transform hover:-translate-y-0.5"
                            style={{ background: 'var(--primary)', color: '#fff' }}>
                            <ChatCircleIcon size={20} />
                            <div>
                                <p className="font-semibold text-sm">{t('intro.chat')}</p>
                                <p className="text-xs opacity-80">{t('intro.room', { language: lang.name })}</p>
                            </div>
                            <CaretRightIcon size={16} className="ml-auto" />
                        </div>
                    </Link>
                    <Link href="/resources">
                        <div className="p-4 rounded-2xl flex items-center gap-3 transition-transform hover:-translate-y-0.5"
                            style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }}>
                            <BookIcon size={20} style={{ color: 'var(--primary-text)' }} />
                            <div>
                                <p className="font-semibold text-sm">{t('intro.resources')}</p>
                                <p className="text-xs" style={{ color: 'var(--text3)' }}>{t('intro.resourcesDesc')}</p>
                            </div>
                            <CaretRightIcon size={16} className="ml-auto" style={{ color: 'var(--text3)' }} />
                        </div>
                    </Link>
                </div>

                {/* Podemos empezar por... */}
                <div className="rise mb-6">
                    <div className="flex items-center gap-2 mb-3">
                        <SparkleIcon size={18} style={{ color: 'var(--primary-text)' }} />
                        <h2 className="font-bold text-lg" style={{ color: 'var(--text)' }}>{t('intro.start')}</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {lang.resources.map((r, i) => (
                            <Link key={i} href={r.href}>
                                <div className="flex items-center gap-3 p-4 rounded-2xl transition-transform hover:-translate-y-0.5"
                                    style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'var(--primary-light)' }}>
                                        <r.icon size={18} style={{ color: 'var(--primary-text)' }} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{r.title}</p>
                                        <p className="text-xs" style={{ color: 'var(--text3)' }}>{r.desc}</p>
                                    </div>
                                    <CaretRightIcon size={14} className="ml-auto" style={{ color: 'var(--text3)' }} />
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Libros sugeridos */}
                <div className="rise mb-6">
                    <h2 className="font-bold text-lg mb-3 flex items-center gap-2" style={{ color: 'var(--text)' }}>
                        <BookIcon size={18} style={{ color: 'var(--primary-text)' }} /> {t('intro.books')}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {books.map(b => (
                            <a key={b.url} href={b.url} target="_blank" rel="noopener noreferrer">
                                <div className="p-4 rounded-xl flex items-center justify-between transition-all cursor-pointer"
                                    style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                                    <div>
                                        <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{b.title}</p>
                                    </div>
                                    <CaretRightIcon size={14} style={{ color: 'var(--text3)' }} />
                                </div>
                            </a>
                        ))}
                    </div>
                </div>

                {/* Tips */}
                <div className="rise p-5 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                    <h2 className="font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--text)' }}>
                        <StarIcon size={16} style={{ color: '#f59e0b' }} /> {t('intro.tips', { language: lang.name })}
                    </h2>
                    <ul className="space-y-2.5">
                        {lang.tips.map((tip, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-sm" style={{ color: 'var(--text2)' }}>
                                <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5" style={{ background: 'var(--primary-light)', color: 'var(--primary-text)' }}>{i + 1}</span>
                                {tip}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}
