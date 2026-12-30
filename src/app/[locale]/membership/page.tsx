import { notFound } from 'next/navigation';
import { SHOW_PLANS } from '@/lib/constants/routes';
import { CaretRightIcon, CheckIcon, LightningIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { pageMetadata } from '@/i18n/metadata';
import { Link } from '@/i18n/routing';
import PageHeader from '@/components/page-header';

export const generateMetadata = pageMetadata('membership', '/membership');

export default function MembershipPage() {
    if (!SHOW_PLANS) notFound();
    const t = useTranslations('MembershipPage');

    const plans = [
        {
            id: 'basic', name: t('basicPlan'), price: t('free_price'), period: '',
            features: [t('basicFeature1'), t('basicFeature2'), t('basicFeature3'), t('basicFeature4'), t('basicFeature5')],
            highlighted: false, cta: t('free_cta'),
        },
        {
            id: 'pro', name: t('proPlan'), price: '$2.99', period: t('period'),
            features: [t('proFeature1'), t('proFeature2')],
            highlighted: true, cta: t('pro_cta'),
        },
        {
            id: 'premium', name: t('premiumPlan'), price: '$9.99', period: t('period'),
            features: [t('premiumFeature1'), t('premiumFeature2')],
            highlighted: false, cta: t('premium_cta'),
        },
    ];

    return (
        <div className="min-h-screen py-14 px-4" style={{ background: 'var(--bg)' }}>
            <div className="max-w-5xl mx-auto">
                <PageHeader image="membership" title={t('title')} subtitle={t('subtitle')} />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
                    {plans.map((plan, i) => (
                        <div key={i}
                            className={`rise rounded-2xl overflow-hidden`}
                            style={{
                                background: 'var(--surface)',
                                border: `1px solid ${plan.highlighted ? 'var(--primary)' : 'var(--border)'}`,
                                transform: plan.highlighted ? 'scale(1.03)' : 'scale(1)',
                                boxShadow: plan.highlighted ? '0 8px 32px rgba(108,77,230,0.2)' : 'none',
                            }}>
                            {plan.highlighted && (
                                <div className="flex items-center justify-center gap-1.5 py-2 text-xs font-bold text-white" style={{ background: 'var(--primary)' }}>
                                    <LightningIcon size={12} /> {t('popular')}
                                </div>
                            )}
                            <div className="p-6">
                                <h2 className="text-lg font-bold mb-1" style={{ color: 'var(--text)' }}>{plan.name}</h2>
                                <div className="flex items-baseline gap-1 mb-5">
                                    <span className="text-4xl font-bold" style={{ color: plan.highlighted ? 'var(--primary-text)' : 'var(--text)' }}>{plan.price}</span>
                                    {plan.period && <span className="text-sm" style={{ color: 'var(--text3)' }}>{plan.period}</span>}
                                </div>
                                <ul className="space-y-3 mb-6">
                                    {plan.features.map((f, j) => (
                                        <li key={j} className="flex items-start gap-2.5 text-sm" style={{ color: 'var(--text2)' }}>
                                            <CheckIcon size={15} className="flex-shrink-0 mt-0.5" style={{ color: 'var(--primary-text)' }} />
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                                <Link
                                    href={plan.id === 'basic' ? '/register' : `/checkout?plan=${plan.id}`}
                                    className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-1 border ${plan.highlighted
                                        ? 'border-transparent text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)]'
                                        : 'border-[var(--border)] text-[var(--text)] bg-[var(--surface2)] hover:bg-[var(--surface3)]'}`}>
                                    {plan.cta}
                                    {plan.id !== 'basic' && <CaretRightIcon size={14} />}
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>

                <p
                    className="rise text-center text-xs mt-8" style={{ color: 'var(--text3)' }}>
                    {t('footer')} <Link href="/terms" style={{ color: 'var(--primary-text)' }}>{t('terms')}</Link>.
                </p>
            </div>
        </div>
    );
}
