// "use client";
// import React, { useEffect } from "react";

import { auth } from "@/auth";
import ManagedHotel from "@/components/manage/ManagedHotel";
import {
  getAllAmenities,
  getHotelById,
  getUserByEmail,
} from "@/database/queries";
import { redirect } from "next/navigation";
export async function generateMetadata({ params: { id } }) {
  const title =
    id === "new"
      ? "Create Hotel - Hotel Booking"
      : "Edit Hotel - Hotel Booking";

  const description =
    id === "new" ? "Create a new hotel" : "Edit your hotel details";
  return {
    title,
    description,
  };
}
export default async function ManagedHotelPage({ params: { id } }) {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }
  const user = await getUserByEmail(session?.user?.email);
  const doesUserHaveManagedHotel =
    id === "new" ? true : user?.managedHotels?.includes(id);
  if (!doesUserHaveManagedHotel) {
    redirect("/manage");
  }
  const amenities = await getAllAmenities();
  const hotel = await getHotelById(id);
  const serializedHotel = JSON.parse(JSON.stringify(hotel));
  const serializedAmenities = JSON.parse(JSON.stringify(amenities));
  const serializedUser = JSON.parse(JSON.stringify(user));

  return (
    <div className="relative px-6 py-8 mx-auto max-w-7xl">
      <ManagedHotel
        amenitiesList={serializedAmenities}
        user={serializedUser}
        hotel={id === "new" ? null : serializedHotel}
      />
    </div>
  );
}
