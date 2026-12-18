
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Search,
    FolderKanban,
    ChevronLeft,
    ChevronRight,
    Eye,
    RefreshCw,
    Plus,
    X
} from "lucide-react";
import api from "../../../services/api";
import "./ClientProjects.css";

const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(amount || 0);

const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const statusLabels = {
    planning: "Planning",
    "in-progress": "In Progress",
    "on-hold": "On Hold",
    completed: "Completed",
    cancelled: "Cancelled",
};
const initialForm = {
    quotationId: "",
    projectName: "",
    startDate: "",
    expectedCompletionDate: "",
    scopeOfWork: "",
    internalNotes: "",
};

function ClientProjects() {
    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");

    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        total: 0,
        totalPages: 1,
    });

    const limit = 10;
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [quotations, setQuotations] = useState([]);
    const [quotationLoading, setQuotationLoading] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [formError, setFormError] = useState("");
    const [creating, setCreating] = useState(false);

    const fetchProjects = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/client-projects", {
                params: {
                    page,
                    limit,
                    search,
                    status,
                },
            });

            setProjects(response.data.data || []);

            setPagination({
                total: response.data.total || 0,
                totalPages: response.data.totalPages || 1,
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load client projects."
            );
        } finally {
            setLoading(false);
        }
    };

const fetchAcceptedQuotations = async () => {
    try {
        setQuotationLoading(true);
        setFormError("");

        const response = await api.get("/quotations", {
            params: {
                status: "accepted",
                page: 1,
                limit: 100,
            },
        });

        setQuotations(response.data.data || []);
    } catch (err) {
        setFormError(
            err.response?.data?.message ||
            "Failed to load accepted quotations."
        );
    } finally {
        setQuotationLoading(false);
    }
};

const openCreateModal = () => {
    setForm(initialForm);
    setFormError("");
    setShowCreateModal(true);
    fetchAcceptedQuotations();
};

const closeCreateModal = () => {
    if (creating) return;

    setShowCreateModal(false);
    setForm(initialForm);
    setFormError("");
};

const handleQuotationChange = (quotationId) => {
    const quotation = quotations.find(
        (item) => item._id === quotationId
    );

    if (!quotation) {
        setForm({
            ...initialForm,
            quotationId: "",
        });
        return;
    }

    const customerName =
        quotation.customerDetails?.name || "Client";

    const projectType =
        quotation.projectDetails?.projectType || "Interior Project";

    setForm((prev) => ({
        ...prev,
        quotationId,
        projectName: `${customerName} - ${projectType}`,
        scopeOfWork: quotation.projectDetails?.description || "",
    }));
};

const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
        ...prev,
        [name]: value,
    }));
};

const handleCreateProject = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!form.quotationId) {
        setFormError("Please select an accepted quotation.");
        return;
    }

    if (!form.projectName.trim()) {
        setFormError("Project name is required.");
        return;
    }

    if (
        form.startDate &&
        form.expectedCompletionDate &&
        form.expectedCompletionDate < form.startDate
    ) {
        setFormError(
            "Expected completion date cannot be before start date."
        );
        return;
    }

    const payload = {
        quotationId: form.quotationId,
        projectName: form.projectName.trim(),
        startDate: form.startDate
            ? new Date(`${form.startDate}T00:00:00.000Z`).toISOString()
            : null,
        expectedCompletionDate: form.expectedCompletionDate
            ? new Date(
                `${form.expectedCompletionDate}T00:00:00.000Z`
            ).toISOString()
            : null,
        scopeOfWork: form.scopeOfWork.trim(),
        internalNotes: form.internalNotes.trim(),
    };

    try {
        setCreating(true);

        const response = await api.post(
            "/client-projects",
            payload
        );

        const createdProject = response.data.data;

        setShowCreateModal(false);
        setForm(initialForm);

        await fetchProjects();

        if (createdProject?._id) {
            navigate(createdProject._id);
        }
    } catch (err) {
        setFormError(
            err.response?.data?.message ||
            "Failed to create client project."
        );
    } finally {
        setCreating(false);
    }
};


    useEffect(() => {
        fetchProjects();
    }, [page, search, status]);

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        setSearch(searchInput.trim());
    };

    const handleStatusChange = (value) => {
        setStatus(value);
        setPage(1);
    };

    return (
        <div className="client-projects-page">

            <div className="client-projects-header">
                <div>
                    <span className="client-projects-eyebrow">
                        BUSINESS MANAGEMENT
                    </span>

                    <h1>Client Projects</h1>

                    <p>
                        Manage client projects, timelines and project progress.
                    </p>
                </div>
                <button
                    type="button"
                    className="client-project-create-btn"
                    onClick={openCreateModal}
                >
                    <Plus size={17} />
                    Create Project
                </button>
            </div>

            <div className="client-project-summary">
                <div className="client-project-summary-icon">
                    <FolderKanban size={22} />
                </div>

                <div>
                    <span>Total Client Projects</span>
                    <h2>{pagination.total}</h2>
                </div>
            </div>

            <div className="client-projects-toolbar">

                <form
                    className="client-project-search"
                    onSubmit={handleSearch}
                >
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search project, customer or phone..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                    />

                    <button type="submit">Search</button>
                </form>

                <select
                    className="client-project-status-filter"
                    value={status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                >
                    <option value="">All Statuses</option>
                    <option value="planning">Planning</option>
                    <option value="in-progress">In Progress</option>
                    <option value="on-hold">On Hold</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                </select>

                <button
                    className="client-project-refresh-btn"
                    onClick={fetchProjects}
                    title="Refresh"
                    type="button"
                >
                    <RefreshCw size={17} />
                </button>

            </div>

            <div className="client-projects-table-container">

                {loading ? (
                    <div className="client-project-loading">
                        <RefreshCw
                            size={22}
                            className="client-project-loading-spin"
                        />
                        <span>Loading client projects...</span>
                    </div>

                ) : error ? (
                    <div className="client-project-error">
                        <p>{error}</p>

                        <button onClick={fetchProjects}>
                            Try Again
                        </button>
                    </div>

                ) : projects.length === 0 ? (
                    <div className="client-project-empty">
                        <FolderKanban size={34} />

                        <h3>No client projects found</h3>

                        <p>
                            Convert an accepted quotation into a client project
                            to get started.
                        </p>
                    </div>

                ) : (
                    <table className="client-projects-table">

                        <thead>
                            <tr>
                                <th>PROJECT</th>
                                <th>CUSTOMER</th>
                                <th>QUOTATION</th>
                                <th>START DATE</th>
                                <th>EXPECTED COMPLETION</th>
                                <th>PROJECT VALUE</th>
                                <th>STATUS</th>
                                <th>ACTION</th>
                            </tr>
                        </thead>

                        <tbody>
                            {projects.map((project) => (
                                <tr key={project._id}>

                                    <td>
                                        <div className="client-project-name">
                                            <strong>
                                                {project.projectName}
                                            </strong>

                                            <span>
                                                {project.projectNumber}
                                            </span>
                                        </div>
                                    </td>

                                    <td>
                                        <div className="client-project-customer">
                                            <strong>
                                                {project.customerDetails?.name || "—"}
                                            </strong>

                                            <span>
                                                {project.customerDetails?.phone || "—"}
                                            </span>
                                        </div>
                                    </td>

                                    <td className="client-project-quotation">
                                        {project.quotationDetails?.quotationNumber || "—"}
                                    </td>

                                    <td>
                                        {formatDate(project.startDate)}
                                    </td>

                                    <td>
                                        {formatDate(project.expectedCompletionDate)}
                                    </td>

                                    <td className="client-project-amount">
                                        {formatCurrency(
                                            project.quotationDetails?.grandTotal
                                        )}
                                    </td>

                                    <td>
                                        <span
                                            className={`client-project-status status-${project.status}`}
                                        >
                                            {statusLabels[project.status] ||
                                                project.status}
                                        </span>
                                    </td>

                                    <td>
                                        <button
                                            className="client-project-view-btn"
                                            title="View project"
                                            onClick={() =>
                                                navigate(project._id)
                                            }
                                        >
                                            <Eye size={17} />
                                        </button>
                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>
                )}

            </div>

            {!loading && !error && projects.length > 0 && (
                <div className="client-projects-pagination">

                    <span>
                        Showing {projects.length} of {pagination.total} projects
                    </span>

                    <div>
                        <button
                            disabled={page <= 1}
                            onClick={() => setPage((prev) => prev - 1)}
                        >
                            <ChevronLeft size={17} />
                        </button>

                        <span>
                            {page} / {pagination.totalPages}
                        </span>

                        <button
                            disabled={page >= pagination.totalPages}
                            onClick={() => setPage((prev) => prev + 1)}
                        >
                            <ChevronRight size={17} />
                        </button>
                    </div>

                </div>
            )}

{showCreateModal && (
    <div
        className="client-project-modal-overlay"
        onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
                closeCreateModal();
            }
        }}
    >
        <div
            className="client-project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-project-title"
        >
            <div className="client-project-modal-header">
                <div>
                    <span className="client-projects-eyebrow">
                        PROJECT MANAGEMENT
                    </span>

                    <h2 id="create-project-title">
                        Create Client Project
                    </h2>

                    <p>
                        Convert an accepted quotation into a project.
                    </p>
                </div>

                <button
                    type="button"
                    className="client-project-modal-close"
                    onClick={closeCreateModal}
                    disabled={creating}
                    aria-label="Close modal"
                >
                    <X size={20} />
                </button>
            </div>

            <form
                className="client-project-form"
                onSubmit={handleCreateProject}
            >
                <div className="client-project-form-group">
                    <label>
                        Accepted Quotation <span>*</span>
                    </label>

                    <select
                        name="quotationId"
                        value={form.quotationId}
                        onChange={(e) =>
                            handleQuotationChange(e.target.value)
                        }
                        required
                        disabled={quotationLoading}
                    >
                        <option value="">
                            {quotationLoading
                                ? "Loading quotations..."
                                : "Select accepted quotation"}
                        </option>

                        {quotations.map((quotation) => (
                            <option
                                key={quotation._id}
                                value={quotation._id}
                            >
                                {quotation.quotationNumber} —{" "}
                                {quotation.customerDetails?.name || "Client"} —{" "}
                                {formatCurrency(quotation.grandTotal)}
                            </option>
                        ))}
                    </select>

                    {!quotationLoading && quotations.length === 0 && (
                        <small>
                            No accepted quotations available.
                        </small>
                    )}
                </div>

                {form.quotationId && (() => {
                    const quotation = quotations.find(
                        (item) => item._id === form.quotationId
                    );

                    if (!quotation) return null;

                    return (
                        <div className="client-project-selected-quotation">
                            <div>
                                <span>Customer</span>
                                <strong>
                                    {quotation.customerDetails?.name || "—"}
                                </strong>
                            </div>

                            <div>
                                <span>Phone</span>
                                <strong>
                                    {quotation.customerDetails?.phone || "—"}
                                </strong>
                            </div>

                            <div>
                                <span>Quotation Value</span>
                                <strong>
                                    {formatCurrency(quotation.grandTotal)}
                                </strong>
                            </div>

                            <div>
                                <span>Project Type</span>
                                <strong>
                                    {quotation.projectDetails?.projectType || "—"}
                                </strong>
                            </div>
                        </div>
                    );
                })()}

                <div className="client-project-form-group">
                    <label>
                        Project Name <span>*</span>
                    </label>

                    <input
                        type="text"
                        name="projectName"
                        value={form.projectName}
                        onChange={handleFormChange}
                        placeholder="Enter project name"
                        minLength={2}
                        maxLength={200}
                        required
                    />
                </div>

                <div className="client-project-form-row">
                    <div className="client-project-form-group">
                        <label>Start Date</label>

                        <input
                            type="date"
                            name="startDate"
                            value={form.startDate}
                            onChange={handleFormChange}
                        />
                    </div>

                    <div className="client-project-form-group">
                        <label>Expected Completion</label>

                        <input
                            type="date"
                            name="expectedCompletionDate"
                            value={form.expectedCompletionDate}
                            onChange={handleFormChange}
                            min={form.startDate || undefined}
                        />
                    </div>
                </div>

                <div className="client-project-form-group">
                    <label>Scope of Work</label>

                    <textarea
                        name="scopeOfWork"
                        value={form.scopeOfWork}
                        onChange={handleFormChange}
                        placeholder="Describe the project scope..."
                        rows={4}
                        maxLength={5000}
                    />
                </div>

                <div className="client-project-form-group">
                    <label>Internal Notes</label>

                    <textarea
                        name="internalNotes"
                        value={form.internalNotes}
                        onChange={handleFormChange}
                        placeholder="Add internal project notes..."
                        rows={3}
                        maxLength={5000}
                    />
                </div>

                {formError && (
                    <div className="client-project-form-error">
                        {formError}
                    </div>
                )}

                <div className="client-project-form-actions">
                    <button
                        type="button"
                        className="client-project-cancel-btn"
                        onClick={closeCreateModal}
                        disabled={creating}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="client-project-submit-btn"
                        disabled={creating || quotationLoading}
                    >
                        {creating
                            ? "Creating Project..."
                            : "Create Project"}
                    </button>
                </div>
            </form>
        </div>
    </div>
)}


        </div>
    );
}

export default ClientProjects;
