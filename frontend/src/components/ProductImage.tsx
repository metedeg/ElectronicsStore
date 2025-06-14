import React, { useState } from 'react';
interface ProductImageProps {
  src: string | null;
  alt: string;
  className?: string;
  fallbackClassName?: string;
}
const ProductImage: React.FC<ProductImageProps> = ({ 
  src, 
  alt, 
  className = '', 
  fallbackClassName = '' 
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const handleError = () => {
    setHasError(true);
    setIsLoading(false);
  };
  const handleLoad = () => {
    setIsLoading(false);
  };
  if (hasError || !src) {
    return (
      <div className={`bg-gray-200 flex items-center justify-center ${fallbackClassName || className}`}>
        <div className="text-center text-gray-500">
          <svg 
            className="mx-auto h-12 w-12 mb-2" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={1} 
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" 
            />
          </svg>
          <span className="text-xs">No Image</span>
        </div>
      </div>
    );
  }
  return (
    <>
      {isLoading && (
        <div className={`bg-gray-200 animate-pulse ${className}`} />
      )}
      <img
        src={src}
        alt={alt}
        className={`${className} ${isLoading ? 'hidden' : ''}`}
        onError={handleError}
        onLoad={handleLoad}
      />
    </>
  );
};
export default ProductImage;
