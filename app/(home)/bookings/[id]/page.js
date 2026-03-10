import { auth } from "@/auth";
import GalleryImageFallback from "@/components/common/GalleryImageFallback";
import {
  getAmenitiesById,
  getBookingById,
  getHotelById,
  getReviewsByHotelId,
  getUsersBookings,
} from "@/database/queries";
import {
  faBed,
  faCalendar,
  faCalendarCheck,
  faCar,
  faDoorClosed,
  faDoorOpen,
  faDumbbell,
  faLocationDot,
  faPersonSwimming,
  faSink,
  faStar,
  faUmbrellaBeach,
  faUsers,
  faWifi,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { differenceInDays, format } from "date-fns";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
export const metadata = {
  title: "Booking Details - Hotel Booking",
  description: "View your booking details",
};

const BookingDetails = async ({ params: { id } }) => {
  const session = await auth();
  if (!session) {
    redirect("/login");
    return null;
  }
  const usersBookings = await getUsersBookings(session?.user?.id);
  const isUsersBooking = usersBookings.some((booking) => booking.id === id);
  const booking = await getBookingById(id);
  const hotel = await getHotelById(booking.hotelId);
  const reviews = await getReviewsByHotelId(hotel.id);
  const amenities = await getAmenitiesById(hotel.amenities);

  const getAmenityIcon = (amenity) => {
    const icons = {
      "Beach access": faUmbrellaBeach,
      "Private pool": faPersonSwimming,
      "Free Wi-Fi": faWifi,
      Kitchen: faSink,
      "Free Parking": faCar,
      "Fitness Center": faDumbbell,
    };
    return icons[amenity] || faWifi;
  };

  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), "MM/dd/yyyy");
    } catch {
      return "Date not available";
    }
  };

  const nights = differenceInDays(
    new Date(booking?.checkout),
    new Date(booking?.checkin)
  );
  const nightsPrice = Number(hotel?.pricePerNight) * nights;
  const cleaningFee = 17;
  const serviceFee = 51;

  if (!isUsersBooking) return notFound();

  return (
    <div className="min-h-screen bg-gray-50 ">
      {/* Header Title */}
      <div className="w-full border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <h1 className="text-xl font-semibold text-gray-900 py-4">
            Booking Details
          </h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Hotel Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hotel Image and Basic Info */}
            <div className="bg-white rounded-lg shadow-sm p-6 transform transition duration-300 hover:shadow-md">
              <GalleryImageFallback
                src={hotel.thumbNailUrl}
                alt="Image Not Found"
                width={1000}
                height={1000}
              />
              <div className="mt-4 flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-semibold text-gray-900">
                    {hotel.name}
                  </h2>
                  <div className="flex items-center mt-2 text-gray-600">
                    <FontAwesomeIcon
                      icon={faLocationDot}
                      className="text-primary mr-2"
                    />
                    <p>{hotel.location}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center">
                    <FontAwesomeIcon
                      icon={faStar}
                      className="text-yellow-400 mr-1"
                    />
                    <span className="font-semibold">{hotel.rating}</span>
                    <span className="text-gray-500 ml-1">
                      ({reviews.length} review{reviews.length !== 1 ? "s" : ""})
                    </span>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-gray-600">{hotel.description}</p>
            </div>

            {/* Gallery */}
            <div className="bg-white rounded-lg shadow-sm p-6 transform transition duration-300 hover:shadow-md">
              <h3 className="text-xl font-semibold mb-4">Gallery</h3>
              <div className="grid grid-cols-2 gap-4">
                {hotel.gallery.map((img, index) => (
                  <GalleryImageFallback
                    key={index}
                    src={img}
                    alt="Image Not Found"
                    className="hover:scale-[1.02] transition-transform duration-300"
                    width={500}
                    height={500}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Booking Details */}
          <div className="lg:col-span-1 space-y-6 lg:h-fit">
            {/* Room Information */}
            <div className="bg-white rounded-lg shadow-sm p-6 transform transition duration-300 hover:shadow-md  hover:scale-[1.02]">
              <h3 className="text-xl font-semibold mb-4">Room Information</h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <FontAwesomeIcon icon={faBed} className="text-primary" />
                    <span>Beds</span>
                  </div>
                  <span>{hotel.totalBeds}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <FontAwesomeIcon
                      icon={faDoorOpen}
                      className="text-primary"
                    />
                    <span>Rooms</span>
                  </div>
                  <span>{hotel.totalRooms}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <FontAwesomeIcon icon={faUsers} className="text-primary" />
                    <span>Guests</span>
                  </div>
                  <span>{hotel.totalGuests}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <FontAwesomeIcon
                      icon={faDoorClosed}
                      className="text-primary"
                    />
                    <span>Rooms Left</span>
                  </div>
                  <span>{hotel.availableRooms}</span>
                </div>
              </div>
            </div>

            {/* Stay Details */}
            <div className="bg-white rounded-lg shadow-sm p-6 transform transition duration-300 hover:shadow-md hover:scale-[1.02]">
              <h3 className="text-xl font-semibold mb-4">Stay Details</h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <FontAwesomeIcon
                      icon={faCalendar}
                      className="text-primary"
                    />
                    <div>
                      <p className="text-sm text-gray-500">Check-in</p>
                      <p className="text-gray-900">
                        {formatDate(booking.checkin)}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <FontAwesomeIcon
                      icon={faCalendarCheck}
                      className="text-primary"
                    />
                    <div>
                      <p className="text-sm text-gray-500">Check-out</p>
                      <p className="text-gray-900">
                        {formatDate(booking.checkout)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="bg-white rounded-lg shadow-sm p-6 transform transition duration-300 hover:shadow-md  hover:scale-[1.02]">
              <h3 className="text-xl font-semibold mb-4">Price Details</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">
                    ${hotel.pricePerNight} x {nights} nights
                  </span>
                  <span>${nightsPrice}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Cleaning fee</span>
                  <span>${cleaningFee}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Service fee</span>
                  <span>${serviceFee}</span>
                </div>

                <div className="pt-3 mt-3 border-t border-gray-200">
                  <div className="flex justify-between items-center font-semibold">
                    <span>Total</span>
                    <span className="text-xl text-primary">
                      {booking.totalPrice}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Hotel Highlights */}
            <div className="bg-white rounded-lg shadow-sm p-6 transform transition duration-300 hover:shadow-md hover:scale-[1.02]">
              <h3 className="text-xl font-semibold mb-4">Hotel Amenities</h3>
              <div className="space-y-6">
                {amenities.map((amenity) => (
                  <div
                    key={amenity.id}
                    className=" flex items-center space-x-3  transform transition duration-300 hover:translate-x-2"
                  >
                    <FontAwesomeIcon
                      icon={getAmenityIcon(amenity.amenity)}
                      className="text-primary text-xl"
                    />
                    <span>{amenity.amenity}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className=" rounded-lg  bg-gray-50 flex justify-center items-center">
              <Link
                href={`/hotels/${hotel.id}`}
                className="px-6 py-3 bg-primary text-white rounded-lg hover:brightness-90 transition-all hover:scale-[1.02]"
              >
                Make Sure to Leave a Review
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDetails;
