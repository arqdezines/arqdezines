
import {
    FolderKanban,
    BriefcaseBusiness,
    Image,
    Eye,
    ArrowUpRight,
    Clock3
} from "lucide-react";
import "./Dashboard.css";

const Dashboard = () => {
    const stats = [
        {
            title: "Total Projects",
            value: "12",
            icon: FolderKanban,
            change: "Portfolio projects"
        },
        {
            title: "Active Services",
            value: "06",
            icon: BriefcaseBusiness,
            change: "Published services"
        },
        {
            title: "Media Files",
            value: "48",
            icon: Image,
            change: "Uploaded images"
        },
        {
            title: "Website Views",
            value: "—",
            icon: Eye,
            change: "Analytics integration pending"
        }
    ];

    return (
        <div className="dashboard-page">
            <div className="dashboard-welcome">
                <div>
                    <span className="eyebrow">OVERVIEW</span>
                    <h1>Good to see you <span>again.</span></h1>
                    <p>Manage your studio website and digital presence.</p>
                </div>
                <span className="dashboard-date">WEBSITE CONTROL PANEL</span>
            </div>

            <div className="dashboard-stats">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div className="dashboard-stat-card" key={stat.title}>
                            <div className="stat-card-top">
                                <span>{stat.title}</span>
                                <Icon size={19} />
                            </div>
                            <strong>{stat.value}</strong>
                            <small>{stat.change}</small>
                        </div>
                    );
                })}
            </div>

            <div className="dashboard-lower-grid">
                <section className="dashboard-panel">
                    <div className="dashboard-panel-heading">
                        <div>
                            <span className="eyebrow">CONTENT</span>
                            <h2>Website Management</h2>
                        </div>
                    </div>

                    <div className="dashboard-management-list">
                        <div>
                            <FolderKanban size={20} />
                            <span>Manage Projects</span>
                            <ArrowUpRight size={17} />
                        </div>
                        <div>
                            <BriefcaseBusiness size={20} />
                            <span>Manage Services</span>
                            <ArrowUpRight size={17} />
                        </div>
                        <div>
                            <Image size={20} />
                            <span>Manage Media</span>
                            <ArrowUpRight size={17} />
                        </div>
                    </div>
                </section>

                <section className="dashboard-panel">
                    <div className="dashboard-panel-heading">
                        <div>
                            <span className="eyebrow">ACTIVITY</span>
                            <h2>Recent Updates</h2>
                        </div>
                        <Clock3 size={19} />
                    </div>

                    <div className="dashboard-empty">
                        <Clock3 size={25} />
                        <p>No recent activity yet.</p>
                        <span>Your website updates will appear here.</span>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Dashboard;
