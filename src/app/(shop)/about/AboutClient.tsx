'use client';

import { useLanguage } from '@/context/LanguageContext';
import Link from 'next/link';

export default function AboutClient() {
    const { t } = useLanguage();

    const sections = [
        {
            title: t('about.mission_title'),
            text: t('about.mission_text'),
        },
        {
            title: t('about.values_title'),
            text: t('about.values_text'),
        },
        {
            title: t('about.team_title'),
            text: t('about.team_text'),
        },
    ];

    return (
        <div className="min-h-screen bg-white">
            {/* Hero & Story Section - Dark Blue */}
            <section className="relative py-20 md:py-24 bg-[#16213e]">
                <div className="relative container px-4 z-10">
                    {/* Hero Title & Subtitle */}
                    <div className="text-center mb-16 md:mb-20">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-light text-[#EAEAEA] mb-4 tracking-tight">
                            {t('about.hero_title')}
                        </h1>
                        <p className="text-sm md:text-base text-[#EAEAEA]/70 uppercase tracking-wider font-light">
                            {t('about.hero_subtitle')}
                        </p>
                    </div>

                    {/* Story Section */}
                    <div className="max-w-4xl mx-auto">
                        <h2 className="text-3xl md:text-4xl font-serif font-light text-[#EAEAEA] text-center mb-12 tracking-tight">
                            {t('about.story_title')}
                        </h2>
                        <div className="w-20 h-px bg-[#EAEAEA]/20 mx-auto mb-12"></div>
                        <p className="text-base md:text-lg text-[#EAEAEA]/80 leading-relaxed text-center max-w-3xl mx-auto font-light">
                            {t('about.story_content')}
                        </p>
                    </div>
                </div>
            </section>

            {/* Mission, Values, Team Sections - Light */}
            <section className="py-20 md:py-24 bg-white">
                <div className="container max-w-7xl px-4">
                    <div className="grid md:grid-cols-3 gap-12 md:gap-16">
                        {sections.map((section, index) => (
                            <div key={index} className="relative">
                                {/* Vertical divider between columns (hidden on mobile) */}
                                {index > 0 && (
                                    <div className="hidden md:block absolute left-0 top-0 bottom-0 w-px bg-gray-200 -ml-8"></div>
                                )}
                                
                                <div className="space-y-6">
                                    <h3 className="text-xl md:text-2xl font-serif font-light text-gray-900 tracking-tight">
                                        {section.title}
                                    </h3>
                                    <div className="w-12 h-px bg-gray-300"></div>
                                    <p className="text-sm md:text-base text-gray-600 leading-relaxed font-light">
                                        {section.text}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section - Dark */}
            <section className="py-20 md:py-24 bg-[#0E0E11]">
                <div className="container max-w-2xl px-4 text-center">
                    <h2 className="text-2xl md:text-3xl font-serif font-light text-[#EAEAEA] mb-6 tracking-tight">
                        {t('about.cta_title')}
                    </h2>
                    <p className="text-base md:text-lg text-[#EAEAEA]/80 mb-10 leading-relaxed font-light">
                        {t('about.cta_desc')}
                    </p>
                    <Link 
                        href="/products" 
                        className="inline-block px-8 py-3 border border-[#EAEAEA]/30 text-[#EAEAEA] font-light text-sm uppercase tracking-wider hover:bg-[#EAEAEA] hover:text-[#0E0E11] transition-all duration-300"
                    >
                        {t('about.cta_button')}
                    </Link>
                </div>
            </section>
        </div>
    );
}


