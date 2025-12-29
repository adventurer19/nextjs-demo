'use client';

import { useState } from 'react';

interface Tab {
    id: string;
    label: string;
    content: React.ReactNode;
}

interface TabsProps {
    tabs: Tab[];
    defaultTab?: string;
}

export default function Tabs({ tabs, defaultTab }: TabsProps) {
    const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id || '');

    if (tabs.length === 0) return null;

    return (
        <div className="border-t border-gray-300">
            {/* Tab Buttons */}
            <div className="flex border-b border-gray-300">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-6 py-4 md:py-6 text-base md:text-lg font-light transition-colors border-b-2 ${
                            activeTab === tab.id
                                ? 'border-gray-900 text-gray-900'
                                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="py-8 md:py-10 lg:py-12">
                {tabs.find((tab) => tab.id === activeTab)?.content}
            </div>
        </div>
    );
}

