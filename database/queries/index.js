import { bookingModel } from "@/models/booking-model";
import { hotelModel } from "@/models/hotel-model";
import { reviewModel } from "@/models/review-model";
import { userModel } from "@/models/user-model";

import {
  replaceMongoIdInArray,
  replaceMongoIdInObject,
} from "@/utils/data-util";

import { amenitiesModel } from "@/models/amenities-model";
import { dbConnect } from "@/service/mongo";
import mongoose from "mongoose";

export async function getBookingById(id) {
  await dbConnect();
  try {
    const booking = await bookingModel.findById(id).lean();
    return booking === null ? {} : replaceMongoIdInObject(booking);
  } catch (error) {
    return { error: error.message };
  }
}
export async function getHotelById(hotelId) {
  await dbConnect();
  try {
    const hotel = await hotelModel.findById(hotelId).lean();
    return hotel === null ? {} : replaceMongoIdInObject(hotel);
  } catch (error) {
    return { error: error.message };
  }
}

export async function getAmenitiesById(ids) {
  await dbConnect();

  try {
    const objectIds = ids.map((id) => new mongoose.Types.ObjectId(id));

    const amenities = await amenitiesModel
      .find({ _id: { $in: objectIds } })
      .lean();

    return replaceMongoIdInArray(amenities);
  } catch (error) {
    return { error: error.message };
  }
}

export async function getReviewsByHotelId(hotelId) {
  await dbConnect();
  try {
    const reviews = await reviewModel.find({}).lean();
    const replacedIdReview = replaceMongoIdInArray(reviews);

    const filteredReviews = replacedIdReview.filter(
      (review) => review.hotelId === hotelId
    );

    return filteredReviews;
  } catch (error) {
    return { error: error.message };
  }
}

export async function getUserById(id) {
  await dbConnect();
  try {
    const user = await userModel.findById(id).lean();

    return replaceMongoIdInObject(user);
  } catch (error) {
    return { error: error.message };
  }
}
export async function getUserByEmail(email) {
  await dbConnect();
  try {
    const user = await userModel.findOne({ email });
    return replaceMongoIdInObject(user ? user.toObject() : null);
  } catch (error) {
    return { error: error.message };
  }
}

export async function getUsersBookings(userId) {
  await dbConnect();
  try {
    const bookings = await bookingModel.find({}).lean();
    const replacedIdBookings = replaceMongoIdInArray(bookings);
    const filteredBookings = replacedIdBookings.filter(
      (booking) => booking.userId === userId
    );
    const sortedBookings = filteredBookings.sort(
      (a, b) => b.bookingDate - a.bookingDate
    );
    return sortedBookings;
  } catch (error) {
    return { error: error.message };
  }
}

export async function getAllHotels(
  skip = 0,
  limit = 8,
  searchTerm = "",
  filters = {},
  sortBy = "createdAt"
) {
  await dbConnect();
  try {
    const isNumericSearch = !isNaN(searchTerm) && searchTerm.trim() !== "";

    let matchStage = searchTerm
      ? {
          $or: [
            { name: { $regex: searchTerm, $options: "i" } },
            { location: { $regex: searchTerm, $options: "i" } },
            ...(isNumericSearch
              ? [
                  {
                    $expr: {
                      $eq: [
                        {
                          $convert: {
                            input: "$pricePerNight",
                            to: "double",
                            onError: 0,
                          },
                        },
                        Number(searchTerm),
                      ],
                    },
                  },
                  { totalBeds: Number(searchTerm) },
                  { totalGuests: Number(searchTerm) },
                  { totalRooms: Number(searchTerm) },
                  { availableRooms: Number(searchTerm) },
                ]
              : []),
          ],
        }
      : {};

    let priceMatchStage = {};
    if (filters.priceRange && filters.priceRange !== "all") {
      const [minStr, maxStr] = filters.priceRange.split("-");
      const minPrice = Number(minStr);

      if (maxStr === "inf" || maxStr.includes("+")) {
        priceMatchStage = {
          $match: {
            $expr: {
              $gte: [
                {
                  $convert: {
                    input: "$pricePerNight",
                    to: "double",
                    onError: 0,
                  },
                },
                minPrice,
              ],
            },
          },
        };
      } else {
        const maxPrice = Number(maxStr);
        priceMatchStage = {
          $match: {
            $expr: {
              $and: [
                {
                  $gte: [
                    {
                      $convert: {
                        input: "$pricePerNight",
                        to: "double",
                        onError: 0,
                      },
                    },
                    minPrice,
                  ],
                },
                {
                  $lte: [
                    {
                      $convert: {
                        input: "$pricePerNight",
                        to: "double",
                        onError: 0,
                      },
                    },
                    maxPrice,
                  ],
                },
              ],
            },
          },
        };
      }
    }

    if (filters.amenities && filters.amenities.length > 0) {
      matchStage.amenities = { $all: filters.amenities };
    }

    const pipeline = [
      {
        $addFields: {
          stringId: { $toString: "$_id" },
          numericPrice: {
            $convert: {
              input: "$pricePerNight",
              to: "double",
              onError: 0,
            },
          },
        },
      },
      ...(Object.keys(priceMatchStage).length > 0 ? [priceMatchStage] : []),
      {
        $lookup: {
          from: "reviews",
          localField: "stringId",
          foreignField: "hotelId",
          as: "reviews",
        },
      },
      {
        $addFields: {
          reviewCount: { $size: "$reviews" },
          averageRating: {
            $cond: {
              if: { $eq: ["$reviewCount", 0] },
              then: 0,
              else: { $avg: "$reviews.rating" },
            },
          },
        },
      },
      {
        $match: matchStage,
      },
    ];

    if (filters.rating && filters.rating !== "all") {
      pipeline.push({
        $match: {
          averageRating: { $gte: Number(filters.rating) },
        },
      });
    }

    let sortStage = {};
    switch (sortBy) {
      case "price-asc":
        sortStage = { numericPrice: 1 };
        pipeline.push({ $sort: sortStage });
        break;
      case "price-desc":
        sortStage = { numericPrice: -1 };
        pipeline.push({ $sort: sortStage });
        break;
      case "rating-desc":
        sortStage = {
          averageRating: -1,
          reviewCount: -1,
        };
        pipeline.push({ $sort: sortStage });
        break;
    }

    pipeline.push({ $skip: skip }, { $limit: limit });

    const hotels = await hotelModel.aggregate(pipeline);
    return replaceMongoIdInArray(hotels);
  } catch (error) {
    return { error: error };
  }
}

export async function getHotelCount(searchTerm = "", filters = {}) {
  try {
    const isNumericSearch = !isNaN(searchTerm) && searchTerm.trim() !== "";

    let matchStage = searchTerm
      ? {
          $or: [
            { name: { $regex: searchTerm, $options: "i" } },
            { location: { $regex: searchTerm, $options: "i" } },
            ...(isNumericSearch
              ? [
                  {
                    $expr: {
                      $eq: [
                        {
                          $convert: {
                            input: "$pricePerNight",
                            to: "double",
                            onError: 0,
                          },
                        },
                        Number(searchTerm),
                      ],
                    },
                  },
                  { totalBeds: Number(searchTerm) },
                  { totalGuests: Number(searchTerm) },
                  { totalRooms: Number(searchTerm) },
                  { availableRooms: Number(searchTerm) },
                ]
              : []),
          ],
        }
      : {};

    if (filters.priceRange && filters.priceRange !== "all") {
      const [minStr, maxStr] = filters.priceRange.split("-");
      const minPrice = Number(minStr);

      if (maxStr === "inf" || maxStr.includes("+")) {
        matchStage.$expr = {
          $gte: [
            {
              $convert: {
                input: "$pricePerNight",
                to: "double",
                onError: 0,
              },
            },
            minPrice,
          ],
        };
      } else {
        const maxPrice = Number(maxStr);
        matchStage.$expr = {
          $and: [
            {
              $gte: [
                {
                  $convert: {
                    input: "$pricePerNight",
                    to: "double",
                    onError: 0,
                  },
                },
                minPrice,
              ],
            },
            {
              $lte: [
                {
                  $convert: {
                    input: "$pricePerNight",
                    to: "double",
                    onError: 0,
                  },
                },
                maxPrice,
              ],
            },
          ],
        };
      }
    }

    if (filters.amenities && filters.amenities.length > 0) {
      matchStage.amenities = { $all: filters.amenities };
    }

    const pipeline = [
      {
        $addFields: {
          stringId: { $toString: "$_id" },
          numericPrice: {
            $convert: {
              input: "$pricePerNight",
              to: "double",
              onError: 0,
            },
          },
        },
      },
      {
        $lookup: {
          from: "reviews",
          localField: "stringId",
          foreignField: "hotelId",
          as: "reviews",
        },
      },
      {
        $addFields: {
          reviewCount: { $size: "$reviews" },
          averageRating: {
            $cond: {
              if: { $eq: [{ $size: "$reviews" }, 0] },
              then: 0,
              else: { $avg: "$reviews.rating" },
            },
          },
        },
      },
      {
        $match: matchStage,
      },
    ];

    if (filters.rating && filters.rating !== "all") {
      pipeline.push({
        $match: {
          averageRating: { $gte: Number(filters.rating) },
        },
      });
    }

    const result = await hotelModel.aggregate([
      ...pipeline,
      {
        $count: "total",
      },
    ]);

    return result[0]?.total || 0;
  } catch (error) {
    return { error: error };
  }
}
export async function getAllAmenities() {
  await dbConnect();
  try {
    const amenities = await amenitiesModel.find({}).lean();
    return replaceMongoIdInArray(amenities);
  } catch (error) {
    return { error: error.message };
  }
}
