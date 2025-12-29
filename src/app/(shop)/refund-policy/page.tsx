'use client';

import { useLanguage } from '@/context/LanguageContext';

export default function RefundPolicyPage() {
    const { t } = useLanguage();

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Hero */}
            <section className="bg-gray-900 text-white py-16">
                <div className="container text-center px-4">
                    <h1 className="text-5xl font-light tracking-tight mb-4">
                        {t('refund_policy.hero_title')}
                    </h1>
                    <p className="text-xl font-light text-gray-300">
                        {t('refund_policy.hero_subtitle')}
                    </p>
                </div>
            </section>

            <div className="container py-16 max-w-4xl px-4">
                <div className="bg-white border border-gray-200 shadow-sm p-8 md:p-12">
                    <div className="prose prose-lg max-w-none">
                        <h2 className="text-3xl font-light tracking-tight text-gray-900 mb-6">
                            {t('refund_policy.main_title')}
                        </h2>

                        {/* Section 1 */}
                        <div className="mb-8">
                            <h3 className="text-xl font-light text-gray-900 mb-4">
                                1. {t('refund_policy.section1_title')}
                            </h3>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('refund_policy.section1_content')}
                            </p>
                        </div>

                        {/* Section 2 */}
                        <div className="mb-8">
                            <h3 className="text-xl font-light text-gray-900 mb-4">
                                2. {t('refund_policy.section2_title')}
                            </h3>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('refund_policy.section2_content')}
                            </p>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('refund_policy.section2_condition')}
                            </p>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('refund_policy.section2_required')}
                            </p>
                        </div>

                        {/* Section 3 */}
                        <div className="mb-8">
                            <h3 className="text-xl font-light text-gray-900 mb-4">
                                3. {t('refund_policy.section3_title')}
                            </h3>
                            <div className="mb-4">
                                <p className="text-gray-600 font-light leading-relaxed mb-2">
                                    {t('refund_policy.section3_underwear')}
                                </p>
                                <p className="text-gray-600 font-light leading-relaxed mb-2">
                                    {t('refund_policy.section3_used')}
                                </p>
                            </div>
                        </div>

                        {/* Section 4 */}
                        <div className="mb-8">
                            <h3 className="text-xl font-light text-gray-900 mb-4">
                                4. {t('refund_policy.section4_title')}
                            </h3>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('refund_policy.section4_content')}
                            </p>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                <strong>{t('refund_policy.section4_address_label')}</strong>
                            </p>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('refund_policy.section4_address')}
                            </p>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('refund_policy.section4_courier')}
                            </p>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('refund_policy.section4_form')}
                            </p>
                        </div>

                        {/* Section 5 */}
                        <div className="mb-8">
                            <h3 className="text-xl font-light text-gray-900 mb-4">
                                5. {t('refund_policy.section5_title')}
                            </h3>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('refund_policy.section5_content')}
                            </p>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('refund_policy.section5_condition')}
                            </p>
                        </div>

                        {/* Section 6 */}
                        <div className="mb-8">
                            <h3 className="text-xl font-light text-gray-900 mb-4">
                                6. {t('refund_policy.section6_title')}
                            </h3>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('refund_policy.section6_content')}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

