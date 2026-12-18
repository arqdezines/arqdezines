
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    CalendarClock,
    Clock,
    CheckCircle2,
    XCircle,
    Search,
    RefreshCw,
    Phone,
    Mail,
    ExternalLink,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import api from "../../../services/api";
import "./FollowUps.css";

const formatDateTime = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
};

const formatStatus = (status) =>
    status?.charAt(0).toUpperCase() + status?.slice(1) || "Pending";

const FollowUps = () => {
    const [activeTab, setActiveTab] = useState("upcoming");
    const [followUps, setFollowUps] = useState([]);
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const fetchFollowUps = useCallback(async (showRefresh = false) => {
        if (showRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        setError("");

        try {
            const response = await api.get(
                `/leads/follow-ups?type=${activeTab}`
            );

            setFollowUps(response.data?.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load follow-ups."
            );
            setFollowUps([]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [activeTab]);

    useEffect(() => {
        fetchFollowUps();
    }, [fetchFollowUps]);

    const handleStatusUpdate = async (item, status) => {
        setUpdatingId(item.followUpId);
        setError("");
        setMessage("");

        try {
            await api.patch(
                `/leads/${item.leadId}/follow-ups/${item.followUpId}`,
                { status }
            );

            setMessage(
                status === "completed"
                    ? "Follow-up marked as completed."
                    : "Follow-up cancelled successfully."
            );

            await fetchFollowUps(true);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update follow-up."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredFollowUps = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return followUps;

        return followUps.filter((item) =>
            [
                item.customerName,
                item.phone,
                item.email,
                item.service,
                item.purpose
            ]
                .filter(Boolean)
                .some((value) =>
                    String(value).toLowerCase().includes(query)
                )
        );
    }, [followUps, search]);

    return (
        <section className="followups-page">

            {/* PAGE HEADER */}

            <div className="followups-heading">
                <div>
                    <span className="followups-eyebrow">
                        BUSINESS MANAGEMENT
                    </span>

                    <h1>Follow-ups</h1>

                    <p>
                        Manage customer follow-ups and scheduled conversations.
                    </p>
                </div>

                <button
                    type="button"
                    className="followups-refresh"
                    onClick={() => fetchFollowUps(true)}
                    disabled={loading || refreshing}
                >
                    <RefreshCw
                        size={15}
                        className={refreshing ? "followups-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* SUMMARY */}

            <div className="followups-summary">

                <div className="followups-summary-card">
                    <div className="followups-summary-icon upcoming">
                        <CalendarClock size={19} />
                    </div>

                    <div>
                        <strong>
                            {activeTab === "upcoming" ? followUps.length : "—"}
                        </strong>
                        <span>Upcoming Follow-ups</span>
                    </div>
                </div>

                <div className="followups-summary-card">
                    <div className="followups-summary-icon overdue">
                        <Clock size={19} />
                    </div>

                    <div>
                        <strong>
                            {activeTab === "overdue" ? followUps.length : "—"}
                        </strong>
                        <span>Overdue Follow-ups</span>
                    </div>
                </div>

            </div>

            {/* ALERTS */}

            {message && (
                <div className="followups-alert success">
                    <CheckCircle2 size={16} />
                    {message}
                </div>
            )}

            {error && (
                <div className="followups-alert error">
                    <AlertCircle size={16} />
                    {error}
                </div>
            )}

            {/* FILTERS */}

            <div className="followups-toolbar">

                <div className="followups-tabs">

                    <button
                        type="button"
                        className={activeTab === "upcoming" ? "active" : ""}
                        onClick={() => {
                            setActiveTab("upcoming");
                            setSearch("");
                            setMessage("");
                        }}
                    >
                        <CalendarClock size={15} />
                        Upcoming
                    </button>

                    <button
                        type="button"
                        className={activeTab === "overdue" ? "active" : ""}
                        onClick={() => {
                            setActiveTab("overdue");
                            setSearch("");
                            setMessage("");
                        }}
                    >
                        <Clock size={15} />
                        Overdue
                    </button>

                </div>

                <div className="followups-search">
                    <Search size={16} />

                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search customer, phone or service..."
                    />
                </div>

            </div>

            {/* FOLLOW-UP LIST */}

            <div className="followups-content">

                <div className="followups-list-heading">
                    <div>
                        <h2>
                            {activeTab === "upcoming"
                                ? "Upcoming Follow-ups"
                                : "Overdue Follow-ups"}
                        </h2>

                        <p>
                            {filteredFollowUps.length} records found
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div className="followups-state">
                        <LoaderCircle
                            size={27}
                            className="followups-spin"
                        />
                        <p>Loading follow-ups...</p>
                    </div>
                ) : filteredFollowUps.length === 0 ? (
                    <div className="followups-state">
                        <CalendarClock size={32} />

                        <h3>
                            {search
                                ? "No matching follow-ups"
                                : activeTab === "upcoming"
                                    ? "No Upcoming Follow-ups"
                                    : "No Overdue Follow-ups"}
                        </h3>

                        <p>
                            {search
                                ? "Try searching with another keyword."
                                : "There are no records in this category right now."}
                        </p>
                    </div>
                ) : (
                    <div className="followups-table-wrapper">

                        <table className="followups-table">

                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Service</th>
                                    <th>Scheduled Date</th>
                                    <th>Purpose</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredFollowUps.map((item) => (
                                    <tr key={item.followUpId}>

                                        <td>
                                            <div className="followups-customer">
                                                <strong>{item.customerName}</strong>

                                                {item.phone && (
                                                    <a href={`tel:${item.phone}`}>
                                                        <Phone size={12} />
                                                        {item.phone}
                                                    </a>
                                                )}

                                                {item.email && (
                                                    <a href={`mailto:${item.email}`}>
                                                        <Mail size={12} />
                                                        {item.email}
                                                    </a>
                                                )}
                                            </div>
                                        </td>

                                        <td>
                                            <span className="followups-service">
                                                {item.service || "—"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="followups-date">
                                                <strong>
                                                    {formatDateTime(item.scheduledAt)}
                                                </strong>
                                            </div>
                                        </td>

                                        <td>
                                            <p className="followups-purpose">
                                                {item.purpose || "No purpose specified."}
                                            </p>
                                        </td>

                                        <td>
                                            <span className={`followups-status ${item.status}`}>
                                                {formatStatus(item.status)}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="followups-actions">

                                                <Link
                                                    to={`/api/admin/dashboard/leads/${item.leadId}`}
                                                    className="followups-view"
                                                    title="View Lead"
                                                >
                                                    <ExternalLink size={15} />
                                                </Link>

                                                <button
                                                    type="button"
                                                    className="followups-complete"
                                                    title="Mark Completed"
                                                    disabled={updatingId === item.followUpId}
                                                    onClick={() =>
                                                        handleStatusUpdate(item, "completed")
                                                    }
                                                >
                                                    {updatingId === item.followUpId ? (
                                                        <LoaderCircle
                                                            size={15}
                                                            className="followups-spin"
                                                        />
                                                    ) : (
                                                        <CheckCircle2 size={15} />
                                                    )}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="followups-cancel"
                                                    title="Cancel Follow-up"
                                                    disabled={updatingId === item.followUpId}
                                                    onClick={() =>
                                                        handleStatusUpdate(item, "cancelled")
                                                    }
                                                >
                                                    <XCircle size={15} />
                                                </button>

                                            </div>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>

                        </table>

                    </div>
                )}

            </div>

        </section>
    );
};

export default FollowUps;
