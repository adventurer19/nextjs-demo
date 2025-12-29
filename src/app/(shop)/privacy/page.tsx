'use client';

import { useLanguage } from '@/context/LanguageContext';

export default function PrivacyPolicyPage() {
    const { t } = useLanguage();

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Hero */}
            <section className="bg-gray-900 text-white py-16">
                <div className="container text-center px-4">
                    <h1 className="text-5xl font-light tracking-tight mb-4">
                        {t('privacy.hero_title')}
                    </h1>
                    <p className="text-xl font-light text-gray-300">
                        {t('privacy.hero_subtitle')}
                    </p>
                </div>
            </section>

            <div className="container py-16 max-w-4xl px-4">
                <div className="bg-white border border-gray-200 shadow-sm p-8 md:p-12">
                    <div className="prose prose-lg max-w-none">
                        {/* Introduction */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                {t('privacy.intro_title')}
                            </h2>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('privacy.intro_content')}
                            </p>
                        </div>

                        {/* Section 1: What data we process */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                1. {t('privacy.section1_title')}
                            </h2>
                            
                            <div className="mb-6">
                                <h3 className="text-xl font-light text-gray-900 mb-3">
                                    1.1. {t('privacy.section1_1_title')}
                                </h3>
                                <p className="text-gray-600 font-light leading-relaxed mb-3">
                                    {t('privacy.section1_1_intro')}
                                </p>
                                <ul className="list-disc list-inside text-gray-600 font-light space-y-2 mb-4 ml-4">
                                    <li>{t('privacy.section1_1_item1')}</li>
                                    <li>{t('privacy.section1_1_item2')}</li>
                                    <li>{t('privacy.section1_1_item3')}</li>
                                </ul>
                            </div>

                            <div className="mb-6">
                                <h3 className="text-xl font-light text-gray-900 mb-3">
                                    1.2. {t('privacy.section1_2_title')}
                                </h3>
                                <p className="text-gray-600 font-light leading-relaxed mb-3">
                                    {t('privacy.section1_2_content')}
                                </p>
                            </div>

                            <div className="mb-6">
                                <h3 className="text-xl font-light text-gray-900 mb-3">
                                    1.3. {t('privacy.section1_3_title')}
                                </h3>
                                <p className="text-gray-600 font-light leading-relaxed mb-3">
                                    {t('privacy.section1_3_content')}
                                </p>
                            </div>

                            <div className="mb-6">
                                <h3 className="text-xl font-light text-gray-900 mb-3">
                                    1.4. {t('privacy.section1_4_title')}
                                </h3>
                                <p className="text-gray-600 font-light leading-relaxed mb-3">
                                    {t('privacy.section1_4_content')}
                                </p>
                            </div>
                        </div>

                        {/* Section 2: Purpose of processing */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                2. {t('privacy.section2_title')}
                            </h2>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('privacy.section2_content')}
                            </p>
                        </div>

                        {/* Section 3: Legal basis */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                3. {t('privacy.section3_title')}
                            </h2>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('privacy.section3_content')}
                            </p>
                        </div>

                        {/* Section 4: Data retention */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                4. {t('privacy.section4_title')}
                            </h2>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('privacy.section4_content')}
                            </p>
                        </div>

                        {/* Section 5: Your rights */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                5. {t('privacy.section5_title')}
                            </h2>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('privacy.section5_content')}
                            </p>
                            <ul className="list-disc list-inside text-gray-600 font-light space-y-2 mb-4 ml-4">
                                <li>{t('privacy.section5_right1')}</li>
                                <li>{t('privacy.section5_right2')}</li>
                                <li>{t('privacy.section5_right3')}</li>
                                <li>{t('privacy.section5_right4')}</li>
                                <li>{t('privacy.section5_right5')}</li>
                                <li>{t('privacy.section5_right6')}</li>
                            </ul>
                        </div>

                        {/* Section 6: Security */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                6. {t('privacy.section6_title')}
                            </h2>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('privacy.section6_content')}
                            </p>
                        </div>

                        {/* Section 7: Contact */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                7. {t('privacy.section7_title')}
                            </h2>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('privacy.section7_content')}
                            </p>
                        </div>

                        {/* Payment Security */}
                        <div className="mb-8 border-t border-gray-200 pt-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                {t('privacy.payment_title')}
                            </h2>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('privacy.payment_content')}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

