import { Bell, Search } from "lucide-react";

function Header() {
  return (
    <header className="top-header">
      <div className="header-search">
        <Search size={18} />
        <input type="search" placeholder="Search anything..." />
        <kbd>Ctrl K</kbd>
      </div>

      <div className="header-actions">
        <button className="icon-button" type="button" aria-label="Notifications">
          <Bell size={20} />
          <span className="notification-dot" />
        </button>

        <div className="profile">
          <div className="profile-avatar">A</div>
          <div className="profile-details">
            <strong>Admin User</strong>
            <span>Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;