import { auth } from "@/auth";
import GalleryImageFallback from "@/components/common/GalleryImageFallback";
import BookingForm from "@/components/hotel/details/BookingForm";
import ReviewCard from "@/components/hotel/details/ReviewCard";
import ReviewModal from "@/components/hotel/details/ReviewModal";
import {
  getAmenitiesById,
  getHotelById,
  getReviewsByHotelId,
  getUserByEmail,
  getUsersBookings,
} from "@/database/queries";
import { formatNumber } from "@/utils/data-util";
import {
  faBed,
  faDoorClosed,
  faDoorOpen,
  faPerson,
  faStar,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export async function generateMetadata({ params: { id } }) {
  const hotel = await getHotelById(id);

  return {
    title: `${hotel.name} - Hotel Booking`,
    description: hotel.description,
    openGraph: {
      title: `${hotel.name} - Hotel Booking`,
      description: hotel.description,
      url: `${process.env.URL}hotels/${id}`,
      images: [
        {
          url: hotel.thumbNailUrl,
          alt: `Thumbnail of ${hotel.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${hotel.name} - Hotel Booking`,
      description: hotel.description,
      images: [hotel.thumbNailUrl],
      alt: `Thumbnail of ${hotel.name}`,
    },
  };
}

const HotelDetailsPage = async ({ params: { id } }) => {
  const session = await auth();
  const userDoc = await getUserByEmail(session?.user?.email);
  // Serialize the user data
  const user = userDoc ? JSON.parse(JSON.stringify(userDoc)) : null;

  const hotel = await getHotelById(id);
  const reviews = await getReviewsByHotelId(id);
  const bookings = await getUsersBookings(user?.id);

  // Serialize the reviews data
  const serializedBookings = JSON.parse(JSON.stringify(bookings));
  const serializedReviews = JSON.parse(JSON.stringify(reviews));
  const serializedHotel = JSON.parse(JSON.stringify(hotel));

  const amenities = await getAmenitiesById(hotel.amenities);
  const avgRating = formatNumber(
    reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length
  );

  return (
    <>
      <div className="px-6 py-8 mx-auto max-w-7xl">
        {/* <!-- Property Title and Rating --> */}
        <div className="mb-6">
          <h1 className="mb-2 text-3xl font-bold">{hotel.name}</h1>
          <div className="flex items-center text-gray-600">
            {reviews.length > 0 && (
              <>
                {" "}
                <FontAwesomeIcon className="text-yellow-400" icon={faStar} />
                <span>{avgRating} · </span>
              </>
            )}

            <span className="ml-2">
              {reviews.length} review
              {reviews.length !== 1 ? "s" : ""}
            </span>
            <span className="mx-2">·</span>
            <span className="">{hotel.location}</span>
          </div>
        </div>

        {/* <!-- Image Gallery --> */}
        <div className="grid grid-cols-4 grid-rows-2 gap-4 mb-8 h-[500px]">
          <div className="col-span-2 row-span-2">
            <GalleryImageFallback
              src={hotel.thumbNailUrl}
              alt="Image Not Found"
              width={500}
              height={500}
            />
          </div>
          {hotel.gallery.map((image, index) => (
            <div key={index}>
              <GalleryImageFallback
                src={image}
                alt="Image Not Found"
                width={300}
                height={300}
              />
            </div>
          ))}
        </div>

        {/* <!-- Property Details --> */}
        <div className="grid grid-cols-3 gap-8">
          {/* <!-- Left Column: Property Description --> */}
          <div className="col-span-2">
            <div className="pb-6 mb-6 border-b">
              <h2 className="mb-4 text-2xl font-semibold">
                entire villa hosted by {hotel.owner}
              </h2>
              <div className="grid grid-cols-4 gap-4 text-gray-600">
                <div className="flex gap-2 items-center">
                  <FontAwesomeIcon icon={faPerson} />
                  <span>{hotel.totalGuests} Guests</span>
                </div>
                <div className="flex gap-2 items-center">
                  <FontAwesomeIcon icon={faDoorOpen} />
                  <span>{hotel.totalRooms} Rooms</span>
                </div>
                <div className="flex gap-2 items-center">
                  <FontAwesomeIcon icon={faBed} />
                  <span>{hotel.totalBeds} Beds</span>
                </div>
                <div className="flex gap-2 items-center">
                  <FontAwesomeIcon icon={faDoorClosed} />
                  <span>{hotel.availableRooms} Rooms Left</span>
                </div>
              </div>
            </div>

            {/* <!-- Description --> */}
            <div className="mb-6">
              <h3 className="mb-4 text-xl font-semibold">About this place</h3>
              <p className="leading-relaxed text-gray-700">
                {hotel.description}
              </p>
            </div>

            {/* <!-- Amenities --> */}
            <div>
              <h3 className="mb-4 text-xl font-semibold">
                What this place offers
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {amenities.map((item) => (
                  <div key={item.id} className="flex gap-2 items-center">
                    <i className="fa-solid fa-umbrella-beach"></i>{" "}
                    {/* Replace with a dynamic icon if needed */}
                    <span>{item.amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* <!-- Right Column: Booking Card --> */}
          <BookingForm
            hotel={serializedHotel}
            reviews={serializedReviews}
            avgRating={avgRating}
            session={session}
          />
        </div>
      </div>

      {/* <!-- Reviews Section --> */}
      <div className="px-6 py-12 mx-auto max-w-7xl border-t">
        {/* <!-- Reviews Header with Average Rating --> */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex gap-4 items-center">
            <h2 className="text-2xl font-semibold">Reviews</h2>
            <div className="flex items-center">
              {reviews.length > 0 && (
                <>
                  <FontAwesomeIcon
                    className="text-yellow-500 mr-2"
                    icon={faStar}
                  />

                  <span className="text-xl font-semibold">{avgRating}</span>
                  <span className="mx-2">·</span>
                </>
              )}

              <span className="text-gray-600">
                {reviews.length} review
                {reviews.length > 1 || (reviews.length === 0 && "s")}
              </span>
            </div>
          </div>

          <ReviewModal
            reviews={serializedReviews}
            user={user}
            hotelId={id}
            bookings={serializedBookings}
            session={session}
          />
        </div>

        {/* <!-- Reviews Grid --> */}
        <div
          className={
            reviews.length > 0
              ? "grid grid-cols-2 gap-8 "
              : "flex justify-center items-center"
          }
        >
          {/* <!-- Review Card 1 --> */}
          {reviews.length > 0 ? (
            reviews.map((review, i) => <ReviewCard review={review} key={i} />)
          ) : (
            <div className="text-center py-12 ">
              <h2 className="text-2xl font-semibold text-gray-900">
                This Hotel has no reviews
              </h2>
              <p className="mt-2 text-gray-600">
                Be the first to review this hotel.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default HotelDetailsPage;
