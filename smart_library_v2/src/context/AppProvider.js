import { AuthProvider } from "./AuthContext";
import { LibraryProvider } from "./LibraryContext";
import { NotificationProvider } from "./NotificationContext";
import { AIProvider } from "./AIContext";

export default function AppProvider({ children }) {
  return (
    <AuthProvider>
      <NotificationProvider>
        <LibraryProvider>
          <AIProvider>
            {children}
          </AIProvider>
        </LibraryProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}
