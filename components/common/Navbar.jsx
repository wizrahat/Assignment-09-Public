import { auth } from "@/auth";
import { faLanguage } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Image from "next/image";
import Link from "next/link";
import PopupMenu from "./Popup";
import Search from "./Search";

const Navbar = async () => {
  const session = await auth();
  const PopupMenuItems = session
    ? [
        { title: "Create Hotel", href: "/manage/new" },
        { title: "Manage Hotels", href: "/manage" },
        { title: "Bookings", href: "/bookings" },
        { title: "Logout" },
      ]
    : [
        { title: "Sign in", href: "/login" },
        { title: "Sign up", href: "/register" },
      ];

  return (
    <nav className="grid grid-cols-2 justify-between items-center px-4 py-3 mb-6 bg-white border-b md:flex md:gap-8 md:px-8 lg:px-20">
      <div className="flex items-center">
        <Link href="/">
          <Image
            src="/logo.svg"
            alt="Hotel Logo"
            className="w-auto h-8"
            width={100}
            height={100}
          />
        </Link>
      </div>

      <Search />

      <div className="flex relative justify-end items-center space-x-4">
        <button>
          <FontAwesomeIcon
            className="text-xl text-zinc-700"
            icon={faLanguage}
          />
        </button>
        <PopupMenu items={PopupMenuItems} session={session} />
      </div>
    </nav>
  );
};

export default Navbar;
