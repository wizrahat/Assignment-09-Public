import { auth } from "@/auth";
import { getHotelById } from "@/database/queries";
import Image from "next/image";
import Link from "next/link";
import DownloadButton from "./DownloadReceipt";

export default async function BookingCard({ booking }) {
  const session = await auth();
  const hotel = await getHotelById(booking.hotelId);
  const serializeHotel = JSON.parse(JSON.stringify(hotel));
  const sirializeBooking = JSON.parse(JSON.stringify(booking));
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(booking.bookingDate));
  return (
    <div className="flex justify-between items-center p-4 bg-white rounded-lg shadow-md transition-all duration-300 ease-in-out hover:scale-[1.025] hover:shadow-lg">
      <Link href={`/hotels/${booking?.hotelId}`}>
        <div className="flex items-center space-x-4">
          <Image
            src={hotel?.thumbNailUrl}
            alt={hotel?.name}
            className="object-cover w-24 h-24 rounded-md"
            width={96}
            height={96}
          />
          <div>
            <h2 className="text-lg font-semibold text-zinc-800">
              {booking?.name}
            </h2>
            <p className="text-sm text-zinc-500">
              Booking Date: {formattedDate}
            </p>
            <p className="text-sm text-zinc-500">Booking Code: #{booking.id}</p>
          </div>
        </div>
      </Link>

      <div className="flex flex-col gap-4 justify-center sm:flex-row">
        <Link
          href={`bookings/${booking?.id}`}
          className="px-3 py-2 text-sm text-white rounded-lg bg-primary hover:brightness-90"
        >
          View Booking Details
        </Link>
        <DownloadButton
          booking={sirializeBooking}
          hotel={serializeHotel}
          session={session}
          styles="px-3 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 "
        />
      </div>
    </div>
  );
}
