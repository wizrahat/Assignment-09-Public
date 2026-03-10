"use client";
import { hasDecimals } from "@/utils/data-util";
import {
  faBed,
  faCar,
  faCheck,
  faDoorClosed,
  faDoorOpen,
  faDumbbell,
  faPen,
  faPerson,
  faPersonSwimming,
  faSave,
  faSink,
  faUmbrellaBeach,
  faWifi,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import GalleryImageFallback from "../common/GalleryImageFallback";

// Map for amenity icons
const amenityIconMap = {
  "Beach access": faUmbrellaBeach,
  "Private pool": faPersonSwimming,
  "Free Wi-Fi": faWifi,
  Kitchen: faSink,
  "Free Parking": faCar,
  "Fitness Center": faDumbbell,
};

export default function ManagedHotel({ amenitiesList, user, hotel }) {
  const [isPublished, setIsPublished] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const router = useRouter();
  const defaultPlaceholder = "";

  const [isEditing, setIsEditing] = useState({
    name: false,
    location: false,
    pricePerNight: false,
    totalGuests: false,
    totalRooms: false,
    totalBeds: false,
    availableRooms: false,
    description: false,
  });

  const [imageInputs, setImageInputs] = useState({
    thumbNailUrl: "",
    gallery: Array(4).fill(""), // Initialize with 4 empty strings
  });

  const [data, setData] = useState(
    hotel || {
      name: "Property Name",
      owner: user?.name,
      location: "Property location",
      thumbNailUrl: defaultPlaceholder,
      gallery: Array(4).fill(defaultPlaceholder), // Initialize with 4 placeholders
      amenities: [],
      pricePerNight: "Price in USD",
      totalBeds: "How many beds available ?",
      totalGuests: "How many Guest can Stay ?",
      totalRooms: "How many Bedrooms ?",
      availableRooms: "How many Rooms available ?",
      description: "Write a short description about this place",
    }
  );

  useEffect(() => {
    if (hotel) {
      // Ensure gallery always has 4 slots by padding with empty strings
      const galleryWithEmptySlots = [
        ...(hotel.gallery || []),
        ...Array(4).fill(""),
      ].slice(0, 4);

      setImageInputs({
        thumbNailUrl: hotel.thumbNailUrl || "",
        gallery: galleryWithEmptySlots,
      });
    }
  }, [hotel]);
  const validateData = () => {
    const requiredFields = {
      name: "Property Name",
      location: "Property location",
      "Price per night": "Price in USD",
      "total Beds": "How many beds available ?",
      "total Guests": "How many Guest can Stay ?",
      "total Rooms": "How many Bedrooms ?",
      "available Rooms": "How many Rooms available ?",
    };

    const errors = [];

    Object.entries(requiredFields).forEach(([key, defaultValue]) => {
      if (data[key] === defaultValue || data[key] === 0) {
        errors.push(`Please fill in the ${key} field.`);
      }
    });
    if (hasDecimals(data.pricePerNight)) {
      errors.push("Price per night must be a whole number");
    }
    const roomsLeft = Number(data.availableRooms);
    const totalRooms = Number(data.totalRooms);
    if (!isNaN(roomsLeft) && !isNaN(totalRooms) && roomsLeft > totalRooms) {
      errors.push("Available rooms cannot exceed total bedrooms");
    }

    // Validate thumbnail URL
    if (!imageInputs.thumbNailUrl) {
      errors.push("Please add a thumbnail image");
    } else {
      const isValidUnsplashUrl =
        imageInputs.thumbNailUrl.startsWith("https://images.unsplash.com") ||
        imageInputs.thumbNailUrl.startsWith("https://plus.unsplash.com");
      if (!isValidUnsplashUrl) {
        errors.push(
          "Thumbnail image must be from Unsplash (images.unsplash.com or plus.unsplash.com)"
        );
      }
    }

    // Validate gallery images
    const nonEmptyGalleryImages = imageInputs.gallery.filter(
      (url) => url.trim() !== ""
    );
    if (nonEmptyGalleryImages.length === 0) {
      errors.push("Please add at least 1 gallery image");
    } else {
      const invalidGalleryImages = nonEmptyGalleryImages.filter(
        (url) =>
          !(
            url.startsWith("https://images.unsplash.com") ||
            url.startsWith("https://plus.unsplash.com")
          )
      );

      if (invalidGalleryImages.length > 0) {
        errors.push(
          "All gallery images must be from Unsplash (images.unsplash.com or plus.unsplash.com)"
        );
      }
    }

    if (data.description === "Write a short description about this place") {
      errors.push("Please add a description");
    }

    return errors;
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    const errors = validateData();
    if (errors.length > 0) {
      toast.error(errors[0]);
      setIsPublishing(false);
      return;
    }

    try {
      const isEditing = !!hotel?.id;
      const action = isEditing ? "edit" : "new";

      const cleanGallery = imageInputs.gallery.filter(
        (url) => url.trim() !== ""
      );

      const publishData = {
        ...data,
        thumbNailUrl: imageInputs.thumbNailUrl,
        gallery: cleanGallery,
      };

      const body = {
        data: publishData,
        userId: user?.id,
      };

      if (isEditing) {
        body.hotelId = hotel.id;
      }

      const response = await fetch(`/api/auth/hotel?action=${action}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(response.statusText);
      }
      setIsPublishing(false);
      setIsPublished(true);
      router.push("/manage");
      toast.success("Successfully published!");
      router.refresh();
    } catch (err) {
      setIsPublishing(false);
      toast.error("An error occurred while publishing");
    }
  };

  const handleEdit = (field) => {
    setIsEditing((prev) => ({ ...prev, [field]: true }));
  };

  const handleSave = (field, value, originalValue) => {
    const trimmedValue = value.trim();

    if (trimmedValue === "" || trimmedValue === originalValue) {
      setIsEditing((prev) => ({ ...prev, [field]: false }));
      return;
    }

    if (
      [
        "pricePerNight",
        "totalBeds",
        "totalGuests",
        "totalRooms",
        "availableRooms",
      ].includes(field)
    ) {
      const numValue = Number(trimmedValue);
      if (isNaN(numValue) || numValue < 1) {
        toast.error(
          `${field
            .replace("pricePerNight", "Price per Night")
            .replace("totalBeds", "Total Beds")
            .replace("totalGuests", "Total Guests")
            .replace("totalRooms", "Total Rooms")
            .replace("availableRooms", "Available Rooms")} must be at least 1`
        );
        return;
      }

      if (field === "availableRooms") {
        const bedroomsNum = Number(
          data.totalRooms === "How many Bedrooms ?" ? 0 : data.totalRooms
        );
        if (numValue > bedroomsNum) {
          toast.error("Available Rooms cannot exceed Total Rooms");
          return;
        }
      }
    }

    const defaultValues = {
      name: "Property Name",
      location: "Property location",
      pricePerNight: "Price in USD",
      totalBeds: "How many beds available ?",
      totalGuests: "How many Guest can Stay ?",
      totalRooms: "How many Bedrooms ?",
      availableRooms: "How many Rooms available ?",
      description: "Write a short description about this place",
    };

    if (trimmedValue === "" || trimmedValue === defaultValues[field]) {
      setIsEditing((prev) => ({ ...prev, [field]: false }));
      return;
    }

    setData((prev) => ({ ...prev, [field]: trimmedValue }));
    setIsEditing((prev) => ({ ...prev, [field]: false }));
  };

  const handleImageChange = (index, value) => {
    if (index === -1) {
      setImageInputs((prev) => ({ ...prev, thumbNailUrl: value }));
    } else {
      setImageInputs((prev) => ({
        ...prev,
        gallery: prev.gallery.map((img, i) => (i === index ? value : img)),
      }));
    }
  };

  const toggleAmenity = (amenityId) => {
    setData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenityId)
        ? prev.amenities.filter((id) => id !== amenityId)
        : [...prev.amenities, amenityId],
    }));
  };

  const EditableField = ({ value, field, type = "text", className = "" }) => {
    const defaultValues = {
      name: "Property Name",
      location: "Property location",
      pricePerNight: "Price in USD",
      totalBeds: "How many beds available ?",
      totalGuests: "How many Guest can Stay?",
      totalRooms: "How many Bedrooms ?",
      availableRooms: "Available rooms",
      description: "Write a short description about this place",
    };

    const getFieldWidth = (fieldName) => {
      const widthMap = {
        name: "max-w-[500px]",
        location: "max-w-[400px]",
        pricePerNight: "max-w-[300px]",
        totalBeds: "max-w-[400px]",
        totalGuests: "max-w-[400px]",
        totalRooms: "max-w-[400px]",
        availableRooms: "max-w-[400px]",
        description: "w-full",
      };
      return widthMap[fieldName] || "max-w-[200px]";
    };

    const isPlaceholder = value === defaultValues[field];
    const isDescription = field === "description";
    const fieldWidth = getFieldWidth(field);

    return (
      <div
        className={`min-h-[38px] flex items-center ${
          isDescription ? "min-h-[200px] items-start" : ""
        }`}
      >
        {isEditing[field] ? (
          <div
            className={`flex ${
              isDescription ? "flex-col w-full" : "items-center"
            } ${fieldWidth}`}
          >
            {isDescription ? (
              <textarea
                className={`outline-primary ${className} transition-all duration-200 w-full min-h-[200px] p-4 rounded-lg border border-primary resize-y`}
                defaultValue={isPlaceholder ? "" : value}
                placeholder={value}
                onBlur={(e) => handleSave(field, e.target.value, value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setIsEditing((prev) => ({ ...prev, [field]: false }));
                  }
                }}
                autoFocus
              />
            ) : (
              <div className="flex items-center w-full gap-4">
                <input
                  type={type}
                  className={`outline-primary ${className} transition-all duration-200 w-full`}
                  defaultValue={isPlaceholder ? "" : value}
                  placeholder={value}
                  onBlur={(e) => handleSave(field, e.target.value, value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setIsEditing((prev) => ({ ...prev, [field]: false }));
                    } else if (e.key === "Enter") {
                      handleSave(field, e.target.value, value);
                    }
                  }}
                  autoFocus
                />
                <button
                  className="px-4 py-2 text-sm text-white rounded-lg bg-primary hover:brightness-90 transition-all duration-200 whitespace-nowrap shrink-0"
                  onClick={(e) => {
                    const inputEl =
                      e.target.parentElement.querySelector("input");
                    handleSave(field, inputEl.value, value);
                  }}
                >
                  <FontAwesomeIcon icon={faSave} className="mr-2" /> Save
                </button>
              </div>
            )}
            {isDescription && (
              <button
                className="mt-4 px-4 py-2 text-sm text-white rounded-lg bg-primary hover:brightness-90 transition-all duration-200"
                onClick={(e) => {
                  const textareaEl =
                    e.target.parentElement.querySelector("textarea");
                  handleSave(field, textareaEl.value, value);
                }}
              >
                <FontAwesomeIcon icon={faSave} className="mr-2" /> Save
              </button>
            )}
          </div>
        ) : (
          <div className={`flex items-start group ${fieldWidth}`}>
            <span
              className={`break-words ${
                isDescription ? "whitespace-pre-wrap" : ""
              }`}
            >
              {value}
            </span>
            <FontAwesomeIcon
              icon={faPen}
              className="ml-2 mt-1 text-sm text-gray-600 hover:text-gray-800 transition-all duration-200 cursor-pointer hover:scale-110 shrink-0"
              onClick={() => handleEdit(field)}
            />
          </div>
        )}
      </div>
    );
  };

  const getAmenityIcon = (amenityName) => {
    return amenityIconMap[amenityName] || faBed;
  };

  return (
    <>
      <button
        disabled={isPublishing || isPublished}
        className="absolute top-4 right-4 px-4 py-2 text-white rounded-lg bg-primary hover:brightness-90 transition-all duration-200 disabled:bg-primary/70 disabled:cursor-not-allowed"
        onClick={handlePublish}
      >
        <FontAwesomeIcon icon={faSave} className="mr-2" />
        {isPublished ? "Published" : isPublishing ? "Publishing..." : "Publish"}
      </button>

      <div className="mb-4">
        <h1 className="mb-2 text-3xl font-bold text-zinc-400">
          <EditableField
            value={data.name}
            field="name"
            className="text-3xl font-bold text-zinc-800"
          />
        </h1>
        <div className="flex items-center text-gray-600">
          <EditableField
            value={data.location}
            field="location"
            className="text-gray-600"
          />
        </div>
      </div>
      <span className="text-sm text-gray-500 ">
        Note: As a proud partner of Unsplash, we exclusively accept images
        sourced from their platform.
      </span>
      <div className="grid grid-cols-4 grid-rows-2 gap-4 mb-8 h-[500px] mt-2">
        <div className="relative col-span-2 row-span-2">
          <GalleryImageFallback
            src={imageInputs.thumbNailUrl}
            alt="Thumbnail"
            width={500}
            height={500}
          />
          <input
            type="text"
            value={imageInputs.thumbNailUrl}
            onChange={(e) => handleImageChange(-1, e.target.value)}
            placeholder="Enter Unsplash image URL"
            className="absolute bottom-2 left-1/2 p-2 mt-2 w-11/12 bg-white rounded-lg border -translate-x-1/2 border-primary"
          />
        </div>
        {imageInputs.gallery.map((img, index) => (
          <div key={index} className="relative">
            <GalleryImageFallback
              src={img}
              alt={`Image ${index + 1}`}
              width={300}
              height={300}
            />
            <input
              type="text"
              value={img}
              onChange={(e) => handleImageChange(index, e.target.value)}
              placeholder="Enter Unsplash image URL"
              className="absolute bottom-2 left-1/2 p-2 mt-2 w-11/12 text-sm bg-white rounded-lg border -translate-x-1/2 border-primary"
            />
          </div>
        ))}
      </div>

      <div className="mb-4">
        <EditableField
          value={data.pricePerNight}
          field="pricePerNight"
          type="number"
          className="text-xl font-bold"
        />
        <span className="ml-1 text-gray-600">per night</span>
      </div>

      <div className="grid grid-cols-3 gap-8">
        <div className="col-span-2">
          <div className="pb-6 mb-6 border-b">
            <div className="grid grid-cols-1 gap-4 text-gray-600">
              <div className="flex gap-2 items-center">
                <FontAwesomeIcon icon={faPerson} />
                <EditableField
                  value={data.totalGuests}
                  field="totalGuests"
                  type="number"
                  className="text-gray-600"
                />
              </div>
              <div className="flex gap-2 items-center">
                <FontAwesomeIcon icon={faDoorOpen} />
                <EditableField
                  value={data.totalRooms}
                  field="totalRooms"
                  type="number"
                  className="text-gray-600"
                />
              </div>

              <div className="flex gap-2 items-center">
                <FontAwesomeIcon icon={faBed} />
                <EditableField
                  value={data.totalBeds}
                  field="totalBeds"
                  type="number"
                  className="text-gray-600"
                />
              </div>
              <div className="flex gap-2 items-center">
                <FontAwesomeIcon icon={faDoorClosed} />
                <EditableField
                  value={data.availableRooms}
                  field="availableRooms"
                  type="number"
                  className="text-gray-600"
                />
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="mb-4 text-xl font-semibold">About this place</h3>
            <div className="leading-relaxed text-gray-700 min-h-[100px]">
              <EditableField
                value={data.description}
                field="description"
                className="text-gray-700"
              />
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-xl font-semibold">
              What this place offers
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {amenitiesList.map((amenity) => (
                <div
                  key={amenity.id}
                  className="flex gap-2 items-center cursor-pointer transition-all duration-200 hover:bg-zinc-200 p-2 rounded-lg"
                  onClick={() => toggleAmenity(amenity.id)}
                >
                  <FontAwesomeIcon icon={getAmenityIcon(amenity.amenity)} />
                  <span>{amenity.amenity}</span>
                  {data.amenities.includes(amenity.id) && (
                    <FontAwesomeIcon
                      icon={faCheck}
                      className="text-green-500 text-xl "
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
