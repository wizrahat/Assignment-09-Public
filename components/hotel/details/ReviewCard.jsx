import { auth } from "@/auth";
import { getUserById } from "@/database/queries";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Image from "next/image";
import ReviewDeleteModal from "./ReviewDeleteModal";

export default async function ReviewCard({ review }) {
  const session = await auth();
  const user = await getUserById(review.userId);

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date(review.reviewDate));

  return (
    <div className="space-y-4 ">
      <div className="flex justify-between items-center">
        <div className="flex gap-4 items-center">
          <div className="overflow-hidden w-12 h-12 bg-gray-200 rounded-full">
            {user.image ? (
              <Image
                src={user.image}
                alt={user.name}
                className="object-cover w-full h-full"
                width={100}
                height={100}
              />
            ) : (
              <div className="bg-primary text-2xl w-full h-full rounded-full flex justify-center items-center">
                {user.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div>
            <h4 className="font-medium">{user.name}</h4>
            <p className="text-sm text-gray-500">{formattedDate}</p>
          </div>
        </div>
        {user?.id === session?.user?.id && (
          <ReviewDeleteModal reviewId={review.id} />
        )}
      </div>

      <div className="flex items-center">
        {Array.from({ length: 5 }).map((_, index) => (
          <FontAwesomeIcon
            key={index}
            className={
              index < review.rating ? "text-yellow-500" : "text-gray-300"
            }
            icon={faStar}
          />
        ))}
      </div>
      <p className="leading-relaxed text-gray-600">{review.review}</p>
    </div>
  );
}
