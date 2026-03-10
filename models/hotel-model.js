import mongoose, { Schema } from "mongoose";

const hotelSchema = new Schema({
  name: {
    required: true,
    type: String,
  },
  owner: {
    required: true,
    type: String,
  },
  location: {
    required: true,
    type: String,
  },
  description: {
    required: true,
    type: String,
  },
  thumbNailUrl: {
    required: true,
    type: String,
  },
  gallery: {
    required: true,
    type: Array,
    min: 4,
  },

  amenities: {
    required: false,
    type: Array,
  },
  pricePerNight: {
    type: Number,
    required: true,
  },
  totalBeds: {
    type: Number,
    required: true,
  },
  totalGuests: {
    type: Number,
    required: true,
  },
  totalRooms: {
    type: Number,
    require: true,
  },
  availableRooms: {
    type: Number,
    required: true,
  },
});

export const hotelModel =
  mongoose.models.hotels ?? mongoose.model("hotels", hotelSchema);
