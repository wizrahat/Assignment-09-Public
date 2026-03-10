import { reviewModel } from "@/models/review-model";
import { dbConnect } from "@/service/mongo";
import { NextResponse } from "next/server";

export const POST = async (request) => {
  const { hotelId, userId, review, rating, reviewDate } = await request.json();

  await dbConnect();

  // Ensure the hotelId and userId are explicitly treated as strings
  const payload = {
    hotelId: String(hotelId), // Explicitly convert to string
    userId: String(userId), // Explicitly convert to string
    review,
    rating,
    reviewDate,
    testId: "test",
  };

  try {
    await reviewModel.create(payload);
    return new NextResponse(
      JSON.stringify({ message: "Review has been created successfuly" }), // Return a JSON response
      {
        status: 201,
        headers: {
          "Content-Type": "application/json", // Ensure the content type is set to JSON
        },
      }
    );
  } catch (err) {
    return new NextResponse(
      JSON.stringify({ error: err.message }), // Return error message in JSON format
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }
};
