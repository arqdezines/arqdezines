
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
    LayoutDashboard,
    FolderKanban,
    BriefcaseBusiness,
    Image,
    Settings,
    LogOut,
    ExternalLink,
    Menu,
    X,
    Users,
    FileText,
    Receipt,
    ChartNoAxesCombined,
    CalendarClock,
} from "lucide-react";

import { useEffect, useRef, useState } from "react";
import "./AdminLayout.css";

const AdminLayout = () => {
    const { admin, logout } = useAuth();
    const navigate = useNavigate();

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const menuButtonRef = useRef(null);
    const sidebarRef = useRef(null);

    const closeSidebar = () => setSidebarOpen(false);

    // Lock background scrolling and handle Escape key.
    useEffect(() => {
        if (!sidebarOpen) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                closeSidebar();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [sidebarOpen]);

    // Return focus to menu button after closing.
    useEffect(() => {
        if (!sidebarOpen) {
            menuButtonRef.current?.focus();
        }
    }, [sidebarOpen]);

    const handleLogout = async () => {
        try {
            await logout();
            navigate("/api/admin", { replace: true });
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    const basePath = "/api/admin/dashboard";

    return (
        <div className="admin-layout">

            {sidebarOpen && (
                <button
                    type="button"
                    className="admin-sidebar-backdrop"
                    onClick={closeSidebar}
                    aria-label="Close navigation menu"
                />
            )}

            <aside
                ref={sidebarRef}
                id="admin-navigation"
                className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}
                aria-label="Admin navigation"
                aria-hidden={!sidebarOpen && window.innerWidth <= 850}
                inert={!sidebarOpen && window.innerWidth <= 850}
            >
                <div className="admin-sidebar-brand">
                    <span className="admin-logo">A.</span>

                    <div>
                        <strong>STUDIO</strong>
                        <small>CONTENT MANAGER</small>
                    </div>

                    <button
                        type="button"
                        className="sidebar-close"
                        onClick={closeSidebar}
                        aria-label="Close menu"
                    >
                        <X size={19} />
                    </button>
                </div>

                <div className="sidebar-section-label">
                    OVERVIEW
                </div>

                <nav className="admin-nav">
                    <NavLink to={basePath} end onClick={closeSidebar}>
                        <LayoutDashboard size={18} />
                        <span>Dashboard</span>
                    </NavLink>
                </nav>

                <div className="sidebar-section-label">
                    BUSINESS MANAGEMENT
                </div>

                <nav className="admin-nav">
                    <NavLink to={`${basePath}/leads`} onClick={closeSidebar}>
                        <Users size={18} />
                        <span>Leads</span>
                    </NavLink>

                    <NavLink to={`${basePath}/follow-ups`} onClick={closeSidebar}>
                        <CalendarClock size={18} />
                        <span>Follow-ups</span>
                    </NavLink>

                    <NavLink to={`${basePath}/quotations`} onClick={closeSidebar}>
                        <FileText size={18} />
                        <span>Quotations</span>
                    </NavLink>

                    <NavLink to={`${basePath}/client-projects`} onClick={closeSidebar}>
                        <FolderKanban size={18} />
                        <span>Client Projects</span>
                    </NavLink>

                    <NavLink to={`${basePath}/invoices`} onClick={closeSidebar}>
                        <Receipt size={18} />
                        <span>Invoices</span>
                    </NavLink>

                    <NavLink to={`${basePath}/reports`} onClick={closeSidebar}>
                        <ChartNoAxesCombined size={18} />
                        <span>Reports</span>
                    </NavLink>
                </nav>

                <div className="sidebar-section-label">
                    WEBSITE MANAGEMENT
                </div>

                <nav className="admin-nav">
                    <NavLink to={`${basePath}/projects`} onClick={closeSidebar}>
                        <FolderKanban size={18} />
                        <span>Portfolio Projects</span>
                    </NavLink>

                    <NavLink to={`${basePath}/services`} onClick={closeSidebar}>
                        <BriefcaseBusiness size={18} />
                        <span>Services</span>
                    </NavLink>
                </nav>

                <div className="sidebar-section-label">
                    CONTENT & SETTINGS
                </div>

                <nav className="admin-nav">
                    <NavLink to={`${basePath}/media`} onClick={closeSidebar}>
                        <Image size={18} />
                        <span>Media Library</span>
                    </NavLink>

                    <NavLink to={`${basePath}/settings`} onClick={closeSidebar}>
                        <Settings size={18} />
                        <span>Website Settings</span>
                    </NavLink>
                </nav>

                <div className="admin-sidebar-bottom">
                    <div className="admin-user">
                        <div className="admin-avatar">
                            {admin?.name?.slice(0, 2).toUpperCase() || "AD"}
                        </div>

                        <div>
                            <strong>{admin?.name || "Administrator"}</strong>
                            <small>{admin?.role || "Admin"}</small>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="admin-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={17} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <div className="admin-main">
                <header className="admin-header">
                    <button
                        ref={menuButtonRef}
                        type="button"
                        className="mobile-menu-btn"
                        onClick={() => setSidebarOpen(true)}
                        aria-label="Open menu"
                        aria-expanded={sidebarOpen}
                        aria-controls="admin-navigation"
                    >
                        <Menu size={21} />
                    </button>

                    <div className="admin-header-title">
                        <span>WEBSITE ADMINISTRATION</span>
                        <strong>Content Management</strong>
                    </div>

                    <a
                        href="/"
                        target="_blank"
                        rel="noreferrer"
                        className="view-website-link"
                    >
                        View Website
                        <ExternalLink size={15} />
                    </a>
                </header>

                <div className="admin-content">
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default AdminLayout;
