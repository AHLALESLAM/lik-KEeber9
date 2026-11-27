import { useAuth } from "./hooks/useAuth";
import Login from "./pages/Login";
import Home from "./pages/Home";
import ShareTarget from "./pages/ShareTarget";

export default function App() {
  const { user, loading, signIn, logout } = useAuth();

  if (loading) return <main className="center"><p className="muted">...</p></main>;
  if (!user) return <Login onSignIn={signIn} />;
  if (location.pathname === "/share") return <ShareTarget uid={user.uid} />;
  return <Home uid={user.uid} onLogout={logout} />;
}
