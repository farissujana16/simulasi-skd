import { useState } from "react";
import LoginPage from "./components/LoginPage";
import ExamPage from "./components/ExamPage";

const AUTH_STORAGE_KEY = "skd_auth_user";

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem(AUTH_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  const handleLoginSuccess = (userData) => {
    sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
  };

  if (!user) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return <ExamPage user={user} onLogout={handleLogout} />;
}
