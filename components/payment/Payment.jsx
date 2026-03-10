"use client";

import { formatDateRange, formatNumber } from "@/utils/data-util";
import {
  faCheck,
  faPen,
  faTimes,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { differenceInDays, format, startOfToday } from "date-fns";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Calendar, DateRange } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { toast } from "sonner";

export default function Payment({
  checkin,
  checkout,
  guests,
  hotel,
  reviews,
  session,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const today = startOfToday();
  const [isBookingSuccess, setIsBookingSuccess] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  // Refs for click outside detection
  const datePickerRef = useRef(null);
  const guestsInputRef = useRef(null);

  const [isEditingDates, setIsEditingDates] = useState(false);
  const [isEditingGuests, setIsEditingGuests] = useState(false);
  const [bookingData, setBookingData] = useState({
    checkin,
    checkout,
    guests,
  });

  // Form states
  const expirationPickerRef = useRef(null);
  const [isEditingExpiration, setIsEditingExpiration] = useState(false);
  const [expirationDate, setExpirationDate] = useState([
    {
      startDate: new Date(),
      endDate: new Date(),
      key: "expiration",
    },
  ]);
  const [formData, setFormData] = useState({
    cardNumber: "",
    expiration: "",
    cvv: "",
    streetAddress: "",
    aptOrSuite: "",
    city: "",
    state: "",
    zipCode: "",
  });

  // Temporary states for editing
  const [tempDateRange, setTempDateRange] = useState([
    {
      startDate: new Date(checkin),
      endDate: new Date(checkout),
      key: "selection",
    },
  ]);
  const [tempGuests, setTempGuests] = useState(guests);

  const nights = differenceInDays(
    new Date(bookingData.checkout),
    new Date(bookingData.checkin)
  );
  const avgRating = formatNumber(
    reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length
  );
  const cleaningFee = 17;
  const serviceFee = 51;
  const price = Number(hotel.pricePerNight);

  const nightsPrice = price * nights;
  const totalPrice = nightsPrice + serviceFee + cleaningFee;

  // Validation function
  const validateForm = () => {
    const cardNumberRegex = /^[0-9]{13,19}$/;
    const cvvRegex = /^[0-9]{3,4}$/;
    const zipCodeRegex = /^[0-9]{5}(?:-[0-9]{4})?$/;

    if (!cardNumberRegex.test(formData.cardNumber)) {
      toast.error("Invalid card number");
      return false;
    }

    if (formData.expiration === "") {
      toast.error("Expiration date is required");
      return false;
    }

    if (!cvvRegex.test(formData.cvv)) {
      toast.error("Invalid CVV");
      return false;
    }

    if (!formData.streetAddress.trim()) {
      toast.error("Street address is required");
      return false;
    }

    if (!formData.aptOrSuite.trim()) {
      toast.error("Apartment/Suite is required");
      return false;
    }

    if (!formData.city.trim()) {
      toast.error("City is required");
      return false;
    }

    if (!formData.state.trim()) {
      toast.error("State is required");
      return false;
    }

    if (!zipCodeRegex.test(formData.zipCode)) {
      toast.error("Invalid ZIP code");
      return false;
    }

    return true;
  };

  // Form input handler
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Form submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;
    setIsBooking(true);
    try {
      // Include bookingData in the request
      const response = await fetch("/api/auth/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId: hotel?.id,
          userId: session?.user?.id,
          checkin: bookingData.checkin,
          checkout: bookingData.checkout,
          guests: bookingData.guests,
          totalPrice,
          bookingDate: new Date(),
          paymentDetails: { ...formData },
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to book hotel");
      }

      const data = await response.json();

      try {
        const response = await fetch("/api/auth/send-confirmation-email", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            booking: {
              id: data?.id,
              hotelId: hotel?.id,
              userId: session?.user?.id,
              checkin: bookingData.checkin,
              checkout: bookingData.checkout,
              guests: bookingData.guests,
              totalPrice,
              bookingDate: new Date(),
              paymentDetails: { ...formData },
            },
            hotel,
          }),
        });

        if (response.ok) {
          setIsBookingSuccess(true);
          setIsBooking(false);
          toast.success("Hotel Booked Successfully");

          router.push(`/hotels/${hotel?.id}/payment/${data?.id}/success`);
        } else {
          throw new Error("Failed to send email");
        }
      } catch (error) {
        throw new Error(error.message || "Failed to send email");
      }
    } catch (error) {
      setIsBooking(false);
      toast.error(error.message || "Failed to Book Hotel");
    }
  };
  const handleExpirationChange = (ranges) => {
    setExpirationDate([
      {
        startDate: ranges.expiration.startDate,
        endDate: ranges.expiration.startDate,
        key: "expiration",
      },
    ]);
  };

  const saveExpirationDate = () => {
    const selectedDate = expirationDate[0].startDate;

    setFormData((prev) => ({
      ...prev,
      expiration: selectedDate,
    }));
    setIsEditingExpiration(false);
  };
  const cancelExpirationEdit = () => {
    setIsEditingExpiration(false);
  };
  // Handle click outside to cancel edit
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        isEditingExpiration &&
        expirationPickerRef.current &&
        !expirationPickerRef.current.contains(event.target)
      ) {
        cancelExpirationEdit();
      }
      if (
        isEditingDates &&
        datePickerRef.current &&
        !datePickerRef.current.contains(event.target)
      ) {
        cancelDateEdit();
      }
      if (
        isEditingGuests &&
        guestsInputRef.current &&
        !guestsInputRef.current.contains(event.target)
      ) {
        cancelGuestEdit();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isEditingDates, isEditingGuests, isEditingExpiration]);

  function handleDateRangeChange(ranges) {
    setTempDateRange([ranges.selection]);
  }

  function handleGuestsChange(e) {
    setTempGuests(e.target.value);
  }

  function saveDateChanges() {
    const { startDate, endDate } = tempDateRange[0];

    if (startDate < today) {
      toast.error("Check-in date cannot be in the past");
      return;
    }

    const newCheckin = startDate;
    const newCheckout = endDate;

    setBookingData((prev) => ({
      ...prev,
      checkin: newCheckin,
      checkout: newCheckout,
    }));

    // Update URL params
    const params = new URLSearchParams(searchParams);
    params.set("checkin", newCheckin);
    params.set("checkout", newCheckout);
    router.push(`?${params.toString()}`, { scroll: false });

    setIsEditingDates(false);
  }

  function saveGuestChanges() {
    const value = Number(tempGuests);

    if (value < 1) {
      toast.error("Number of guests must be at least 1");
      return;
    }
    if (value > hotel.totalGuests) {
      toast.error(`You cant book more than ${hotel.totalGuests} guests`);
      return;
    }

    setBookingData((prev) => ({ ...prev, guests: value }));

    // Update URL params
    const params = new URLSearchParams(searchParams);
    params.set("guests", value.toString());
    router.push(`?${params.toString()}`, { scroll: false });

    setIsEditingGuests(false);
  }

  function cancelDateEdit() {
    setTempDateRange([
      {
        startDate: new Date(bookingData.checkin),
        endDate: new Date(bookingData.checkout),
        key: "selection",
      },
    ]);
    setIsEditingDates(false);
  }

  function cancelGuestEdit() {
    setTempGuests(bookingData.guests);
    setIsEditingGuests(false);
  }

  function handleGuestKeyPress(e) {
    if (e.key === "Enter") {
      saveGuestChanges();
    }
    if (e.key === "Escape") {
      cancelGuestEdit();
    }
  }

  return (
    <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
      {/* Left Column */}
      <div>
        <section className="mb-8">
          <h2 className="mb-4 text-xl font-semibold">Your trip</h2>

          {/* Dates */}
          <div className="relative mb-4" ref={datePickerRef}>
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-medium">Dates</h3>
                <p className="text-sm text-zinc-600">
                  {formatDateRange(bookingData.checkin, bookingData.checkout)}
                </p>
              </div>
              <div className="flex gap-2">
                {isEditingDates ? (
                  <>
                    <button
                      onClick={saveDateChanges}
                      className="p-2 rounded-full hover:scale-110 text-green-600 transition-all flex justify-center items-center "
                    >
                      <FontAwesomeIcon icon={faCheck} className="w-5 h-5 " />
                    </button>
                    <button
                      onClick={cancelDateEdit}
                      className="p-2 rounded-full hover:scale-110 text-red-600 transition-all"
                    >
                      <FontAwesomeIcon icon={faTrash} className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setIsEditingDates(true)}
                    className="p-2 rounded-full transition-all hover:scale-110  text-gray-600 hover:text-gray-800"
                  >
                    <FontAwesomeIcon className="w-4 h-4" icon={faPen} />
                  </button>
                )}
              </div>
            </div>

            <div
              className={`absolute z-10 left-[10.7rem] -top-[9rem] mt-2 bg-white border rounded-lg shadow-lg transform transition-all duration-200  
                ${
                  isEditingDates
                    ? "opacity-100    scale-100"
                    : "opacity-0 pointer-events-none  scale-95"
                }`}
            >
              <DateRange
                ranges={tempDateRange}
                onChange={handleDateRangeChange}
                minDate={today}
                rangeColors={["#009688"]}
                months={1}
                direction="vertical"
              />
            </div>
          </div>

          {/* Guests */}
          <div
            className="flex justify-between items-center"
            ref={guestsInputRef}
          >
            <div>
              <h3 className="font-medium">Guests</h3>
              {isEditingGuests ? (
                <input
                  type="number"
                  value={tempGuests}
                  onChange={handleGuestsChange}
                  onKeyDown={handleGuestKeyPress}
                  className="   p-1 mt-[0.3rem]  text-sm  rounded transition-all border"
                  autoFocus
                />
              ) : (
                <p className="text-sm mb-4 text-zinc-600">
                  {bookingData.guests} guest
                  {bookingData.guests > 1 && "s"}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              {isEditingGuests ? (
                <>
                  <button
                    onClick={saveGuestChanges}
                    className="p-2 hover:scale-110 rounded-full text-green-600 transition-all"
                  >
                    <FontAwesomeIcon icon={faCheck} className="w-5 h-5" />
                  </button>
                  <button
                    onClick={cancelGuestEdit}
                    className="p-2 hover:scale-110 rounded-full text-red-600 transition-all"
                  >
                    <FontAwesomeIcon icon={faTimes} className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditingGuests(true)}
                  className="p-2 hover:scale-110 rounded-full transition-all  text-gray-600 hover:text-gray-800"
                >
                  <FontAwesomeIcon className="w-4 h-4" icon={faPen} />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Payment Form */}
        <form onSubmit={handleSubmit}>
          <section className="mb-8">
            <h2 className="mb-4 text-xl font-semibold">
              Pay with American Express
            </h2>
            <div className="space-y-4">
              <input
                type="number"
                name="cardNumber"
                placeholder="Card number"
                className="p-3 w-full rounded-lg border"
                value={formData.cardNumber}
                onChange={handleInputChange}
              />
              <div className="grid grid-cols-2 gap-4">
                {/* Replace date input with custom date picker */}
                <div className="relative" ref={expirationPickerRef}>
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <span
                      className={!formData.expiration ? "text-gray-400" : ""}
                    >
                      {formData.expiration
                        ? format(new Date(formData.expiration), "MMMM d, yyyy")
                        : "Expiration date"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsEditingExpiration(true)}
                      className="p-2 hover:scale-110 rounded-full transition-all text-gray-600 hover:text-gray-800"
                    >
                      <FontAwesomeIcon className="w-4 h-4" icon={faPen} />
                    </button>
                  </div>
                  <div
                    className={`absolute z-10 left-0 mt-2 -translate-y-[15rem] translate-x-[18.5rem] bg-white border rounded-lg shadow-lg transform transition-all duration-200 ${
                      isEditingExpiration
                        ? "opacity-100   scale-100"
                        : "opacity-0 pointer-events-none scale-95"
                    }`}
                  >
                    <div className="p-3 border-b bg-gray-50 rounded-t-lg">
                      <p className="text-sm text-gray-600">
                        Selected date:{" "}
                        <span className="font-medium">
                          {format(
                            new Date(expirationDate[0].startDate),
                            "MMMM d, yyyy"
                          )}
                        </span>
                      </p>
                    </div>
                    <Calendar
                      date={new Date(expirationDate[0].startDate)}
                      onChange={(date) => {
                        handleExpirationChange({
                          expiration: {
                            startDate: date,
                            endDate: date,
                          },
                        });
                      }}
                      showDateDisplay={false}
                      minDate={new Date()}
                      color="#009688"
                      showMonthAndYearPickers={true}
                    />
                    <div className="flex justify-end gap-2 p-2 border-t">
                      <button
                        type="button"
                        onClick={saveExpirationDate}
                        className="p-2 hover:scale-110 rounded-full text-green-600 transition-all"
                      >
                        <FontAwesomeIcon icon={faCheck} className="w-6 h-6" />
                      </button>
                      <button
                        type="button"
                        onClick={cancelExpirationEdit}
                        className="p-2 hover:scale-110 rounded-full text-red-600 transition-all"
                      >
                        <FontAwesomeIcon icon={faTimes} className="w-6 h-6" />
                      </button>
                    </div>
                  </div>
                </div>
                <input
                  type="number"
                  name="cvv"
                  placeholder="CVV"
                  className="p-3 rounded-lg border"
                  value={formData.cvv}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </section>
          <section className="mb-8">
            <h2 className="mb-4 text-xl font-semibold">Billing address</h2>
            <div className="space-y-4">
              <input
                type="text"
                name="streetAddress"
                placeholder="Street address"
                className="p-3 w-full rounded-lg border"
                value={formData.streetAddress}
                onChange={handleInputChange}
              />
              <input
                type="text"
                name="aptOrSuite"
                placeholder="Apt or suite number"
                className="p-3 w-full rounded-lg border"
                value={formData.aptOrSuite}
                onChange={handleInputChange}
              />
              <input
                type="text"
                name="city"
                placeholder="City"
                className="p-3 w-full rounded-lg border"
                value={formData.city}
                onChange={handleInputChange}
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  name="state"
                  placeholder="State"
                  className="p-3 rounded-lg border"
                  value={formData.state}
                  onChange={handleInputChange}
                />
                <input
                  type="text"
                  name="zipCode"
                  placeholder="ZIP code"
                  className="p-3 rounded-lg border"
                  value={formData.zipCode}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </section>

          <button
            type="submit"
            disabled={isBooking || isBookingSuccess}
            className="block py-3 mt-6 w-full text-center text-white rounded-lg bg-primary hover:brightness-90 disabled:bg-primary/70 disabled:cursor-not-allowed"
          >
            {isBooking
              ? "Booking..."
              : isBookingSuccess
              ? "Booking Successful"
              : "Request to book"}
          </button>
        </form>
      </div>

      {/* Right Column */}
      <div>
        {/* Price Details Card */}
        <div className="sticky top-0 p-6 mb-8 bg-white rounded-lg shadow-sm">
          <div className="flex gap-4 items-start mb-6">
            <Image
              src={hotel.thumbNailUrl}
              alt={hotel.name}
              className="object-cover w-20 h-20 rounded-lg"
              width={100}
              height={100}
            />
            <div>
              <p className="text-sm">{hotel.description}</p>
              <div className="flex items-center">
                <i className="mr-1 text-sm fas fa-star"></i>
                <span className="mt-1 text-xs text-zinc-500">
                  {reviews.length > 0 && avgRating} ({reviews.length} Review
                  {reviews.length !== 1 ? "s" : ""})
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t">
            <h3 className="mb-4 font-semibold">Price details</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span>
                  ${price} x {nights} nights
                </span>
                <span>${formatNumber(nightsPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span>Cleaning fee</span>
                <span>${cleaningFee}</span>
              </div>
              <div className="flex justify-between">
                <span>Service fee</span>
                <span>${serviceFee}</span>
              </div>
              <div className="flex justify-between pt-3 font-semibold border-t">
                <span>Total (USD)</span>
                <span>${totalPrice}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
