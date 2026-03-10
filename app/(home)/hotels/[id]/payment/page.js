import { auth } from "@/auth";
import Payment from "@/components/payment/Payment";
import { getHotelById, getReviewsByHotelId } from "@/database/queries";
import { faChevronLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
export const metadata = {
  title: "Payment - Hotel Booking",
  description: "Pay for your booking",
};

const PaymentPage = async ({
  params: { id },
  searchParams: { checkin, checkout, guests },
}) => {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }
  if (!checkin || !checkout || !guests) {
    notFound();
  }
  const hotel = await getHotelById(id);
  const serializedHotel = JSON.parse(JSON.stringify(hotel));
  const reviews = await getReviewsByHotelId(hotel?.id);
  const serializedReviews = JSON.parse(JSON.stringify(reviews));

  return (
    <div className="px-6 py-8 mx-auto max-w-7xl ">
      {/* Back Button */}
      <div className="mb-8">
        <Link
          href={`/hotels/${id}?checkin=${checkin}&checkout=${checkout}&guests=${guests}`}
          className="text-zinc-800 hover:underline"
        >
          <FontAwesomeIcon className="mr-2" icon={faChevronLeft} />
          Go back
        </Link>
      </div>

      {/* Main Content Grid */}
      <Payment
        checkin={checkin}
        checkout={checkout}
        guests={guests}
        hotel={serializedHotel}
        reviews={serializedReviews}
        session={session}
      />
    </div>
  );
};

export default PaymentPage;
