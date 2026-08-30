import React, { useEffect, useMemo, useState } from "react";
import "./App.css";
import { supabase } from "./supabase";
import NexaFund from "./projects/nexa-fund/NexaFund";

/* =========================================================
   CONFIG
========================================================= */

const USDT_TRC20_ADDRESS =
  import.meta.env.VITE_USDT_TRC20_ADDRESS ||
  "TRC20 address not configured";

const WHATSAPP_NUMBER =
  import.meta.env.VITE_WHATSAPP_SUPPORT_NUMBER || "";

const USDT_INR_RATE = 111;
const REWARD_RATE = 0.04;
const REWARD_PERCENT = 4;

const BANK_DETAILS = {
  bankName: "State Bank of India",
  accountHolder: "NOVA PAY SERVICES",
  accountNumber: "123456789012",
  ifsc: "SBIN0001234",
};

/* =========================================================
   PAYMENT METHODS
   Paytm + PhonePe = SELL
   All others = BUY
   Mobikwik OTP removed
========================================================= */

const PAYMENT_METHODS = [
  {
    name: "Paytm",
    logo: "paytm",
    range: "Payin 10.00 - 100000.00",
    action: "Sell",
  },
  {
    name: "PhonePe",
    logo: "phonepe",
    range: "Payin 10.00 - 100000.00",
    action: "Sell",
  },
  {
    name: "Mobikwik",
    logo: "mobikwik",
    range: "Payin 10.00 - 100000.00",
    action: "Buy/sell",
  },
  {
    name: "Freecharge",
    logo: "freecharge",
    range: "Payin 10.00 - 100000.00",
    action: "Buy/sell",
  },
  {
    name: "Amazon Pay",
    logo: "amazon",
    range: "Payin 10.00 - 100000.00",
    action: "Buy/sell",
  },
  {
    name: "IndusPay",
    logo: "indus",
    range: "Payin 10.00 - 100000.00",
    action: "Buy",
  },
  {
    name: "BharatpeBiz",
    logo: "bharatpe",
    range: "Payin 10.00 - 100000.00",
    action: "comming soon",
  },
  {
    name: "Slice",
    logo: "slice",
    range: "Payin 10.00 - 100000.00",
    action: "Buy/sell",
  },
];

/* =========================================================
   HELPERS
========================================================= */

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getStatusClass(status = "") {
  const value = String(status).toLowerCase();

  if (
    value.includes("success") ||
    value.includes("complete") ||
    value.includes("approved") ||
    value.includes("paid")
  ) {
    return "status-success";
  }

  if (
    value.includes("reject") ||
    value.includes("fail") ||
    value.includes("cancel")
  ) {
    return "status-danger";
  }

  return "status-pending";
}

function getAmount(row) {
  return (
    row?.amount ??
    row?.order_amount ??
    row?.deposit_amount ??
    row?.withdrawal_amount ??
    row?.total_amount ??
    0
  );
}

/* =========================================================
   LOGO
========================================================= */

function Logo({ type }) {
  const logos = {
    paytm: "paytm",
    phonepe: "पे",
    mobikwik: "M",
    freecharge: "➤",
    amazon: "a",
    indus: "INDUS",
    bharatpe: "₹",
    slice: "slice",
  };

  return (
    <div className={`brand-logo ${type}`}>
      <b>{logos[type] || "₹"}</b>
    </div>
  );
}

/* =========================================================
   COPY BUTTON
========================================================= */

function CopyButton({ value }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      className="copy-button"
      onClick={(e) => {
        e.stopPropagation();
        copy();
      }}
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

/* =========================================================
   DETAIL LINE
========================================================= */

function DetailLine({ label, value }) {
  return (
    <div className="bank-detail-row">
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>

      <CopyButton value={value} />
    </div>
  );
}

/* =========================================================
   AUTH
========================================================= */

function AuthPage() {
  const [mode, setMode] = useState("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [referral, setReferral] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const submit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      if (mode === "login") {
        const { error } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });

        if (error) throw error;
      } else {
        const { data, error } =
          await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                name,
                phone,
                referral_code: referral,
              },
            },
          });

        if (error) throw error;

        if (data.user) {
          setMessage(
            "Registration successful. Please check your email if confirmation is enabled."
          );

          setMode("login");
        }
      }
    } catch (err) {
      setMessage(
        err?.message || "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  const forgotPassword = async () => {
    if (!email.trim()) {
      setMessage("Pehle email enter karein.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const { error } =
        await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: window.location.origin,
          }
        );

      if (error) throw error;

      setMessage(
        "Password reset link aapke email par bhej diya gaya hai."
      );
    } catch (err) {
      setMessage(
        err?.message ||
          "Password reset request failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="auth-logo">₹</div>

        <h1>NOVA PAY</h1>

        <p>Smart payment experience</p>
      </div>

      <div className="auth-card">
        <div className="auth-tabs">
          <button
            type="button"
            className={
              mode === "login" ? "active" : ""
            }
            onClick={() => {
              setMode("login");
              setMessage("");
            }}
          >
            Login
          </button>

          <button
            type="button"
            className={
              mode === "register" ? "active" : ""
            }
            onClick={() => {
              setMode("register");
              setMessage("");
            }}
          >
            Register
          </button>
        </div>

        <form onSubmit={submit}>
          {mode === "register" && (
            <>
              <label>
                Name

                <input
                  value={name}
                  onChange={(e) =>
                    setName(e.target.value)
                  }
                  placeholder="Enter your name"
                  required
                />
              </label>

              <label>
                Phone Number

                <input
                  type="tel"
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value)
                  }
                  placeholder="Enter phone number"
                />
              </label>
            </>
          )}

          <label>
            Email

            <input
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              placeholder="Enter Gmail / Email"
              required
            />
          </label>

          <label>
            Password

            <input
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              placeholder="Enter password"
              minLength={6}
              required
            />
          </label>

          {mode === "register" && (
            <label>
              Referral Code

              <input
                value={referral}
                onChange={(e) =>
                  setReferral(e.target.value)
                }
                placeholder="Optional"
              />
            </label>
          )}

          {message && (
            <div className="auth-message">
              {message}
            </div>
          )}

          <button
            className="primary-button"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Login"
              : "Create Account"}
          </button>
        </form>

        {mode === "login" && (
          <button
            type="button"
            className="forgot-button"
            onClick={forgotPassword}
            disabled={loading}
          >
            Forgot Password?
          </button>
        )}

        <p className="auth-switch">
          {mode === "login" ? (
            <>
              Don't have an account?{" "}
              <button
                type="button"
                onClick={() =>
                  setMode("register")
                }
              >
                Register
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() =>
                  setMode("login")
                }
              >
                Login
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   NOTICE POPUP
========================================================= */

function NoticePopup({ close }) {
  return (
    <div className="popup-overlay">
      <div className="notice-popup">
        <button
          type="button"
          className="popup-close"
          onClick={close}
        >
          ×
        </button>

        <div className="popup-icon">🔔</div>

        <span className="popup-tag">
          NOVA PAY UPDATE
        </span>

        <h2>
          More Rewards.
          <br />
          Better Experience.
        </h2>

        <p>
          Explore the latest Nova Pay features
          and account tools.
        </p>

        <div className="popup-points">
          <span>⚡ Fast</span>
          <span>💎 Rewards</span>
          <span>🛡 Secure</span>
        </div>

        <div className="popup-notice">
          <b>Important Notice</b>

          <p>
            Please verify payment details carefully
            before completing any transaction.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={close}
        >
          Continue
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   HOME
========================================================= */

function Home({
  go,
  user,
  balance,
}) {
  const name =
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "User";

  return (
    <div className="page">
      <div className="profile-header">
        <div className="avatar">
          {name.charAt(0).toUpperCase()}
        </div>

        <div>
          <h2>{name}</h2>

          <span>
            {user?.email || ""}
          </span>
        </div>

        <div className="notification-button">
          🔔
        </div>
      </div>

      <div className="hero-banner">
        <div className="hero-content">
          <span className="hero-pill">
            ✦ NOVA PAY
          </span>

          <small>PLATFORM UPDATE</small>

          <h1>
            More Profit
            <br />
            More Rewards!
          </h1>

          <p>Smart payment experience</p>
        </div>

        <div className="hero-symbol">₹</div>
      </div>

      <div className="balance-card">
        <span>Available Balance</span>

        <strong>
          ₹{Number(balance || 0).toFixed(2)}
        </strong>

        <small>
          Balance is securely managed by the
          system.
        </small>

        <div className="quick-grid">
          <button
            onClick={() => go("deposit")}
          >
            <span>⇄</span>
            Deposit
          </button>

          <button
            onClick={() => go("orders")}
          >
            <span>▤</span>
            Orders
          </button>

          <button
            onClick={() => go("team")}
          >
            <span>♛</span>
            Team
          </button>

          <button
            onClick={() => go("assets")}
          >
            <span>◇</span>
            Assets
          </button>
        </div>
      </div>

      <div className="section-title">
        <b>Payment Tools</b>

        <button
          onClick={() => go("upi")}
        >
          View All
        </button>
      </div>

      <div className="mini-tools">
        {PAYMENT_METHODS.slice(0, 4).map(
          (item) => (
            <button
              key={item.name}
              onClick={() => go("upi")}
            >
              <Logo type={item.logo} />

              <strong>{item.name}</strong>

              <small>
                {item.action}
              </small>
            </button>
          )
        )}
      </div>

      <div className="promo-banner">
        <div className="promo-art">₹</div>

        <div>
          <small>
            Deposit with Rupee
          </small>

          <b>
            Up to {REWARD_PERCENT}% Rewards
          </b>
        </div>

        <button
          onClick={() => go("deposit")}
        >
          Go Now →
        </button>
      </div>

      <Tutorials />
    </div>
  );
}

/* =========================================================
   TUTORIALS
========================================================= */

function Tutorials() {
  const tutorials = [
    {
      logo: "paytm",
      title:
        "How to purchase an order using Paytm tools",
      date: "2026-07-15 18:34:44",
    },
    {
      logo: "freecharge",
      title:
        "How to add the Freecharge tool",
      date: "2026-07-15 16:24:02",
    },
    {
      logo: "bharatpe",
      title: "How to register quickly",
      date: "2026-07-15 16:12:15",
    },
    {
      logo: "slice",
      title: "How to download the app",
      date: "2026-07-15 15:58:13",
    },
    {
      logo: "freecharge",
      title:
        "How to use the Freecharge tool to purchase an order",
      date: "2026-07-15 15:49:50",
    },
  ];

  return (
    <section className="tutorials">
      <div className="section-title">
        <b>Tutorial</b>

        <span>Learn more</span>
      </div>

      {tutorials.map(
        (item, index) => (
          <div
            className="tutorial-row"
            key={index}
          >
            <Logo type={item.logo} />

            <div>
              <b>{item.title}</b>

              <small>{item.date}</small>

              <button type="button">
                Check
              </button>
            </div>
          </div>
        )
      )}
    </section>
  );
}

/* =========================================================
   DEPOSIT
========================================================= */

function Deposit({ go }) {
  const [tab, setTab] =
    useState("INR");

  return (
    <div className="page inner-page">
      <div className="top-title">
        <button
          onClick={() => go("home")}
        >
          ‹
        </button>

        <h2>Deposit</h2>
      </div>

      <div className="deposit-tabs">
        <button
          className={
            tab === "INR"
              ? "active"
              : ""
          }
          onClick={() =>
            setTab("INR")
          }
        >
          INR
        </button>

        <button
          className={
            tab === "USDT"
              ? "active"
              : ""
          }
          onClick={() =>
            setTab("USDT")
          }
        >
          USDT
        </button>
      </div>

      {tab === "INR" ? (
        <INRDeposit go={go} />
      ) : (
        <USDTDeposit go={go} />
      )}
    </div>
  );
}

/* =========================================================
   INR DEPOSIT
========================================================= */

function INRDeposit({ go }) {
  const amounts = [
    500,
    1000,
    2000,
    5000,
  ];

  return (
    <>
      <div className="dark-quota">
        <span>Quota</span>

        <strong>₹0.00</strong>

        <small>
          Available deposit quota
        </small>
      </div>

      <div className="warning-box">
        ⚠ Please select an available payment
        method for payment.
      </div>

      <div className="amount-tabs">
        <button className="active">
          Top Picks
        </button>

        <button>500-999</button>

        <button>1000-1999</button>

        <button>2000+</button>
      </div>

      {amounts.map(
        (amount, index) => {
          const reward =
            amount * REWARD_RATE;

          const quota =
            amount + reward;

          return (
            <div
              className="deposit-order-card"
              key={amount}
            >
              <div className="deposit-order-top">
                <div className="rupee-circle">
                  ₹
                </div>

                <div>
                  <strong>
                    ₹
                    {amount.toFixed(
                      2
                    )}{" "}
                    INR
                  </strong>

                  <small>
                    Code: NOVA
                    {index + 1}X
                  </small>
                </div>

                <b>
                  Reward{" "}
                  {REWARD_PERCENT}%
                </b>
              </div>

              <div className="deposit-order-bottom">
                <div>
                  <span>
                    Income
                  </span>

                  <strong>
                    ₹
                    {reward.toFixed(
                      2
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Quota
                  </span>

                  <strong>
                    ₹
                    {quota.toFixed(
                      2
                    )}
                  </strong>
                </div>

                <button
                  onClick={() =>
                    go(
                      "bank",
                      {
                        amount,
                      }
                    )
                  }
                >
                  Buy
                </button>
              </div>
            </div>
          );
        }
      )}

      <div className="upi-section">
        <div className="section-title">
          <b>Payment Tools</b>

          <button
            onClick={() =>
              go("upi")
            }
          >
            Manage UPI
          </button>
        </div>

        <p>
          Paytm and PhonePe are available
          for Sell. Other tools are
          available for Buy.
        </p>
      </div>
    </>
  );
}

/* =========================================================
   BANK DETAILS
========================================================= */

function BankDetails({
  go,
  amount = 2000,
}) {
  return (
    <div className="page inner-page">
      <div className="top-title">
        <button
          onClick={() =>
            go("deposit")
          }
        >
          ‹
        </button>

        <h2>Bank Details</h2>
      </div>

      <div className="bank-payment-card">
        <div className="bank-order-head">
          <span>
            Order Amount
          </span>

          <strong>
            ₹
            {Number(
              amount
            ).toFixed(2)}
          </strong>
        </div>

        <div className="bank-title">
          🏦 Bank Payment
        </div>

        <div className="bank-order-label">
          INR Order
        </div>

        <DetailLine
          label="Amount"
          value={`₹${Number(
            amount
          ).toFixed(2)}`}
        />

        <DetailLine
          label="Bank Name"
          value={
            BANK_DETAILS.bankName
          }
        />

        <DetailLine
          label="Account Holder Name"
          value={
            BANK_DETAILS.accountHolder
          }
        />

        <DetailLine
          label="Account Number"
          value={
            BANK_DETAILS.accountNumber
          }
        />

        <DetailLine
          label="IFSC Code"
          value={
            BANK_DETAILS.ifsc
          }
        />

        <div className="bank-warning">
          ⚠ Please verify the bank details and
          payment amount before making the
          transfer.
        </div>

        <button
          className="primary-button"
          onClick={() =>
            go(
              "payment-proof",
              {
                amount,
                type: "INR",
              }
            )
          }
        >
          I Have Paid
        </button>

        <button
          className="secondary-button"
          onClick={() =>
            go("deposit")
          }
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   PAYMENT PROOF
========================================================= */

function PaymentProof({
  go,
  amount,
  type,
}) {
  const [utr, setUtr] =
    useState("");

  const [fileName, setFileName] =
    useState("");
    const [file, setFile] = useState(null);

  const submit = async (e) => {
  e.preventDefault();

  if (!utr.trim()) {
    alert("Please enter the transaction reference / UTR.");
    return;
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    alert("Please login again.");
    return;
  }

  if (!file) {
  alert("Please select the payment screenshot.");
  return;
}

const fileExt = file.name.split(".").pop();
const filePath = `${user.id}/${crypto.randomUUID()}.${fileExt}`;

const { error: uploadError } = await supabase.storage
  .from("payment-proofs")
  .upload(filePath, file, {
    contentType: file.type,
    upsert: false,
  });

if (uploadError) {
  console.error("Screenshot upload error:", uploadError);
  alert("Could not upload payment screenshot: " + uploadError.message);
  return;
}

const { error } = await supabase
  .from("deposits")
  .insert({
    user_id: user.id,
    amount: Number(amount),
    payment_method: type === "INR" ? "INR" : "USDT",
    provider: "Nova Pay",
    utr_reference: utr.trim(),
    payment_proof_url: filePath,
    status: "pending",
  });

if (error) {
  console.error("Deposit insert error:", error);
  alert("Could not submit payment proof: " + error.message);
  return;
}

alert("Payment proof submitted for verification.");
go("home");

};

  return (
    <div className="page inner-page">
      <div className="top-title">
        <button
          onClick={() =>
            go("home")
          }
        >
          ‹
        </button>

        <h2>
          Payment Verification
        </h2>
      </div>

      <div className="verification-card">
        <div className="verification-icon">
          ✓
        </div>

        <h2>
          Payment Submitted
        </h2>

        <p>
          Enter your transaction reference
          and upload the payment screenshot
          for verification.
        </p>

        <div className="verification-amount">
          <span>
            {type === "INR"
              ? "INR Amount"
              : "USDT Amount"}
          </span>

          <strong>
            {type === "INR"
              ? `₹${Number(
                  amount || 0
                ).toFixed(2)}`
              : `${Number(
                  amount || 0
                ).toFixed(2)} USDT`}
          </strong>
        </div>

        <form onSubmit={submit}>
          <label>
            Transaction Hash / TxID

            <input
              value={utr}
              onChange={(e) =>
                setUtr(
                  e.target.value
                )
              }
              placeholder="Enter transaction hash / TxID"
            />
          </label>

          <label className="upload-box">
            <span>
              📷 Payment Screenshot
            </span>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
  const selectedFile = e.target.files?.[0] || null;
  setFile(selectedFile);
  setFileName(selectedFile?.name || "");
}}
            />

            <small>
              {fileName ||
                "Choose screenshot"}
            </small>
          </label>

          <button className="primary-button">
            Submit for Verification
          </button>
        </form>
      </div>
    </div>
  );
}

/* =========================================================
   USDT DEPOSIT
========================================================= */

function USDTDeposit({ go }) {
  const [amount, setAmount] =
    useState("");

  const estimated =
    useMemo(() => {
      const n = Number(amount);

      if (!n) return "0.00";

      return (
        n * USDT_INR_RATE
      ).toFixed(2);
    }, [amount]);

  return (
    <div className="usdt-box">
      <div className="dark-quota">
        <span>Quota</span>

        <strong>₹0.00</strong>

        <small>
          USDT deposit
        </small>
      </div>

      <div className="warning-box orange">
        ⚠ Please select TRC20 network for USDT
        payment.
      </div>

      <label className="field-label">
        Recharge Amount
      </label>

      <input
        className="amount-input"
        type="number"
        min="1"
        value={amount}
        onChange={(e) =>
          setAmount(
            e.target.value
          )
        }
        placeholder="0.00 USDT"
      />

      <div className="ratio-row">
        <span>
          Estimated INR:
          ₹{estimated}
        </span>

        <span>
          1 USDT = ₹
          {USDT_INR_RATE}
        </span>
      </div>

      <div className="chain-title">
        Select Chain Type
      </div>

      <div className="network-card selected">
        <div className="usdt-logo">
          ₮
        </div>

        <div>
          <strong>
            TRC20
          </strong>

          <span>
            USDT - TRON Network
          </span>
        </div>

        <b>✓</b>
      </div>

      <button
        className="primary-button"
        disabled={
          !amount ||
          Number(amount) <= 0
        }
        onClick={() =>
          go(
            "usdt-payment",
            {
              amount:
                Number(amount),
            }
          )
        }
      >
        Pay
      </button>
    </div>
  );
}

/* =========================================================
   USDT PAYMENT
========================================================= */

function USDTPayment({
  go,
  amount = 0,
}) {
  return (
    <div className="page inner-page">
      <div className="top-title">
        <button
          onClick={() =>
            go("deposit")
          }
        >
          ‹
        </button>

        <h2>
          USDT Payment
        </h2>
      </div>

      <div className="usdt-payment-card">
        <div className="usdt-payment-icon">
          ₮
        </div>

        <h2>
          {Number(
            amount
          ).toFixed(2)}{" "}
          USDT
        </h2>

        <span className="network-badge">
          TRC20 Network
        </span>

        <p>
          Send the exact amount to the
          address below using the TRC20
          network.
        </p>

        <div className="address-box">
          <span>
            USDT TRC20 Address
          </span>

          <strong>
            {USDT_TRC20_ADDRESS}
          </strong>

          <CopyButton
            value={
              USDT_TRC20_ADDRESS
            }
          />
        </div>

        <div className="usdt-warning">
          ⚠ Only send USDT through TRC20.
          Sending through another network may
          result in loss of funds.
        </div>

        <button
          className="primary-button"
          onClick={() =>
            go(
              "payment-proof",
              {
                amount,
                type: "USDT",
              }
            )
          }
        >
          I Have Paid
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   UPI / PAYMENT TOOLS
========================================================= */
function UPI({ go }) {
  const [selected, setSelected] = useState("Paytm");
  const [upi, setUpi] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const loadUPIs = async () => {
    setLoading(true);
    setMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setMessage("Please login again.");
        return;
      }

      const { data, error } = await supabase
        .from("user_upi_accounts")
        .select(
          "id,user_id,upi_id,payment_method,is_active,is_verified,created_at,updated_at,approval_status"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("UPI load error:", error);
        setMessage("UPI load nahi ho saki: " + error.message);
        return;
      }

      setItems(data || []);
    } catch (err) {
      console.error(err);
      setMessage("UPI load failed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUPIs();
  }, []);

  const saveUPI = async () => {
    const value = upi.trim();

    if (!value) {
      setMessage("Please enter UPI ID.");
      return;
    }

    if (!value.includes("@")) {
      setMessage("Valid UPI ID enter karo.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setMessage("Please login again.");
        return;
      }

      // Same UPI already added hai ya nahi
      const alreadyExists = items.some(
        (item) =>
          String(item.upi_id || "").toLowerCase() ===
          value.toLowerCase()
      );

      if (alreadyExists) {
        setMessage("this upi already added.");
        return;
      }

      const { error } = await supabase
        .from("user_upi_accounts")
        .insert({
          user_id: user.id,
          upi_id: value,
          payment_method: selected,
          is_active: true,
          is_verified: false,
          approval_status: "pending",
        });

      if (error) {
        console.error("UPI save error:", error);
        setMessage("UPI not added: " + error.message);
        return;
      }

      setUpi("");
      setMessage("UPI successfully added.");
      await loadUPIs();
    } catch (err) {
      console.error(err);
      setMessage("UPI save failed.");
    } finally {
      setSaving(false);
    }
  };

  const toggleUPI = async (item) => {
    setMessage("");

    const { error } = await supabase
      .from("user_upi_accounts")
      .update({
        is_active: !item.is_active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id);

    if (error) {
      console.error("UPI status error:", error);
      setMessage("UPI status not change: " + error.message);
      return;
    }

    await loadUPIs();
  };

  const deleteUPI = async (item) => {
    const ok = window.confirm(
      `Kya aap ${item.upi_id} ko remove karna chahte ho?`
    );

    if (!ok) return;

    setMessage("");

    const { error } = await supabase
      .from("user_upi_accounts")
      .delete()
      .eq("id", item.id);

    if (error) {
      console.error("UPI delete error:", error);
      setMessage("UPI remove nahi hui: " + error.message);
      return;
    }

    setMessage("UPI successfully removed.");
    await loadUPIs();
  };

  return (
    <div className="page inner-page">
      <div className="top-title">
        <button
          type="button"
          onClick={() => go("home")}
        >
          ‹
        </button>

        <h2>Add Tool</h2>
      </div>

      <div className="choose-payment-title">
        Choose your payment
      </div>

      <div className="personal-business">
        <button className="active" type="button">
          Personal
        </button>

        <button type="button">
          Business
        </button>
      </div>

      {PAYMENT_METHODS.map((item) => (
        <button
          type="button"
          key={item.name}
          className={`payment-method-card ${
            selected === item.name ? "selected" : ""
          }`}
          onClick={() => setSelected(item.name)}
        >
          <Logo type={item.logo} />

          <div className="payment-method-info">
            <strong>{item.name}</strong>
            <span>{item.range}</span>
          </div>

          <b
            className={
              item.action === "Sell"
                ? "sell-badge"
                : "buy-badge"
            }
          >
            {item.action}
          </b>
        </button>
      ))}

      <div className="linked-upi-section">
        <div className="section-title">
          <b>My UPI</b>
        </div>

        {loading ? (
          <div className="linked-upi-card">
            Loading UPI...
          </div>
        ) : items.length === 0 ? (
          <div className="linked-upi-card">
            <strong>No UPI linked yet.</strong>
            <small>
              Add your UPI ID below.
            </small>
          </div>
        ) : (
          items.map((item) => (
            <div
              className="linked-upi-card"
              key={item.id}
              style={{ marginBottom: "12px" }}
            >
              <div className="linked-upi-head">
                <div>
                  <small>UPI</small>

                  <strong>
                    {item.upi_id}
                  </strong>
                </div>

                <span>
                  {item.is_active
                    ? "Active"
                    : "Inactive"}
                </span>
              </div>

              <div className="linked-upi-bottom">
                <Logo
                  type={
                    PAYMENT_METHODS.find(
                      (x) =>
                        x.name ===
                        item.payment_method
                    )?.logo || "paytm"
                  }
                />

                <b>
                  {item.payment_method ||
                    "UPI"}
                </b>

                <small>
                  {item.is_active
                    ? "Connected"
                    : "Disabled"}
                </small>
              </div>
<div
  className="actions"
  style={{
    marginTop: "12px",
  }}
>
  <button
    type="button"
    className={item.is_active ? "red" : "green"}
    onClick={() => toggleUPI(item)}
  >
    {item.is_active ? "Deactivate" : "Activate"}
  </button>
</div>  
            </div>
          ))
        )}
      </div>

      <div className="add-upi-card">
        <h2>Add UPI</h2>

        <input
          value={upi}
          onChange={(e) =>
            setUpi(e.target.value)
          }
          placeholder="Enter your real UPI ID"
          autoComplete="off"
        />

        <p>
          Payment method:{" "}
          <b>{selected}</b>
        </p>

        {message && (
          <div className="auth-message">
            {message}
          </div>
        )}

        <button
          className="primary-button"
          type="button"
          onClick={saveUPI}
          disabled={saving}
        >
          {saving
            ? "Saving..."
            : "Add & Save UPI"}
        </button>
      </div>
    </div>
  );
}
/* =========================================================
   TEAM
========================================================= */

function Team({ go }) {
  const inviteCode =
    "oo8kjA";

  const copyInvite =
    async () => {
      try {
        await navigator.clipboard.writeText(
          inviteCode
        );

        alert(
          "Invite link copied."
        );
      } catch {
        alert(
          "Could not copy invite link."
        );
      }
    };

  const shareInvite =
    async () => {
      const text =
        `Join NOVA PAY using my invite code: ${inviteCode}`;

      if (
        navigator.share
      ) {
        try {
          await navigator.share(
            {
              title:
                "NOVA PAY Invite",
              text,
            }
          );
        } catch {}
      } else {
        await copyInvite();
      }
    };

  return (
    <div className="page team-page">
      <div className="team-hero">
        <div className="big-avatar">
          A
        </div>

        <h1>
          Anurag95
        </h1>

        <div className="invite">
          <span>
            Link: {inviteCode}
          </span>

          <button
            onClick={
              copyInvite
            }
          >
            copy
          </button>
        </div>

        <div className="team-stats">
          <Stat
            value="0.00"
            label="My Total Commissions"
          />

          <Stat
            value="0.00"
            label="Total Team Deposit"
          />

          <Stat
            value="0.00"
            label="Today Team Deposit"
          />

          <Stat
            value="0.00"
            label="Commissions Today"
          />

          <Stat
            value="0.00"
            label="Commissions Yesterday"
          />

          <Stat
            value="0"
            label="Total Team Members"
          />
        </div>
      </div>

      <div className="invite-card">
        <h3>
          More ways to invite
        </h3>

        <div className="invite-actions">
          <button
            onClick={
              copyInvite
            }
          >
            ⧉ Copy Invite Link
          </button>

          <button
            onClick={
              shareInvite
            }
          >
            ↗️ Share Invite
          </button>
        </div>

        <div className="socials">
          <span>
            ✈️
            <small>
              Telegram
            </small>
          </span>

          <span>
            f
            <small>
              Facebook
            </small>
          </span>

          <span>
            🟢
            <small>
              Whatsapp
            </small>
          </span>

          <span>
            ▦
            <small>
              QR code
            </small>
          </span>

          <span>
            ↗️
            <small>
              Share
            </small>
          </span>
        </div>
      </div>

      <div className="team-detail-card">
        <div>
          <h3>
            Team Detail
          </h3>

          <p>
            Level B — Reward 0.3%
          </p>

          <p>
            Level C — Reward 0.1%
          </p>
        </div>

        <button>
          View
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   ASSETS
========================================================= */

function Assets({
  go,
  balance,
}) {
  const [rewardMessage, setRewardMessage] =
    useState("");

  const claimReward =
    () => {
      setRewardMessage(
        "Reward eligibility is checked after the UPI is verified."
      );
    };

  return (
    <div className="page assets-page">
      <div className="assets-profile">
        <div className="avatar">
          A
        </div>

        <div>
          <h2>
            Anurag95
          </h2>

          <span>
            ID:233669
          </span>
        </div>
      </div>

      <div className="quota-blue">
        <div>
          <span>
            Available Balance
          </span>

          <b>
            Reward ={" "}
            {REWARD_PERCENT}%
          </b>

          <strong>
            ₹
            {Number(
              balance || 0
            ).toFixed(2)}
          </strong>

          <small>
            Balance is managed by the
            system.
          </small>
        </div>

        <div className="diamond">
          ◇
        </div>

        <small>
          Today's earnings: +0.00
        </small>
      </div>

      <div className="asset-buttons">
        <button
          onClick={() =>
            navigator.clipboard?.writeText(
              "oo8kjA"
            )
          }
        >
          ⧉ Copy Invite Link
        </button>

        <button
          onClick={() =>
            go("team")
          }
        >
          ↗️ Share Invite
        </button>
      </div>

      <div className="history-shortcuts">
        <button
          onClick={() =>
            go("deposit-history")
          }
        >
          <span>
            💰
          </span>

          <b>
            Deposit History
          </b>

          <small>
            View deposits
          </small>
        </button>

        <button
          onClick={() =>
            go("orders")
          }
        >
          <span>
            📦
          </span>

          <b>
            Order History
          </b>

          <small>
            View orders
          </small>
        </button>

        <button
          onClick={() =>
            go("withdraw-history")
          }
        >
          <span>
            💸
          </span>

          <b>
            Withdraw History
          </b>

          <small>
            View withdrawals
          </small>
        </button>
      </div>

      <div className="reward-card">
        <div className="reward-coin">
          ₹
        </div>

        <div>
          <h3>
            UPI Reward
          </h3>

          <p>
            Eligible verified UPI can receive a
            ₹50 reward.
          </p>
        </div>

        <strong>
          ₹50
        </strong>

        <button
          onClick={
            claimReward
          }
        >
          Check Reward
        </button>

        {rewardMessage && (
          <small className="reward-message">
            {rewardMessage}
          </small>
        )}
      </div>

      <div className="payment-panel">
        <h3>
          Payment
        </h3>

        <div className="payment-grid">
          <Stat
            value="₹0"
            label="In Process Amount"
          />

          <Stat
            value="0"
            label="In Process Orders"
          />

          <Stat
            value={`${REWARD_PERCENT}%`}
            label="Commission Rate"
          />

          <Stat
            value="₹0.00"
            label="Estimated Income"
          />
        </div>

        <div className="exchange">
          Real Time Exchange Rates
          (INR/USDT)

          <b>
            {USDT_INR_RATE}
          </b>
        </div>
      </div>

      <div className="selling">
        <div>
          <h3>
            Selling
          </h3>

          <span>
            Opened
          </span>
        </div>

        <button>
          Close Selling
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   HISTORY CARD
========================================================= */

function HistoryCard({
  row,
  type,
}) {
  const amount =
    getAmount(row);

  const status =
    row?.status ||
    row?.payment_status ||
    row?.order_status ||
    "Pending";

  const id =
    row?.id ||
    row?.order_id ||
    row?.transaction_id ||
    "—";

  const method =
    row?.payment_method ||
    row?.method ||
    row?.type ||
    type;

  const created =
    row?.created_at ||
    row?.createdAt ||
    row?.date;

  return (
    <div
      className={`history-card ${type}`}
    >
      <div className="history-icon">
        {type ===
        "deposit"
          ? "↓"
          : type === "order"
          ? "▣"
          : "↑"}
      </div>

      <div className="history-main">
        <div className="history-top">
          <strong>
            {type ===
            "deposit"
              ? "Deposit"
              : type === "order"
              ? "Order"
              : "Withdrawal"}
          </strong>

          <span
            className={`history-status ${getStatusClass(
              status
            )}`}
          >
            {status}
          </span>
        </div>

        <div className="history-amount">
          ₹
          {Number(
            amount || 0
          ).toFixed(2)}
        </div>

        <div className="history-meta">
          <span>
            Method: {method}
          </span>

          <span>
            {formatDate(
              created
            )}
          </span>
        </div>

        <div className="history-id">
          ID:{" "}
          {String(id).slice(
            0,
            22
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   HISTORY PAGE
========================================================= */

function HistoryPage({
  go,
  title,
  type,
  table,
  userId,
}) {
  const [rows, setRows] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const loadHistory =
    async () => {
      if (!userId) {
        setRows([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const {
          data,
          error:
            queryError,
        } =
          await supabase
            .from(table)
            .select("*")
            .eq(
              "user_id",
              userId
            )
            .order(
              "created_at",
              {
                ascending: false,
              }
            );

        if (queryError) {
          throw queryError;
        }

        setRows(
          data || []
        );
      } catch (err) {
        console.error(
          `${table} history error:`,
          err
        );

        setError(
          "History load nahi ho saki. Supabase table/RLS check karein."
        );

        setRows([]);
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    loadHistory();
  }, [table, userId]);

  return (
    <div className="page inner-page history-page">
      <div className="top-title">
        <button
          onClick={() =>
            go("assets")
          }
        >
          ‹
        </button>

        <h2>
          {title}
        </h2>

        <button
          className="refresh-button"
          onClick={
            loadHistory
          }
        >
          ↻
        </button>
      </div>

      <div className="history-header-card">
        <div className="history-header-icon">
          {type ===
          "deposit"
            ? "💰"
            : type === "order"
            ? "📦"
            : "💸"}
        </div>

        <div>
          <strong>
            {title}
          </strong>

          <span>
            Your recent account activity
          </span>
        </div>
      </div>

      {loading && (
        <div className="history-empty">
          <div className="loading-circle">
            ⟳
          </div>

          <h3>
            Loading history...
          </h3>

          <p>
            Supabase se records load ho rahe hain.
          </p>
        </div>
      )}

      {!loading &&
        error && (
          <div className="history-empty error">
            <div className="empty-icon">
              ⚠️
            </div>

            <h3>
              History unavailable
            </h3>

            <p>
              {error}
            </p>

            <button
              className="primary-button"
              onClick={
                loadHistory
              }
            >
              Try Again
            </button>
          </div>
        )}

      {!loading &&
        !error &&
        rows.length ===
          0 && (
          <div className="history-empty">
            <div className="empty-icon">
              {type ===
              "deposit"
                ? "💰"
                : type === "order"
                ? "📦"
                : "💸"}
            </div>

            <h3>
              No {type} history yet
            </h3>

            <p>
              Jab transaction complete hoga,
              uska record yahan dikhai dega.
            </p>
          </div>
        )}

      {!loading &&
        !error &&
        rows.length >
          0 && (
          <div className="history-list">
            {rows.map(
              (
                row,
                index
              ) => (
                <HistoryCard
                  key={
                    row.id ||
                    index
                  }
                  row={row}
                  type={type}
                />
              )
            )}
          </div>
        )}
    </div>
  );
}

/* =========================================================
   STAT
========================================================= */

function Stat({
  value,
  label,
}) {
  return (
    <div>
      <strong>
        {value}
      </strong>

      <span>
        {label}
      </span>
    </div>
  );
}

/* =========================================================
   WHATSAPP SUPPORT
========================================================= */

function WhatsAppSupport() {
  if (!WHATSAPP_NUMBER) {
    return (
      <button
        type="button"
        className="support"
        onClick={() =>
          alert(
            "WhatsApp support number is not configured."
          )
        }
      >
        <b>
          24/7
        </b>

        <small>
          WhatsApp
        </small>
      </button>
    );
  }

  const cleanNumber =
    WHATSAPP_NUMBER.replace(
      /[^0-9]/g,
      ""
    );

  const openWhatsApp =
    () => {
      const url =
        `https://wa.me/${cleanNumber}?text=${encodeURIComponent(
          "Hello NOVA PAY Support, I need help."
        )}`;

      window.open(
        url,
        "_blank",
        "noopener,noreferrer"
      );
    };

  return (
    <button
      type="button"
      className="support"
      onClick={
        openWhatsApp
      }
      aria-label="24/7 WhatsApp Support"
    >
      <b>
        24/7
      </b>

      <small>
        WhatsApp
      </small>
    </button>
  );
}

/* =========================================================
   APP
========================================================= */

function App() {
  const [session, setSession] =
    useState(null);

  const [authMode, setAuthMode] =
    useState("login");

  const [page, setPage] =
    useState("home");

  const [pageData, setPageData] =
    useState({});

  const [notice, setNotice] =
    useState(true);

  /*
    IMPORTANT:
    Balance is READ ONLY here.
    There is no user-side setBalance/edit field.
  */
  const [balance, setBalance] =
    useState(0);

  const go = (
    next,
    data = {}
  ) => {
    setPage(next);
    setPageData(data);
  };

  useEffect(() => {
    const loadSession =
      async () => {
        const {
          data,
        } =
          await supabase.auth.getSession();

        setSession(
          data.session
        );
      };

    loadSession();

    const {
      data: {
        subscription,
      },
    } =
      supabase.auth.onAuthStateChange(
        (
          _event,
          newSession
        ) => {
          setSession(
            newSession
          );
        }
      );

    return () =>
      subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const loadBalance =
      async () => {
        const userId =
          session?.user?.id;

        if (!userId) {
          setBalance(0);
          return;
        }

        try {
          const {
            data,
            error,
          } =
            await supabase
              .from(
                "profiles"
              )
              .select(
                "balance"
              )
              .eq(
                "id",
                userId
              )
              .maybeSingle();

          if (
            !error &&
            data
          ) {
            setBalance(
              Number(
                data.balance ||
                  0
              )
            );
          }
        } catch {
          setBalance(0);
        }
      };

    loadBalance();
  }, [session]);

  if (!session) {
    return (
      <AuthPage />
    );
  }

  const user =
    session.user;

  const userId =
    user?.id;
    const handleLogout = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    alert("Logout failed: " + error.message);
    return;
  }

  setPage("home");
  setPageData({});
  setBalance(0);
};

  const renderPage =
    () => {
      switch (page) {
        case "deposit":
          return (
            <Deposit
              go={go}
            />
          );

        case "bank":
          return (
            <BankDetails
              go={go}
              amount={
                pageData.amount ||
                2000
              }
            />
          );

        case "payment-proof":
          return (
            <PaymentProof
              go={go}
              amount={
                pageData.amount
              }
              type={
                pageData.type
              }
            />
          );

        case "usdt-payment":
          return (
            <USDTPayment
              go={go}
              amount={
                pageData.amount ||
                0
              }
            />
          );

        case "upi":
          return (
            <UPI
              go={go}
            />
          );

        case "team":
          return (
            <Team
              go={go}
            />
          );

        case "assets":
          return (
            <Assets
              go={go}
              balance={
                balance
              }
            />
          );

        case "deposit-history":
          return (
            <HistoryPage
              go={go}
              title="Deposit History"
              type="deposit"
              table="deposits"
              userId={
                userId
              }
            />
          );

        case "orders":
          return (
            <HistoryPage
              go={go}
              title="Order History"
              type="order"
              table="orders"
              userId={
                userId
              }
            />
          );

        case "withdraw-history":
          return (
            <HistoryPage
              go={go}
              title="Withdraw History"
              type="withdraw"
              table="withdrawals"
              userId={
                userId
              }
            />
          );

        default:
          return (
            <Home
              go={go}
              user={user}
              balance={
                balance
              }
            />
          );
      }
    };

  return (
    <div className="app-shell">
      {renderPage()}

      <WhatsAppSupport />
      <button
  type="button"
  onClick={handleLogout}
  style={{
    position: "fixed",
    top: "20px",
    right: "20px",
    zIndex: 99999,
    background: "red",
    color: "white",
    padding: "12px 20px",
    border: "none",
    borderRadius: "8px",
    fontWeight: "bold",
    cursor: "pointer",
  }}
>
  Logout
</button>

      <nav className="bottom-nav">
        <button
          className={
            page === "home"
              ? "active"
              : ""
          }
          onClick={() =>
            go("home")
          }
        >
          <span>
            ⌂
          </span>
          Home
        </button>

        <button
          className={
            page === "deposit"
              ? "active"
              : ""
          }
          onClick={() =>
            go("deposit")
          }
        >
          <span>
            ⇄
          </span>
          Deposit
        </button>

        <button
          className="plus"
          onClick={() =>
            go("upi")
          }
        >
          +
        </button>

        <button
          className={
            page === "team"
              ? "active"
              : ""
          }
          onClick={() =>
            go("team")
          }
        >
          <span>
            ♛
          </span>
          Team
        </button>

        <button
          className={
            page === "assets"
              ? "active"
              : ""
          }
          onClick={() =>
            go("assets")
          }
        >
          <span>
            ◉
          </span>
          Assets
        </button>
      </nav>

      {notice &&
        page === "home" && (
          <NoticePopup
            close={() =>
              setNotice(
                false
              )
            }
          />
        )}
    </div>
  );
}

export default App;