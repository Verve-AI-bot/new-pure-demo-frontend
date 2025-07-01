const ProductCardSkeleton: React.FC = () => {
    return (
        <div className="bg-transparent md:p-4 rounded-lg shadow-none md:shadow cursor-pointer animate-pulse w-full">
            <div className="w-full aspect-video md:aspect-square md:h-[260px] bg-neutral-200 rounded-lg mb-4" />
            <div className="h-6 bg-neutral-200 rounded w-[80%] mb-2" />
            <div className="space-y-2 mb-4">
                <div className="h-4 bg-neutral-200 rounded w-full" />
                <div className="h-4 bg-neutral-200 rounded w-3/4" />
            </div>
            <div className="flex justify-between items-center">
                <div className="h-6 bg-neutral-200 rounded w-1/4" />
                <div className="h-10 bg-neutral-200 rounded-lg w-28" />
            </div>
        </div>
    );
};

export default ProductCardSkeleton;