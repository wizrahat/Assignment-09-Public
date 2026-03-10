"use client";

import { faBars, faUser } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { signOut } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const PopupMenu = ({ items, session }) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const popupRef = useRef(null);
  const profileRef = useRef(null);
  const profileButtonRef = useRef(null);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsOpen(false);
      setIsClosing(false);
    }, 180);
  };

  const handleProfileToggle = (e) => {
    e.stopPropagation();
    setIsProfileOpen(!isProfileOpen);
    if (isOpen) handleClose();
  };

  function handleLogout() {
    signOut();
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      // Don't handle clicks on the profile button itself
      if (
        profileButtonRef.current &&
        profileButtonRef.current.contains(event.target)
      ) {
        return;
      }

      if (popupRef.current && !popupRef.current.contains(event.target)) {
        handleClose();
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={popupRef}>
      <button className="flex gap-3 justify-center items-center px-4 py-2 bg-white rounded-full border transition-shadow cursor-default border-zinc-300 text-zinc-800 hover:shadow-md">
        <span
          className={`${
            isOpen ? "rotate-90" : ""
          } transition-all duration-200 cursor-pointer`}
          onClick={() => {
            setIsProfileOpen(false);
            isOpen ? handleClose() : setIsOpen(true);
          }}
        >
          <FontAwesomeIcon icon={faBars} />
        </span>

        <span
          ref={profileButtonRef}
          className="flex justify-center items-center w-6 h-6 text-xs text-white rounded-full bg-zinc-600 cursor-pointer"
          onClick={handleProfileToggle}
        >
          {session?.user ? (
            session?.user?.image ? (
              <Image
                src={session.user.image}
                className="w-full h-full rounded-full"
                alt={session.user.name}
                width={50}
                height={50}
              />
            ) : (
              <div className="bg-primary text-[1rem] w-full h-full rounded-full flex justify-center items-center">
                {session?.user?.name.charAt(0).toUpperCase()}
              </div>
            )
          ) : (
            <FontAwesomeIcon className="text-white" icon={faUser} />
          )}
        </span>
      </button>

      <div
        className={`absolute -right-8 top-full z-50 mt-2 w-48 bg-white rounded-md border shadow-sm max-w-48 max-h-fit transform transition-all duration-400 ${
          isOpen
            ? "  opacity-100 translate-y-0"
            : "pointer-events-none opacity-0 -translate-y-2"
        }`}
      >
        <ul className="p-2 divide-white">
          {items.map((item, index) => (
            <Link
              key={item.title}
              href={item.title === "Logout" ? "" : item.href}
              className="block w-full"
            >
              <li
                {...(item.title === "Logout" && { onClick: handleLogout })}
                className={`px-3 py-[.6rem] text-sm rounded-md text-zinc-600 
                  [transition:transform_200ms,opacity_300ms,padding_200ms,background-color_200ms,color_200ms] 
                  hover:bg-zinc-100 hover:text-zinc-700 hover:pl-5 transform 
                  ${
                    isOpen && !isClosing
                      ? "translate-y-0 opacity-100"
                      : "-translate-y-2 opacity-0"
                  }`}
                style={{
                  transitionDelay: `${(index + 1) * 70 + 50}ms`,
                  ...(isClosing && {
                    transitionDelay: `${(items.length - index) * 70 + 50}ms`,
                  }),
                }}
              >
                {item.title}
              </li>
            </Link>
          ))}
        </ul>
      </div>

      {/* Profile Popup */}
      <div
        ref={profileRef}
        className={`absolute -right-8 top-full z-50 mt-2 bg-white rounded-md border shadow-sm transform transition-all duration-300 ${
          isProfileOpen
            ? "  opacity-100 translate-y-0"
            : "pointer-events-none opacity-0 -translate-y-2"
        }`}
        style={{ minWidth: "18rem", maxWidth: "fit-content" }} // Ensures the menu can expand
      >
        <div className="p-4 cursor-default">
          <div className="flex items-center gap-3 ">
            <div className="w-12 h-12 aspect-square rounded-full bg-zinc-600 flex items-center justify-center overflow-hidden">
              {session?.user ? (
                session?.user?.image ? (
                  <Image
                    src={session?.user?.image}
                    className="w-full h-full object-cover rounded-full"
                    alt={session.user.name}
                    width={50}
                    height={50}
                  />
                ) : (
                  <div className="bg-primary text-2xl w-full h-full rounded-full flex justify-center items-center">
                    {session?.user?.name.charAt(0).toUpperCase()}
                  </div>
                )
              ) : (
                <FontAwesomeIcon
                  className="text-white text-2xl"
                  icon={faUser}
                />
              )}
            </div>
            <div className="flex-1">
              <h3 className="font-medium text-zinc-800">
                {session?.user ? session?.user?.name : "Anonymous User"}
              </h3>
              <p className="text-sm text-zinc-500 break-words">
                {session?.user ? session?.user?.email : "Not signed in"}
              </p>
            </div>
          </div>

          {!session?.user && (
            <Link href="/login" className="block w-full mt-4">
              <button className="w-full px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-[#00887b] rounded-md transition-colors">
                Sign in
              </button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default PopupMenu;
