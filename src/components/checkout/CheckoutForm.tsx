'use client';
import { useState, useEffect } from 'react';
import { ordersApi } from '@/lib/api/orders';
import { useLanguage } from '@/context/LanguageContext';

interface CheckoutFormProps {
    user: any;
    onSubmit: (data: any) => void;
    isSubmitting: boolean;
}

export default function CheckoutForm({ user, onSubmit, isSubmitting }: CheckoutFormProps) {
    const { t } = useLanguage();
    const [formData, setFormData] = useState({
        // Payment
        payment_method: 'cash_on_delivery',
        payment_data: {},

        // Shipping
        shipping_provider: 'econt',
        shipping_method: 'office', // Default: до офис
        shipping_office_id: '',
        shipping_office_name: '',
        shipping_office_address: '',

        // Shipping address (only for "до адрес" - simplified: only city and address)
        shipping_address: {
            city: '',
            address_line1: '',
        },
        
        // City for office selection (separate from shipping_address.city)
        office_city: '',

        // Guest checkout (only for non-logged in users)
        guest_name: '',
        guest_last_name: '',
        guest_email: '',
        // Phone is required for both logged in and guest users
        phone: '',

        // Invoice
        requires_invoice: false,
        invoice_company_name: '',
        invoice_eik: '',
        invoice_vat_number: '',
        invoice_mol: '',
        invoice_address: '',

        // Misc
        notes: '',
    });

    const [cities, setCities] = useState<string[]>([]);
    const [loadingCities, setLoadingCities] = useState(false);
    const [offices, setOffices] = useState<any[]>([]);
    const [loadingOffices, setLoadingOffices] = useState(false);

    // Load cities when shipping method is 'office'
    useEffect(() => {
        if (formData.shipping_method === 'office' && cities.length === 0 && !loadingCities) {
            loadCities();
        }
    }, [formData.shipping_method, formData.shipping_provider]);

    // Load offices when city is selected
    useEffect(() => {
        if (formData.shipping_method === 'office' && formData.office_city) {
            loadOffices();
        } else if (formData.shipping_method === 'office' && !formData.office_city) {
            // Clear offices if city is cleared
            setOffices([]);
        }
    }, [formData.shipping_provider, formData.shipping_method, formData.office_city]);

    const loadCities = async () => {
        setLoadingCities(true);
        try {
            const citiesData = await ordersApi.getShippingCities(formData.shipping_provider);
            setCities(citiesData);
        } catch (error) {
            console.error('Failed to load cities:', error);
            setCities([]);
        } finally {
            setLoadingCities(false);
        }
    };

    const loadOffices = async () => {
        if (!formData.office_city) {
            setOffices([]);
            return;
        }
        
        setLoadingOffices(true);
        try {
            const officesData = await ordersApi.getShippingOffices(
                formData.shipping_provider,
                formData.office_city
            );
            setOffices(officesData);
        } catch (error) {
            console.error('Failed to load offices:', error);
            setOffices([]);
        } finally {
            setLoadingOffices(false);
        }
    };

    const handleOfficeChange = (officeId: string) => {
        const office = offices.find((o) => o.id === officeId);
        if (office) {
            setFormData({
                ...formData,
                shipping_office_id: office.id,
                shipping_office_name: office.name,
                shipping_office_address: office.address,
            });
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Prepare data for submission
        const submitData: any = {
            payment_method: formData.payment_method,
            payment_data: formData.payment_data,
            shipping_provider: formData.shipping_provider,
            shipping_method: formData.shipping_method,
            phone: formData.phone?.trim() || undefined, // Phone is always required
        };

        // Add shipping address only if method is 'address' (only city and address)
        if (formData.shipping_method === 'address') {
            submitData.shipping_address = {
                city: formData.shipping_address.city?.trim(),
                address_line1: formData.shipping_address.address_line1?.trim(),
                country: 'Bulgaria',
            };
        }

        // Add office data only if method is 'office' and office is selected
        if (formData.shipping_method === 'office') {
            if (formData.shipping_office_id && formData.shipping_office_id.trim()) {
                submitData.shipping_office_id = formData.shipping_office_id.trim();
                if (formData.shipping_office_name && formData.shipping_office_name.trim()) {
                    submitData.shipping_office_name = formData.shipping_office_name.trim();
                }
                if (formData.shipping_office_address && formData.shipping_office_address.trim()) {
                    submitData.shipping_office_address = formData.shipping_office_address.trim();
                }
            }
        }

        // Guest data only if not logged in
        // IMPORTANT: Do not include guest fields if user exists
        if (!user || user === null || user === undefined) {
            // Concatenate first name and last name into one string
            const firstName = formData.guest_name?.trim() || '';
            const lastName = formData.guest_last_name?.trim() || '';
            const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();
            if (fullName) {
                submitData.guest_name = fullName;
            }
            if (formData.guest_email?.trim()) {
                submitData.guest_email = formData.guest_email.trim();
            }
        }
        // If user is logged in, guest_name and guest_email are NOT included in submitData

        // Invoice data
        if (formData.requires_invoice) {
            submitData.requires_invoice = true;
            submitData.invoice_company_name = formData.invoice_company_name || undefined;
            submitData.invoice_eik = formData.invoice_eik || undefined;
            submitData.invoice_vat_number = formData.invoice_vat_number || undefined;
            submitData.invoice_mol = formData.invoice_mol || undefined;
            submitData.invoice_address = formData.invoice_address || undefined;
        }

        // Misc
        if (formData.notes) {
            submitData.notes = formData.notes;
        }

        onSubmit(submitData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Contact Information */}
            <section className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-bold mb-4">{t('checkout.contact_info')}</h2>
                {user ? (
                    // Logged in user: show name and email from account, require phone
                    <div className="space-y-4">
                        <div className="bg-gray-50 p-4 rounded-md">
                            <p className="text-sm text-gray-600 mb-2">
                                <strong>{t('checkout.name')}:</strong> {user.name}
                            </p>
                            <p className="text-sm text-gray-600">
                                <strong>{t('checkout.email')}:</strong> {user.email}
                            </p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                {t('checkout.phone')} <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="tel"
                                required
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                className="w-full px-4 py-2 border rounded-md"
                                placeholder={t('checkout.enter_phone')}
                            />
                        </div>
                    </div>
                ) : (
                    // Anonymous user: require name, last name, email, and phone
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Left column: Name and Last Name */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    {t('checkout.name')} <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.guest_name}
                                    onChange={(e) => setFormData({ ...formData, guest_name: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-md"
                                    placeholder={t('checkout.enter_name')}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    {t('checkout.last_name')} <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.guest_last_name}
                                    onChange={(e) => setFormData({ ...formData, guest_last_name: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-md"
                                    placeholder={t('checkout.enter_last_name')}
                                />
                            </div>
                        </div>
                        {/* Right column: Email and Phone */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    {t('checkout.email')} <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={formData.guest_email}
                                    onChange={(e) => setFormData({ ...formData, guest_email: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-md"
                                    placeholder={t('checkout.enter_email')}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    {t('checkout.phone')} <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="tel"
                                    required
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-md"
                                    placeholder={t('checkout.enter_phone')}
                                />
                            </div>
                        </div>
                    </div>
                )}
            </section>

            {/* Shipping */}
            <section className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-bold mb-4">{t('checkout.shipping')}</h2>

                {/* Courier Selection - Only Econt */}
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-2">{t('checkout.courier')} <span className="text-red-500">*</span></label>
                    <div className="flex gap-4">
                        <label className="flex items-center">
                            <input
                                type="radio"
                                value="econt"
                                checked={formData.shipping_provider === 'econt'}
                                onChange={(e) => setFormData({ ...formData, shipping_provider: e.target.value })}
                                className="mr-2"
                                disabled
                            />
                            Еконт
                        </label>
                    </div>
                </div>

                {/* Delivery Method */}
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-2">{t('checkout.delivery_method')} <span className="text-red-500">*</span></label>
                    <div className="flex gap-4">
                        <label className="flex items-center">
                            <input
                                type="radio"
                                value="office"
                                checked={formData.shipping_method === 'office'}
                                onChange={(e) => setFormData({ ...formData, shipping_method: e.target.value })}
                                className="mr-2"
                            />
                            {t('checkout.to_office')}
                        </label>
                        <label className="flex items-center">
                            <input
                                type="radio"
                                value="address"
                                checked={formData.shipping_method === 'address'}
                                onChange={(e) => setFormData({ ...formData, shipping_method: e.target.value })}
                                className="mr-2"
                            />
                            {t('checkout.to_address')}
                        </label>
                    </div>
                </div>

                {/* Office Selection - Required if method is 'office' */}
                {formData.shipping_method === 'office' && (
                    <div className="space-y-4">
                        {/* City Selection for Offices */}
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                {t('checkout.city')} <span className="text-red-500">*</span>
                            </label>
                            {loadingCities ? (
                                <p className="text-gray-600">{t('checkout.loading_cities')}</p>
                            ) : (
                                <select
                                    required
                                    value={formData.office_city}
                                    onChange={(e) => {
                                        const city = e.target.value;
                                        setFormData({
                                            ...formData,
                                            office_city: city,
                                            // Clear office selection when city changes
                                            shipping_office_id: '',
                                            shipping_office_name: '',
                                            shipping_office_address: '',
                                        });
                                    }}
                                    className="w-full px-4 py-2 border rounded-md"
                                >
                                    <option value="">{t('checkout.select_city')}</option>
                                    {cities.map((city) => (
                                        <option key={city} value={city}>
                                            {city}
                                        </option>
                                    ))}
                                </select>
                            )}
                            {cities.length === 0 && !loadingCities && (
                                <p className="text-sm text-gray-500 mt-1">
                                    {t('checkout.no_cities_available')}
                                </p>
                            )}
                        </div>
                        
                        {/* Office Selection */}
                        {formData.office_city && (
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    {t('checkout.select_office')} <span className="text-red-500">*</span>
                                </label>
                                {loadingOffices ? (
                                    <p className="text-gray-600">{t('checkout.loading_offices')}</p>
                                ) : (
                                    <select
                                        required
                                        value={formData.shipping_office_id}
                                        onChange={(e) => handleOfficeChange(e.target.value)}
                                        className="w-full px-4 py-2 border rounded-md"
                                    >
                                        <option value="">{t('checkout.select_office')}</option>
                                        {offices.map((office) => (
                                            <option key={office.id} value={office.id}>
                                                {office.name} - {office.address}
                                            </option>
                                        ))}
                                    </select>
                                )}
                                {offices.length === 0 && !loadingOffices && formData.office_city && (
                                    <p className="text-sm text-gray-500 mt-2">
                                        {t('checkout.no_offices_found')}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* Address Form - Simplified: only city and address */}
                {formData.shipping_method === 'address' && (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                {t('checkout.city')} <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.shipping_address.city}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        shipping_address: { ...formData.shipping_address, city: e.target.value },
                                    })
                                }
                                className="w-full px-4 py-2 border rounded-md"
                                placeholder={t('checkout.enter_city')}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                {t('checkout.address')} <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.shipping_address.address_line1}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        shipping_address: { ...formData.shipping_address, address_line1: e.target.value },
                                    })
                                }
                                className="w-full px-4 py-2 border rounded-md"
                                placeholder={t('checkout.enter_address')}
                            />
                        </div>
                    </div>
                )}
            </section>

            {/* Payment - Only Cash on Delivery */}
            <section className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-bold mb-4">{t('checkout.payment_method')}</h2>
                <div className="space-y-3">
                    <label className="flex items-start p-4 border rounded-md cursor-pointer hover:bg-gray-50 bg-gray-50">
                        <input
                            type="radio"
                            value="cash_on_delivery"
                            checked={formData.payment_method === 'cash_on_delivery'}
                            onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                            className="mt-1 mr-3"
                            disabled
                        />
                        <div>
                            <div className="font-medium">{t('checkout.cash_on_delivery')}</div>
                            <div className="text-sm text-gray-600">{t('checkout.cash_on_delivery_desc')}</div>
                        </div>
                    </label>
                </div>
            </section>

            {/* Invoice */}
            <section className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-bold mb-4">{t('checkout.invoice')}</h2>
                <label className="flex items-center mb-4">
                    <input
                        type="checkbox"
                        checked={formData.requires_invoice}
                        onChange={(e) => setFormData({ ...formData, requires_invoice: e.target.checked })}
                        className="mr-2"
                    />
                    {t('checkout.want_invoice')}
                </label>
                {formData.requires_invoice && (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                {t('checkout.company_name')} <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                required={formData.requires_invoice}
                                value={formData.invoice_company_name}
                                onChange={(e) => setFormData({ ...formData, invoice_company_name: e.target.value })}
                                className="w-full px-4 py-2 border rounded-md"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                {t('checkout.eik')} <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                required={formData.requires_invoice}
                                value={formData.invoice_eik}
                                onChange={(e) => setFormData({ ...formData, invoice_eik: e.target.value })}
                                className="w-full px-4 py-2 border rounded-md"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                {t('checkout.vat_number')}
                            </label>
                            <input
                                type="text"
                                value={formData.invoice_vat_number}
                                onChange={(e) => setFormData({ ...formData, invoice_vat_number: e.target.value })}
                                className="w-full px-4 py-2 border rounded-md"
                                placeholder="BG"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                {t('checkout.invoice_address')} <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                required={formData.requires_invoice}
                                value={formData.invoice_address}
                                onChange={(e) => setFormData({ ...formData, invoice_address: e.target.value })}
                                className="w-full px-4 py-2 border rounded-md"
                                rows={3}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                {t('checkout.mol')} <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                required={formData.requires_invoice}
                                value={formData.invoice_mol}
                                onChange={(e) => setFormData({ ...formData, invoice_mol: e.target.value })}
                                className="w-full px-4 py-2 border rounded-md"
                            />
                        </div>
                    </div>
                )}
            </section>

            {/* Notes */}
            <section className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-bold mb-4">{t('checkout.additional_notes')}</h2>
                <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-4 py-2 border rounded-md"
                    rows={4}
                    placeholder={t('checkout.notes_placeholder')}
                />
            </section>

            {/* Submit Button */}
            <div className="bg-white p-6 rounded-lg shadow">
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-gray-900 text-white py-4 px-6 rounded-md font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSubmitting ? t('checkout.processing') : t('checkout.complete_order')}
                </button>
            </div>
        </form>
    );
}
