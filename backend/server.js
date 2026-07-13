const express = require("express");
const cors = require("cors");
const initialNotifications = require("./data/notifications");
let notifications = JSON.parse(JSON.stringify(initialNotifications));

const app = express();
const PORT = 5000;

// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://notification-system-pink-three.vercel.app",
    ],
  })
);
app.use(express.json());

// Home Route
app.get("/", (req, res) => {
  res.send("Notification API is running...");
});

// Get Notifications
app.get("/notifications", (req, res) => {
  const tenantId = req.header("X-Tenant-Id");
  const userId = req.header("X-User-Id");

  const visibleNotifications = notifications.filter((notification) => {
    return (
      notification.tenantId === tenantId &&
      (notification.userId === null || notification.userId === userId)
    );
  });

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;

  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;

  const paginatedNotifications = visibleNotifications.slice(
    startIndex,
    endIndex
  );

  res.json({
    page,
    limit,
    total: visibleNotifications.length,
    notifications: paginatedNotifications,
  });
});

app.get("/notifications/unread-count", (req, res) => {
  const tenantId = req.header("X-Tenant-Id");
  const userId = req.header("X-User-Id");

  const unreadCount = notifications.filter((notification) => {
    return (
      notification.tenantId === tenantId &&
      (notification.userId === null || notification.userId === userId) &&
      !notification.read
    );
  }).length;

  res.json({
    unreadCount,
  });
});

app.patch("/notifications/:id/read", (req, res) => {
  const tenantId = req.header("X-Tenant-Id");
  const notificationId = req.params.id;

  const notification = notifications.find((notification) => {
    return (
      notification.id === notificationId &&
      notification.tenantId === tenantId
    );
  });

  if (!notification) {
    return res.status(404).json({
      message: "Notification not found",
    });
  }

  notification.read = true;
  notification.readAt = new Date().toISOString();

  res.json(notification);
});


app.patch("/notifications/read-all", (req, res) => {
  const tenantId = req.header("X-Tenant-Id");
  const userId = req.header("X-User-Id");

  let updatedCount = 0;

  notifications.forEach((notification) => {
    const isVisible =
      notification.tenantId === tenantId &&
      (notification.userId === null || notification.userId === userId);

    if (isVisible && !notification.read) {
      notification.read = true;
      notification.readAt = new Date().toISOString();
      updatedCount++;
    }
  });

  res.json({
    message: "All visible notifications marked as read",
    updatedCount,
  });
});



app.post("/notifications", (req, res) => {
  const { tenantId, userId, type, title, body } = req.body;

  const newNotification = {
    id: "n" + (notifications.length + 1),
    tenantId,
    userId: userId || null,
    type,
    title,
    body,
    read: false,
    createdAt: new Date().toISOString(),
    readAt: null,
  };

  notifications.push(newNotification);

  res.status(201).json(newNotification);
});



app.post("/trigger/member-invited", (req, res) => {
  const notification = {
    id: "n" + (notifications.length + 1),
    tenantId: "t1",
    userId: null,
    type: "member_invited",
    title: "New Team Member",
    body: "A new team member has joined.",
    read: false,
    createdAt: new Date().toISOString(),
    readAt: null,
  };

  notifications.push(notification);

  res.status(201).json(notification);
});



app.post("/trigger/creator-replied", (req, res) => {
  const notification = {
    id: "n" + (notifications.length + 1),
    tenantId: "t1",
    userId: "u1",
    type: "new_reply",
    title: "Creator Replied",
    body: "A creator replied to your outreach message.",
    read: false,
    createdAt: new Date().toISOString(),
    readAt: null,
  };

  notifications.push(notification);

  res.status(201).json(notification);
});


app.post("/reset-demo", (req, res) => {
  notifications = JSON.parse(JSON.stringify(initialNotifications));

  res.json({
    message: "Demo reset successfully",
  });
});


// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});