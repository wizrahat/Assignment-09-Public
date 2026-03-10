"use client";

import { faImage } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Image from "next/image";
import { useEffect, useState } from "react";

export default function CardImageFallback({ src, alt, className }) {
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [imgSrc, setImgSrc] = useState(null);

  useEffect(() => {
    setImgSrc(src);
    setError(false);
    setIsLoading(true);
  }, [src]);

  const handleError = () => {
    setError(true);
    setIsLoading(false);
  };

  if (!imgSrc || error) {
    return (
      <div className={className}>
        {isLoading ? (
          <div className="w-full h-full bg-gray-300 rounded-xl animate-pulse" />
        ) : (
          <div className="w-full h-full bg-gray-100 rounded-xl flex items-center justify-center">
            <div className="flex flex-col items-center text-gray-400">
              <FontAwesomeIcon icon={faImage} className="w-8 h-8" />
              <span className="mt-2 text-sm">Image Not Found</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative">
      {isLoading && (
        <div
          className={`${className} bg-gray-300 animate-pulse absolute inset-0 rounded-xl`}
        />
      )}
      <Image
        src={imgSrc}
        alt={alt}
        className={` object-cover w-full ${
          isLoading ? "opacity-0" : "opacity-100"
        } transition-opacity duration-300 ${className}`}
        width={400}
        height={400}
        onError={handleError}
        onLoad={() => setIsLoading(false)}
        loading="lazy"
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      />
    </div>
  );
}
