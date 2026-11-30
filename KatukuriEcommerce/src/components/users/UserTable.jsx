import React from "react";

function UserTable({ users }) {
  if (!users.length) {
    return (
      <div className="empty-products">
        <i className="fa-solid fa-user-group"></i>
        <h3>No customers yet</h3>
        <p>Customers will appear here once they sign up.</p>
      </div>
    );
  }

  return (
    <div className="table-container">
      <table className="product-table">
        <thead>
          <tr>
            <th>User ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Role</th>
          </tr>
        </thead>

        <tbody>
          {users.map((u) => {
            const id = u.userId ?? u.id;
            const name = u.name || u.fullName || u.username || "Unnamed";

            return (
              <tr key={id ?? u.email}>
                <td>#{id}</td>
                <td>
                  <div className="user-cell">
                    <span className="avatar small">{name.charAt(0).toUpperCase()}</span>
                    <strong>{name}</strong>
                  </div>
                </td>
                <td>{u.email || "N/A"}</td>
                <td>{u.phone || u.mobile || "N/A"}</td>
                <td>
                  <span className={`status ${u.role === "ADMIN" ? "danger" : "success"}`}>
                    {u.role || "USER"}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default UserTable;