import {
  Activity,
  CheckCircle2,
  Clock3,
  FolderKanban,
  Users,
  ArrowUpRight,
} from "lucide-react";

const stats = [
  {
    title: "Total Projects",
    value: "—",
    description: "Projects in your workspace",
    icon: FolderKanban,
  },
  {
    title: "Total Tasks",
    value: "—",
    description: "Tasks across all projects",
    icon: CheckCircle2,
  },
  {
    title: "Team Members",
    value: "—",
    description: "People in your organization",
    icon: Users,
  },
  {
    title: "Pending Tasks",
    value: "—",
    description: "Tasks awaiting completion",
    icon: Clock3,
  },
];

function DashboardPage() {
  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">WORKSPACE OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="page-description">
            Welcome back! Here's what's happening in your workspace.
          </p>
        </div>

        <button className="primary-button" type="button">
          <Activity size={17} />
          Workspace overview
        </button>
      </div>

      <section className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article className="stat-card" key={stat.title}>
              <div className="stat-card-top">
                <div className="stat-icon">
                  <Icon size={20} />
                </div>
                <ArrowUpRight size={18} className="muted-icon" />
              </div>

              <p className="stat-title">{stat.title}</p>
              <h2>{stat.value}</h2>
              <p className="stat-description">{stat.description}</p>
            </article>
          );
        })}
      </section>

      <section className="dashboard-grid">
        <article className="content-card">
          <div className="card-heading">
            <div>
              <h3>Recent Activity</h3>
              <p>Latest updates from your workspace</p>
            </div>
            <Activity size={19} />
          </div>

          <div className="empty-state">
            <div className="empty-state-icon">
              <Activity size={24} />
            </div>
            <strong>Activity will appear here</strong>
            <p>Recent workspace activity will be displayed here.</p>
          </div>
        </article>

        <article className="content-card">
          <div className="card-heading">
            <div>
              <h3>Task Overview</h3>
              <p>Track your team's progress</p>
            </div>
            <CheckCircle2 size={19} />
          </div>

          <div className="empty-state">
            <div className="empty-state-icon">
              <CheckCircle2 size={24} />
            </div>
            <strong>No statistics loaded</strong>
            <p>Task statistics will appear after API integration.</p>
          </div>
        </article>
      </section>
    </div>
  );
}

export default DashboardPage;