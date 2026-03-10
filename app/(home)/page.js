// app/page.js
import FilterSortBar from "@/components/hotel/FilterSortBar";
import HotelCard from "@/components/hotel/HotelCard";
import {
  getAllAmenities,
  getAllHotels,
  getHotelCount,
} from "@/database/queries";
import {
  faChevronLeft,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import { redirect } from "next/navigation";

const HOTELS_PER_PAGE = 8;
export const metadata = {
  title: "Hotel Booking",
  description: "Book your next vacation with ease",
};

export default async function Home({ searchParams }) {
  const currentPage = Number(searchParams.page) || 1;
  const searchTerm = searchParams.search || "";
  const skip = (currentPage - 1) * HOTELS_PER_PAGE;
  const amenities = await getAllAmenities();
  const serializedAmenities = JSON.parse(JSON.stringify(amenities));
  const filters = {
    priceRange: searchParams.price || "all",
    rating: searchParams.rating || "all",
    amenities: searchParams.amenities ? searchParams.amenities.split(",") : [],
  };
  const sortBy = searchParams.sort || "recommended";

  const generatePageUrl = (pageNumber) => {
    const params = new URLSearchParams();

    params.set("page", pageNumber.toString());

    if (searchTerm) params.set("search", searchTerm);

    if (filters.priceRange !== "all") params.set("price", filters.priceRange);
    if (filters.rating !== "all") params.set("rating", filters.rating);
    if (filters.amenities.length > 0)
      params.set("amenities", filters.amenities.join(","));

    if (sortBy !== "recommended") params.set("sort", sortBy);

    return `/?${params.toString()}`;
  };

  const [totalHotels, hotels] = await Promise.all([
    getHotelCount(searchTerm, filters),
    getAllHotels(
      skip,
      HOTELS_PER_PAGE,
      searchTerm.toLowerCase().trim(),
      filters,
      sortBy
    ),
  ]);

  const totalPages = Math.ceil(totalHotels / HOTELS_PER_PAGE);

  if (currentPage > totalPages && totalPages > 0) {
    redirect(generatePageUrl(1));
  }

  const getPageNumbers = () => {
    const delta = 2;
    const range = [];
    const rangeWithDots = [];
    let l;

    range.push(1);

    if (totalPages <= 1) return range;

    for (let i = currentPage - delta; i <= currentPage + delta; i++) {
      if (i > 1 && i < totalPages) {
        range.push(i);
      }
    }

    if (totalPages > 1) {
      range.push(totalPages);
    }

    for (let i of range) {
      if (l) {
        if (i - l > 1) {
          rangeWithDots.push("...");
        }
      }
      rangeWithDots.push(i);
      l = i;
    }

    return rangeWithDots;
  };

  return (
    <>
      <FilterSortBar amenitiesOptions={serializedAmenities} />
      <section className="px-6">
        {hotels.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 mx-auto max-w-7xl sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {hotels.map((hotel) => (
              <HotelCard key={hotel.id} details={hotel} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold text-gray-900">
              {searchTerm
                ? "No hotels found matching your search"
                : currentPage === 1
                ? "No hotels available"
                : "No more hotels"}
            </h2>
            <p className="mt-2 text-gray-600">
              {searchTerm
                ? "Try different search terms"
                : currentPage === 1
                ? "Come back later"
                : "Please try a different page or return to the home page."}
            </p>
            {(currentPage > 1 || searchTerm) && (
              <Link
                href={generatePageUrl(1)}
                className="mt-4 inline-block text-blue-600 hover:text-blue-800"
              >
                Return to first page
              </Link>
            )}
          </div>
        )}
      </section>

      {totalPages > 1 && (
        <div className="flex justify-center mt-8">
          <nav aria-label="Page navigation">
            <ul className="inline-flex items-center -space-x-px">
              {/* Previous button */}
              <li>
                <Link
                  href={generatePageUrl(currentPage > 1 ? currentPage - 1 : 1)}
                  className={`block px-3 py-2 ml-0 leading-tight bg-white rounded-l-lg border text-zinc-500 border-zinc-300 hover:bg-zinc-100 hover:text-zinc-700 ${
                    currentPage === 1 ? "pointer-events-none opacity-50" : ""
                  }`}
                >
                  <span className="sr-only">Previous</span>
                  <FontAwesomeIcon icon={faChevronLeft} />
                </Link>
              </li>

              {/* Page numbers with ellipsis */}
              {getPageNumbers().map((item, index) => (
                <li key={index}>
                  {item === "..." ? (
                    <span className="px-3 py-2 leading-tight bg-white border text-zinc-500 border-zinc-300 cursor-default">
                      {item}
                    </span>
                  ) : (
                    <Link
                      href={generatePageUrl(item)}
                      className={`px-3 py-2 leading-tight border ${
                        currentPage === item
                          ? "bg-blue-200 text-blue-600 border-blue-300"
                          : "bg-white text-zinc-500 border-zinc-300 hover:bg-zinc-100 hover:text-zinc-700"
                      }`}
                    >
                      {item}
                    </Link>
                  )}
                </li>
              ))}

              {/* Next button */}
              <li>
                <Link
                  href={generatePageUrl(
                    currentPage < totalPages ? currentPage + 1 : totalPages
                  )}
                  className={`block px-3 py-2 leading-tight bg-white rounded-r-lg border text-zinc-500 border-zinc-300 hover:bg-zinc-100 hover:text-zinc-700 ${
                    currentPage === totalPages
                      ? "pointer-events-none opacity-50"
                      : ""
                  }`}
                >
                  <span className="sr-only">Next</span>
                  <FontAwesomeIcon icon={faChevronRight} />
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </>
  );
}
