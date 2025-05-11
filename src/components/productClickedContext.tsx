import React, { createContext, useContext, useState } from "react";

interface ProductClickContextType {
  productNotClicked: boolean;
  setProductNotClicked: (value: boolean) => void;
}

const ProductClickContext = createContext<ProductClickContextType | undefined>(undefined);

export const ProductClickProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [productNotClicked, setProductNotClicked] = useState(true);

  return (
    <ProductClickContext.Provider value={{ productNotClicked, setProductNotClicked }}>
      {children}
    </ProductClickContext.Provider>
  );
};

export const useProductClick = () => {
  const context = useContext(ProductClickContext);
  if (!context) {
    throw new Error("useProductClick must be used within a ProductClickProvider");
  }
  return context;
};
