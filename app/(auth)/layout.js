import { Inter } from "next/font/google";
import "../globals.css";
const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Hotel Booking ",
  description: " Book your next vacation with ease",
};

export default async function AuthLayout({ children }) {
  return <div className="animate-fadeIn">{children}</div>;
}
