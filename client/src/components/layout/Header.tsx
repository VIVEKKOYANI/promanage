
import { Bell, Search, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <header className="top-header">
      <div className="header-search">
        <Search size={18} />
        <input type="search" placeholder="Search anything..." />
        <kbd>Ctrl K</kbd>
      </div>

      <div className="header-actions">
        <button
          className="icon-button"
          type="button"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="notification-dot" />
        </button>

        <div className="profile">
          <div className="profile-avatar">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="profile-details">
            <strong>{user?.name || "User"}</strong>
            <span>{user?.role || "Employee"}</span>
          </div>
        </div>

        <button
          className="icon-button"
          type="button"
          aria-label="Logout"
          title="Logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
        </button>
      </div>
    </header>
  );
}

export default Header;
