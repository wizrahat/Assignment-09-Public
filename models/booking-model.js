import { ObjectId } from "mongodb";
import mongoose, { Schema } from "mongoose";
const bookingSchema = new Schema({
  hotelId: {
    required: true,
    type: ObjectId,
  },
  userId: {
    required: true,
    type: ObjectId,
  },
  checkin: {
    required: true,
    type: String,
  },
  checkout: {
    required: true,
    type: String,
  },
  guests: {
    type: Number,
    required: true,
  },
  bookingDate: {
    required: true,
    type: Date,
  },
  totalPrice: {
    type: Number,
    required: true,
  },
  paymentDetails: {
    required: true,
    type: {
      cardNumber: {
        type: String,
        required: true,
      },
      expiration: {
        type: String,
        required: true,
      },
      cvv: {
        type: String,
        required: true,
      },
      streetAddress: {
        type: String,
        required: true,
      },
      aptOrSuite: {
        type: String,
        required: true,
      },
      city: {
        type: String,
        required: true,
      },
      state: {
        type: String,
        required: true,
      },
      zipCode: {
        type: String,
        required: true,
      },
    },
  },
});

export const bookingModel =
  mongoose.models.bookings ?? mongoose.model("bookings", bookingSchema);
