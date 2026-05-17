import { AuthProvider } from "./AuthContext";
import { LibraryProvider } from "./LibraryContext";
import { NotificationProvider } from "./NotificationContext";
import { AIProvider } from "./AIContext";
import { FineProvider } from "./FineContext";

export default function AppProvider({ children }) {
  return (
    <AuthProvider>
      <NotificationProvider>
        <LibraryProvider>
          <FineProvider>
            <AIProvider>
              {children}
            </AIProvider>
          </FineProvider>
        </LibraryProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}
