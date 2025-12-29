// src/components/layout/navigation/NavDropdown.tsx
'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import type { NavItem } from '@/types/navigation';

interface NavDropdownProps {
    item: NavItem;
}

export default function NavDropdown({ item }: NavDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Trigger */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
            >
                {item.name}
                <svg
                    className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute left-0 top-full pt-1 w-56 z-50">
                    <div className="bg-white border border-gray-200 shadow-lg">
                        <ul className="py-2">
                            {item.dropdown?.map((dropdownItem) => (
                                <li key={dropdownItem.href}>
                                    <Link
                                        href={dropdownItem.href}
                                        onClick={() => setIsOpen(false)}
                                        className="block px-4 py-2.5 text-sm font-light text-gray-900 hover:bg-gray-50 transition-colors"
                                    >
                                        {dropdownItem.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
        </div>
    );
}