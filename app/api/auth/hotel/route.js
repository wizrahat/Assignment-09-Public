import { hotelModel } from "@/models/hotel-model";
import { userModel } from "@/models/user-model";
import { dbConnect } from "@/service/mongo";
import { NextResponse } from "next/server";

export const POST = async (request) => {
  try {
    const { data, hotelId, userId } = await request.json();
    const url = new URL(request.url);
    const action = url.searchParams.get("action");

    await dbConnect();

    if (action === "new") {
      const newHotel = await hotelModel.create(data);

      await userModel.findByIdAndUpdate(
        userId,
        { $push: { managedHotels: newHotel._id.toString() } },
        { new: true }
      );

      return new NextResponse(
        JSON.stringify({
          message: "Hotel created successfully",
          hotel: newHotel,
        }),
        { status: 201, headers: { "Content-Type": "application/json" } }
      );
    }

    if (action === "edit") {
      const editedHotel = await hotelModel.findByIdAndUpdate(
        hotelId,
        { ...data },
        { new: true }
      );

      if (!editedHotel) {
        throw new Error("Hotel not found");
      }

      return new NextResponse(
        JSON.stringify({
          message: "Hotel updated successfully",
          hotel: editedHotel,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // Add handling for the "delete" action
    if (action === "delete") {
      const deletedHotel = await hotelModel.findByIdAndDelete(hotelId);
      if (!deletedHotel) {
        throw new Error("Hotel not found");
      }

      const updatedUser = await userModel.findByIdAndUpdate(
        userId,
        { $pull: { managedHotels: hotelId } },
        { new: true }
      );

      return new NextResponse(
        JSON.stringify({
          message:
            "Hotel deleted successfully and removed from user's managedHotels",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    return new NextResponse(JSON.stringify({ error: "Invalid action" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new NextResponse(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
