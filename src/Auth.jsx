import { useState } from "react";
import { supabase } from "./supabase";

function normalizePhone(phone) {
  const clean = String(phone || "").replace(/\D/g, "");

  if (clean.length === 10) {
    return `+91${clean}`;
  }

  if (clean.startsWith("91") && clean.length === 12) {
    return `+${clean}`;
  }

  return "";
}

// Phone number ko Supabase ke internal email identifier me convert.
// User ko ye email kabhi nahi dikhaya jayega.
function getAuthIdentifier(phone) {
  const clean = phone.replace(/\D/g, "");
  return `${clean}@novapay.com`;
}

function Auth() {
  const [mode, setMode] = useState("login");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function clearMessages() {
    setMessage("");
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    clearMessages();

    const cleanPhone = normalizePhone(phone);

    if (!cleanPhone) {
      setError("10 digit valid phone number enter karo.");
      return;
    }

    if (!password) {
      setError("Password enter karo.");
      return;
    }

    if (password.length < 6) {
      setError("Password kam se kam 6 characters ka hona chahiye.");
      return;
    }

    if (mode === "register") {
      if (!name.trim()) {
        setError("Name enter karo.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Password aur Confirm Password same nahi hain.");
        return;
      }
    }

    try {
      setLoading(true);

      // Phone ko internal Supabase identifier banate hain
      const authIdentifier = getAuthIdentifier(cleanPhone);

      // =========================
      // REGISTER
      // =========================

      if (mode === "register") {
        const { data, error: signUpError } =
          await supabase.auth.signUp({
            email: authIdentifier,
            password: password,
            options: {
              data: {
                name: name.trim(),
                phone: cleanPhone,
              },
            },
          });

        if (signUpError) {
          throw signUpError;
        }

        if (!data?.user?.id) {
          throw new Error("Account create nahi ho paaya.");
        }

        // =========================
        // SAVE USER PROFILE
        // =========================

        const { error: profileError } =
          await supabase
            .from("users")
            .upsert(
              {
                id: data.user.id,
                name: name.trim(),
                phone: cleanPhone,
                status: "active",
              },
              {
                onConflict: "id",
              }
            );

        if (profileError) {
          throw profileError;
        }

        setMessage("Account successfully create ho gaya.");

        // Login screen par wapas
        setMode("login");

        setName("");
        setPhone("");
        setPassword("");
        setConfirmPassword("");

        return;
      }

      // =========================
      // LOGIN
      // =========================

      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email: authIdentifier,
          password: password,
        });

      if (loginError) {
        throw loginError;
      }

      setMessage("Login successful.");

      setPhone("");
      setPassword("");

    } catch (error) {
      console.error("Auth error:", error);

      setError(
        error?.message ||
          "Kuch problem aa gayi. Dobara try karo."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <div className="panel auth-panel">

        <h2>Nova Pay</h2>

        <p>
          {mode === "login"
            ? "Apne Nova Pay account me login karo."
            : "Naya Nova Pay account banao."}
        </p>

        {/* SUCCESS MESSAGE */}
        {message && (
          <div className="success-message">
            {message}
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {/* NAME */}
          {mode === "register" && (
            <>
              <label>Name</label>

              <input
                type="text"
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder="Enter your name"
                disabled={loading}
              />
            </>
          )}

          {/* PHONE */}
          <label>Phone Number</label>

          <input
            type="tel"
            value={phone}
            onChange={(event) =>
              setPhone(event.target.value)
            }
            placeholder="10 digit mobile number"
            inputMode="numeric"
            autoComplete="tel"
            disabled={loading}
          />

          {/* PASSWORD */}
          <label>Password</label>

          <input
            type="password"
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
            placeholder="Enter password"
            autoComplete={
              mode === "login"
                ? "current-password"
                : "new-password"
            }
            disabled={loading}
          />

          {/* CONFIRM PASSWORD */}
          {mode === "register" && (
            <>
              <label>Confirm Password</label>

              <input
                type="password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                placeholder="Confirm password"
                autoComplete="new-password"
                disabled={loading}
              />
            </>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            className="approve-btn"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Login"
              : "Register"}
          </button>

        </form>

        {/* SWITCH LOGIN / REGISTER */}
        <button
          type="button"
          className="secondary-btn"
          disabled={loading}
          onClick={() => {
            setMode(
              mode === "login"
                ? "register"
                : "login"
            );

            setName("");
            setPhone("");
            setPassword("");
            setConfirmPassword("");

            clearMessages();
          }}
        >
          {mode === "login"
            ? "Create New Account"
            : "Already have an account? Login"}
        </button>

      </div>
    </div>
  );
}

export default Auth;