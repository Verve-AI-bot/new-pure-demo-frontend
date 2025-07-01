import React from "react";
type ProductReview = {
    reviewer: string;
    rating: number;
    comment: string;
};
export type Product = {
    id: number;
    name: string;
    description: string;
    image: string;
    price: string;
    category: string;
    type: string;
    benefits: string[];
    ingredients: []
    reviews: ProductReview[];

}


interface ProductCardProps {
    product: Product
    onClick?: (id: number) => void;
    addToCart: (item: {
        id: number;
        name: string;
        price: string;
        quantity: number;
        image: string;
    }) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, addToCart }) => {

    return (
        <div
            className="bg-transparent md:p-4 rounded-lg shadow-none md:shadow cursor-pointer"
        // onClick={() => navigate(`/product/${product.id}`)}
        >
            <img
                src={product.image}
                alt={product.name}
                className="w-full aspect-video md:aspect-square md:h-[260px] object-cover rounded-lg mb-4"
            />
            <h2 className="text-xl font-semibold text-neutral-800 mb-2">
                {product.name}
            </h2>
            <p className="text-neutral-600 mb-4 leading-relaxed text-sm line-clamp-2 ">
                {product.description}
            </p>
            {/* 
            <ul className="list-disc text-sm list-inside mb-4 space-y-2 text-neutral-600">
                {product.benefits?.slice(0, 2).map((benefit, index) => (
                    <li key={index}>{benefit}</li>
                ))}
            </ul> 
            */}
            <div className="flex justify-between items-center">
                <span className="text-lg md:text-xl font-bold text-neutral-800">
                    ${parseFloat(product.price.replace("$", "")).toFixed(2)}
                </span>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        addToCart({
                            id: product.id,
                            name: product.name,
                            price: product.price,
                            quantity: 1,
                            image: product.image,
                        });
                    }}
                    className="bg-black text-white text-sm md:text-base py-1.5 md:py-2 px-4 md:px-6 rounded-lg hover:bg-neutral-800 transition"
                >
                    Add to Cart
                </button>
            </div>
        </div>
    );
};

export default ProductCard;