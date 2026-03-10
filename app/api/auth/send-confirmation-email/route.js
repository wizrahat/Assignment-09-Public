import { auth } from "@/auth";
import { differenceInDays, format } from "date-fns";
import { jsPDF } from "jspdf";
import nodemailer from "nodemailer";
export async function POST(req) {
  try {
    const { hotel, booking } = await req.json();
    const session = await auth();
    const formatDate = (dateString) => {
      try {
        return format(new Date(dateString), "MM/dd/yyyy");
      } catch {
        return "Date not available";
      }
    };

    const nights = differenceInDays(
      new Date(booking?.checkout),
      new Date(booking?.checkin)
    );
    const nightsPrice = hotel?.pricePerNight * nights;
    const cleaningFee = 17;
    const serviceFee = 51;
    const totalAmount = nightsPrice + cleaningFee + serviceFee;

    // Create new PDF document - making it smaller
    const doc = new jsPDF({
      unit: "mm",
      format: [180, 250], // Reduced size from A4
    });

    // Header section
    doc.setFillColor(43, 123, 120);
    doc.rect(0, 0, 180, 20, "F");

    // Logo and header
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text("B", 10, 12);
    doc.setFontSize(8);
    doc.text("Hotel\nBooking", 17, 10);

    // Booking Confirmation title
    doc.setFontSize(12);
    doc.text("Booking Receipt", 60, 13);

    // Booking details - right aligned
    doc.setFontSize(7);
    doc.text(`Booking ID: ${booking.id}`, 170, 8, { align: "right" });
    doc.text(`Date: ${formatDate(booking?.bookingDate)}`, 170, 13, {
      align: "right",
    });

    // Yellow separator
    doc.setDrawColor(255, 200, 0);
    doc.setLineWidth(0.5);
    doc.line(0, 20, 180, 20);

    // Hotel name
    doc.setTextColor(43, 123, 120);
    doc.setFontSize(14);
    doc.text(hotel.name, 10, 30);

    // Gray separator
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.1);
    doc.line(10, 35, 170, 35);

    // Guest Information section
    const addSection = (title, y, content) => {
      doc.setTextColor(43, 123, 120);
      doc.setFontSize(11);
      doc.setFont(undefined, "bold");
      doc.text(title, 10, y);

      doc.setFillColor(245, 245, 245);
      doc.rect(10, y + 5, 160, content.length * 12, "F");

      doc.setTextColor(100, 100, 100);
      doc.setFontSize(9);
      doc.setFont(undefined, "normal");

      content.forEach((item, index) => {
        const yPos = y + 13 + index * 10;
        Object.entries(item).forEach(([key, value], idx) => {
          doc.text(key, 15 + idx * 85, yPos);
          doc.text(value, 45 + idx * 85, yPos);
        });
      });
    };

    // Guest Information
    addSection("Guest Information", 45, [
      { "Name:": session?.user?.name || "", "": "" },
      { "Email:": session?.user?.email || "", "": "" },
    ]);

    // Reservation Details
    addSection("Reservation Details", 85, [
      {
        "Check-in:": formatDate(booking?.checkin),
        "Check-out:": formatDate(booking?.checkout),
      },
      { "Nights:": nights.toString(), "Guests:": booking.guests.toString() },
    ]);

    // Billing Address
    addSection("Billing Address", 125, [
      {
        "Street:": booking.paymentDetails.streetAddress,
        "State:": booking.paymentDetails.state,
      },
      {
        "City:": booking.paymentDetails.city,
        "ZIP Code:": booking.paymentDetails.zipCode,
      },
    ]);

    // Payment Summary
    doc.setFillColor(43, 123, 120);
    doc.roundedRect(10, 165, 160, 56, 3, 3, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont(undefined, "bold");
    doc.text("Payment Summary", 15, 175);

    // Payment details
    doc.setFont(undefined, "normal");
    doc.setFontSize(9);

    const addPaymentLine = (label, amount, y) => {
      doc.text(label, 15, y);
      doc.text(`$${amount}`, 155, y, { align: "right" });
    };

    // Payment lines with proper spacing
    addPaymentLine(
      `Room Rate (${nights} nights × $${hotel?.pricePerNight})`,
      nightsPrice,
      185
    );
    addPaymentLine("Cleaning Fee", cleaningFee, 195);
    addPaymentLine("Service Fee", serviceFee, 205);

    // Total with separator
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.1);
    doc.line(15, 208, 155, 208);

    doc.setFont(undefined, "bold");
    addPaymentLine("Total Amount", totalAmount, 213);

    // Footer
    doc.setTextColor(100, 100, 100);
    doc.setFontSize(8);
    doc.setFont(undefined, "normal");

    // Footer separator
    doc.setDrawColor(200, 200, 200);
    doc.line(10, 225, 170, 225);

    // Footer text
    doc.text(hotel.name, 10, 232);
    doc.text(hotel.location, 10, 238);
    doc.text(
      "Tel: +1 234 567 8900 | Email: contact@Hotel_Booking.com",
      10,
      244
    );

    const pdfBase64 = doc.output("datauristring");

    const transporter = nodemailer.createTransport({
      service: "gmail", // Change this based on your email provider
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS,
      },
    });

    // Define email options
    const mailOptions = {
      from: "noreply@hotel-booking.com",
      to: session?.user?.email,
      subject: "Booking Confirmation",
      html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hotel Booking Confirmation</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f8f9fa; color: #333;">
  <div style="max-width: 600px; margin: 20px auto; background: #fff; border: 1px solid #ddd; border-radius: 8px; overflow: hidden;">
    <!-- Header -->
    <div style="background-color: rgb(43, 123, 120); color: #fff; padding: 20px; text-align: center;">
      <h1 style="margin: 0; font-size: 24px;">Booking Confirmation</h1>
    </div>
    <!-- Content -->
    <div style="padding: 20px;">
      <h2 style="margin-top: 0;">Hello, ${session?.user?.name}!</h2>
      <p style="color:black;">Thank you for booking your stay with us. We're excited to host you! Below are the details of your reservation:</p>
      <div style="background-color: #f1f1f1; padding: 15px; margin: 20px 0; border-radius: 8px;">
        <p style="margin: 5px 0;"><strong>Hotel Name:</strong> ${hotel.name}</p>
        <p style="margin: 5px 0;"><strong>Check-in Date:</strong> ${formatDate(
          booking?.checkin
        )}</p>
        <p style="margin: 5px 0;"><strong>Check-out Date:</strong> ${formatDate(
          booking?.checkout
        )}</p>
        <p style="margin: 5px 0;"><strong>Guests:</strong> ${booking.guests}</p>
        <p style="margin: 5px 0;"><strong>Booking ID:</strong> ${booking.id}</p>
      </div>
      <p>We've also attached a PDF receipt of your booking for your records. You can find it in the email attachment.</p>
      <p>If you have any questions or need assistance, feel free to reach out to us at <a href="mailto:support@Hotel_Booking.com" style="color: rgb(43, 123, 120); text-decoration: none;">support@Hotel_Booking.com</a>.</p>
      <div style="text-align: center; margin: 20px 0;">
        <a href="${process.env.URL}bookings/${
        booking?.id
      }" target="_blank" style="background-color: rgb(43, 123, 120); color: #fff; text-decoration: none; padding: 10px 20px; border-radius: 5px; font-size: 16px;">View My Booking</a>
      </div>
    </div>
    <!-- Footer -->
    <div style="text-align: center; padding: 10px; background-color: #f8f9fa; font-size: 14px; color: #666;">
      <p>&copy; 2025 Hotel Booking. All rights reserved.</p>
    </div>
  </div>
</body>
</html>


`,
      attachments: [
        {
          filename: `booking_confirmation_${booking.id}.pdf`,
          content: pdfBase64.split("base64,")[1],
          encoding: "base64",
        },
      ],
    };

    // Send the email
    await transporter.sendMail(mailOptions);

    return new Response(
      JSON.stringify({ message: "Email sent successfully" }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    return new Response("Error sending email", { status: 500 });
  }
}
