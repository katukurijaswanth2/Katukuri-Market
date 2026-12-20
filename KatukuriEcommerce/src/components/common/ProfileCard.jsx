import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarDays,
  faCircleCheck,
  faCircleUser,
  faCircleXmark,
  faEnvelope,
  faIdBadge,
  faPhone,
  faRightFromBracket,
  faShieldHalved,
} from "@fortawesome/free-solid-svg-icons";
import { profileImageUrl } from "../../services/authService";

/**
 * Profile photo from the backend, or the FontAwesome user icon when the user
 * has no photo (profileImageContentType is null) or the image fails to load.
 */
export function Avatar({ user, size = 40 }) {
  const [failed, setFailed] = useState(false);
  const hasImage = Boolean(user?.profileImageContentType) && !failed;

  return (
    <span className="nb-avatar" style={{ width: size, height: size, fontSize: size * 0.9 }}>
      {hasImage ? (
        <img
          src={profileImageUrl(user.userId)}
          alt={`${user.firstName} ${user.lastName}`}
          onError={() => setFailed(true)}
        />
      ) : (
        <FontAwesomeIcon icon={faCircleUser} />
      )}
    </span>
  );
}

const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
    : "-";

export default function ProfileCard({ user, onLogout }) {
  const fullName = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();

  const rows = [
    // { icon: faIdBadge, label: "User ID", value: `#${user.userId}` },
    { icon: faEnvelope, label: "Email", value: user.email },
    { icon: faPhone, label: "Phone", value: user.phoneNumber || "-" },
    { icon: faShieldHalved, label: "Role", value: user.role },
    {
      icon: user.emailVerified ? faCircleCheck : faCircleXmark,
      label: "Email status",
      value: user.emailVerified ? "Verified" : "Not verified",
    },
    { icon: faCalendarDays, label: "Member since", value: formatDate(user.createdAt) },
  ];

  return (
    <div className="pc" role="dialog" aria-label="Your profile">
      <div className="pc-head">
        <Avatar user={user} size={72} />
        <div className="pc-id">
          <h2>Hi, {user.firstName} </h2>
          <p>{fullName}</p>
        </div>
      </div>

      <ul className="pc-list">
        {rows.map((r) => (
          <li key={r.label} className="pc-row">
            <span className="pc-ico">
              <FontAwesomeIcon icon={r.icon} />
            </span>
            <span className="pc-text">
              <span className="pc-label">{r.label}</span>
              <span className="pc-value">{r.value}</span>
            </span>
          </li>
        ))}
      </ul>

      <button type="button" className="pc-logout" onClick={onLogout}>
        <FontAwesomeIcon icon={faRightFromBracket} />
        Log out
      </button>
    </div>
  );
}