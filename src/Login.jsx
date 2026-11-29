
import { useState } from "react";
import "./Login.css";
import ExporterDashboard from "./ExporterDashboard.jsx";
import ProviderDashboard from "./ProviderDashboard.jsx";

function Login({initialRole="Exporter"}) {
  const [role, setRole] = useState(initialRole);
  const [isSignup, setIsSignup] = useState(false);
const[isLoggedIn,setIsLoggedIn]=useState(false);
const [phoneNumber, setPhoneNumber] = useState("");
if (isLoggedIn) {
  if (role === "Exporter") {
    return( 
    <ExporterDashboard
    onLogout={() => setIsLoggedIn(false)}
 />
  );
  }

  if (role === "Provider") {
    return(
<ProviderDashboard 
onLogout={() => setIsLoggedIn(false)}
/>
    );
  }
}

function handleSubmit(event) {
  event.preventDefault();

  if (isSignup) {
    const phoneRegex = /^[6-9]\d{9}$/;

    if (!phoneRegex.test(phoneNumber)) {
      alert("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    // Save registration details (demo only)
    const formData = new FormData(event.currentTarget);

    const newUser = {
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      phoneNumber: phoneNumber,
      role: role
    };

    const existingUsers = JSON.parse(
      localStorage.getItem("cargoUsers") || "[]"
    );

    existingUsers.push(newUser);

    localStorage.setItem(
      "cargoUsers",
      JSON.stringify(existingUsers)
    );

    alert("Account created successfully!");
  }

  setIsLoggedIn(true);
}

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Welcome to CargoShare AI</h1>
        <p>Share cargo space. Save shipping costs.</p>

        <h3>I am a...</h3>

        <div className="role-options">
          <button
            type="button"
            className={role === "Exporter" ? "selected" : ""}
            onClick={() => setRole("Exporter")}
          >
            Exporter
          </button>

          <button
            type="button"
            className={role === "Provider" ? "selected" : ""}
            onClick={() => setRole("Provider")}
          >
            Logistics Provider
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {isSignup && (
  <>
    <label>Full Name</label>
    <input
      type="text"
      name="fullName"
      placeholder="Enter your full name"
      required
    />
    <label>Email Address</label>
    <input
      type="email"
      name="email"
      placeholder="Enter your email"
      required
    />

    <label>Phone Number</label>
    <div className="phone-input">
      <span>🇮🇳 +91</span>

      <input
        type="tel"
        name="phoneNumber"
        placeholder="Enter 10-digit mobile number"
        value={phoneNumber}
        onChange={(e) => setPhoneNumber(e.target.value)}
        maxLength="10"
        required
      />
    </div>
  </>
)}

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            required
          />

          <button className="login-submit" type="submit">
            {isSignup ? "Create Account" : `Login as ${role}`}
          </button>
        </form>

        <p className="login-note">
          {isSignup
            ? "Already have an account?"
            : "Don't have an account?"}

          {" "}

          <button
            type="button"
            onClick={() => setIsSignup(!isSignup)}
            style={{
              border: "none",
              background: "none",
              color: "#087c76",
              fontWeight: "bold",
              cursor: "pointer"
            }}
          >
            {isSignup ? "Log in" : "Sign Up"}
          </button>
        </p>

        <p className="login-note">
          Demo only. Firebase authentication will be added later.
        </p>
      </div>
    </div>
  );
}

export default Login;
