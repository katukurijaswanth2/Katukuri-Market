import React from "react";

// tone: "up" (green) | "down" (red)
function StatCard({ title, value, icon, chip, tone = "up", description }) {
  return (
    <div className="stat-card" title={description}>
      <span className="stat-icon">{icon}</span>

      <div className="stat-body">
        <span className="stat-title">{title}</span>

        <div className="stat-row">
          <h2>{value}</h2>

          {chip !== undefined && (
            <span className={`stat-chip ${tone}`}>
              <i
                className={`fa-solid ${
                  tone === "up" ? "fa-circle-arrow-up" : "fa-circle-arrow-down"
                }`}
              ></i>
              {chip}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default StatCard;