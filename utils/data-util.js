import { format } from "date-fns";

export const replaceMongoIdInArray = (array) =>
  array.map((item) => {
    const transformedItem = {
      ...item,
      id: item._id?.toString(),
    };

    // Add userId if it exists
    if (item.userId) transformedItem.userId = item.userId.toString();

    // Add hotelId if it exists
    if (item.hotelId) transformedItem.hotelId = item.hotelId.toString();

    // Add bookingId if it exists
    if (item.bookingId) transformedItem.bookingId = item.bookingId.toString();

    return transformedItem;
  });

export const replaceMongoIdInObject = (obj) => {
  const updatedObj = {
    ...obj,
    id: obj._id?.toString(),
  };

  if (obj.userId) updatedObj.userId = obj.userId.toString();

  if (obj.hotelId) updatedObj.hotelId = obj.hotelId.toString();

  if (obj.bookingId) updatedObj.bookingId = obj.bookingId.toString();

  return updatedObj;
};

export function convertIdInArray(array) {
  const updatedArray = array.map((item) => item.toString());
  return updatedArray;
}
export const formatNumber = (value) => {
  return value % 1 === 0 ? value?.toString() : value?.toFixed(2);
};
// Add this function near your other utility functions
export function formatDateRange(checkinDate, checkoutDate) {
  const checkin = new Date(checkinDate);
  const checkout = new Date(checkoutDate);

  const sameYear = checkin.getFullYear() === checkout.getFullYear();
  const sameMonth = checkin.getMonth() === checkout.getMonth();

  if (sameYear && sameMonth) {
    return `${format(checkin, "MMM")} ${format(checkin, "d")} - ${format(
      checkout,
      "d"
    )}, ${format(checkin, "yyyy")}`;
  } else if (sameYear) {
    return `${format(checkin, "MMM")} ${format(checkin, "d")} - ${format(
      checkout,
      "MMM"
    )} ${format(checkout, "d")}, ${format(checkin, "yyyy")}`;
  } else {
    return `${format(checkin, "MMM d, yyyy")} - ${format(
      checkout,
      "MMM d, yyyy"
    )}`;
  }
}
export const hasDecimals = (num) => {
  return num % 1 !== 0;
};

// Round to nearest non-decimal
