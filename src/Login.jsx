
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

<
  if (role === "Provider") {
    return(
<ProviderDashboard 
onLogout={() => setIsLoggedIn(false)}
/>

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [resetMessage, setResetMessage] = useState("");

  // Demo accounts remain available during this app session.
  const [registeredUsers, setRegisteredUsers] = useState([]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");


    

    const normalizedEmail = email.trim().toLowerCase();


    if (!normalizedEmail || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    // SIGN UP
    if (isSignup) {
      if (!fullName.trim()) {
        setError("Please enter your full name.");
        return;
      }

      const existingUser = registeredUsers.find(
        (user) => user.email === normalizedEmail
      );

      if (existingUser) {
        setError("This email is already registered. Please log in.");
        return;
      }

      const newUser = {
        uid: `demo-${Date.now()}`,
        fullName: fullName.trim(),
        email: normalizedEmail,
        password: password,
        role: role
      };

      setRegisteredUsers((previous) => [
        ...previous,
        newUser
      ]);

      const userData = {
        uid: newUser.uid,
        email: newUser.email,
        displayName: newUser.fullName,
        role: newUser.role
      };

      onLogin(userData);
      return;
    }

    // LOGIN
    const existingUser = registeredUsers.find(
      (user) => user.email === normalizedEmail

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

 
    const userData = {
      uid: existingUser.uid,
      email: existingUser.email,
      displayName: existingUser.fullName,
      role: existingUser.role
    };

    onLogin(userData);
  }


  // FORGOT PASSWORD
  if (isForgotPassword) {
    return (
      <div className="login-page">
        <div className="login-card">
          <h1>Forgot Password?</h1>

          <p>
            Enter your registered email address to reset your password.
          </p>

          <form
            onSubmit={(event) => {
              event.preventDefault();

              const normalizedEmail = email.trim().toLowerCase();

              const existingUser = registeredUsers.find(
                (user) => user.email === normalizedEmail
              );

              if (!existingUser) {
                setResetMessage(
                  "Email not found. Please check your email address."
                );
                return;
              }

              setResetMessage(
                "Password reset requests will be available once Firebase is connected."
              );
            }}
          >
            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {resetMessage && (
              <p className="login-error" role="status">
                {resetMessage}
              </p>
            )}

            <button className="login-submit" type="submit">
              Reset Password
            </button>
          </form>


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

          {!isSignup && (
            <div className="forgot-password">
  <button
    type="button"
    className="forgot-password-link"
    onClick={() => {
      setIsForgotPassword(true);
      setError("");
      setResetMessage("");
    }}
  >
    Forgot Password?
  </button>
</div>
          )}

          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              type="button"
              className="show-password-btn"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
              title={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? (
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              ) : (
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 3l18 18" />
                  <path d="M10.6 5.1A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a15.5 15.5 0 0 1-4 4.7" />
                  <path d="M6.6 6.6C3.7 8.5 2 12 2 12s3.6 7 10 7c1.4 0 2.7-.3 3.8-.8" />
                </svg>
              )}
            </button>
          </div>

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <button className="login-submit" type="submit">
  {isSignup ? "Create Account" : "Log In"}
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
}
export default Login;
