import { auth } from "@/auth";
import DownloadButton from "@/components/booking/DownloadReceipt";
import {
  getBookingById,
  getHotelById,
  getReviewsByHotelId,
} from "@/database/queries";
import { formatNumber } from "@/utils/data-util";
import {
  faCheckCircle,
  faCommentAlt,
  faEnvelope,
  faStar,
  faSuitcase,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { format } from "date-fns";
import Image from "next/image";
export const metadata = {
  title: "Payment Success! - Hotel Booking",
  description: "Payment Successful for your booking",
};

export default async function SuccessPage({ params: { id, bookingId } }) {
  const hotel = await getHotelById(id);
  const booking = await getBookingById(bookingId);
  const reviews = await getReviewsByHotelId(id);
  const serializedBooking = JSON.parse(JSON.stringify(booking));
  const serializedHotel = JSON.parse(JSON.stringify(hotel));
  const session = await auth();
  const avgRating = formatNumber(
    reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length
  );
  const checkIn = new Date(booking?.checkin);
  const checkOut = new Date(booking?.checkout);
  const formattedCheckinDate = format(checkIn, "MMMM d, yyyy");

  const formattedCheckoutDate = format(checkOut, "MMMM d, yyyy");

  return (
    <>
      <div className="max-w-3xl mx-auto p-6">
        {/* <!-- Success Message Section --> */}
        <div className="text-center my-12">
          <div className="inline-block p-4 bg-green-100 rounded-full mb-6">
            <FontAwesomeIcon
              className="text-4xl text-primary"
              icon={faCheckCircle}
            />
          </div>
          <h1 className="text-3xl font-bold mb-4">Payment Successful!</h1>
          <p className="text-zinc-600 mb-8">
            Your booking has been confirmed. Check your email for details.
          </p>
        </div>

        {/* <!-- Booking Details Card --> */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-start gap-6 mb-6 pb-6 border-b">
            <Image
              src={hotel.thumbNailUrl}
              alt="Property"
              className="w-32 h-32 rounded-lg object-cover"
              width={200}
              height={200}
            />
            <div>
              <h2 className="text-2xl font-semibold mb-2">{hotel?.name}</h2>
              <div className="flex items-center mb-2">
                <FontAwesomeIcon
                  className="text-sm mr-1  text-yellow-500"
                  icon={faStar}
                />
                <span className="text-sm">
                  {" "}
                  {reviews.length > 0 && avgRating} ({reviews.length} review
                  {reviews.length !== 1 ? "s" : ""})
                </span>
              </div>
              <p className="text-zinc-600">{hotel?.description}</p>
            </div>
          </div>

          {/* <!-- Reservation Details --> */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-4">Reservation Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-zinc-600 text-sm">Check-in</span>
                  <span className="text-zinc-500 text-sm">
                    {" "}
                    {formattedCheckinDate}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-600 text-sm">Check-out</span>
                  <span className="text-zinc-500 text-sm">
                    {" "}
                    {formattedCheckoutDate}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-600 text-sm">Guests</span>
                  <span className="text-zinc-500 text-sm">
                    {booking?.guests} guest
                    {Number(booking?.guests) !== 1 && "s"}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Payment Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-zinc-600">Total amount paid</span>
                  <span className="font-semibold">
                    ${formatNumber(booking?.totalPrice)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-600 text-sm">Booking ID</span>
                  <span>{booking?.id}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* <!-- Next Steps --> */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h3 className="text-xl font-semibold mb-6">Next Steps</h3>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="text-primary">
                <FontAwesomeIcon icon={faEnvelope} className="text-xl" />
              </div>
              <div>
                <h4 className="font-semibold mb-1">Check your email</h4>
                <p className="text-zinc-600">
                  We&apos;ve sent your confirmation and trip details to your
                  email address.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="text-primary">
                <FontAwesomeIcon className="text-xl" icon={faCommentAlt} />
              </div>
              <div>
                <h4 className="font-semibold mb-1">Message your host</h4>
                <p className="text-zinc-600">
                  Introduce yourself and let them know your travel plans.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="text-primary">
                <FontAwesomeIcon className="text-xl" icon={faSuitcase} />
              </div>
              <div>
                <h4 className="font-semibold mb-1">Plan your trip</h4>
                <p className="text-zinc-600">
                  Review house rules and check-in instructions in your trip
                  details.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* <!-- Action Buttons --> */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <DownloadButton
            booking={serializedBooking}
            hotel={serializedHotel}
            session={session}
            styles={
              "px-6 py-3 bg-primary text-white rounded-lg hover:brightness-90"
            }
          />
        </div>

        {/* <!-- Need Help Section --> */}
        <div className="mt-12 text-center">
          <p className="text-zinc-600">Need help with your booking?</p>
          <a href="#" className="text-primary hover:underline">
            Visit our Help Center
          </a>
        </div>
      </div>
    </>
  );
}
