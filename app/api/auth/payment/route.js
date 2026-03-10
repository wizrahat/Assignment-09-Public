import { bookingModel } from "@/models/booking-model";
import { dbConnect } from "@/service/mongo";
import { replaceMongoIdInObject } from "@/utils/data-util";
import { NextResponse } from "next/server";

export const POST = async (request) => {
  try {
    const data = await request.json();
    await dbConnect();
    const createdData = await bookingModel.create(data);
    return NextResponse.json(replaceMongoIdInObject(createdData), {
      status: 201,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Internal Server Error" },
      { status: 500 }
    );
  }
};
