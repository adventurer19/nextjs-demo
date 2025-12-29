'use client';

import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import type { Product } from '@/types';

interface SizeChartModalProps {
    product: Product;
    isOpen: boolean;
    onClose: () => void;
}

// Size chart measurements are stored in the database
// Only products with size_chart data in the database will show measurements
// Products without size_chart will show "-" for all measurements

// Convert CM to Inches (1 cm = 0.393701 inches)
const cmToInches = (cm: number): number => {
    return Math.round((cm * 0.393701) * 10) / 10;
};

export default function SizeChartModal({ product, isOpen, onClose }: SizeChartModalProps) {
    const { t, lang } = useLanguage();
    const [unit, setUnit] = useState<'cm' | 'inches'>('cm');

    if (!isOpen) return null;

    const productName =
        typeof product.name === 'string'
            ? product.name
            : product.name?.[lang] || product.name?.bg || product.name?.en || 'Product';

    // Get available sizes from product variants
    const availableSizes = product.variants
        ?.map((v) => {
            const sizeAttr = v.attributes.find((a) => a.slug === 'size');
            return (v as any).size || sizeAttr?.value || null;
        })
        .filter((size): size is string => size !== null)
        .filter((size, index, self) => self.indexOf(size) === index) // Remove duplicates
        .sort() || [];

    // Get measurements for available sizes
    // Only use product's size_chart from database - no default fallback
    const productSizeChart = product.size_chart || null;
    const hasSizeChart = productSizeChart !== null && Object.keys(productSizeChart).length > 0;
    
    const sizeData = availableSizes.map((size) => {
        // Only use product's size chart data from database
        // If no data exists, measurements will be null (will show -)
        const measurements = hasSizeChart && productSizeChart?.[size] 
            ? productSizeChart[size] 
            : null;
        
        return {
            size,
            measurements,
        };
    });

    // Determine which measurements are available (check first size with data as reference)
    const firstMeasurementsWithData = sizeData.find(sd => sd.measurements !== null)?.measurements;
    const hasDressLength = firstMeasurementsWithData?.dressLength !== undefined;
    const hasBlouseLength = firstMeasurementsWithData?.blouseLength !== undefined;
    const hasSkirtLength = firstMeasurementsWithData?.skirtLength !== undefined;

    const formatMeasurement = (value: number | undefined | null): string => {
        if (value === undefined || value === null) return '-';
        if (unit === 'inches') {
            return cmToInches(value).toFixed(1);
        }
        return value.toFixed(1);
    };

    const measurementLabels = {
        bust: t('size_chart.bust') || 'Обиколка гърди (ОГ)',
        waist: t('size_chart.waist') || 'Обиколка талия (ОТ)',
        hips: t('size_chart.hips') || 'Обиколка ханш (ОХ)',
        dressLength: t('size_chart.dress_length') || 'Дължина на роклята от високо',
        blouseLength: t('size_chart.blouse_length') || 'Дължина на блузата от високо',
        skirtLength: t('size_chart.skirt_length') || 'Дължина на полата',
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-light text-gray-900 tracking-tight">
                            {productName}
                        </h2>
                        <p className="text-base text-gray-600 mt-1">
                            {t('size_chart.title') || 'Size Chart'}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-900 transition-colors p-2"
                        aria-label="Close"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                </div>

                {/* Unit Tabs */}
                <div className="border-b border-gray-200 px-6">
                    <div className="flex gap-4">
                        <button
                            onClick={() => setUnit('cm')}
                            className={`px-4 py-3 text-base font-light border-b-2 transition-colors ${
                                unit === 'cm'
                                    ? 'border-gray-900 text-gray-900'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            CM
                        </button>
                        <button
                            onClick={() => setUnit('inches')}
                            className={`px-4 py-3 text-base font-light border-b-2 transition-colors ${
                                unit === 'inches'
                                    ? 'border-gray-900 text-gray-900'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            INCHES
                        </button>
                    </div>
                </div>

                {/* Size Chart Table */}
                <div className="p-6">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="text-left py-4 px-4 text-base font-light text-gray-900">
                                        {t('size_chart.size') || 'Size'}
                                    </th>
                                    {sizeData.map(({ size }) => (
                                        <th
                                            key={size}
                                            className="text-center py-4 px-4 text-base font-light text-gray-900"
                                        >
                                            {size}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {/* Always show: bust, waist, hips */}
                                <tr className="border-b border-gray-100">
                                    <td className="py-4 px-4 text-base text-gray-600 font-light">
                                        {measurementLabels.bust}
                                    </td>
                                    {sizeData.map(({ size, measurements }) => (
                                        <td
                                            key={`${size}-bust`}
                                            className="text-center py-4 px-4 text-base text-gray-900"
                                        >
                                            {formatMeasurement(measurements?.bust)}
                                            {measurements?.bust !== undefined && measurements?.bust !== null && ` ${unit === 'cm' ? 'cm' : 'in'}`}
                                        </td>
                                    ))}
                                </tr>
                                <tr className="border-b border-gray-100">
                                    <td className="py-4 px-4 text-base text-gray-600 font-light">
                                        {measurementLabels.waist}
                                    </td>
                                    {sizeData.map(({ size, measurements }) => (
                                        <td
                                            key={`${size}-waist`}
                                            className="text-center py-4 px-4 text-base text-gray-900"
                                        >
                                            {formatMeasurement(measurements?.waist)}
                                            {measurements?.waist !== undefined && measurements?.waist !== null && ` ${unit === 'cm' ? 'cm' : 'in'}`}
                                        </td>
                                    ))}
                                </tr>
                                <tr className="border-b border-gray-100">
                                    <td className="py-4 px-4 text-base text-gray-600 font-light">
                                        {measurementLabels.hips}
                                    </td>
                                    {sizeData.map(({ size, measurements }) => (
                                        <td
                                            key={`${size}-hips`}
                                            className="text-center py-4 px-4 text-base text-gray-900"
                                        >
                                            {formatMeasurement(measurements?.hips)}
                                            {measurements?.hips !== undefined && measurements?.hips !== null && ` ${unit === 'cm' ? 'cm' : 'in'}`}
                                        </td>
                                    ))}
                                </tr>
                                {/* Conditionally show: dressLength (for dresses) */}
                                {hasDressLength && (
                                    <tr className={hasBlouseLength || hasSkirtLength ? 'border-b border-gray-100' : ''}>
                                        <td className="py-4 px-4 text-base text-gray-600 font-light">
                                            {measurementLabels.dressLength}
                                        </td>
                                        {sizeData.map(({ size, measurements }) => (
                                            <td
                                                key={`${size}-dressLength`}
                                                className="text-center py-4 px-4 text-base text-gray-900"
                                            >
                                                {formatMeasurement(measurements?.dressLength)}
                                                {measurements?.dressLength !== undefined && measurements?.dressLength !== null && ` ${unit === 'cm' ? 'cm' : 'in'}`}
                                            </td>
                                        ))}
                                    </tr>
                                )}
                                {/* Conditionally show: blouseLength and skirtLength (for sets) */}
                                {hasBlouseLength && (
                                    <tr className={hasSkirtLength ? 'border-b border-gray-100' : ''}>
                                        <td className="py-4 px-4 text-base text-gray-600 font-light">
                                            {measurementLabels.blouseLength}
                                        </td>
                                        {sizeData.map(({ size, measurements }) => (
                                            <td
                                                key={`${size}-blouseLength`}
                                                className="text-center py-4 px-4 text-base text-gray-900"
                                            >
                                                {formatMeasurement(measurements?.blouseLength)}
                                                {measurements?.blouseLength !== undefined && measurements?.blouseLength !== null && ` ${unit === 'cm' ? 'cm' : 'in'}`}
                                            </td>
                                        ))}
                                    </tr>
                                )}
                                {hasSkirtLength && (
                                    <tr>
                                        <td className="py-4 px-4 text-base text-gray-600 font-light">
                                            {measurementLabels.skirtLength}
                                        </td>
                                        {sizeData.map(({ size, measurements }) => (
                                            <td
                                                key={`${size}-skirtLength`}
                                                className="text-center py-4 px-4 text-base text-gray-900"
                                            >
                                                {formatMeasurement(measurements?.skirtLength)}
                                                {measurements?.skirtLength !== undefined && measurements?.skirtLength !== null && ` ${unit === 'cm' ? 'cm' : 'in'}`}
                                            </td>
                                        ))}
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

