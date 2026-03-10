import { reviewModel } from "@/models/review-model";
import { dbConnect } from "@/service/mongo";
import { NextResponse } from "next/server";

export const POST = async (request) => {
  await dbConnect();

  try {
    const { reviewId } = await request.json();
    const deletedReview = await reviewModel.findByIdAndDelete(reviewId);
    if (!deletedReview) {
      throw new Error("Review not found");
    }
    return new NextResponse(
      JSON.stringify({
        message: "Review deleted successfully ",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new NextResponse(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
