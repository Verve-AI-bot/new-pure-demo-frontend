// ProductComparisonPage.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaChevronDown, FaChevronUp } from 'react-icons/fa';
import productsData from '../products.json';

interface Product {
    id: number;
    name: string;
    description: string;
    image: string;
    price: string;
    collection: string;
    shortened_benefit: string;
    ingredients: string[];
}

interface ComparisonTableProps {
    mainProduct: Product;
    comparisonProducts: Product[];
}

const ComparisonTable: React.FC<ComparisonTableProps> = ({ mainProduct, comparisonProducts }) => {
    const allProducts = [mainProduct, ...comparisonProducts];
    const featureKeys = ['shortened_benefit', 'ingredients'];

    const extractIngredientNames = (ingredients: string[]): string => {
        return ingredients
            .map(ingredient => {
                const match = ingredient.match(/^(.+?):/);
                return match ? match[1].trim() : '';
            })
            .filter(name => name !== '')
            .join(', ');
    };

    const createBenefitList = (benefitString: string): string[] => {
        return benefitString.split(',').map(benefit => benefit.trim());
    };

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200 shadow-md rounded-lg">
                <thead className="bg-gray-100">
                    <tr>
                        <th className="py-3 px-6 border-b text-left w-48">Feature</th>
                        {allProducts.map((product) => (
                            <th key={product.id} className="py-3 px-6 border-b text-center">
                                <img src={product.image} alt={product.name} className="h-16 w-16 object-contain mx-auto mb-2" />
                                <div className="font-semibold text-sm">{product.name}</div>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td className="py-3 px-6 border-b text-left font-semibold w-48">Price</td>
                        {allProducts.map(product => (
                            <td key={product.id} className="py-3 px-6 border-b text-center">{product.price}</td>
                        ))}
                    </tr>
                    {featureKeys.map((featureKey) => (
                        <tr key={featureKey}>
                            <td className="py-3 px-6 border-b text-left font-semibold capitalize w-48">
                                {featureKey === 'shortened_benefit' ? 'Benefit' : featureKey}
                            </td>
                            {allProducts.map((product) => {
                                const featureValue = product[featureKey as keyof Product];
                                return (
                                    <td key={product.id} className="py-3 px-6 border-b text-center">
                                        {featureKey === 'ingredients' ? (
                                            extractIngredientNames(featureValue as string[])
                                        ) : featureKey === 'shortened_benefit' ? (
                                            <ul className="list-disc list-inside">
                                                {createBenefitList(featureValue as string).map((item, index) => (
                                                    <li key={index}>{item}</li>
                                                ))}
                                            </ul>
                                        ) : (
                                            String(featureValue)
                                        )}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const ProductComparisonPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [mainProduct, setMainProduct] = useState<Product | null>(null);
    const [comparisonProducts, setComparisonProducts] = useState<Product[]>([]);
    const [allProducts, setAllProducts] = useState<Product[]>([]);
    const [selectedProducts, setSelectedProducts] = useState<number[]>([]);
    const [isSelectionOpen, setIsSelectionOpen] = useState(true);

    useEffect(() => {
        const productId = parseInt(id, 10);
        const foundProduct = productsData.find((p) => p.id === productId);
        setMainProduct(foundProduct || null);
        setAllProducts(productsData);  //All products available

        if (foundProduct) {
            // Filter products by the SAME collection as the main product, excluding the main product itself.
            const sameCollectionProducts = productsData
                .filter(p => p.collection === foundProduct.collection && p.id !== productId);

            // Pre-select up to 3 products from the same collection.
            const initialComparisonProducts = sameCollectionProducts.slice(0, 3);
            setComparisonProducts(initialComparisonProducts);
            setSelectedProducts(initialComparisonProducts.map(p => p.id));
        }

    }, [id]);


    const handleProductSelection = (productId: number) => {
        setSelectedProducts((prevSelected) => {
            if (prevSelected.includes(productId)) {
                return prevSelected.filter((id) => id !== productId);
            } else {
                //Limit to 3 selection only from the same collection
                return prevSelected.length < 3 ? [...prevSelected, productId] : prevSelected
            }
        });
    };

    useEffect(() => {
        // Ensure comparison products are always up-to-date with selected IDs
        const updatedComparisonProducts = selectedProducts
            .map(productId => allProducts.find(p => p.id === productId))
            .filter((product): product is Product => product !== undefined); // Type guard

        setComparisonProducts(updatedComparisonProducts);
    }, [selectedProducts, allProducts]);

    const toggleSelection = () => {
        setIsSelectionOpen(!isSelectionOpen);
    };

    if (!mainProduct) {
        return <div className="text-center py-10">Product not found.</div>;
    }

    return (
        <div className="container mx-auto p-4">
            <button
                onClick={() => navigate(-1)}
                className="mb-6 px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 transition duration-200"
            >
                ← Back
            </button>
            <h1 className="text-4xl font-bold mb-8 text-center text-gray-800">Product Comparison: {mainProduct.name}</h1>

            {/* Collapsible Product Selection Section */}
            <div className="mb-10 bg-gray-50 rounded-lg shadow-md">
                <button
                    onClick={toggleSelection}
                    className="w-full flex items-center justify-between p-4 bg-gray-100 rounded-t-lg"
                >
                    <h2 className="text-2xl font-semibold">Select Products to Compare (Max 3):</h2>
                    {isSelectionOpen ? <FaChevronUp /> : <FaChevronDown />}
                </button>

                {isSelectionOpen && (
                    <div className="p-6">
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            {/* Only show products from the SAME collection */}
                            {allProducts
                                .filter(p => p.collection === mainProduct.collection && p.id !== mainProduct.id)
                                .map((product) => (
                                    <div key={product.id} className="flex items-center">
                                        <input
                                            type="checkbox"
                                            id={`product-${product.id}`}
                                            checked={selectedProducts.includes(product.id)}
                                            onChange={() => handleProductSelection(product.id)}
                                            className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                            disabled={selectedProducts.length >= 3 && !selectedProducts.includes(product.id)}
                                        />
                                        <label htmlFor={`product-${product.id}`} className="text-sm text-gray-700 flex items-center">
                                            <img src={product.image} alt={product.name} className="h-8 w-8 object-contain mr-2" />
                                            {product.name}
                                        </label>
                                    </div>
                                ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Comparison Table */}
            <ComparisonTable mainProduct={mainProduct} comparisonProducts={comparisonProducts} />

            {/* Quirky Message */}
            <p className="text-center mt-6 text-gray-600 italic">
                Feeling lost in the ingredient jungle?  Ask our friendly AI skincare companion for help! 🌿🤖
            </p>
        </div>
    );
};

export default ProductComparisonPage;