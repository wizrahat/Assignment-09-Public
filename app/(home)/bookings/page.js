import { auth } from "@/auth";
import BookingCard from "@/components/booking/BookingCard";
import { getUsersBookings } from "@/database/queries";
import { faSuitcaseRolling } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";

import { redirect } from "next/navigation";
export const metadata = {
  title: "Bookings - Hotel Booking",
  description: "View your bookings",
};
const BookingsPage = async () => {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }
  const bookings = await getUsersBookings(session?.user?.id);

  return (
    <>
      <div className="px-4 py-8 mx-auto max-w-4xl">
        <h1 className="mb-6 text-3xl font-bold">My Bookings</h1>
        {bookings.length > 0 ? (
          <div className="space-y-4">
            {/* <!-- Booking Item 1 --> */}
            {bookings.map((booking) => (
              <BookingCard key={booking.id} booking={booking} />
            ))}

            {/* <!-- Booking Item 2 --> */}
          </div>
        ) : (
          <div
            id="empty-state"
            className="py-12 text-center h-[65vh] flex justify-center items-center"
          >
            <div>
              {" "}
              <FontAwesomeIcon
                className="mx-auto mb-4 w-16 h-16 text-zinc-800 "
                icon={faSuitcaseRolling}
              />
              <h2 className="mb-2 text-2xl font-semibold text-gray-800">
                No Bookings Yet
              </h2>
              <p className="text-lg text-zinc-500 mb-3">
                You haven&apos;t made any bookings.
              </p>
              <Link
                href="/"
                className="inline-block py-3 px-6 text-center text-white rounded-lg transition-all bg-primary hover:brightness-90"
              >
                Explore Hotels
              </Link>
            </div>
          </div>
        )}

        {/* <!-- Empty State (Optional) --> */}
      </div>
    </>
  );
};

export default BookingsPage;
