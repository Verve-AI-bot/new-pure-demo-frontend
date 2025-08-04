// utils/api.js or utils/productApi.js
"use client";
import { getOrCreateSessionId } from "./helpers";

type ProductContext = {
  productName: string;
};

export const sendProductName = async ({ productName }: ProductContext) => {
  const sessionId = getOrCreateSessionId();
  try {
    const response = await fetch(
      `https://langchain-chatbot-ey17.onrender.com/product/${sessionId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ product_name: productName }),
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to send product name: ${response.status}`);
    }

    const data = await response.json();
    console.log("data", data);
    return data;
  } catch (error) {
    console.error("Error sending product name:", error);
    return null;
  }
};
