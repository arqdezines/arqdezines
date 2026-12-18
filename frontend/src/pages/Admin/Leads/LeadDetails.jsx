
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Phone,
    Mail,
    MapPin,
    MessageCircle,
    CalendarDays,
    User,
    FileText,
    LoaderCircle,
    Send,
    Clock3,
    Plus,
    CheckCircle2,
    XCircle
} from "lucide-react";

import api from "../../../services/api";
import "./LeadDetails.css";

const STATUSES = [
    "new",
    "contacted",
    "qualified",
    "site-visit",
    "quotation-sent",
    "negotiation",
    "converted",
    "lost"
];

const formatStatus = (status) =>
    status?.split("-").map(
        (word) => word.charAt(0).toUpperCase() + word.slice(1)
    ).join(" ") || "New";

const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
};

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

const formatCurrency = (amount) => {
    if (amount === undefined || amount === null || amount === "") {
        return "—";
    }

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);
};

const DetailItem = ({ label, value }) => (
    <div className="lead-detail-item">
        <span>{label}</span>
        <strong>{value || "—"}</strong>
    </div>
);

const LeadDetails = () => {
    const { id } = useParams();

    const [lead, setLead] = useState(null);
    const [note, setNote] = useState("");

    const [followUpDate, setFollowUpDate] = useState("");
    const [followUpPurpose, setFollowUpPurpose] = useState("");

    const [loading, setLoading] = useState(true);
    const [savingNote, setSavingNote] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [savingFollowUp, setSavingFollowUp] = useState(false);
    const [updatingFollowUpId, setUpdatingFollowUpId] = useState(null);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const fetchLead = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get(`/leads/${id}`);
            setLead(response.data?.data || null);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load enquiry details."
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchLead();
    }, [fetchLead]);

    const handleStatusChange = async (newStatus) => {
        if (!lead || lead.status === newStatus) return;

        setUpdatingStatus(true);
        setError("");
        setMessage("");

        try {
            const response = await api.patch(
                `/leads/${id}/status`,
                { status: newStatus }
            );

            setLead(response.data?.data || {
                ...lead,
                status: newStatus
            });

            setMessage("Lead status updated successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update lead status."
            );
        } finally {
            setUpdatingStatus(false);
        }
    };

    const handleAddNote = async (event) => {
        event.preventDefault();

        if (!note.trim()) return;

        setSavingNote(true);
        setError("");
        setMessage("");

        try {
            const response = await api.patch(
                `/leads/${id}/notes`,
                { text: note.trim() }
            );

            setLead(response.data?.data || lead);
            setNote("");
            setMessage("Internal note added successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to add note."
            );
        } finally {
            setSavingNote(false);
        }
    };

    const handleScheduleFollowUp = async (event) => {
        event.preventDefault();

        if (!followUpDate) {
            setError("Please select a follow-up date and time.");
            return;
        }

        const scheduledAt = new Date(followUpDate);

        if (Number.isNaN(scheduledAt.getTime()) || scheduledAt <= new Date()) {
            setError("Please select a future date and time.");
            return;
        }

        setSavingFollowUp(true);
        setError("");
        setMessage("");

        try {
            await api.post(`/leads/${id}/follow-ups`, {
                scheduledAt: scheduledAt.toISOString(),
                purpose: followUpPurpose.trim()
            });

            setFollowUpDate("");
            setFollowUpPurpose("");

            await fetchLead();

            setMessage("Follow-up scheduled successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to schedule follow-up."
            );
        } finally {
            setSavingFollowUp(false);
        }
    };

    const handleFollowUpStatus = async (followUpId, status) => {
        setUpdatingFollowUpId(followUpId);
        setError("");
        setMessage("");

        try {
            await api.patch(
                `/leads/${id}/follow-ups/${followUpId}`,
                { status }
            );

            await fetchLead();

            setMessage(
                status === "completed"
                    ? "Follow-up marked as completed."
                    : "Follow-up cancelled successfully."
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update follow-up."
            );
        } finally {
            setUpdatingFollowUpId(null);
        }
    };

    if (loading) {
        return (
            <div className="lead-detail-state">
                <LoaderCircle size={28} className="lead-detail-spinner" />
                <p>Loading enquiry details...</p>
            </div>
        );
    }

    if (!lead) {
        return (
            <div className="lead-detail-state">
                <h2>Enquiry not found</h2>
                <p>{error || "This enquiry may have been deleted."}</p>
                <Link to="/api/admin/dashboard/leads">
                    Back to Leads
                </Link>
            </div>
        );
    }

    const notes = Array.isArray(lead.notes)
        ? [...lead.notes].reverse()
        : [];

    const followUps = Array.isArray(lead.followUps)
        ? [...lead.followUps].sort(
            (a, b) => new Date(b.scheduledAt) - new Date(a.scheduledAt)
        )
        : [];

    const pendingFollowUps = followUps.filter(
        (item) => item.status === "pending"
    );

    return (
        <section className="lead-detail-page">

            <Link
                to="/api/admin/dashboard/leads"
                className="lead-detail-back"
            >
                <ArrowLeft size={16} />
                Back to Leads
            </Link>

            <div className="lead-detail-heading">
                <div>
                    <span className="lead-detail-eyebrow">
                        BUSINESS MANAGEMENT / LEADS
                    </span>

                    <h1>{lead.name}</h1>

                    <p>
                        Enquiry received on {formatDate(lead.createdAt)}
                    </p>
                </div>

                <div className="lead-detail-status">
                    <label htmlFor="lead-status">Lead Status</label>

                    <select
                        id="lead-status"
                        value={lead.status || "new"}
                        disabled={updatingStatus}
                        onChange={(event) =>
                            handleStatusChange(event.target.value)
                        }
                    >
                        {STATUSES.map((status) => (
                            <option key={status} value={status}>
                                {formatStatus(status)}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {message && (
                <div className="lead-detail-message success">
                    {message}
                </div>
            )}

            {error && (
                <div className="lead-detail-message error">
                    {error}
                </div>
            )}

            <div className="lead-detail-grid">

                <div className="lead-detail-main">

                    {/* CUSTOMER INFORMATION */}

                    <section className="lead-detail-card">
                        <div className="lead-detail-card-heading">
                            <User size={19} />
                            <h2>Customer Information</h2>
                        </div>

                        <div className="lead-detail-info-grid">
                            <DetailItem label="Full Name" value={lead.name} />
                            <DetailItem label="Phone Number" value={lead.phone} />
                            <DetailItem label="Email Address" value={lead.email} />
                            <DetailItem label="Location" value={lead.location} />
                            <DetailItem
                                label="Preferred Contact"
                                value={lead.preferredContact}
                            />
                            <DetailItem label="Lead Source" value={lead.source} />
                        </div>

                        <div className="lead-detail-contact-actions">
                            {lead.phone && (
                                <a href={`tel:${lead.phone}`}>
                                    <Phone size={15} />
                                    Call Customer
                                </a>
                            )}

                            {lead.phone && (
                                <a
                                    href={`https://wa.me/${lead.phone.replace(/\D/g, "").replace(/^0+/, "")}`}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    <MessageCircle size={15} />
                                    WhatsApp
                                </a>
                            )}

                            {lead.email && (
                                <a href={`mailto:${lead.email}`}>
                                    <Mail size={15} />
                                    Email
                                </a>
                            )}
                        </div>
                    </section>

                    {/* PROJECT REQUIREMENTS */}

                    <section className="lead-detail-card">
                        <div className="lead-detail-card-heading">
                            <FileText size={19} />
                            <h2>Project Requirements</h2>
                        </div>

                        <div className="lead-detail-info-grid">
                            <DetailItem label="Interested Service" value={lead.service} />
                            <DetailItem label="Project Type" value={lead.projectType} />
                            <DetailItem label="Property Type" value={lead.propertyType} />
                            <DetailItem
                                label="Project Location"
                                value={lead.location}
                            />
                            <DetailItem
                                label="Area"
                                value={lead.areaSqFt ? `${lead.areaSqFt} sq. ft.` : "—"}
                            />
                            <DetailItem
                                label="Estimated Budget"
                                value={formatCurrency(lead.estimatedBudget)}
                            />
                        </div>

                        <div className="lead-detail-requirements">
                            <span>Customer Requirements</span>
                            <p>
                                {lead.requirements || "No additional requirements provided."}
                            </p>
                        </div>
                    </section>

                    {/* INTERNAL NOTES */}

                    <section className="lead-detail-card">
                        <div className="lead-detail-card-heading">
                            <MessageCircle size={19} />
                            <h2>Internal Notes</h2>
                        </div>

                        <form
                            className="lead-note-form"
                            onSubmit={handleAddNote}
                        >
                            <textarea
                                value={note}
                                onChange={(event) => setNote(event.target.value)}
                                placeholder="Add call details, customer feedback or other internal notes..."
                                rows={4}
                                maxLength={2000}
                            />

                            <button
                                type="submit"
                                disabled={savingNote || !note.trim()}
                            >
                                {savingNote ? (
                                    <LoaderCircle size={16} className="lead-detail-spinner" />
                                ) : (
                                    <Send size={15} />
                                )}
                                Add Note
                            </button>
                        </form>

                        <div className="lead-notes-list">
                            {notes.length === 0 ? (
                                <p className="lead-notes-empty">
                                    No internal notes added yet.
                                </p>
                            ) : (
                                notes.map((item, index) => (
                                    <div className="lead-note-item" key={item._id || index}>
                                        <div className="lead-note-icon">
                                            <Clock3 size={15} />
                                        </div>

                                        <div>
                                            <p>{item.text}</p>
                                            <small>
                                                {formatDateTime(item.createdAt)}
                                            </small>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>
                </div>

                {/* SIDEBAR */}

                <aside className="lead-detail-sidebar">

                    {/* ENQUIRY TIMELINE */}

                    <section className="lead-detail-card">
                        <div className="lead-detail-card-heading">
                            <CalendarDays size={19} />
                            <h2>Enquiry Timeline</h2>
                        </div>

                        <div className="lead-timeline">
                            <div>
                                <span className="lead-timeline-dot" />
                                <div>
                                    <strong>Enquiry Received</strong>
                                    <small>{formatDate(lead.createdAt)}</small>
                                </div>
                            </div>

                            <div>
                                <span className="lead-timeline-dot" />
                                <div>
                                    <strong>Current Status</strong>
                                    <small>{formatStatus(lead.status)}</small>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* QUOTATION */}

                    <section className="lead-detail-card lead-quotation-card">
                        <FileText size={23} />

                        <h2>Quotation</h2>

                        <p>
                            Prepare a professional project quotation for this customer.
                        </p>

                        <button type="button" disabled>
                            Generate Quotation
                            <span>Coming next</span>
                        </button>
                    </section>

                    {/* FOLLOW-UP MANAGEMENT */}

                    <section className="lead-detail-card lead-followup-card">

                        <div className="lead-detail-card-heading">
                            <CalendarDays size={19} />
                            <h2>Follow-up</h2>
                        </div>

                        <div className="lead-followup-summary">
                            <div>
                                <strong>{pendingFollowUps.length}</strong>
                                <span>Pending Follow-ups</span>
                            </div>
                        </div>

                        <form
                            className="lead-followup-form"
                            onSubmit={handleScheduleFollowUp}
                        >
                            <div className="lead-followup-form-heading">
                                <Plus size={15} />
                                <span>Schedule New Follow-up</span>
                            </div>

                            <label htmlFor="followup-date">
                                Date & Time
                            </label>

                            <input
                                id="followup-date"
                                type="datetime-local"
                                value={followUpDate}
                                min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                                    .toISOString().slice(0, 16)}
                                onChange={(event) => setFollowUpDate(event.target.value)}
                                required
                            />

                            <label htmlFor="followup-purpose">
                                Purpose
                            </label>

                            <textarea
                                id="followup-purpose"
                                value={followUpPurpose}
                                onChange={(event) => setFollowUpPurpose(event.target.value)}
                                placeholder="e.g. Discuss quotation and project budget"
                                rows={3}
                                maxLength={500}
                            />

                            <button
                                type="submit"
                                disabled={savingFollowUp || !followUpDate}
                            >
                                {savingFollowUp ? (
                                    <LoaderCircle size={15} className="lead-detail-spinner" />
                                ) : (
                                    <CalendarDays size={15} />
                                )}
                                Schedule Follow-up
                            </button>
                        </form>

                        <div className="lead-followup-history">

                            <div className="lead-followup-history-heading">
                                <h3>Follow-up History</h3>
                                <span>{followUps.length}</span>
                            </div>

                            {followUps.length === 0 ? (
                                <p className="lead-followup-empty">
                                    No follow-ups scheduled yet.
                                </p>
                            ) : (
                                followUps.map((item) => (
                                    <div
                                        className="lead-followup-item"
                                        key={item._id}
                                    >
                                        <div className="lead-followup-item-top">
                                            <strong>
                                                {formatDateTime(item.scheduledAt)}
                                            </strong>

                                            <span className={`lead-followup-status ${item.status}`}>
                                                {formatStatus(item.status)}
                                            </span>
                                        </div>

                                        <p>
                                            {item.purpose || "No purpose specified."}
                                        </p>

                                        {item.completedAt && (
                                            <small className="lead-followup-completed-date">
                                                Completed: {formatDateTime(item.completedAt)}
                                            </small>
                                        )}

                                        {item.status === "pending" && (
                                            <div className="lead-followup-actions">
                                                <button
                                                    type="button"
                                                    className="complete"
                                                    disabled={updatingFollowUpId === item._id}
                                                    onClick={() =>
                                                        handleFollowUpStatus(item._id, "completed")
                                                    }
                                                >
                                                    {updatingFollowUpId === item._id ? (
                                                        <LoaderCircle size={13} className="lead-detail-spinner" />
                                                    ) : (
                                                        <CheckCircle2 size={13} />
                                                    )}
                                                    Complete
                                                </button>

                                                <button
                                                    type="button"
                                                    className="cancel"
                                                    disabled={updatingFollowUpId === item._id}
                                                    onClick={() =>
                                                        handleFollowUpStatus(item._id, "cancelled")
                                                    }
                                                >
                                                    <XCircle size={13} />
                                                    Cancel
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </section>
                </aside>
            </div>
        </section>
    );
};

export default LeadDetails;
