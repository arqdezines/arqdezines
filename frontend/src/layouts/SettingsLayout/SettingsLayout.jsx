
import { NavLink, Outlet } from "react-router-dom";

import {
    Building2,
    ShieldCheck,
    Users,
    Bell,
    Database,
    Globe,
} from "lucide-react";

import "./SettingsLayout.css";

const settingsSections = [
    {
        title: "GENERAL",
        items: [
            {
                label: "Company Profile",
                path: "company-profile",
                icon: Building2,
            },
            {
                label: "Website Configuration",
                path: "website",
                icon: Globe,
            },
        ],
    },
    {
        title: "ADMINISTRATION",
        items: [
            {
                label: "Authentication & Security",
                path: "authentication",
                icon: ShieldCheck,
            },
            {
                label: "User & Role Management",
                path: "users",
                icon: Users,
            },
        ],
    },
    {
        title: "SYSTEM",
        items: [
            {
                label: "Notifications",
                path: "notifications",
                icon: Bell,
            },
            {
                label: "Backup & Data",
                path: "backup",
                icon: Database,
            },
        ],
    },
];

const SettingsLayout = () => {
    return (
        <div className="settings-layout">
            <div className="settings-heading">
                <div>
                    <span>CONFIGURATION</span>
                    <h1>Settings</h1>
                    <p>
                        Manage your company, security and website preferences.
                    </p>
                </div>
            </div>

            <div className="settings-body">
                <aside
                    className="settings-sidebar"
                    aria-label="Settings navigation"
                >
                    {settingsSections.map((section) => (
                        <div
                            className="settings-nav-section"
                            key={section.title}
                        >
                            <h3>{section.title}</h3>

                            <nav aria-label={`${section.title} settings`}>
                                {section.items.map((item) => {
                                    const Icon = item.icon;

                                    return (
                                        <NavLink
                                            key={item.path}
                                            to={item.path}
                                            className={({ isActive }) =>
                                                isActive ? "active" : ""
                                            }
                                        >
                                            <Icon
                                                size={17}
                                                aria-hidden="true"
                                            />
                                            <span>{item.label}</span>
                                        </NavLink>
                                    );
                                })}
                            </nav>
                        </div>
                    ))}
                </aside>

                <main className="settings-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default SettingsLayout;
