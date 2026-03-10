"use client";

import { faStar, faTimes } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function ReviewModal({
  reviews,
  user,
  hotelId,
  bookings,
  session,
}) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState(null);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Check if the user has already reviewed
  const hasUserReviewed = reviews?.some((review) => review.userId === user?.id);

  // Check if the user has booked the hotel
  const hasUserBooked = bookings?.some(
    (booking) => booking.hotelId === hotelId
  );

  const isUserLoggedIn = !!session;
  const isUserOwner = user?.managedHotels?.includes(hotelId);

  const handleModalOpen = () => {
    if (!isUserLoggedIn) {
      toast.error("Please login to review");
      router.push("/login");
      return;
    }
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    if (rating === 0) {
      setError("Please select a rating");
      setIsSubmitting(false);
      return;
    }
    if (review.trim() === "") {
      setError("Please write a review");
      setIsSubmitting(false);
      return;
    }

    const reviewData = {
      hotelId: hotelId.toString(),
      userId: user?.id.toString(),
      review,
      rating,
      reviewDate: new Date().toISOString().split("T")[0],
    };

    try {
      const response = await fetch("/api/auth/submit-review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reviewData),
      });

      if (response.ok) {
        setIsModalOpen(false);
        setIsSubmitting(false);
        setIsSubmitted(true);
        setRating(0);
        setReview("");

        toast.success("Review submitted successfully!");
        router.refresh();
      } else {
        throw new Error("Failed to submit review");
      }
    } catch (error) {
      setIsSubmitting(false);
      toast.error("Failed to submit review");
    }
  };

  return (
    <>
      {isUserLoggedIn ? (
        isUserLoggedIn &&
        hasUserBooked &&
        !hasUserReviewed &&
        !isUserOwner && (
          <button
            onClick={handleModalOpen}
            className="px-4 py-2 rounded-lg border border-gray-900 hover:bg-gray-100 transition-colors duration-200"
          >
            Write a Review
          </button>
        )
      ) : (
        <button
          onClick={handleModalOpen}
          className="px-4 py-2 rounded-lg border border-gray-900 hover:bg-gray-100 transition-colors duration-200"
        >
          Write a Review
        </button>
      )}

      <div
        className={`fixed inset-0 z-50 flex justify-center items-center transition-all duration-200 ease-in-out ${
          isModalOpen ? "opacity-100  " : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className="absolute inset-0 bg-black bg-opacity-50"
          onClick={handleModalClose}
        />
        <div
          className={`overflow-hidden mx-4 w-full max-w-xl bg-white rounded-2xl transition-all duration-200 transform ${
            isModalOpen ? "opacity-100 scale-100" : "opacity-0 scale-90"
          }`}
        >
          <div className="p-4 border-b">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold">Write a review</h3>
              <button
                className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
                onClick={handleModalClose}
              >
                <FontAwesomeIcon className="text-xl" icon={faTimes} />
              </button>
            </div>
          </div>

          <div className="p-6">
            {error && (
              <div className="p-3 mb-4 text-sm text-red-500 bg-red-100 rounded">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Your Rating
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-2xl transition-all duration-200 ease-in-out hover:scale-[1.2] ${
                        rating >= star ? "text-yellow-400" : "text-gray-300"
                      }`}
                    >
                      <FontAwesomeIcon icon={faStar} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Your Review
                </label>
                <textarea
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  rows="4"
                  placeholder="Share your experience with other travelers..."
                  className="px-4 py-3 w-full rounded-lg border resize-none focus:border-gray-500 focus:ring-0 transition-colors duration-200"
                ></textarea>
              </div>

              <div className="flex gap-4 justify-end">
                <button
                  type="button"
                  onClick={handleModalClose}
                  className="px-4 py-2 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || isSubmitted}
                  className="px-4 py-2 text-white rounded-lg bg-primary hover:brightness-90 transition-all duration-200 disabled:bg-primary/70 disabled:cursor-not-allowed"
                >
                  {isSubmitted
                    ? "Submitted Review"
                    : isSubmitting
                    ? "Submitting..."
                    : "Submit Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
