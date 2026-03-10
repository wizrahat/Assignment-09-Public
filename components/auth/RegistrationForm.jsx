"use client";

import { register } from "@/app/actions";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

const RegistrationForm = () => {
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const router = useRouter();

  async function onSubmit(event) {
    event.preventDefault();

    setIsLoading(true);
    setError("");

    try {
      const formData = new FormData(event.currentTarget);
      const fname = formData.get("fname").trim();
      const lname = formData.get("lname").trim();
      const email = formData.get("email").trim();
      const password = formData.get("password").trim();
      if (!fname || !lname || !email || !password) {
        setError("Please fill in all fields");
        setIsLoading(false);
        return;
      }
      if (password !== formData.get("confirmPassword").trim()) {
        setError("Passwords do not match");
        setIsLoading(false);
        return;
      }
      // const res = await fetch("/api/auth/register", {
      //   method: "POST",
      //   headers: {
      //     "Content-Type": "application/json",
      //   },
      //   body: JSON.stringify({
      //     fname,
      //     lname,
      //     email,
      //     password,
      //   }),
      // });
      const newUser = await register({
        fname,
        lname,
        email,
        password,
      });
      if (newUser.text === "An Account With this name already exists") {
        setError(newUser.text);
      }
      if (newUser.text === "An Account With this email already exists") {
        setError(newUser.text);
      } else {
        if (newUser.status === "success") {
          setIsFinished(true);
          toast.success("Signed up successfully");
          router.push("/login");
        } else {
          setError(newUser.text);
        }
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      {error && (
        <div className="p-3 mb-4 text-sm text-red-500 bg-red-100 rounded">
          {error}
        </div>
      )}
      <form className="space-y-4" onSubmit={onSubmit}>
        <input
          type="text"
          placeholder="First Name"
          className="px-4 py-3 w-full rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
          name="fname"
          id="fname"
          required
        />
        <input
          type="text"
          placeholder="Last Name"
          className="px-4 py-3 w-full rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
          name="lname"
          id="lname"
          required
        />
        <input
          type="email"
          placeholder="Email"
          className="px-4 py-3 w-full rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
          name="email"
          id="email"
          required
        />
        <input
          type="password"
          placeholder="Password"
          className="px-4 py-3 w-full rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
          name="password"
          id="password"
          required
        />
        <input
          type="password"
          placeholder="Confirm Password"
          className="px-4 py-3 w-full rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
          name="confirmPassword"
          id="confirmPassword"
          required
        />
        <button
          type="submit"
          className={`py-3 w-full text-white rounded-full transition bg-primary  ${
            isLoading
              ? " disabled:bg-opacity-60 disabled:cursor-default"
              : "hover:bg-primary"
          }`}
          disabled={isLoading || isFinished}
        >
          {isLoading ? "Signing up..." : isFinished ? "Signed up" : "Sign up"}
        </button>
      </form>
    </>
  );
};

export default RegistrationForm;
