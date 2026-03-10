"use client";
import {
  faArrowsUpDown,
  faChevronDown,
  faSlidersH,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

const FilterSortBar = ({ amenitiesOptions }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [filters, setFilters] = useState({
    priceRange: searchParams.get("price") || "all",
    rating: searchParams.get("rating") || "all",
    amenities: searchParams.get("amenities")
      ? searchParams.get("amenities").split(",")
      : [],
  });

  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "Default");

  const priceRanges = [
    { label: "All Prices", value: "all" },
    { label: "Under $100", value: "0-100" },
    { label: "$100 - $200", value: "100-200" },
    { label: "$200 - $300", value: "200-300" },
    { label: "Over $300", value: "301-inf" },
  ];

  const sortOptions = [
    { label: "Default", value: "" },
    { label: "Price: Low to High", value: "price-asc" },
    { label: "Price: High to Low", value: "price-desc" },
    { label: "Rating: High to Low", value: "rating-desc" },
  ];

  const updateURL = (currentFilters, currentSort) => {
    const params = new URLSearchParams();

    if (currentSort && currentSort !== "Default") {
      params.set("sort", currentSort);
    }

    if (currentFilters.priceRange !== "all") {
      params.set("price", currentFilters.priceRange);
    }

    if (currentFilters.rating !== "all") {
      params.set("rating", currentFilters.rating);
    }

    if (currentFilters.amenities.length > 0) {
      params.set("amenities", currentFilters.amenities.join(","));
    }

    const searchTerm = searchParams.get("search");
    if (searchTerm) {
      params.set("search", searchTerm);
    }

    params.set("page", "1");

    router.push(`/?${params.toString()}`);
  };

  const handleFilterChange = (filterType, value) => {
    const newFilters = { ...filters };

    if (filterType === "amenities") {
      const currentAmenities = [...newFilters.amenities];
      const valueIndex = currentAmenities.indexOf(value);

      if (valueIndex !== -1) {
        currentAmenities.splice(valueIndex, 1);
      } else {
        currentAmenities.push(value);
      }

      newFilters.amenities = currentAmenities;
    } else {
      newFilters[filterType] = value;
    }

    setFilters(newFilters);
    updateURL(newFilters, sortBy);
  };

  const handleSortChange = (value) => {
    setSortBy(value);
    setIsSortOpen(false);
    updateURL(filters, value);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isSortOpen && !event.target.closest(".sort-container")) {
        setIsSortOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isSortOpen]);

  useEffect(() => {
    const urlFilters = {
      priceRange: searchParams.get("price") || "all",
      rating: searchParams.get("rating") || "all",
      amenities: searchParams.get("amenities")
        ? searchParams.get("amenities").split(",")
        : [],
    };
    const urlSort = searchParams.get("sort") || "Default";

    setFilters(urlFilters);
    setSortBy(urlSort);
  }, [searchParams]);

  return (
    <div className="mb-6 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-lg shadow-sm">
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-md transition-colors"
          >
            <FontAwesomeIcon icon={faSlidersH} className="w-4 h-4" />
            <span>Filters</span>
            <FontAwesomeIcon
              icon={faChevronDown}
              className={`w-4 h-4 transition-transform duration-200 ${
                isFilterOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          <div className="relative sort-container">
            <button
              onClick={() => setIsSortOpen(!isSortOpen)}
              className="flex items-center gap-2 w-[16.7rem] px-4 py-2 bg-gray-50  hover:bg-gray-100 rounded-md transition-colors"
            >
              <FontAwesomeIcon
                icon={faArrowsUpDown}
                className={`w-4 h-4 transition-transform duration-200 ${
                  isSortOpen ? "rotate-180" : ""
                }`}
              />
              <span>
                Sort by:{" "}
                {sortOptions.find((opt) => opt.value === sortBy)?.label ||
                  "Default"}
              </span>
            </button>
            <div
              className={`absolute w-full top-full z-50 mt-2 bg-white rounded-md border shadow-lg 
    origin-top transform transition-all duration-200 ease-out
    ${
      isSortOpen
        ? "opacity-100 scale-100 translate-y-0"
        : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
    }`}
            >
              {sortOptions.map((option, index) => (
                <button
                  key={option.value}
                  onClick={() => handleSortChange(option.value)}
                  className={`w-full text-left px-4 py-2.5 transition-all duration-200 ease-out
                  hover:bg-gray-50 relative overflow-hidden
                  ${sortBy === option.value ? "bg-blue-50 text-blue-600" : ""}
                  ${
                    sortBy === "Default" &&
                    option.label === "Default" &&
                    "bg-blue-50 text-blue-600"
                  }
                  ${
                    isSortOpen
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-4"
                  }
                  first:rounded-t-md last:rounded-b-md
                  hover:pl-6
                  `}
                  style={{
                    transitionDelay: `${isSortOpen ? index * 60 : 0}ms`,
                  }}
                >
                  <span className="relative z-10 transition-transform duration-200">
                    {option.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
            isFilterOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden">
            <div
              className={`bg-white mt-2 p-4 rounded-lg shadow-sm transition-all duration-300 ease-out ${
                isFilterOpen
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 -translate-y-4"
              }`}
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div
                  className={`transition-all duration-300 ease-out ${
                    isFilterOpen
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-6"
                  }`}
                  style={{
                    transitionDelay: "100ms",
                  }}
                >
                  <h3 className="font-medium mb-3">Price Range</h3>
                  <div className="space-y-2">
                    {priceRanges.map((range) => (
                      <label
                        key={range.value}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="priceRange"
                          value={range.value}
                          checked={filters.priceRange === range.value}
                          onChange={(e) =>
                            handleFilterChange("priceRange", e.target.value)
                          }
                          className="text-blue-600 focus:ring-blue-500"
                        />
                        <span>{range.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div
                  className={`transition-all duration-300 ease-out ${
                    isFilterOpen
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-6"
                  }`}
                  style={{
                    transitionDelay: "150ms",
                  }}
                >
                  <h3 className="font-medium mb-3">Rating</h3>
                  <div className="space-y-2">
                    {["all", "5", "4", "3", "2"].map((rating) => (
                      <label
                        key={rating}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="rating"
                          value={rating}
                          checked={filters.rating === rating}
                          onChange={(e) =>
                            handleFilterChange("rating", e.target.value)
                          }
                          className="text-blue-600 focus:ring-blue-500"
                        />
                        <span>
                          {rating === "all"
                            ? "All Ratings"
                            : `${rating}+ Stars`}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div
                  className={`transition-all duration-300 ease-out ${
                    isFilterOpen
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-6"
                  }`}
                  style={{
                    transitionDelay: "200ms",
                  }}
                >
                  <h3 className="font-medium mb-3">Amenities</h3>
                  <div className="space-y-2">
                    {amenitiesOptions?.map((amenity) => (
                      <label
                        key={amenity.id}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          value={amenity.id}
                          checked={filters.amenities.includes(amenity.id)}
                          onChange={(e) =>
                            handleFilterChange("amenities", e.target.value)
                          }
                          className="text-blue-600 focus:ring-blue-500"
                        />
                        <span>{amenity.amenity}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterSortBar;
