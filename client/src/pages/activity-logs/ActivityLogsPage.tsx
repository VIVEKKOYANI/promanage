import { Activity, Filter, Search } from "lucide-react";

function ActivityLogsPage() {
  return (
    <div className="activity-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">SECURITY & MONITORING</p>
          <h1>Activity Logs</h1>
          <p className="page-description">
            Monitor actions and changes across your organization.
          </p>
        </div>
      </div>

      <section className="content-card">
        <div className="activity-toolbar">
          <div className="toolbar-search">
            <Search size={18} />
            <input placeholder="Search activity..." />
          </div>

          <button className="secondary-button" type="button">
            <Filter size={17} />
            Filters
          </button>
        </div>

        <div className="empty-state activity-empty">
          <div className="empty-state-icon">
            <Activity size={25} />
          </div>
          <strong>Activity logs are ready to connect</strong>
          <p>
            Your organization's audit history will appear here after API
            integration.
          </p>
        </div>
      </section>
    </div>
  );
}

export default ActivityLogsPage;