import { auth } from "@/auth";
import ManagedHotelCard from "@/components/manage/ManagedHotelCard";
import { getUserByEmail } from "@/database/queries";
import { convertIdInArray } from "@/utils/data-util";
import { faEdit } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import { redirect } from "next/navigation";
export const metadata = {
  title: "Manage Hotels - Hotel Booking",
  description: "Manage your hotels ",
};
export default async function ManagedHotelListPage() {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }
  const user = await getUserByEmail(session?.user?.email);
  const managedHotels = convertIdInArray(user?.managedHotels || []);

  return (
    <div className="px-4 pb-8 mx-auto max-w-7xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-zinc-800">Manage Hotels</h1>
        <Link
          href="/manage/new"
          className="px-4 py-2 text-white rounded-lg transition-colors bg-primary hover:brightness-90"
        >
          + Create Hotel
        </Link>
      </div>
      {managedHotels.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {managedHotels.map((id) => (
            <ManagedHotelCard key={id} hotelId={id} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 flex justify-center items-center h-[65vh] ">
          <div>
            <FontAwesomeIcon
              className="mx-auto mb-4 w-16 h-16 text-zinc-800"
              icon={faEdit}
            />
            <h2 className="text-2xl font-semibold text-gray-900">
              You haven&apos;t created any hotels yet.
            </h2>
            <p className="mt-2 text-gray-600">Create a hotel to get started.</p>
          </div>
        </div>
      )}
    </div>
  );
}
