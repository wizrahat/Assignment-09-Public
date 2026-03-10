"use client";

import { faTimes, faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function HotelDeleteModal({ hotelId, userId }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();
  const handleModalOpen = () => setIsModalOpen(true);
  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/auth/hotel?action=delete`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          hotelId: hotelId.toString(),
          userId: userId.toString(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to delete the hotel");
      }
      setIsDeleting(false);
      setIsDeleted(true);
      handleModalClose();
      toast.success("Hotel deleted successfully!");
      router.refresh();
    } catch (err) {
      setIsDeleting(false);
      toast.error("An error occurred while deleting the hotel.");
    }
  };

  return (
    <>
      <button
        onClick={handleModalOpen}
        className="text-red-500 hover:text-red-600"
      >
        <FontAwesomeIcon icon={faTrash} />
      </button>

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
          <div className="p-4 border-b bg-red-50">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold text-red-600">
                Confirm Deletion
              </h3>
              <button
                className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
                onClick={handleModalClose}
              >
                <FontAwesomeIcon className="text-xl" icon={faTimes} />
              </button>
            </div>
          </div>

          <div className="p-6">
            <p className="text-gray-800 text-lg font-medium">
              Are you sure you want to delete this hotel? This action cannot be
              undone.
            </p>
            <div className="mt-6 flex gap-4 justify-end">
              <button
                type="button"
                onClick={handleModalClose}
                className="px-4 py-2 text-gray-600 border rounded-lg hover:bg-gray-100 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                disabled={isDeleting || isDeleted}
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors duration-200 disabled:bg-red-600/70 disabled:cursor-not-allowed"
              >
                <FontAwesomeIcon icon={faTrash} className="mr-2" />
                {isDeleted ? "Deleted" : isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
