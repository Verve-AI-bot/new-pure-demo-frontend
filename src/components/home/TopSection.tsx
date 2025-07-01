import React from "react";

interface TopSectionProps {
    title?: string;
    onBack: () => void;
    backText?: string;
    showText?: boolean
}

const TopSection: React.FC<TopSectionProps> = ({ title = "Our Essentials", onBack, showText = true }) => (
    <div className=" flex flex-row items-center md:items-baseline justify-between max-md:pb-4">
        <button
            onClick={onBack}
            className="mb-4 px-2 md:px-4 py-1 md:py-2 text-sm bg-gray-200 text-gray-800 rounded-2xl md:rounded-lg hover:bg-gray-300"
        >
            ← <span className="max-md:hidden">Back</span>
        </button>
        {showText && <h1 className=" text-3xl md:text-4xl font-serif text-center mb-6 md:mb-10 text-neutral-800 -ml-8 md:-ml-16">
            {title}
        </h1>}
        <div>
        </div>
    </div>
);

export default TopSection;