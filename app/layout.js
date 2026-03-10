import { auth } from "@/auth";
import { dbConnect } from "@/service/mongo";
import { Inter } from "next/font/google";
import { redirect } from "next/navigation";
import { Toaster } from "sonner";
import "./globals.css";
const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Hotel Booking ",
  description: " Book your next vacation with ease",
};

export default async function RootLayout({ children }) {
  const session = await auth();
  if (session?.user?.error === "RefreshTokenError") {
    redirect("/login");
  }
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/logo2.png" type="image/png" />
      </head>
      <body className={inter.className}>
        <Toaster richColors />
        {children}
      </body>
    </html>
  );
}
