import { NavLink } from "react-router-dom";
import {
  Activity,
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  Settings,
  Layers,
} from "lucide-react";

const navigation = [
  {
    label: "Overview",
    items: [
      { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
      { name: "Activity Logs", path: "/activity-logs", icon: Activity },
    ],
  },
  {
    label: "Workspace",
    items: [
      { name: "Projects", path: "/projects", icon: FolderKanban },
      { name: "Tasks", path: "/tasks", icon: CheckSquare },
      { name: "Teams", path: "/teams", icon: Users },
    ],
  },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Layers size={22} />
        </div>

        <div>
          <h2>ProManage</h2>
          <span>Workspace</span>
        </div>
      </div>

      <div className="sidebar-navigation">
        {navigation.map((section) => (
          <div className="nav-section" key={section.label}>
            <p className="nav-section-title">{section.label}</p>

            {section.items.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </div>

      <div className="sidebar-bottom">
        <NavLink to="/settings" className="nav-link">
          <Settings size={18} />
          <span>Settings</span>
        </NavLink>

        <div className="sidebar-version">ProManage v1.0.0</div>
      </div>
    </aside>
  );
}

export default Sidebar;