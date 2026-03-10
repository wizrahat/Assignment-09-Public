import { auth } from "@/auth";
import { getHotelById, getReviewsByHotelId } from "@/database/queries";
import { formatNumber } from "@/utils/data-util";
import { faEdit, faStar } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import CardImageFallback from "../common/CardImageFallback";
import HotelDeleteModal from "./HotelDeleteModal";

export default async function ManagedHotelCard({ hotelId }) {
  const session = await auth();
  const hotel = await getHotelById(hotelId);
  const reviews = await getReviewsByHotelId(hotelId);

  const avgRating =
    reviews?.reduce((acc, review) => acc + review.rating, 0) / reviews?.length;
  formatNumber();

  return (
    <div className=" cursor-pointer">
      <div className="relative">
        <Link href={`/hotels/${hotelId}`}>
          <CardImageFallback
            src={hotel.thumbNailUrl}
            alt={hotel.name}
            className="  h-48 rounded-md transition-all hover:scale-105"
            width={200}
            height={200}
          />
        </Link>
        <div className="absolute top-4 right-4 px-3 py-1 text-sm font-semibold rounded-full bg-white/80">
          <FontAwesomeIcon className="mr-1 text-yellow-500" icon={faStar} />

          {reviews?.length > 0 ? avgRating : "No Reviews"}
        </div>
      </div>
      <div className="p-4">
        <h2 className="mb-2 text-lg font-semibold text-zinc-800">
          {hotel.name}
        </h2>
        <div className="flex justify-between items-center">
          <span className="text-zinc-600">
            {hotel.availableRooms} Rooms Available
          </span>
          <span className="font-semibold text-rose-600">
            ${hotel.pricePerNight}/night
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-zinc-500">Location: {hotel.location}</span>
          <div className="space-x-2">
            <Link
              href={`/manage/${hotelId}`}
              className="text-blue-500 hover:text-blue-600"
            >
              <FontAwesomeIcon icon={faEdit} />
            </Link>
            <HotelDeleteModal hotelId={hotelId} userId={session?.user?.id} />
          </div>
        </div>
      </div>
    </div>
  );
}
