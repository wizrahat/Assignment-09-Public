import RegistrationForm from "@/components/auth/RegistrationForm";
import SocialLogins from "@/components/auth/SocialLogins";
import { faClose } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
export async function generateMetadata() {
  return {
    title: "Sign up - Hotel Booking",
    description: "Sign up to get started",
  };
}
const RegistrationPage = () => {
  return (
    <>
      <div className="flex fixed inset-0 z-50 justify-center items-center bg-black bg-opacity-50">
        {/* <!-- Modal Container --> */}
        <div className="relative p-6 w-96 bg-white rounded-xl shadow-2xl shadow-black/50">
          {/* <!-- Close Button --> */}
          <Link
            href="/"
            id="closeModalBtn"
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
          >
            <FontAwesomeIcon className="text-2xl" icon={faClose} />
          </Link>

          {/* <!-- Modal Header --> */}
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-bold text-gray-800">
              Sign up to Hotel Booking
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Welcome! Let&apos;s get you signed up.
            </p>
          </div>

          {/* <!-- Social Login --> */}
          <div className="mb-4 space-y-4">
            {/* <!-- Google Login Button --> */}
            <SocialLogins />

            {/* <!-- Divider --> */}
            <div className="flex items-center my-4">
              <div className="flex-grow border-t border-gray-300"></div>
              <span className="mx-4 text-sm text-gray-500">or</span>
              <div className="flex-grow border-t border-gray-300"></div>
            </div>

            {/* <!-- Email Login Form --> */}
            <RegistrationForm />
          </div>

          {/* <!-- Footer --> */}
          <div className="text-sm text-center text-gray-600">
            <p>
              Don&apos;t have an account?
              <Link href="/login" className="text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default RegistrationPage;
