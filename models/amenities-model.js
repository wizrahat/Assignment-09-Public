import mongoose, { Schema } from "mongoose";

const amenitiesSchema = new Schema({
  amenity: {
    required: true,
    type: String,
  },
});

export const amenitiesModel =
  mongoose.models.amenities ?? mongoose.model("amenities", amenitiesSchema);
