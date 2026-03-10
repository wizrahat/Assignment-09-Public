import Navbar from "@/components/common/Navbar";
import { Inter } from "next/font/google";
import "../globals.css";
/* globals.css or RootLayout.js */

import Footer from "@/components/common/Footer";
const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Hotel Booking ",
  description: "Book your next vacation with ease",
};

export default async function HomeLayout({ children }) {
  return (
    <>
      <Navbar />
      <div className="animate-fadeIn">{children}</div>
      <Footer />
    </>
  );
}
