'use client';

import { useLanguage } from '@/context/LanguageContext';
import Link from 'next/link';

export default function CookiesPage() {
    const { t, lang } = useLanguage();

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Hero */}
            <section className="bg-gray-900 text-white py-16">
                <div className="container text-center px-4">
                    <h1 className="text-5xl font-light tracking-tight mb-4">
                        {t('cookies.policy_title') || 'Политика за бисквитки'}
                    </h1>
                    <p className="text-xl font-light text-gray-300">
                        {t('cookies.policy_subtitle') || 'Информация за използването на бисквитки в нашия сайт'}
                    </p>
                </div>
            </section>

            <div className="container py-16 max-w-4xl px-4">
                <div className="bg-white border border-gray-300 p-8 md:p-12">
                    <div className="prose prose-lg max-w-none">
                        {/* Introduction */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                {t('cookies.intro_title') || 'Какво са бисквитките?'}
                            </h2>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('cookies.intro_content') || 'Бисквитките са малки текстови файлове, които се съхраняват на вашето устройство, когато посещавате уебсайт. Те помагат на сайта да запомни вашите предпочитания и да подобри вашето изживяване.'}
                            </p>
                        </div>

                        {/* Necessary Cookies */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                1. {t('cookies.necessary_title') || 'Необходими бисквитки'}
                            </h2>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('cookies.necessary_desc') || 'Тези бисквитки са необходими за основното функциониране на сайта и не могат да бъдат деактивирани. Те включват бисквитки за автентификация, кошница за пазаруване и сигурност.'}
                            </p>
                            <ul className="list-disc list-inside text-gray-600 font-light space-y-2 mb-4 ml-4">
                                <li>{t('cookies.necessary_item1') || 'Автентификация и сесии'}</li>
                                <li>{t('cookies.necessary_item2') || 'Кошница за пазаруване'}</li>
                                <li>{t('cookies.necessary_item3') || 'Сигурност и защита'}</li>
                                <li>{t('cookies.necessary_item4') || 'Запазване на езикови настройки'}</li>
                            </ul>
                        </div>

                        {/* Analytics Cookies */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                2. {t('cookies.analytics_title') || 'Аналитични бисквитки'}
                            </h2>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('cookies.analytics_desc') || 'Помагат ни да разберем как посетителите използват нашия сайт, за да го подобрим. Тези бисквитки събират анонимна информация за навигацията и поведението на потребителите.'}
                            </p>
                            <ul className="list-disc list-inside text-gray-600 font-light space-y-2 mb-4 ml-4">
                                <li>{t('cookies.analytics_item1') || 'Анализ на трафика'}</li>
                                <li>{t('cookies.analytics_item2') || 'Най-популярни страници'}</li>
                                <li>{t('cookies.analytics_item3') || 'Време на престой'}</li>
                                <li>{t('cookies.analytics_item4') || 'Източници на посетители'}</li>
                            </ul>
                        </div>

                        {/* Marketing Cookies */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                3. {t('cookies.marketing_title') || 'Маркетингови бисквитки'}
                            </h2>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('cookies.marketing_desc') || 'Използват се за показване на персонализирани реклами и съдържание според вашите интереси. Тези бисквитки могат да следят вашата активност в различни уебсайтове.'}
                            </p>
                            <ul className="list-disc list-inside text-gray-600 font-light space-y-2 mb-4 ml-4">
                                <li>{t('cookies.marketing_item1') || 'Персонализирани реклами'}</li>
                                <li>{t('cookies.marketing_item2') || 'Рекламен таргетинг'}</li>
                                <li>{t('cookies.marketing_item3') || 'Измерване на ефективността на рекламите'}</li>
                            </ul>
                        </div>

                        {/* Managing Cookies */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                4. {t('cookies.manage_title') || 'Управление на бисквитките'}
                            </h2>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('cookies.manage_content') || 'Можете да управлявате вашите предпочитания за бисквитки по всяко време. Можете да активирате или деактивирате аналитични и маркетингови бисквитки чрез настройките в cookie banner-а.'}
                            </p>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('cookies.manage_browser') || 'Също така можете да управлявате бисквитките директно от настройките на вашия браузър. Имайте предвид, че деактивирането на необходимите бисквитки може да повлияе на функционалността на сайта.'}
                            </p>
                        </div>

                        {/* Cookie Duration */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                5. {t('cookies.duration_title') || 'Продължителност на бисквитките'}
                            </h2>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('cookies.duration_content') || 'Различните типове бисквитки имат различна продължителност:'}
                            </p>
                            <ul className="list-disc list-inside text-gray-600 font-light space-y-2 mb-4 ml-4">
                                <li>{t('cookies.duration_session') || 'Сесийни бисквитки: изтриват се при затваряне на браузъра'}</li>
                                <li>{t('cookies.duration_persistent') || 'Постоянни бисквитки: остават до изтичане на срока или ръчно изтриване'}</li>
                            </ul>
                        </div>

                        {/* Third Party Cookies */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                6. {t('cookies.third_party_title') || 'Бисквитки на трети страни'}
                            </h2>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('cookies.third_party_content') || 'Нашият сайт може да използва услуги на трети страни, които също поставят бисквитки. Тези услуги включват аналитични инструменти, рекламни платформи и социални мрежи.'}
                            </p>
                        </div>

                        {/* Updates */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                7. {t('cookies.updates_title') || 'Актуализации на политиката'}
                            </h2>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('cookies.updates_content') || 'Може да актуализираме тази политика за бисквитки от време на време. Препоръчваме ви да преглеждате тази страница периодично, за да сте информирани за всякакви промени.'}
                            </p>
                        </div>

                        {/* Contact */}
                        <div className="mb-8 border-t border-gray-300 pt-8">
                            <h2 className="text-2xl font-light tracking-tight text-gray-900 mb-4">
                                8. {t('cookies.contact_title') || 'Свържете се с нас'}
                            </h2>
                            <p className="text-gray-600 font-light leading-relaxed mb-4">
                                {t('cookies.contact_content') || 'Ако имате въпроси относно нашата политика за бисквитки, моля, свържете се с нас.'}
                            </p>
                            <p className="text-gray-600 font-light leading-relaxed">
                                <Link href="/contact" className="text-gray-900 hover:underline">
                                    {t('cookies.contact_link') || 'Страница за контакт'}
                                </Link>
                            </p>
                        </div>

                        {/* Related Links */}
                        <div className="mt-12 pt-8 border-t border-gray-300">
                            <h3 className="text-xl font-light text-gray-900 mb-4">
                                {t('cookies.related_title') || 'Свързани документи'}
                            </h3>
                            <ul className="space-y-2">
                                <li>
                                    <Link href="/privacy" className="text-gray-600 hover:text-gray-900 hover:underline font-light">
                                        {t('privacy.hero_title') || 'Политика за поверителност'}
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/terms" className="text-gray-600 hover:text-gray-900 hover:underline font-light">
                                        {t('terms.hero_title') || 'Общи условия'}
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}


