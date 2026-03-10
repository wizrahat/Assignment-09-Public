"use client";

import { faImage } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Image from "next/image";
import { useEffect, useState } from "react";

export default function GalleryImageFallback({
  src,
  alt,
  className,
  width,
  height,
}) {
  const [error, setError] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isValidating, setIsValidating] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    setIsValidating(true);
    setError(false);

    setTimeout(() => {
      if (
        src &&
        (src.startsWith("https://images.unsplash.com") ||
          src.startsWith("https://plus.unsplash.com"))
      ) {
        setImageUrl(src);
        setError(false);
      } else {
        setError(true);
        setImageUrl("");
      }
      setIsValidating(false);
    }, 500);
  }, [src]);

  // Common wrapper styles
  const wrapperClass = `relative aspect-[4/3] h-full rounded-xl w-full  ${className}`;

  // First loading state - during URL validation
  if (isValidating) {
    return (
      <div className={wrapperClass}>
        <div className="absolute inset-0 bg-gray-300 rounded-xl animate-pulse" />
      </div>
    );
  }

  // Error state
  if (error || !imageUrl) {
    return (
      <div className={wrapperClass}>
        <div className="absolute inset-0 bg-gray-100 rounded-xl flex items-center justify-center">
          <div className="text-center text-gray-400">
            <FontAwesomeIcon icon={faImage} className="w-12 h-12" />
            <p className="mt-2 text-sm font-medium">{alt}</p>
          </div>
        </div>
      </div>
    );
  }

  // Image with loading state
  return (
    <div className={wrapperClass}>
      {isLoading && (
        <div className="absolute inset-0 bg-gray-300 rounded-xl animate-pulse" />
      )}
      <Image
        src={imageUrl}
        alt={alt}
        width={width}
        height={height}
        className={`rounded-xl object-cover w-full h-full ${
          isLoading ? "opacity-0" : "opacity-100"
        } transition-opacity duration-300`}
        onError={() => setError(true)}
        onLoad={() => setIsLoading(false)}
        priority={false}
        loading="lazy"
      />
    </div>
  );
}
