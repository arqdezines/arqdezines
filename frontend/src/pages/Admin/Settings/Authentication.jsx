
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    LockKeyhole,
    ShieldCheck,
    Monitor,
    LogOut,
    Users,
    UserPlus,
} from "lucide-react";
import api from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";

import "./Authentication.css";

const Authentication = () => {
    const navigate = useNavigate();
    const { logout, clearAuth, admin } = useAuth();
    

    const [form, setForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [activities, setActivities] = useState([]);
    const [loadingActivity, setLoadingActivity] = useState(true);
    const [saving, setSaving] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [staff, setStaff] = useState([]);
    const [loadingStaff, setLoadingStaff] = useState(true);
    const [creatingStaff, setCreatingStaff] = useState(false);

    const [staffForm, setStaffForm] = useState({
        name: "",
        email: "",
        password: "",
    });

    const [staffMessage, setStaffMessage] = useState("");
    const [staffError, setStaffError] = useState("");

    useEffect(() => {
        const fetchActivity = async () => {
            try {
                const response = await api.get("/auth/login-activity");
                setActivities(response.data.data.activities || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Failed to load login activity."
                );
            } finally {
                setLoadingActivity(false);
            }
        };

        fetchActivity();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (form.newPassword !== form.confirmPassword) {
            setError("New password and confirm password do not match.");
            return;
        }

        if (form.newPassword.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        setSaving(true);

        try {
            const response = await api.patch("/auth/change-password", {
                currentPassword: form.currentPassword,
                newPassword: form.newPassword,
            });

            setMessage(response.data.message);
            setForm({
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
            });

            clearAuth();
            navigate("/api/admin", { replace: true });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to change password."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleLogoutAll = async () => {
        const confirmed = window.confirm(
            "This will log out all active sessions. Continue?"
        );

        if (!confirmed) return;

        setLoggingOut(true);
        setError("");

        try {
            await api.post("/auth/logout-all");
            clearAuth();
            navigate("/api/admin", { replace: true });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to log out all devices."
            );
        } finally {
            setLoggingOut(false);
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };
    const fetchStaff = async () => {
        try {
            setLoadingStaff(true);

            const response = await api.get("/auth/staff");

            setStaff(response.data.data || []);
        } catch (err) {
            setStaffError(
                err.response?.data?.message ||
                "Failed to load staff accounts."
            );
        } finally {
            setLoadingStaff(false);
        }
    };
    const handleCreateReceptionist = async (e) => {
        e.preventDefault();

        setStaffMessage("");
        setStaffError("");

        setCreatingStaff(true);

        try {
            const response = await api.post(
                "/auth/create-receptionist",
                staffForm
            );

            setStaffMessage(response.data.message);

            setStaffForm({
                name: "",
                email: "",
                password: "",
            });

            await fetchStaff();
        } catch (err) {
            setStaffError(
                err.response?.data?.message ||
                "Failed to create receptionist account."
            );
        } finally {
            setCreatingStaff(false);
        }
    };

    useEffect(() => {
        if (admin?.role === "admin") {
            fetchStaff();
        } else {
            setLoadingStaff(false);
        }
    }, [admin?.role]);

    return (
        <div className="authentication-page">

            <div className="authentication-page-heading">
                <div>
                    <h2>Authentication & Security</h2>
                    <p>Manage your password, sessions and login activity.</p>
                </div>
                <ShieldCheck size={28} />
            </div>

            {message && (
                <div className="auth-message success">{message}</div>
            )}

            {error && (
                <div className="auth-message error">{error}</div>
            )}

            {/* CHANGE PASSWORD */}

            <section className="auth-section">
                <div className="auth-section-heading">
                    <LockKeyhole size={20} />
                    <div>
                        <h3>Change Password</h3>
                        <p>Update your administrator account password.</p>
                    </div>
                </div>

                <form onSubmit={handlePasswordSubmit}>
                    <div className="auth-form-grid">

                        <div className="auth-field full-width">
                            <label>Current Password</label>
                            <input
                                type="password"
                                name="currentPassword"
                                value={form.currentPassword}
                                onChange={handleChange}
                                autoComplete="current-password"
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>New Password</label>
                            <input
                                type="password"
                                name="newPassword"
                                value={form.newPassword}
                                onChange={handleChange}
                                autoComplete="new-password"
                                minLength={8}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>Confirm New Password</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={form.confirmPassword}
                                onChange={handleChange}
                                autoComplete="new-password"
                                minLength={8}
                                required
                            />
                        </div>

                    </div>

                    <div className="auth-form-footer">
                        <p>Minimum 8 characters with uppercase, lowercase, number and special character.</p>

                        <button type="submit" disabled={saving}>
                            {saving ? "Updating..." : "Update Password"}
                        </button>
                    </div>
                </form>
            </section>

            {/* SESSION SECURITY */}

            <section className="auth-section">
                <div className="auth-section-heading">
                    <Monitor size={20} />
                    <div>
                        <h3>Session Security</h3>
                        <p>Terminate all active administrator sessions.</p>
                    </div>
                </div>

                <div className="auth-session-row">
                    <div>
                        <strong>Logout All Devices</strong>
                        <p>You will need to log in again on this device and all other devices.</p>
                    </div>

                    <button
                        type="button"
                        className="auth-danger-button"
                        onClick={handleLogoutAll}
                        disabled={loggingOut}
                    >
                        <LogOut size={16} />
                        {loggingOut ? "Logging out..." : "Logout All"}
                    </button>
                </div>
            </section>
            {admin?.role === "admin" && (
                <section className="auth-section">

                    <div className="auth-section-heading">
                        <Users size={20} />

                        <div>
                            <h3>Staff Account Management</h3>
                            <p>Create and manage receptionist accounts.</p>
                        </div>
                    </div>

                    {staffMessage && (
                        <div className="auth-message success">
                            {staffMessage}
                        </div>
                    )}

                    {staffError && (
                        <div className="auth-message error">
                            {staffError}
                        </div>
                    )}

                    <form onSubmit={handleCreateReceptionist}>

                        <div className="auth-form-grid">

                            <div className="auth-field">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    value={staffForm.name}
                                    onChange={(e) =>
                                        setStaffForm({
                                            ...staffForm,
                                            name: e.target.value,
                                        })
                                    }
                                    minLength={2}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="auth-field">
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    value={staffForm.email}
                                    onChange={(e) =>
                                        setStaffForm({
                                            ...staffForm,
                                            email: e.target.value,
                                        })
                                    }
                                    maxLength={150}
                                    required
                                />
                            </div>

                            <div className="auth-field full-width">
                                <label>Temporary Password</label>
                                <input
                                    type="password"
                                    value={staffForm.password}
                                    onChange={(e) =>
                                        setStaffForm({
                                            ...staffForm,
                                            password: e.target.value,
                                        })
                                    }
                                    minLength={8}
                                    maxLength={128}
                                    autoComplete="new-password"
                                    required
                                />
                            </div>

                        </div>

                        <div className="auth-form-footer">
                            <p>
                                Role will automatically be assigned as Receptionist.
                            </p>

                            <button type="submit" disabled={creatingStaff}>
                                <UserPlus size={16} />
                                {creatingStaff
                                    ? "Creating..."
                                    : "Create Receptionist"}
                            </button>
                        </div>

                    </form>

                    <div className="auth-staff-list">

                        <h3>Existing Staff Accounts</h3>

                        {loadingStaff ? (
                            <p className="auth-empty-state">
                                Loading staff accounts...
                            </p>
                        ) : staff.length === 0 ? (
                            <p className="auth-empty-state">
                                No receptionist accounts found.
                            </p>
                        ) : (
                            staff.map((member) => (
                                <div
                                    className="auth-staff-item"
                                    key={member._id}
                                >
                                    <div>
                                        <strong>{member.name}</strong>
                                        <span>{member.email}</span>
                                    </div>

                                    <span
                                        className={
                                            member.isActive
                                                ? "auth-staff-status active"
                                                : "auth-staff-status inactive"
                                        }
                                    >
                                        {member.isActive ? "Active" : "Inactive"}
                                    </span>
                                </div>
                            ))
                        )}

                    </div>

                </section>
            )}

            {/* LOGIN ACTIVITY */}

            <section className="auth-section">
                <div className="auth-section-heading">
                    <ShieldCheck size={20} />
                    <div>
                        <h3>Recent Login Activity</h3>
                        <p>Last 10 successful login records.</p>
                    </div>
                </div>

                {loadingActivity ? (
                    <p className="auth-empty-state">Loading login activity...</p>
                ) : activities.length === 0 ? (
                    <p className="auth-empty-state">No login activity found.</p>
                ) : (
                    <div className="auth-activity-list">
                        {activities.map((activity) => (
                            <div
                                className="auth-activity-item"
                                key={activity._id}
                            >
                                <div className="auth-activity-icon">
                                    <Monitor size={18} />
                                </div>

                                <div className="auth-activity-details">
                                    <strong>
                                        {activity.userAgent?.includes("PostmanRuntime")
                                            ? "Postman"
                                            : activity.userAgent?.includes("Chrome")
                                                ? "Chrome Browser"
                                                : "Unknown Browser"}
                                    </strong>

                                    <span>IP: {activity.ipAddress || "Unavailable"}</span>
                                    <span>{activity.userAgent}</span>
                                </div>

                                <time>{formatDate(activity.loggedInAt)}</time>
                            </div>
                        ))}
                    </div>
                )}
            </section>

        </div>
    );
};

export default Authentication;
