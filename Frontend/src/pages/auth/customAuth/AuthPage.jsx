import { useState } from "react";
import {
  FaUser,
  FaLock,
  FaSignInAlt,
  FaUserPlus,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import { motion } from "framer-motion";
import { loginUser, registerUser } from "@/Services/login";
import { Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addUserData } from "@/features/user/userFeatures";

function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signUpError, setSignUpError] = useState("");
  const [signInError, setSignInError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const switchMode = (signUpMode) => {
    setIsSignUp(signUpMode);
    setSignInError("");
    setSignUpError("");
  };

  const performSignIn = async (credentials) => {
    const response = await loginUser(credentials);
    if (response?.statusCode === 200) {
      dispatch(addUserData(response?.data?.user || response?.data || null));
      navigate("/dashboard");
    }
    return response;
  };

  const handleSignInSubmit = async (event) => {
    event.preventDefault();
    setSignInError("");

    const trimmedEmail = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmedEmail)) {
      setSignInError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      await performSignIn({ email: trimmedEmail, password });
    } catch (error) {
      setSignInError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (event) => {
    event.preventDefault();
    setSignUpError("");

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmedName) {
      setSignUpError("Please enter your full name.");
      return;
    }
    if (!emailPattern.test(trimmedEmail)) {
      setSignUpError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const response = await registerUser({
        fullName: trimmedName,
        email: trimmedEmail,
        password,
      });
      if (response?.statusCode === 201) {
        await performSignIn({ email: trimmedEmail, password });
      }
    } catch (error) {
      setSignUpError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gradient-to-r from-green-400 to-purple-500">
      <motion.div
        className="relative w-full max-w-md p-8 bg-white rounded-lg shadow-lg"
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex justify-around mb-6 border-b border-gray-200">
          <button
            type="button"
            onClick={() => switchMode(false)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold transition-colors duration-300 rounded-t-lg ${
              !isSignUp ? "bg-green-400 text-white" : "text-gray-600"
            }`}
          >
            <FaSignInAlt />
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode(true)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold transition-colors duration-300 rounded-t-lg ${
              isSignUp ? "bg-green-400 text-white" : "text-gray-600"
            }`}
          >
            <FaUserPlus />
            Sign Up
          </button>
        </div>

        <div className="relative overflow-hidden min-h-[20rem]">
          {isSignUp ? (
            <motion.div
              key="signup"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-2xl font-bold mb-4 text-center">Sign Up</h2>
              <form onSubmit={handleSignUpSubmit} className="space-y-4">
                <div className="flex items-center border rounded-md border-gray-300 p-2 gap-3">
                  <FaUser className="text-gray-400 mr-2" />
                  <input
                    type="text"
                    name="fullname"
                    placeholder="Full Name"
                    required
                    className="outline-none w-full"
                    onChange={(e) => setFullName(e.target.value)}
                    value={fullName}
                  />
                </div>
                <div className="flex items-center border rounded-md border-gray-300 p-2 gap-3">
                  <FaUser className="text-gray-400 mr-2" />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    required
                    className="outline-none w-full"
                    onChange={(e) => setEmail(e.target.value)}
                    value={email}
                  />
                </div>
                <div className="flex items-center border rounded-md border-gray-300 p-2 gap-3">
                  <FaLock className="text-gray-400 mr-2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Password"
                    required
                    className="outline-none w-full"
                    onChange={(e) => setPassword(e.target.value)}
                    value={password}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-400 ml-2"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-green-400 text-white py-2 rounded-md flex justify-center items-center disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 className="animate-spin text-center" />
                  ) : (
                    "Register User"
                  )}
                </button>
                {signUpError && (
                  <div className="text-red-500 text-center text-sm mt-2">
                    {signUpError}
                  </div>
                )}
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="signin"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-2xl font-bold mb-4 text-center">Sign In</h2>
              <form onSubmit={handleSignInSubmit} className="space-y-4">
                <div className="flex items-center border rounded-md border-gray-300 p-2 gap-3">
                  <FaUser className="text-gray-400 mr-2" />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    required
                    className="outline-none w-full"
                    onChange={(e) => setEmail(e.target.value)}
                    value={email}
                  />
                </div>
                <div className="flex items-center border rounded-md border-gray-300 p-2 gap-3">
                  <FaLock className="text-gray-400 mr-2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Password"
                    required
                    className="outline-none w-full"
                    onChange={(e) => setPassword(e.target.value)}
                    value={password}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-400 ml-2"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-green-400 text-white py-2 rounded-md flex justify-center items-center disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 className="animate-spin text-center" />
                  ) : (
                    "Login"
                  )}
                </button>
                {signInError && (
                  <div className="text-red-500 text-center text-sm mt-2">
                    {signInError}
                  </div>
                )}
              </form>
            </motion.div>
          )}
        </div>

        <p className="mt-4 text-center text-gray-600">
          {isSignUp ? (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => switchMode(false)}
                className="text-blue-500 hover:underline"
              >
                Sign In
              </button>
            </>
          ) : (
            <>
              Don’t have an account?{" "}
              <button
                type="button"
                onClick={() => switchMode(true)}
                className="text-blue-500 hover:underline"
              >
                Sign Up
              </button>
            </>
          )}
        </p>
      </motion.div>
    </div>
  );
}

export default AuthPage;
