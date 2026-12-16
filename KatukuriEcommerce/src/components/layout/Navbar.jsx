import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBagShopping,
  faBars,
  faCartShopping,
  faMagnifyingGlass,
  faUser,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { getCurrentUser, logout } from "../../services/authService";
import ProfileCard, { Avatar } from "../../components/common/ProfileCard";
import "./Navbar.css";

/** The page that holds both Sign in and Log in. Change this to match your route. */
const AUTH_ROUTE = "/signup";

const LINKS = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "Categories", to: "/categories" },
  { label: "Deals", to: "/deals" },
  { label: "Blog", to: "/blog" },
  { label: "Contact", to: "/contact" },
];

/** Keeps the navbar in sync with the JWT session in localStorage. */
function useAuthUser() {
  const [user, setUser] = useState(() => getCurrentUser());

  useEffect(() => {
    const sync = () => setUser(getCurrentUser());
    window.addEventListener("auth:login", sync);
    window.addEventListener("auth:logout", sync);
    window.addEventListener("storage", sync); // login/logout in another tab
    const timer = setInterval(sync, 30000); // catches silent token expiry
    return () => {
      window.removeEventListener("auth:login", sync);
      window.removeEventListener("auth:logout", sync);
      window.removeEventListener("storage", sync);
      clearInterval(timer);
    };
  }, []);

  return user;
}

export default function Navbar({ cartCount = 0 }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useAuthUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cardOpen, setCardOpen] = useState(false);
  const accountRef = useRef(null);

  // The search text lives in the URL (?search=...). Pages that show a product
  // list (Home and Shop) filter in place; other pages jump to /shop.
  const searchable = location.pathname === "/" || location.pathname === "/shop";
  const query = searchable ? searchParams.get("search") ?? "" : "";

  // Close the profile card on outside click or Escape
  useEffect(() => {
    if (!cardOpen) return;
    const onDown = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) setCardOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setCardOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [cardOpen]);

  // If the session ends while the card is open, close it
  useEffect(() => {
    if (!user) setCardOpen(false);
  }, [user]);

  // Live search: update ?search= on every keystroke.
  const handleSearchChange = (e) => {
    const value = e.target.value;
    if (searchable) {
      // Stay on the current page; replace so Back isn't flooded with history
      setSearchParams(value ? { search: value } : {}, { replace: true });
    } else if (value) {
      navigate(`/shop?search=${encodeURIComponent(value)}`);
    }
  };

  // Results already update live; Enter only matters on pages without a product list.
  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!searchable && q) navigate(`/shop?search=${encodeURIComponent(q)}`);
  };

  const handleLogout = () => {
    logout(); // clears the token and fires "auth:logout"
    setCardOpen(false);
    setMenuOpen(false);
    navigate("/");
  };

  return (
    <header className="nb">
      <div className="nb-inner">
        <Link to="/" className="nb-logo" aria-label="ShopCart home">
          <span className="nb-logo-mark">
            <FontAwesomeIcon icon={faBagShopping} />
          </span>
          ShopCart
        </Link>

        <nav className={`nb-links ${menuOpen ? "is-open" : ""}`} aria-label="Main">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) => `nb-link ${isActive ? "is-active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <form className="nb-search" onSubmit={handleSearch} role="search">
          <input
            type="search"
            placeholder="Search products..."
            value={query}
            onChange={handleSearchChange}
            aria-label="Search products"
          />
          <button type="submit" aria-label="Search">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </button>
        </form>

        <div className="nb-actions">
          {user ? (
            <div className="nb-account" ref={accountRef}>
              <button
                type="button"
                className="nb-avatar-btn"
                onClick={() => setCardOpen((o) => !o)}
                aria-haspopup="dialog"
                aria-expanded={cardOpen}
                aria-label="Open your profile"
              >
                <Avatar user={user} size={40} />
              </button>
              {cardOpen && <ProfileCard user={user} onLogout={handleLogout} />}
            </div>
          ) : (
            <>
              <Link to={AUTH_ROUTE} className="nb-icon-btn" aria-label="Account">
                <FontAwesomeIcon icon={faUser} />
              </Link>
              <button type="button" className="nb-register" onClick={() => navigate(AUTH_ROUTE)}>
                Register
              </button>
            </>
          )}

          <Link to="/cart" className="nb-icon-btn nb-cart" aria-label={`Cart, ${cartCount} items`}>
            <FontAwesomeIcon icon={faCartShopping} />
            {cartCount > 0 && <span className="nb-badge">{cartCount}</span>}
          </Link>

          <button
            type="button"
            className="nb-burger"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            <FontAwesomeIcon icon={menuOpen ? faXmark : faBars} />
          </button>
        </div>
      </div>
    </header>
  );
}