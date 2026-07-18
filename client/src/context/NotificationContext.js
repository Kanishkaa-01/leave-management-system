import { createContext, useState } from "react";

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Add new notification
  const addNotification = (notification) => {
    setNotifications((prev) => {
      const exists = prev.some((n) => n._id === notification._id);

      if (exists) return prev;

      const updated = [notification, ...prev];

      // recalculate unread count safely
      setUnreadCount(updated.filter((n) => !n.read).length);

      return updated;
    });
  };

  // Increment unread manually
  const incrementUnread = () => {
    setUnreadCount((count) => count + 1);
  };

  // Decrement unread
  const decrementUnread = () => {
    setUnreadCount((count) => Math.max(0, count - 1));
  };

  // Reset unread
  const resetUnread = () => {
    setUnreadCount(0);
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        setNotifications,
        unreadCount,
        setUnreadCount,
        addNotification,
        incrementUnread,
        decrementUnread,
        resetUnread,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
