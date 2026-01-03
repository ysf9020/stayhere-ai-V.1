
import React, { useState, useEffect } from 'react';
import { formatCurrency } from '../../lib/tripUtils';

interface StickyHeaderV2Props {
    destination: string;
    totalBudget: number;
    onDownload: () => void;
    isGeneratingPdf: boolean;
    isVisible: boolean;
}

export default function StickyHeaderV2({
    destination,
    totalBudget,
    onDownload,
    isGeneratingPdf,
    isVisible
}: StickyHeaderV2Props) {
    return (
        <div
            className={`fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-gray-200 z-50 transition-transform duration-300 ${isVisible ? 'translate-y-0' : '-translate-y-full'
                }`}
        >
            <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between">
                <div>
                    <h3 className="font-bold text-gray-900 text-sm">Trip to {destination}</h3>
                    <p className="text-xs text-gray-500">Est. Cost: <span className="font-medium text-gray-900">{formatCurrency(totalBudget)}</span></p>
                </div>
                <button
                    onClick={onDownload}
                    disabled={isGeneratingPdf}
                    className="px-4 py-2 bg-fuchsia-500 text-white text-xs font-medium rounded-full hover:bg-fuchsia-600 transition disabled:opacity-50"
                >
                    {isGeneratingPdf ? 'Generating...' : 'Download PDF'}
                </button>
            </div>
        </div>
    );
}
