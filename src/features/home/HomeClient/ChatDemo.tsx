'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/routing';

const pop = (i: number) => ({
  initial: { opacity: 0, y: 24, scale: 0.9 },
  whileInView: { opacity: 1, y: 0, scale: 1 },
  viewport: { once: true, amount: 0.8 },
  transition: { delay: 0.3 + i * 0.7, type: 'spring' as const, stiffness: 200, damping: 18 },
});

export default function ChatDemo() {
  const t = useTranslations('HomePage.demo');

  return (
    <section className="px-4 py-20 sm:py-28 bg-[#130F54] text-white overflow-hidden">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
        <div>
          <h2 className="text-4xl sm:text-6xl font-extrabold leading-[0.95] mb-6">{t('title')}</h2>
          <p className="text-lg text-[#D9D3FF] max-w-md mb-8">{t('text')}</p>
          <Link href="/chat" className="inline-block px-7 py-4 rounded-2xl font-bold text-[#130F54] bg-[#FFC531] hover:-translate-y-1 transition-transform">{t('cta')}</Link>
          <Image src="/brand/corrections.webp" alt="" width={900} height={423} className="w-full max-w-md h-auto mt-10" />
        </div>

        <div className="space-y-4 text-lg font-medium">
          <motion.p {...pop(0)} className="w-fit max-w-[85%] px-6 py-4 rounded-3xl rounded-bl-md bg-white text-[#130F54]">Hi! What did you do yesterday? 👋</motion.p>
          <motion.p {...pop(1)} className="w-fit max-w-[85%] ml-auto px-6 py-4 rounded-3xl rounded-br-md bg-[#6C4DE6]">Yesterday I go to the beach 🏖️</motion.p>
          <motion.div {...pop(2)} className="w-fit max-w-[85%] ml-auto px-6 py-4 rounded-3xl bg-[#A7E8C4] text-[#130F54]">
            <p className="text-sm mb-1">{t('corrected')}</p>
            <p>Yesterday I <del className="decoration-[#D92020] decoration-2">go</del> <ins className="no-underline font-extrabold">went</ins> to the beach</p>
          </motion.div>
          <motion.p {...pop(3)} className="w-fit max-w-[85%] ml-auto px-6 py-4 rounded-3xl rounded-br-md bg-[#6C4DE6]">Went! Thank you 🙌</motion.p>
        </div>
      </div>
    </section>
  );
}
