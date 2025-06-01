// utils/api.js or utils/productApi.js

import { getOrCreateSessionId } from "./utils";

type ProductContext = {
    productName: string;
};

const sessionId = getOrCreateSessionId();

export const sendProductName = async ({ productName }: ProductContext) => {
    try {
        const response = await fetch(`https://textagentbaseline-kekj.onrender.com/product/${sessionId}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ product_name: productName }),
        });

        if (!response.ok) {
            throw new Error(`Failed to send product name: ${response.status}`);
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error sending product name:", error);
        return null;
    }
};
