"use client";

import { faDownload } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { pdf } from "@react-pdf/renderer";
import { BookingPDF } from "./BookingPDF";

export default function DownloadButton({ booking, hotel, session, styles }) {
  const handleDownload = async () => {
    const blob = await pdf(
      <BookingPDF booking={booking} hotel={hotel} session={session} />
    ).toBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `booking-confirmation-${booking?.id}.pdf`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button onClick={handleDownload} className={styles}>
      <FontAwesomeIcon className="text-xl mr-2" icon={faDownload} />
      Download Receipt
    </button>
  );
}
