import { createContext, useContext, useState } from "react";

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [toast, setToast] = useState(null);

  function showToast(msg, type = "success") {
    setToast({ msg, type });

    setTimeout(() => {
      setToast(null);
    }, 4000);
  }

  function pushNotification(notification) {
    setNotifications(prev => [
      {
        ...notification,
        id: Date.now(),
        read: false,
        date: new Date()
      },
      ...prev
    ]);
  }

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        toast,
        showToast,
        pushNotification,
        setNotifications
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  return useContext(NotificationContext);
}