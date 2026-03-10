"use client";

import { faStar } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { differenceInDays, format } from "date-fns";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DateRange } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { toast } from "sonner";

export default function BookingForm({ hotel, reviews, avgRating, session }) {
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);
  const router = useRouter();
  const path = usePathname();
  const datePickerRef = useRef(null);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: searchParams.get("checkin")
      ? new Date(searchParams.get("checkin"))
      : new Date() + 1,
    endDate: searchParams.get("checkout")
      ? new Date(searchParams.get("checkout"))
      : new Date(new Date().setDate(new Date().getDate() + 1)),
    key: "selection",
  });

  const [guests, setGuests] = useState(searchParams.get("guests") || "");

  // Handle click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        datePickerRef.current &&
        !datePickerRef.current.contains(event.target)
      ) {
        setShowDatePicker(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  function handleSelect(ranges) {
    setDateRange(ranges.selection);
  }

  function validateBooking() {
    const nights = differenceInDays(
      new Date(dateRange.startDate),
      new Date(dateRange.endDate)
    );
    if (!guests) {
      toast.error("Please specify number of guests.");
      return false;
    }
    if (guests < 1) {
      toast.error("Guests must be at least 1.");
      return false;
    }
    if (guests > hotel.totalGuests) {
      toast.error(`You cant book more than ${hotel.totalGuests} guests`);
      return false;
    }
    if (!nights) {
      toast.error("checkin and checkout date cant be the same day");
      return false;
    }

    return true;
  }

  function handleReserve() {
    if (!session) {
      toast.error("Please login to reserve a room.");
      router.push("/login");
      return;
    }
    if (!validateBooking()) return;

    params.set("checkin", format(dateRange.startDate, "yyyy-MM-dd"));
    params.set("checkout", format(dateRange.endDate, "yyyy-MM-dd"));
    params.set("guests", guests);
    router.push(`${path}/payment?${params.toString()}`);
  }

  return (
    <div>
      <div className="p-6 bg-white rounded-xl transition-all duration-300 border hover:shadow-lg hover:hover:scale-[1.02]">
        <div className="flex justify-between items-center mb-4">
          <div>
            <span className="text-xl font-bold">${hotel.pricePerNight}</span>
            <span className="ml-1 text-gray-600">per night</span>
          </div>
          <div className="flex items-center">
            {reviews.length > 0 && (
              <>
                <FontAwesomeIcon className="text-yellow-500" icon={faStar} />
                <span>{avgRating}</span>
              </>
            )}
          </div>
        </div>

        <div className="mb-4  rounded-lg border overflow-hidden">
          <div ref={datePickerRef}>
            <div
              className="grid grid-cols-2 border-b cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => setShowDatePicker(!showDatePicker)}
            >
              <div className="p-3 border-r">
                <div className="text-xs text-gray-500">CHECK-IN</div>
                <div>{format(dateRange.startDate, "MMM dd, yyyy")}</div>
              </div>
              <div className="p-3">
                <div className="text-xs text-gray-500">CHECK-OUT</div>
                <div>{format(dateRange.endDate, "MMM dd, yyyy")}</div>
              </div>
            </div>

            <div
              className={`transform transition-all duration-500 ease-in-out ${
                showDatePicker
                  ? "opacity-100 max-h-[400px]"
                  : "opacity-0 max-h-0"
              }`}
            >
              <DateRange
                ranges={[dateRange]}
                onChange={handleSelect}
                minDate={new Date()}
                months={1}
                direction="vertical"
                className="w-full"
                showDateDisplay={false}
                rangeColors={["#009688"]}
              />
            </div>
          </div>

          <div className="relative scale-[0.988]  " style={{ zIndex: 1 }}>
            <input
              type="number"
              placeholder="Guests"
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="p-3 w-full cursor-text rounded-t-none rounded-b-lg S outline-primary outline-8"
            />
          </div>
        </div>

        <button
          onClick={handleReserve}
          className="block py-3 w-full text-center text-white rounded-lg transition-all bg-primary hover:brightness-90"
        >
          Reserve
        </button>

        <div className="mt-4 text-center text-gray-600">
          <p>You won&apos;t be charged yet</p>
        </div>
      </div>
    </div>
  );
}
