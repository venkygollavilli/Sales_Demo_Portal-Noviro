import { createContext, useState, useEffect } from "react";

type User = {
  id: string;
  username: string;
  role: string;
};

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean; // Add loading state
  login: (token: string, user: User) => void;
  logout: () => void;
};

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true); // Start with loading = true

  // Restore user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("access_token");

    if (storedUser && token) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser); // eslint-disable-line react-hooks/set-state-in-effect
      } catch {
        // If parsing fails, clear storage
        localStorage.removeItem("user");
        localStorage.removeItem("access_token");
      }
    }

    // Mark loading as complete after checking localStorage
    setIsLoading(false);
  }, []);

  const login = (token: string, user: User) => {
    // Set localStorage first
    localStorage.setItem("access_token", token);
    localStorage.setItem("user", JSON.stringify(user));
    // Then update state - this is synchronous for the current render
    setUser(user);
    // Ensure isLoading is false after login
    setIsLoading(false);
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
