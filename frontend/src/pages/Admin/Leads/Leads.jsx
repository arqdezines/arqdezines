
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Search,
    RefreshCw,
    Users,
    Phone,
    Eye,
    LoaderCircle,
    Inbox,
    Plus,
    X
} from "lucide-react";
import api from "../../../services/api";
import "./Leads.css";

const LEAD_STATUSES = [
    "new",
    "contacted",
    "qualified",
    "site-visit",
    "quotation-sent",
    "negotiation",
    "converted",
    "lost"
];

const formatStatus = (status) => {
    return status
        ?.split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ") || "New";
};
const formatLeadSource = (source) => {
    if (!source) return "Website";

    return source
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
};

const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};
const initialLeadForm = {
    name: "",
    phone: "",
    email: "",
    source: "walk-in",
    projectType: "",
    service: "",
    propertyType: "",
    location: "",
    areaSqFt: "",
    estimatedBudget: "",
    requirements: "",
    preferredContact: "phone",
};

const LEAD_SOURCES = [
    "phone",
    "whatsapp",
    "email",
    "walk-in",
    "referral",
    "instagram",
    "facebook",
    "google",
    "indiamart",
    "justdial",
    "other",
];

const Leads = () => {
    const [leads, setLeads] = useState([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All");
    const [source, setSource] = useState("All");
    const [page, setPage] = useState(1);

    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    const [loading, setLoading] = useState(true);
    const [actionId, setActionId] = useState(null);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [leadForm, setLeadForm] = useState(initialLeadForm);
    const [creatingLead, setCreatingLead] = useState(false);
    const [createLeadError, setCreateLeadError] = useState("");

    const fetchLeads = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const params = {
                page,
                limit: 10
            };

            if (search.trim()) {
                params.search = search.trim();
            }

            if (status !== "All") {
                params.status = status;
            }
            if (source !== "All") {
                params.source = source;
            }

            const response = await api.get("/leads", { params });

            const result = response.data?.data;

            const records = Array.isArray(result)
                ? result
                : Array.isArray(result?.data)
                    ? result.data
                    : Array.isArray(result?.leads)
                        ? result.leads
                        : [];

            setLeads(records);
            setTotal(result?.total ?? result?.count ?? records.length);
            setTotalPages(Math.max(1, result?.totalPages ?? 1));

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load enquiries. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, [page, search, status, source]);

    useEffect(() => {
        fetchLeads();
    }, [fetchLeads]);

    const handleSearch = (value) => {
        setSearch(value);
        setPage(1);
    };

    const handleStatusFilter = (value) => {
        setStatus(value);
        setPage(1);
    };

    const handleStatusUpdate = async (lead, newStatus) => {
        if (lead.status === newStatus) return;

        setActionId(lead._id);
        setError("");
        setMessage("");

        try {
            await api.patch(`/leads/${lead._id}/status`, {
                status: newStatus
            });

            setMessage(
                `Lead status updated to ${formatStatus(newStatus)}.`
            );

            await fetchLeads();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update lead status."
            );
        } finally {
            setActionId(null);
        }
    };
    const openCreateModal = () => {
    setLeadForm(initialLeadForm);
    setCreateLeadError("");
    setShowCreateModal(true);
    };

    const closeCreateModal = () => {
        if (creatingLead) return;

        setShowCreateModal(false);
        setLeadForm(initialLeadForm);
        setCreateLeadError("");
    };

    const handleLeadFormChange = (e) => {
        const { name, value } = e.target;

        setLeadForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleCreateLead = async (e) => {
        e.preventDefault();
        setCreateLeadError("");

        const payload = {
            name: leadForm.name.trim(),
            phone: leadForm.phone.trim(),
            email: leadForm.email.trim(),
            source: leadForm.source,
            projectType: leadForm.projectType.trim(),
            service: leadForm.service.trim(),
            propertyType: leadForm.propertyType.trim(),
            location: leadForm.location.trim(),
            requirements: leadForm.requirements.trim(),
            preferredContact: leadForm.preferredContact,
        };

        // Optional numeric fields: send only when filled
        if (leadForm.areaSqFt !== "") {
            payload.areaSqFt = Number(leadForm.areaSqFt);
        }

        if (leadForm.estimatedBudget !== "") {
            payload.estimatedBudget = Number(leadForm.estimatedBudget);
        }

        try {
            setCreatingLead(true);

            await api.post("/leads/manual", payload);

            setShowCreateModal(false);
            setLeadForm(initialLeadForm);
            setMessage("Manual lead created successfully.");
            setError("");

            setPage(1);

            if (page === 1) {
                await fetchLeads();
            }

        } catch (err) {
            setCreateLeadError(
                err.response?.data?.message || "Unable to create lead."
            );
        } finally {
            setCreatingLead(false);
        }
    };

    return (
        <section className="leads-page">

            {/* PAGE HEADER */}

            <div className="leads-heading">
                <div>
                    <span className="leads-eyebrow">
                        BUSINESS MANAGEMENT
                    </span>

                    <h1>Leads</h1>

                    <p>
                        Manage customer enquiries and track potential projects.
                    </p>
                </div>

                <div className="leads-heading-actions">
                    <button
                        type="button"
                        className="leads-add-btn"
                        onClick={openCreateModal}
                    >
                        <Plus size={17} />
                        <span>Create Lead</span>
                    </button>

                    <button
                        type="button"
                        className="leads-refresh-btn"
                        onClick={fetchLeads}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>
            </div>

            {/* SUMMARY */}

            <div className="leads-summary">
                <div className="leads-summary-icon">
                    <Users size={21} />
                </div>

                <div>
                    <span>Total Enquiries</span>
                    <strong>{total}</strong>
                </div>
            </div>

            {/* TOOLBAR */}

            <div className="leads-toolbar">
                <div className="leads-search">
                    <Search size={17} />

                    <input
                        type="search"
                        placeholder="Search by customer name or phone..."
                        value={search}
                        onChange={(e) => handleSearch(e.target.value)}
                    />
                </div>

                {/* STATUS FILTER */}
                <select
                    value={status}
                    onChange={(e) => handleStatusFilter(e.target.value)}
                    aria-label="Filter leads by status"
                >
                    <option value="All">All Statuses</option>

                    {LEAD_STATUSES.map((item) => (
                        <option key={item} value={item}>
                            {formatStatus(item)}
                        </option>
                    ))}
                </select>

                {/* SOURCE FILTER */}
                <select
                    value={source}
                    onChange={(e) => {
                        setSource(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Filter leads by source"
                >
                    <option value="All">All Sources</option>

                    <option value="website">Website</option>

                    {LEAD_SOURCES.map((item) => (
                        <option key={item} value={item}>
                            {formatLeadSource(item)}
                        </option>
                    ))}
                </select>
            </div>

            {/* FEEDBACK */}

            {message && (
                <div className="leads-message leads-message-success">
                    {message}
                </div>
            )}

            {error && (
                <div className="leads-message leads-message-error">
                    {error}
                </div>
            )}

            {/* TABLE */}

            <div className="leads-table-wrapper">

                {loading ? (
                    <div className="leads-state">
                        <LoaderCircle className="leads-spinner" size={28} />
                        <p>Loading enquiries...</p>
                    </div>
                ) : leads.length === 0 ? (
                    <div className="leads-state">
                        <Inbox size={32} />

                        <h3>No enquiries found</h3>

                        <p>
                            {total === 0
                                ? "Customer enquiries will appear here."
                                : "Try changing your search or filters."}
                        </p>
                    </div>
                ) : (
                    <table className="leads-table">
                        <thead>
                            <tr>
                                <th>CUSTOMER</th>
                                <th>SERVICE</th>
                                <th>LEAD SOURCE</th>
                                <th>PHONE</th>
                                <th>ENQUIRY DATE</th>
                                <th>STATUS</th>
                            </tr>
                        </thead>

                        <tbody>
                            {leads.map((lead) => (
                                <tr key={lead._id}>
                                    <td>
                                        <div className="lead-customer">
                                            <Link
                                                to={`/api/admin/dashboard/leads/${lead._id}`}
                                                className="lead-customer-link"
                                            >
                                                {lead.name}
                                            </Link>

                                            <small>
                                                {lead.location || "Location not provided"}
                                            </small>
                                        </div>
                                    </td>

                                    <td>
                                        {lead.service ||
                                            lead.projectType ||
                                            "General Enquiry"}
                                    </td>
                                    <td>
                                        <span className={`lead-source-badge source-${lead.source || "website"}`}>
                                            {formatLeadSource(lead.source)}
                                        </span>
                                    </td>

                                    <td>
                                        <a
                                            className="lead-phone"
                                            href={`tel:${lead.phone}`}
                                        >
                                            <Phone size={13} />
                                            {lead.phone}
                                        </a>
                                    </td>

                                    <td>
                                        {formatDate(lead.createdAt)}
                                    </td>

                                    <td>
                                        <div className="lead-status-control">
                                            <select
                                                value={lead.status || "new"}
                                                disabled={actionId === lead._id}
                                                onChange={(e) =>
                                                    handleStatusUpdate(
                                                        lead,
                                                        e.target.value
                                                    )
                                                }
                                                aria-label={`Update status for ${lead.name}`}
                                                className={`lead-status-select status-${lead.status || "new"}`}
                                            >
                                                {LEAD_STATUSES.map((item) => (
                                                    <option
                                                        key={item}
                                                        value={item}
                                                    >
                                                        {formatStatus(item)}
                                                    </option>
                                                ))}
                                            </select>

                                            {actionId === lead._id && (
                                                <LoaderCircle
                                                    size={14}
                                                    className="leads-spinner"
                                                />
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* FOOTER / PAGINATION */}

            <div className="leads-footer">
                <span>
                    Showing {leads.length} of {total} enquiries
                </span>

                <div className="leads-pagination">
                    <button
                        type="button"
                        disabled={page <= 1 || loading}
                        onClick={() => setPage((current) => current - 1)}
                    >
                        Previous
                    </button>

                    <span>
                        Page {page} of {totalPages}
                    </span>

                    <button
                        type="button"
                        disabled={page >= totalPages || loading}
                        onClick={() => setPage((current) => current + 1)}
                    >
                        Next
                    </button>
                </div>
            </div>

        {/* CREATE LEAD MODAL */}

            {showCreateModal && (
                <div className="lead-modal-overlay">
                    <div className="lead-modal">

                        <div className="lead-modal-header">
                            <div>
                                <span className="leads-eyebrow">
                                    BUSINESS MANAGEMENT
                                </span>
                                <h2>Create New Lead</h2>
                                <p>Add a customer enquiry manually.</p>
                            </div>

                            <button
                                type="button"
                                className="lead-modal-close"
                                onClick={closeCreateModal}
                                disabled={creatingLead}
                                aria-label="Close modal"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateLead}>

                            <div className="lead-form-grid">

                                <div className="lead-form-group">
                                    <label>Customer Name *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={leadForm.name}
                                        onChange={handleLeadFormChange}
                                        placeholder="Enter customer name"
                                        required
                                        minLength={2}
                                        maxLength={100}
                                    />
                                </div>

                                <div className="lead-form-group">
                                    <label>Phone Number *</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={leadForm.phone}
                                        onChange={handleLeadFormChange}
                                        placeholder="Enter phone number"
                                        required
                                        minLength={7}
                                        maxLength={20}
                                    />
                                </div>

                                <div className="lead-form-group">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={leadForm.email}
                                        onChange={handleLeadFormChange}
                                        placeholder="Enter email address"
                                    />
                                </div>

                                <div className="lead-form-group">
                                    <label>Lead Source *</label>
                                    <select
                                        name="source"
                                        value={leadForm.source}
                                        onChange={handleLeadFormChange}
                                        required
                                    >
                                        {LEAD_SOURCES.map((source) => (
                                            <option key={source} value={source}>
                                                {source.charAt(0).toUpperCase() +
                                                    source.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="lead-form-group">
                                    <label>Project Type</label>
                                    <input
                                        type="text"
                                        name="projectType"
                                        value={leadForm.projectType}
                                        onChange={handleLeadFormChange}
                                        placeholder="e.g. Residential, Commercial"
                                    />
                                </div>

                                <div className="lead-form-group">
                                    <label>Service Required</label>
                                    <input
                                        type="text"
                                        name="service"
                                        value={leadForm.service}
                                        onChange={handleLeadFormChange}
                                        placeholder="e.g. Interior Design"
                                    />
                                </div>

                                <div className="lead-form-group">
                                    <label>Property Type</label>
                                    <input
                                        type="text"
                                        name="propertyType"
                                        value={leadForm.propertyType}
                                        onChange={handleLeadFormChange}
                                        placeholder="e.g. Apartment, Villa, Office"
                                    />
                                </div>

                                <div className="lead-form-group">
                                    <label>Location</label>
                                    <input
                                        type="text"
                                        name="location"
                                        value={leadForm.location}
                                        onChange={handleLeadFormChange}
                                        placeholder="Enter project location"
                                    />
                                </div>

                                <div className="lead-form-group">
                                    <label>Area (Sq. Ft.)</label>
                                    <input
                                        type="number"
                                        name="areaSqFt"
                                        value={leadForm.areaSqFt}
                                        onChange={handleLeadFormChange}
                                        placeholder="Enter area"
                                        min="0"
                                    />
                                </div>

                                <div className="lead-form-group">
                                    <label>Estimated Budget (₹)</label>
                                    <input
                                        type="number"
                                        name="estimatedBudget"
                                        value={leadForm.estimatedBudget}
                                        onChange={handleLeadFormChange}
                                        placeholder="Enter estimated budget"
                                        min="0"
                                    />
                                </div>

                                <div className="lead-form-group">
                                    <label>Preferred Contact</label>
                                    <select
                                        name="preferredContact"
                                        value={leadForm.preferredContact}
                                        onChange={handleLeadFormChange}
                                    >
                                        <option value="phone">Phone</option>
                                        <option value="whatsapp">WhatsApp</option>
                                        <option value="email">Email</option>
                                    </select>
                                </div>

                            </div>

                            <div className="lead-form-group lead-form-full">
                                <label>Requirements / Enquiry Details</label>
                                <textarea
                                    name="requirements"
                                    value={leadForm.requirements}
                                    onChange={handleLeadFormChange}
                                    placeholder="Describe customer requirements..."
                                    rows={4}
                                    maxLength={3000}
                                />
                            </div>

                            {createLeadError && (
                                <div className="leads-message leads-message-error">
                                    {createLeadError}
                                </div>
                            )}

                            <div className="lead-modal-actions">
                                <button
                                    type="button"
                                    className="lead-cancel-btn"
                                    onClick={closeCreateModal}
                                    disabled={creatingLead}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="leads-add-btn"
                                    disabled={creatingLead}
                                >
                                    {creatingLead ? (
                                        <>
                                            <LoaderCircle
                                                size={16}
                                                className="leads-spinner"
                                            />
                                            Creating...
                                        </>
                                    ) : (
                                        "Create Lead"
                                    )}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}
        </section>
    );
};

export default Leads;
