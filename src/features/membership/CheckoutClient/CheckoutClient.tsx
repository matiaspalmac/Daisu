"use client";

import { CaretLeftIcon, CheckIcon, CreditCardIcon, LightningIcon } from '@phosphor-icons/react';
import { Link } from '@/i18n/routing';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

const PLANS = {
    pro: { price: '$2.99', color: '#6C4DE6', features: ['f0', 'f1'] },
    premium: { price: '$9.99', color: '#F56200', features: ['f0', 'f1'] },
};

// No payment form until a payment provider confirms charges: never ask for card data here
export default function CheckoutClient() {
    const t = useTranslations('CheckoutPage');
    const planId = useSearchParams().get('plan') === 'premium' ? 'premium' : 'pro';
    const plan = PLANS[planId];

    return (
        <div className="min-h-screen py-12 px-4" style={{ background: 'var(--bg)' }}>
            <div className="max-w-4xl mx-auto">
                <Link href="/membership" className="inline-flex items-center gap-1.5 text-sm mb-6" style={{ color: 'var(--text2)' }}>
                    <CaretLeftIcon size={15} /> {t('backToPlans')}
                </Link>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                        <h2 className="font-bold text-lg mb-4" style={{ color: 'var(--text)' }}>{t('orderSummary')}</h2>
                        <div className="flex items-center gap-3 p-4 rounded-xl mb-4" style={{ background: 'var(--surface2)' }}>
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${plan.color}20` }}>
                                <LightningIcon size={20} style={{ color: plan.color }} />
                            </div>
                            <div className="flex-1">
                                <p className="font-semibold" style={{ color: 'var(--text)' }}>Daisu {t(`plans.${planId}.name`)}</p>
                                <p className="text-xs" style={{ color: 'var(--text3)' }}>{t('subscription')}</p>
                            </div>
                            <span className="font-bold text-lg" style={{ color: plan.color }}>{plan.price}</span>
                        </div>
                        <ul className="space-y-2.5">
                            {plan.features.map(f => (
                                <li key={f} className="flex items-center gap-2 text-sm" style={{ color: 'var(--text2)' }}>
                                    <CheckIcon size={14} style={{ color: plan.color }} /> {t(`plans.${planId}.features.${f}` as 'plans.pro.features.f0')}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="p-6 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                        <CreditCardIcon size={24} className="mb-3" style={{ color: plan.color }} />
                        <h2 className="font-bold mb-2" style={{ color: 'var(--text)' }}>{t('unavailableTitle')}</h2>
                        <p className="text-sm" style={{ color: 'var(--text2)' }}>{t('unavailableMessage')}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
