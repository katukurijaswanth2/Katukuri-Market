import React from "react";

function AdminHeader({
  adminName = "Jaswanth",
  recycleCount = 0,
  onOpenMenu,
  onOpenRecycleBin,
}) {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  const today = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <header className="admin-header">
      <div className="header-left">
        <button className="menu-btn" onClick={onOpenMenu} aria-label="Open menu">
          <i className="fa-solid fa-bars"></i>
        </button>

        <div>
          <h1>{greeting}, {adminName}!</h1>
          <p>Here&rsquo;s what&rsquo;s happening with your store today</p>
        </div>
      </div>

      <div className="header-right">
        <div className="date-chip">
          <span className="date-icon">
            <i className="fa-regular fa-calendar"></i>
          </span>
          {today}
        </div>

        <button
          className="bell-btn"
          onClick={onOpenRecycleBin}
          title="Items in Recycle Bin"
          aria-label="Recycle bin notifications"
        >
          <i className="fa-regular fa-bell"></i>
          {recycleCount > 0 && <span className="bell-badge">{recycleCount}</span>}
        </button>

        <div className="profile-chip">
          <span className="avatar">{adminName.charAt(0).toUpperCase()}</span>
          <i className="fa-solid fa-chevron-down"></i>
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;