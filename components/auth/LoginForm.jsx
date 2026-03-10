"use client";

import { login } from "@/app/actions";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

const LoginForm = () => {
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

      // Basic client-side validation
      const email = formData.get("email");
      const password = formData.get("password");

      if (!email || !password) {
        setError("Please fill in all fields");
        setIsLoading(false);
        return;
      }

      const response = await login(formData);

      if (response.error) {
        setError(response.error);
      } else {
        setIsFinished(true);
        toast.success("Signed in successfully");
        router.push("/");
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
        <button
          type="submit"
          className={`py-3 w-full text-white rounded-full transition bg-primary  ${
            isLoading
              ? " disabled:bg-opacity-60 disabled:cursor-default"
              : "hover:bg-primary"
          }`}
          disabled={isLoading || isFinished}
        >
          {isLoading ? "Signing in..." : isFinished ? "Signed in" : "Sign in"}
        </button>
      </form>
    </>
  );
};

export default LoginForm;
