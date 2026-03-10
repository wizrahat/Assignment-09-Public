import mongoose, { Schema } from "mongoose";

const userSchema = new Schema({
  name: {
    required: true,
    type: String,
  },
  email: {
    required: true,
    type: String,
  },
  password: {
    required: true,
    type: String,
  },
  managedHotels: {
    type: Array,
    default: [],
    required: true,
  },
});

export const userModel =
  mongoose.models.users ?? mongoose.model("users", userSchema);
