import React, { useState } from "react";
import { User, Lock, Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import campus from "../assets/ruia-campus.jpg";
import logo from "../assets/ruia-logo.png";

function RuiaLogin() {
  const [role, setRole] = useState("FACULTY");
  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    if (e) e.preventDefault();

    setError("");

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(
        "https://leave-management-system-cp8o.onrender.com/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            password: password.trim(),
            role: role.toLowerCase().trim(),
          }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Login failed. Please try again.");
        setLoading(false);
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("userId", data.user._id);

      if (data.user.role === "admin") navigate("/admin");
      else if (data.user.role === "hod") navigate("/hod");
      else navigate("/faculty");
    } catch (err) {
      console.log(err);
      setError("Unable to connect to the server.");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex font-sans">
      {/* LEFT PANEL */}

      <div className="hidden lg:flex w-1/2 relative overflow-hidden animate-panelFade">
        <img
          src={campus}
          alt="Ruia College Entrance"
          className="absolute inset-0 w-full h-full object-cover grayscale scale-105 animate-[slowZoom_20s_ease-in-out_infinite]"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#800000]/95 via-[#800000]/85 to-[#800000]/70"></div>

        <div className="absolute inset-0 opacity-[0.08] bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] bg-[size:40px_40px]"></div>

        <div className="relative z-10 flex flex-col justify-center px-20 text-white max-w-xl">
          <img
            src={logo}
            alt="Ruia College Logo"
            className="w-28 lg:w-32 mb-10 drop-shadow-md"
          />

          <h1 className="text-[42px] lg:text-[52px] font-semibold uppercase tracking-[1px] leading-[1.1]">
            Employee <br />
            Leave Management <br />
            Portal
          </h1>

          <p className="mt-8 text-lg font-semibold text-white/90 leading-relaxed max-w-md">
            Empowering Academic Excellence through Streamlined Administration
          </p>
        </div>
      </div>

      {/* RIGHT PANEL */}

      <div className="w-full lg:w-1/2 bg-gray-50 flex items-center justify-center px-6">
        <div
          className="w-full max-w-md bg-white/95 backdrop-blur-sm
        border border-gray-100 rounded-2xl
        shadow-[0_10px_30px_rgba(0,0,0,0.08)]
        overflow-hidden transition duration-300
        hover:shadow-[0_20px_40px_rgba(0,0,0,0.12)]
        animate-loginCard"
        >
          <div className="h-1.5 bg-gradient-to-r from-[#B22222] to-[#C41E3A]"></div>

          <form className="p-10" onSubmit={handleLogin}>
            {/* Logo */}

            <div className="flex justify-center mb-10">
              <div className="bg-white p-3 rounded-2xl shadow-md">
                <img
                  src={logo}
                  alt="Ruia Logo"
                  className="w-20 animate-logoFade"
                />
              </div>
            </div>

            <div className="h-px bg-gray-400 mb-8"></div>

            {/* ROLE TABS */}

            <div className="relative flex bg-gray-100 rounded-2xl p-1 mb-8">
              <div
                className={`absolute top-1 bottom-1 w-1/3 bg-[#C41E3A] rounded-xl transition-all duration-300
                ${
                  role === "FACULTY"
                    ? "left-1"
                    : role === "HOD"
                      ? "left-[34%]"
                      : "left-[67%]"
                }`}
              ></div>

              {["FACULTY", "HOD", "ADMIN"].map((tab) => (
                <button
                  type="button"
                  key={tab}
                  onClick={() => {
                    setRole(tab);
                    setError("");
                  }}
                  className={`relative z-10 flex-1 py-2 text-sm font-semibold tracking-wide
                  ${role === tab ? "text-white" : "text-gray-600"}`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* EMAIL */}

            <div className="mb-6 relative">
              <User
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="Email"
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl
                bg-white hover:border-gray-400
                focus:outline-none focus:ring-2 focus:ring-[#C41E3A]
                focus:ring-offset-1 focus:border-[#C41E3A]"
              />
            </div>

            {/* PASSWORD */}

            <div className="mb-6 relative">
              <Lock
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                placeholder="Password"
                className="w-full pl-12 pr-12 py-3 border border-gray-300 rounded-xl
                bg-white hover:border-gray-400
                focus:outline-none focus:ring-2 focus:ring-[#C41E3A]
                focus:ring-offset-1 focus:border-[#C41E3A]"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* FORGOT PASSWORD */}

            <div className="flex justify-end items-center text-sm mb-6">
              <button
                type="button"
                onClick={() => navigate("/forgot-password")}
                className="text-gray-500 hover:text-[#C41E3A] transition"
              >
                Forgot Password?
              </button>
            </div>

            {/* LOGIN BUTTON */}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#B22222] to-[#8B1A1A]
              text-white font-semibold py-3 rounded-2xl
              shadow-md hover:shadow-xl
              hover:scale-[1.02]
              active:scale-[0.99]
              transition-all duration-200 mb-3
              disabled:opacity-60"
            >
              {loading ? "Signing In..." : "LOGIN"}
            </button>

            {/* ERROR */}

            {error && (
              <div className="text-sm text-red-600 text-center mb-4 font-medium">
                {error}
              </div>
            )}

            {/* FOOTER */}

            <div className="mt-4 text-center text-xs text-gray-400">
              © Ruia College. All Rights Reserved.
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default RuiaLogin;
