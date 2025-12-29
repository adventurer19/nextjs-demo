'use client';

import { useState } from 'react';

interface AccordionProps {
    title: string;
    children: React.ReactNode;
    defaultOpen?: boolean;
}

export default function Accordion({ title, children, defaultOpen = false }: AccordionProps) {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className="border-t border-gray-300">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full py-8 md:py-10 lg:py-12 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
            >
                <h2 className="text-2xl md:text-3xl font-light text-gray-900 tracking-tight">
                    {title}
                </h2>
                <svg
                    className={`w-6 h-6 text-gray-600 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            {isOpen && (
                <div className="pb-8 md:pb-10 lg:pb-12">
                    {children}
                </div>
            )}
        </div>
    );
}

