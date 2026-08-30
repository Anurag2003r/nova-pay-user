import React, { useMemo, useState } from "react";
import "./nexaFund.css";

const plans = [
  {
    id: 1,
    name: "Starter",
    amount: 1000,
    duration: "7 Days",
    description: "Demo plan for testing the interface",
  },
  {
    id: 2,
    name: "Growth",
    amount: 5000,
    duration: "15 Days",
    description: "Demo plan for testing the interface",
  },
  {
    id: 3,
    name: "Premium",
    amount: 10000,
    duration: "30 Days",
    description: "Demo plan for testing the interface",
  },
];

const notices = [
  "Nexa Fund is a demonstration interface.",
  "All displayed balances and transactions are sample data.",
  "Do not send real money to this prototype.",
];

export default function NexaFund() {
  const [page, setPage] = useState("home");
  const [balance, setBalance] = useState(4820);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [history, setHistory] = useState([
    {
      id: 1,
      title: "Welcome demo balance",
      amount: 4820,
      type: "credit",
      date: "Today",
    },
  ]);

  const [withdrawForm, setWithdrawForm] = useState({
    name: "",
    account: "",
    ifsc: "",
    bank: "",
    amount: "",
  });

  const [rechargeAmount, setRechargeAmount] = useState("");

  const totalPlans = useMemo(
    () => plans.reduce((sum, plan) => sum + plan.amount, 0),
    []
  );

  function addHistory(title, amount, type) {
    setHistory((old) => [
      {
        id: Date.now(),
        title,
        amount,
        type,
        date: "Just now",
      },
      ...old,
    ]);
  }

  function selectPlan(plan) {
    setSelectedPlan(plan);
    setPage("invest");
  }

  function demoInvest() {
    if (!selectedPlan) return;

    if (balance < selectedPlan.amount) {
      alert("Demo balance is insufficient.");
      return;
    }

    setBalance((value) => value - selectedPlan.amount);

    addHistory(
      `Demo plan selected: ${selectedPlan.name}`,
      selectedPlan.amount,
      "debit"
    );

    alert(
      "Demo only: plan selection recorded. No real investment or payment was made."
    );

    setPage("history");
  }

  function demoRecharge() {
    const amount = Number(rechargeAmount);

    if (!amount || amount <= 0) {
      alert("Enter a valid demo amount.");
      return;
    }

    setBalance((value) => value + amount);

    addHistory("Demo recharge", amount, "credit");

    setRechargeAmount("");

    alert(
      "Demo only: balance updated locally. No real payment was processed."
    );

    setPage("history");
  }

  function demoWithdraw() {
    const amount = Number(withdrawForm.amount);

    if (!withdrawForm.name.trim()) {
      alert("Enter your name.");
      return;
    }

    if (!withdrawForm.account.trim()) {
      alert("Enter account number.");
      return;
    }

    if (!withdrawForm.ifsc.trim()) {
      alert("Enter IFSC.");
      return;
    }

    if (!withdrawForm.bank.trim()) {
      alert("Enter bank name.");
      return;
    }

    if (!amount || amount <= 0) {
      alert("Enter a valid demo withdrawal amount.");
      return;
    }

    if (amount > balance) {
      alert("Demo balance is insufficient.");
      return;
    }

    setBalance((value) => value - amount);

    addHistory("Demo withdrawal request", amount, "debit");

    setWithdrawForm({
      name: "",
      account: "",
      ifsc: "",
      bank: "",
      amount: "",
    });

    alert(
      "Demo only: withdrawal request recorded. No bank transfer was made."
    );

    setPage("history");
  }

  return (
    <div className="nexa-app">
      {/* HEADER */}
      <header className="nexa-header">
        <button
          className="brand"
          onClick={() => setPage("home")}
          aria-label="Nexa Fund Home"
        >
          <span className="brand-logo">N</span>
          <span>
            <strong>Nexa Fund</strong>
            <small>Demo Workspace</small>
          </span>
        </button>

        <nav className="desktop-nav">
          <button onClick={() => setPage("home")}>Home</button>
          <button onClick={() => setPage("invest")}>Invest</button>
          <button onClick={() => setPage("notice")}>Notice</button>
          <button onClick={() => setPage("blog")}>Blog</button>
          <button onClick={() => setPage("account")}>Account</button>
        </nav>
      </header>

      {/* DEMO WARNING */}
      <div className="demo-warning">
        <span>DEMO</span>
        <p>
          This is a UI prototype. Balances, plans and transactions are sample
          data. No real money is processed.
        </p>
      </div>

      {/* MAIN */}
      <main className="nexa-main">
        {page === "home" && (
          <>
            <section className="hero">
              <div className="hero-content">
                <span className="eyebrow">NEXA FUND</span>

                <h1>
                  Your money,
                  <br />
                  <em>in focus.</em>
                </h1>

                <p>
                  A simple demo workspace for exploring wallet, plans,
                  activity and account screens.
                </p>

                <div className="hero-buttons">
                  <button
                    className="primary-btn"
                    onClick={() => setPage("invest")}
                  >
                    Explore Plans
                  </button>

                  <button
                    className="secondary-btn"
                    onClick={() => setPage("notice")}
                  >
                    How it works
                  </button>
                </div>
              </div>

              <div className="hero-card">
                <div className="hero-card-top">
                  <span>DEMO WALLET BALANCE</span>
                  <span className="status-dot">●</span>
                </div>

                <strong>₹{balance.toLocaleString("en-IN")}</strong>

                <small>Sample balance · not real funds</small>

                <div className="wallet-actions">
                  <button onClick={() => setPage("recharge")}>
                    + Recharge
                  </button>

                  <button onClick={() => setPage("withdraw")}>
                    Withdraw
                  </button>

                  <button onClick={() => setPage("history")}>
                    History
                  </button>
                </div>
              </div>
            </section>

            {/* WELCOME */}
            <section className="welcome-card">
              <div>
                <span className="section-label">WELCOME BONUS</span>
                <h2>Start with the demo workspace</h2>
                <p>
                  Explore the interface without making any real payment.
                </p>
              </div>

              <button
                className="gold-btn"
                onClick={() => {
                  setBalance((value) => value + 100);
                  addHistory("Demo welcome bonus", 100, "credit");
                  alert("₹100 demo balance added.");
                }}
              >
                Claim ₹100 Demo
              </button>
            </section>

            {/* QUICK ACTIONS */}
            <section className="section">
              <div className="section-heading">
                <div>
                  <span className="section-label">YOUR MONEY</span>
                  <h2>Quick actions</h2>
                </div>
              </div>

              <div className="action-grid">
                <button
                  className="action-card"
                  onClick={() => setPage("recharge")}
                >
                  <span className="action-icon">↓</span>
                  <strong>Recharge</strong>
                  <small>Add sample balance</small>
                </button>

                <button
                  className="action-card"
                  onClick={() => setPage("withdraw")}
                >
                  <span className="action-icon">↑</span>
                  <strong>Withdraw</strong>
                  <small>Create demo request</small>
                </button>

                <button
                  className="action-card"
                  onClick={() => setPage("history")}
                >
                  <span className="action-icon">↗</span>
                  <strong>History</strong>
                  <small>View activity</small>
                </button>
              </div>
            </section>

            {/* PLANS */}
            <section className="section">
              <div className="section-heading">
                <div>
                  <span className="section-label">DEMO PRODUCTS</span>
                  <h2>Explore sample plans</h2>
                </div>

                <span className="muted">
                  {plans.length} sample plans
                </span>
              </div>

              <div className="plans-grid">
                {plans.map((plan) => (
                  <article className="plan-card" key={plan.id}>
                    <div className="plan-top">
                      <span>{plan.name}</span>
                      <span className="plan-tag">DEMO</span>
                    </div>

                    <h3>₹{plan.amount.toLocaleString("en-IN")}</h3>

                    <p>{plan.description}</p>

                    <div className="plan-info">
                      <span>Duration</span>
                      <strong>{plan.duration}</strong>
                    </div>

                    <button onClick={() => selectPlan(plan)}>
                      View plan
                    </button>
                  </article>
                ))}
              </div>

              <p className="tiny-note">
                Sample plans total: ₹{totalPlans.toLocaleString("en-IN")}.
                These are interface examples only.
              </p>
            </section>

            {/* RECENT ACTIVITY */}
            <section className="section">
              <div className="section-heading">
                <div>
                  <span className="section-label">ACTIVITY</span>
                  <h2>Recent activity</h2>
                </div>

                <button
                  className="text-btn"
                  onClick={() => setPage("history")}
                >
                  View all →
                </button>
              </div>

              <ActivityList history={history.slice(0, 4)} />
            </section>
          </>
        )}

        {page === "invest" && (
          <PageShell
            title="Explore Plans"
            subtitle="Choose a sample plan to preview the investment interface."
          >
            <div className="plans-grid">
              {plans.map((plan) => (
                <article
                  className={`plan-card ${
                    selectedPlan?.id === plan.id ? "selected" : ""
                  }`}
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan)}
                >
                  <div className="plan-top">
                    <span>{plan.name}</span>
                    <span className="plan-tag">DEMO</span>
                  </div>

                  <h3>₹{plan.amount.toLocaleString("en-IN")}</h3>
                  <p>{plan.description}</p>

                  <div className="plan-info">
                    <span>Duration</span>
                    <strong>{plan.duration}</strong>
                  </div>

                  <button onClick={() => setSelectedPlan(plan)}>
                    Select
                  </button>
                </article>
              ))}
            </div>

            {selectedPlan && (
              <div className="selected-plan">
                <span className="section-label">SELECTED PLAN</span>
                <h2>{selectedPlan.name}</h2>
                <p>
                  Amount: ₹
                  {selectedPlan.amount.toLocaleString("en-IN")}
                </p>

                <button className="primary-btn" onClick={demoInvest}>
                  Continue Demo
                </button>
              </div>
            )}
          </PageShell>
        )}

        {page === "recharge" && (
          <PageShell
            title="Recharge"
            subtitle="Demo balance top-up screen. No real payment is processed."
          >
            <div className="form-card">
              <label>Demo amount</label>

              <input
                type="number"
                placeholder="Enter amount"
                value={rechargeAmount}
                onChange={(e) => setRechargeAmount(e.target.value)}
              />

              <div className="amount-buttons">
                {[500, 1000, 2500, 5000].map((amount) => (
                  <button
                    key={amount}
                    onClick={() => setRechargeAmount(String(amount))}
                  >
                    ₹{amount}
                  </button>
                ))}
              </div>

              <button className="primary-btn full" onClick={demoRecharge}>
                Add Demo Balance
              </button>
            </div>
          </PageShell>
        )}

        {page === "withdraw" && (
          <PageShell
            title="Withdraw"
            subtitle="Demo withdrawal form. It does not send money to a bank."
          >
            <div className="form-card">
              <div className="balance-strip">
                <span>Available demo balance</span>
                <strong>₹{balance.toLocaleString("en-IN")}</strong>
              </div>

              <label>Name</label>
              <input
                value={withdrawForm.name}
                onChange={(e) =>
                  setWithdrawForm({
                    ...withdrawForm,
                    name: e.target.value,
                  })
                }
                placeholder="Enter name"
              />

              <label>Account number</label>
              <input
                value={withdrawForm.account}
                onChange={(e) =>
                  setWithdrawForm({
                    ...withdrawForm,
                    account: e.target.value,
                  })
                }
                placeholder="Demo account number"
              />

              <label>IFSC</label>
              <input
                value={withdrawForm.ifsc}
                onChange={(e) =>
                  setWithdrawForm({
                    ...withdrawForm,
                    ifsc: e.target.value,
                  })
                }
                placeholder="Demo IFSC"
              />

              <label>Bank name</label>
              <input
                value={withdrawForm.bank}
                onChange={(e) =>
                  setWithdrawForm({
                    ...withdrawForm,
                    bank: e.target.value,
                  })
                }
                placeholder="Bank name"
              />

              <label>Amount</label>
              <input
                type="number"
                value={withdrawForm.amount}
                onChange={(e) =>
                  setWithdrawForm({
                    ...withdrawForm,
                    amount: e.target.value,
                  })
                }
                placeholder="Demo withdrawal amount"
              />

              <button className="primary-btn full" onClick={demoWithdraw}>
                Submit Demo Request
              </button>
            </div>
          </PageShell>
        )}

        {page === "history" && (
          <PageShell
            title="History"
            subtitle="Sample activity generated inside this prototype."
          >
            <ActivityList history={history} />
          </PageShell>
        )}

        {page === "notice" && (
          <PageShell
            title="Notice"
            subtitle="Important information about this prototype."
          >
            <div className="notice-list">
              {notices.map((notice, index) => (
                <div className="notice-card" key={index}>
                  <span>0{index + 1}</span>
                  <p>{notice}</p>
                </div>
              ))}
            </div>
          </PageShell>
        )}

        {page === "blog" && (
          <PageShell
            title="Blog"
            subtitle="Simple informational content area."
          >
            <div className="blog-grid">
              <article className="blog-card">
                <span>GUIDE</span>
                <h2>Understanding your demo wallet</h2>
                <p>
                  Learn how the sample balance, activity and navigation work.
                </p>
              </article>

              <article className="blog-card">
                <span>INFO</span>
                <h2>How the sample plans work</h2>
                <p>
                  Plans shown here are interface examples and do not represent
                  real financial products.
                </p>
              </article>
            </div>
          </PageShell>
        )}

        {page === "account" && (
          <PageShell
            title="Account"
            subtitle="Demo account settings."
          >
            <div className="account-card">
              <div className="avatar">N</div>

              <div>
                <span className="section-label">DEMO USER</span>
                <h2>Nexa Fund User</h2>
                <p>Prototype account · sample data</p>
              </div>
            </div>
          </PageShell>
        )}
      </main>

      {/* MOBILE NAV */}
      <nav className="mobile-nav">
        <button onClick={() => setPage("home")}>⌂<span>Home</span></button>
        <button onClick={() => setPage("invest")}>◆<span>Invest</span></button>
        <button onClick={() => setPage("history")}>◷<span>History</span></button>
        <button onClick={() => setPage("account")}>●<span>Account</span></button>
      </nav>

      <footer className="nexa-footer">
        <strong>Nexa Fund Demo</strong>
        <span>Sample interface · No real funds</span>
      </footer>
    </div>
  );
}

function PageShell({ title, subtitle, children }) {
  return (
    <section className="page-shell">
      <div className="page-heading">
        <span className="section-label">NEXA FUND</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      {children}
    </section>
  );
}

function ActivityList({ history }) {
  if (!history.length) {
    return (
      <div className="empty-state">
        No activity yet.
      </div>
    );
  }

  return (
    <div className="activity-list">
      {history.map((item) => (
        <div className="activity-row" key={item.id}>
          <div className="activity-icon">
            {item.type === "credit" ? "+" : "−"}
          </div>

          <div className="activity-info">
            <strong>{item.title}</strong>
            <small>{item.date}</small>
          </div>

          <strong
            className={
              item.type === "credit"
                ? "amount credit"
                : "amount debit"
            }
          >
            {item.type === "credit" ? "+" : "−"}₹
            {Math.abs(item.amount).toLocaleString("en-IN")}
          </strong>
        </div>
      ))}
    </div>
  );
}
