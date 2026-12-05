import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import OtpInput from "../../components/common/OtpInput";
import StatusModal from "../../components/common/StatusModal";
import { registerUser, verifyOtp, resendOtp } from "../../services/authService";
import "./Auth.css";

const SIGNUP_IMAGE =
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80";

const OTP_COOLDOWN = 60; // backend: 60 seconds between OTP emails
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const empty = {
  firstName: "", lastName: "", phoneNumber: "", email: "",
  password: "", confirmPassword: "", newsletter: false, terms: false,
};

function validate(f) {
  const e = {};
  if (!f.firstName.trim()) e.firstName = "First name is required";
  else if (f.firstName.trim().length > 50) e.firstName = "Max 50 characters";
  if (!f.lastName.trim()) e.lastName = "Last name is required";
  else if (f.lastName.trim().length > 50) e.lastName = "Max 50 characters";
  if (!/^[0-9]{10}$/.test(f.phoneNumber)) e.phoneNumber = "Enter a valid 10-digit phone number";
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email";
  if (f.password.length < 8 || f.password.length > 100) e.password = "Password must be 8 to 100 characters";
  if (f.confirmPassword !== f.password) e.confirmPassword = "Passwords do not match";
  if (!f.terms) e.terms = "Please accept the terms to continue";
  return e;
}

export const Signup=()=> {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [form, setForm] = useState(empty);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState("form"); // "form" | "otp"
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [modal, setModal] = useState({ type: null });

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const update = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const pickImage = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) {
      setErrors((er) => ({ ...er, image: "Only JPEG, PNG and WEBP images are allowed" }));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrors((er) => ({ ...er, image: "Profile image must be smaller than 2 MB" }));
      return;
    }
    setErrors((er) => ({ ...er, image: undefined }));
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const removeImage = () => { setImage(null); setPreview(null); };

  const email = form.email.trim().toLowerCase();

  /** Shows the error pop-up. `after` runs when the pop-up is closed. */
  const showError = (err, title = "Something went wrong", after) =>
    setModal({ type: "error", title, message: err.message, buttonText: "Okay", after });

  // Step 1: POST /register
  const handleGenerateOtp = async (e) => {
    e.preventDefault();
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    setLoading(true);
    try {
      await registerUser({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email,
        password: form.password,
        phoneNumber: form.phoneNumber,
        profileImage: image,
      });
      setOtp("");
      setCooldown(OTP_COOLDOWN);
      setStep("otp");
    } catch (err) {
      showError(err, err.status === 409 ? "Email already registered" : "Could not send OTP");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: POST /verify-otp
  const handleVerify = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) return;
    setLoading(true);
    try {
      const user = await verifyOtp(email, otp);
      setModal({
        type: "success",
        title: "Account created!",
        message: `Welcome, ${user?.firstName ?? form.firstName.trim()} ${user?.lastName ?? form.lastName.trim()}. Your account is ready.`,
        buttonText: "Go to login",
        after: () => navigate("/login"),
      });
    } catch (err) {
      setOtp("");
      if (/registration expired/i.test(err.message)) {
        // 10-minute window passed: details are gone, start again
        showError(err, "Registration expired", () => setStep("form"));
      } else if (err.status === 409) {
        showError(err, "Email already registered", () => navigate("/login"));
      } else if (err.status === 429) {
        showError(err, "Too many wrong attempts"); // user taps "Resend code"
      } else {
        showError(err, /expired/i.test(err.message) ? "OTP expired" : "Invalid OTP");
      }
    } finally {
      setLoading(false);
    }
  };

  // POST /resend-otp
  const handleResend = async () => {
    if (cooldown > 0) return;
    setLoading(true);
    try {
      await resendOtp(email);
      setOtp("");
      setCooldown(OTP_COOLDOWN);
      setModal({ type: "success", title: "OTP sent", message: `A new code was sent to ${email}.`, buttonText: "Okay" });
    } catch (err) {
      if (err.status === 429) setCooldown(OTP_COOLDOWN);
      showError(err, "Could not resend OTP", /registration expired/i.test(err.message) ? () => setStep("form") : undefined);
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    const after = modal.after;
    setModal({ type: null });
    after?.();
  };

  const field = (name, label, type = "text", extra = {}) => (
    <div className="field">
      <input
        name={name} type={type} placeholder={label} value={form[name]}
        onChange={update} className={errors[name] ? "has-error" : ""} aria-label={label} {...extra}
      />
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </div>
  );

  return (
    <div className="auth-page signup-page">
      <div className="auth-shell signup-shell">
        <aside className="signup-hero" style={{ "--hero": `url(${SIGNUP_IMAGE})` }}>
          <div className="brand">Katukuri</div>
          <div className="hero-copy">
            <h1>Shop what you love.</h1>
            <p>Create an account to save your cart, track orders and check out faster.</p>
          </div>
        </aside>

        <main className="signup-panel">
          {step === "form" ? (
            <form onSubmit={handleGenerateOtp} noValidate>
              <h2>Welcome to Katukuri.</h2>
              <p className="sub">Let’s help you get started.</p>
              <p className="switch">Already have an account? <Link to="/login">Log in</Link></p>

              <div className="avatar-pick">
                <button type="button" className="avatar" onClick={() => fileRef.current?.click()} aria-label="Choose profile photo">
                  {preview ? <img src={preview} alt="Profile preview" /> : (
                    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" /></svg>
                  )}
                </button>
                <div>
                  <button type="button" className="link-btn" onClick={() => fileRef.current?.click()}>
                    {preview ? "Change photo" : "Add profile photo (optional)"}
                  </button>
                  {preview && <button type="button" className="link-btn remove" onClick={removeImage}>Remove</button>}
                  <div className="hint">JPEG, PNG or WEBP, up to 2 MB</div>
                  {errors.image && <span className="field-error">{errors.image}</span>}
                </div>
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={pickImage} />
              </div>

              <div className="grid-2">
                {field("firstName", "First name", "text", { autoComplete: "given-name", maxLength: 50 })}
                {field("lastName", "Last name", "text", { autoComplete: "family-name", maxLength: 50 })}
                {field("phoneNumber", "Phone", "tel", { maxLength: 10, inputMode: "numeric", autoComplete: "tel" })}
                {field("email", "Email", "email", { autoComplete: "email" })}
                {field("password", "Password (8+ characters)", "password", { autoComplete: "new-password", maxLength: 100 })}
                {field("confirmPassword", "Confirm password", "password", { autoComplete: "new-password", maxLength: 100 })}
              </div>

              <label className="check">
                <input type="checkbox" name="newsletter" checked={form.newsletter} onChange={update} />
                <span>I want to receive the latest news and offers from Katukuri.</span>
              </label>
              <label className="check">
                <input type="checkbox" name="terms" checked={form.terms} onChange={update} />
                <span>I agree to the <a href="#terms">Terms</a> &amp; <a href="#privacy">Privacy Policy</a>.</span>
              </label>
              {errors.terms && <span className="field-error">{errors.terms}</span>}

              <button className="btn-primary violet" disabled={loading}>
                {loading ? <span className="spinner" /> : "Generate OTP"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="otp-form">
              <h2>Verification code</h2>
              <p className="sub">We sent a 6-digit code to <strong>{email}</strong>. It is valid for 5 minutes.</p>
              <OtpInput value={otp} onChange={setOtp} disabled={loading} />
              <button className="btn-primary violet" disabled={loading || otp.length !== 6}>
                {loading ? <span className="spinner" /> : "Verify account"}
              </button>
              <div className="otp-actions">
                <button type="button" className="link-btn" onClick={() => setStep("form")}>Change details</button>
                <button type="button" className="link-btn" onClick={handleResend} disabled={cooldown > 0 || loading}>
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
                </button>
              </div>
            </form>
          )}
        </main>
      </div>

      <StatusModal {...modal} onClose={closeModal} />
    </div>
  );
}