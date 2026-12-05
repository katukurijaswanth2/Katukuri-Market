import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";



import StatusModal from "../../components/common/StatusModal";
import { loginUser } from "../../services/authService";
import "./Auth.css";


const LOGIN_IMAGE =
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80";

export const  Login=()=> {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "", remember: false });
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ type: null });

  const update = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) v.email = "Enter a valid email";
    if (!form.password) v.password = "Password is required";
    setErrors(v);
    if (Object.keys(v).length) return;

    setLoading(true);
    try {
      // Your API returns the user object (no token). Keep it for the session.
      const user = await loginUser({ email: form.email.trim().toLowerCase(), password: form.password });
      const store = form.remember ? localStorage : sessionStorage;
      store.setItem("user", JSON.stringify(user));
      navigate("/");
    } catch (err) {
      setModal({ type: "error", title: "Login failed", message: err.message, buttonText: "Try again" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page login-page">
      <div className="auth-shell login-shell" style={{ "--bg": `url(${LOGIN_IMAGE})` }}>
        <section className="login-hero">
          <div className="login-top">
            <div className="brand-logo"><span className="logo-mark">K</span> Katukuri</div>
            <Link to="/" className="back-link">← Back to store</Link>
          </div>
          <div className="login-tagline">
            <h1>Shop smarter.<br />Checkout faster.<br />Order anywhere.</h1>
            <p>From everyday essentials to your next big find, your orders and wishlist stay in sync on every device.</p>
          </div>
        </section>

        <section className="login-card">
          <form onSubmit={handleSubmit} noValidate>
            <h2>Welcome back!</h2>
            <p className="sub">Log in to see your orders and pick up where you left off.</p>

            <label className="lbl" htmlFor="email">Email</label>
            <div className="field">
              <input id="email" name="email" type="email" placeholder="Enter your email" value={form.email}
                onChange={update} className={errors.email ? "has-error" : ""} autoComplete="email" />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <label className="lbl" htmlFor="password">Password</label>
            <div className="field pw">
              <input id="password" name="password" type={showPw ? "text" : "password"} placeholder="Enter your password"
                value={form.password} onChange={update} className={errors.password ? "has-error" : ""}
                autoComplete="current-password" />
              <button type="button" className="eye" onClick={() => setShowPw((s) => !s)}
                aria-label={showPw ? "Hide password" : "Show password"}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                  <circle cx="12" cy="12" r="3" />
                  {showPw && <path d="M4 4l16 16" />}
                </svg>
              </button>
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            <div className="row-between">
              <label className="check slim">
                <input type="checkbox" name="remember" checked={form.remember} onChange={update} />
                <span>Remember me</span>
              </label>
              <a href="#forgot" className="muted-link">Forgot password?</a>
            </div>

            <button className="btn-primary dark pill" disabled={loading}>
              {loading ? <span className="spinner" /> : "Log in"}
            </button>

            <p className="switch center">Don’t have an account? <Link to="/signup">Sign up here</Link></p>
          </form>
        </section>
      </div>

      <StatusModal {...modal} onClose={() => setModal({ type: null })} />
    </div>
  );
}