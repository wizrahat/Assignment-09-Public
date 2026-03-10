import mongoose, { Schema } from "mongoose";

const reviewSchema = new Schema({
  hotelId: {
    required: true,
    type: String,
  },
  userId: {
    required: true,
    type: String,
  },
  review: {
    required: true,
    type: String,
  },
  rating: {
    required: true,
    type: Number,
    max: 5,
    min: 1,
  },
  reviewDate: {
    required: true,
    type: String,
  },
});

export const reviewModel =
  mongoose.models.reviews ?? mongoose.model("reviews", reviewSchema);
