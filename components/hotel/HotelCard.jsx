import { getReviewsByHotelId } from "@/database/queries";
import { formatNumber } from "@/utils/data-util";
import { faBed, faStar } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import CardImageFallback from "../common/CardImageFallback";

const HotelCard = async ({ details }) => {
  const reviews = await getReviewsByHotelId(details.id);
  const avgRating = formatNumber(
    reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length
  );

  return (
    <Link href={`/hotels/${details.id}`} className="block group">
      <div>
        <div className="relative">
          <CardImageFallback
            src={details.thumbNailUrl}
            alt={details.name}
            className="  h-64 rounded-xl transition-transform group-hover:scale-105"
          />
          <div className="absolute top-3 right-3 px-3 py-1 text-xs font-semibold rounded-full text-zinc-800 bg-white/80">
            <FontAwesomeIcon className="inline-block mr-1" icon={faBed} />
            {details.availableRooms} Rooms Left
          </div>
        </div>
        <div className="mt-3">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold">{details.name}</h3>
            <div className="flex items-center">
              <FontAwesomeIcon
                className="w-4 h-4 text-yellow-500"
                icon={faStar}
              />
              {reviews.length > 0 ? (
                <span className="ml-1 text-zinc-600">{avgRating}</span>
              ) : (
                <span className="ml-1 text-zinc-600">No Reviews</span>
              )}
            </div>
          </div>
          <p className="mt-1 text-sm text-zinc-500">{details.location}</p>
          <div className="flex justify-between items-center mt-2">
            <div>
              <span className="font-bold mr-2">${details.pricePerNight}</span>
              <span className="text-sm text-zinc-500">per night</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default HotelCard;
