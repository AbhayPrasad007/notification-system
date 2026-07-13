import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [darkMode, setDarkMode] = useState(false);

  const loadNotifications = () => {
    // Fetch notifications
    fetch("https://notification-system-84nt.onrender.com/notifications?page=1&limit=10", {
      headers: {
        "X-Tenant-Id": "t1",
        "X-User-Id": "u1",
      },
    })
      .then((response) => response.json())
      .then((data) => {
        setNotifications(data.notifications);
      })
      .catch((error) => console.error(error));

    // Fetch unread count
    fetch("https://notification-system-84nt.onrender.com/notifications/unread-count", {
      headers: {
        "X-Tenant-Id": "t1",
        "X-User-Id": "u1",
      },
    })
      .then((response) => response.json())
      .then((data) => {
        setUnreadCount(data.unreadCount);
      })
      .catch((error) => console.error(error));
  };

  const markAsRead = (id) => {
    fetch(`https://notification-system-84nt.onrender.com/notifications/${id}/read`, {
      method: "PATCH",
      headers: {
        "X-Tenant-Id": "t1",
        "X-User-Id": "u1",
      },
    })
      .then((response) => response.json())
      .then(() => {
        loadNotifications();
      })
      .catch((error) => console.error(error));
  };

  const markAllAsRead = () => {
    fetch("https://notification-system-84nt.onrender.com/notifications/read-all", {
      method: "PATCH",
      headers: {
        "X-Tenant-Id": "t1",
        "X-User-Id": "u1",
      },
    })
      .then((response) => response.json())
      .then(() => {
        loadNotifications();
      })
      .catch((error) => console.error(error));
  };

  const resetDemo = () => {
    fetch("https://notification-system-84nt.onrender.com/reset-demo", {
      method: "POST",
    })
      .then((response) => response.json())
      .then(() => {
        loadNotifications();
      })
      .catch((error) => console.error(error));
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  return (
    <div className={darkMode ? "app dark" : "app"}>
      <header className="header">
        <h1>Notification System</h1>

        <div className="header-buttons">
          <button
            className="theme-btn"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? "☀️" : "🌙"}
          </button>

          <button
            className="notification-btn"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            🔔

            {unreadCount > 0 && (
              <span className="badge">{unreadCount}</span>
            )}
          </button>
        </div>
      </header>

      <main>
        {showNotifications && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h2>Notifications</h2>

              <div style={{ display: "flex", gap: "10px" }}>
                <button className="mark-all-btn" onClick={markAllAsRead}>
                  Mark All as Read
                </button>

                <button className="mark-all-btn" onClick={resetDemo}>
                  Reset Demo
                </button>
              </div>
            </div>

            {notifications.map((notification) => (
              <div
                key={notification.id}
                onClick={() => markAsRead(notification.id)}
                className={`notification-card ${notification.read ? "read" : ""}`}
              >
                <div className="notification-header">
                  <span className="notification-icon">
                    {notification.type === "member_invited" && "👥"}
                    {notification.type === "new_reply" && "💬"}
                    {notification.type === "report_ready" && "📊"}
                  </span>

                  <div className="notification-text">
                    <h3>{notification.title}</h3>

                    <span
                      className={
                        notification.read
                          ? "status read-status"
                          : "status unread-status"
                      }
                    >
                      {notification.read ? "Read" : "Unread"}
                    </span>
                  </div>
                </div>

                <p className="notification-body">
                  {notification.body}
                </p>

                <p className="notification-time">
                  {new Date(notification.createdAt).toLocaleString()}
                </p>

                <hr />
              </div>
            ))}
          </>
        )}
      </main>
    </div>
  );
}

export default App;