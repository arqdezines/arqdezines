
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    RefreshCw,
} from "lucide-react";

import api from "../../../services/api";
import "./ClientProjectDetails.css";

// ==========================================
// FORMAT HELPERS
// ==========================================

const formatProjectDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatProjectCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(amount || 0);

// ==========================================
// CLIENT PROJECT DETAILS
// ==========================================

function ClientProjectDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [updateError, setUpdateError] = useState("");
    const [admins, setAdmins] = useState([]);
    const [loadingAdmins, setLoadingAdmins] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [statusError, setStatusError] = useState("");

    const [formData, setFormData] = useState({
        projectName: "",
        startDate: "",
        expectedCompletionDate: "",
        projectManagerId: "",
        scopeOfWork: "",
        internalNotes: "",
    });

    // ======================================
    // FETCH PROJECT
    // ======================================

    const fetchProject = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(`/client-projects/${id}`);

            setProject(response.data.data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load client project."
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchProject();
    }, [fetchProject]);
        useEffect(() => {
        const fetchAdmins = async () => {
            try {
                setLoadingAdmins(true);

                const response = await api.get("/auth/active-admins");

                setAdmins(response.data.data || []);

            } catch (err) {
                console.error("Failed to fetch admins:", err);
            } finally {
                setLoadingAdmins(false);
            }
        };

        fetchAdmins();
    }, []);
    // ======================================
    // EDIT PROJECT
    // ======================================

    const openEditForm = () => {
        setFormData({
            projectName: project.projectName || "",

            startDate: project.startDate
                ? new Date(project.startDate).toISOString().slice(0, 10)
                : "",

            expectedCompletionDate: project.expectedCompletionDate
                ? new Date(project.expectedCompletionDate)
                    .toISOString()
                    .slice(0, 10)
                : "",

            projectManagerId: project.projectManager?._id || "",

            scopeOfWork: project.projectDetails?.scopeOfWork || "",
            internalNotes: project.internalNotes || "",
        });

        setUpdateError("");
        setIsEditing(true);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };
    const handleUpdateProject = async (e) => {
        e.preventDefault();

        setUpdateError("");

        if (!formData.projectName.trim()) {
            setUpdateError("Project name is required.");
            return;
        }

        if (
            formData.startDate &&
            formData.expectedCompletionDate &&
            formData.expectedCompletionDate < formData.startDate
        ) {
            setUpdateError(
                "Expected completion date cannot be before start date."
            );
            return;
        }

        try {
            setSaving(true);

            await api.patch(`/client-projects/${id}`, {
                projectName: formData.projectName.trim(),

                startDate: formData.startDate
                    ? new Date(formData.startDate).toISOString()
                    : null,

                expectedCompletionDate: formData.expectedCompletionDate
                    ? new Date(formData.expectedCompletionDate).toISOString()
                    : null,

                projectManagerId: formData.projectManagerId || null,

                scopeOfWork: formData.scopeOfWork,
                internalNotes: formData.internalNotes,
            });

            setIsEditing(false);
            await fetchProject();

        } catch (err) {
            setUpdateError(
                err.response?.data?.message ||
                "Failed to update project."
            );
        } finally {
            setSaving(false);
        }
    };
    const handleStatusChange = async (newStatus) => {
        setStatusError("");

        try {
            setUpdatingStatus(true);

            await api.patch(`/client-projects/${id}/status`, {
                status: newStatus,
            });

            await fetchProject();

        } catch (err) {
            setStatusError(
                err.response?.data?.message ||
                "Failed to update project status."
            );
        } finally {
            setUpdatingStatus(false);
        }
    };

    // ======================================
    // LOADING STATE
    // ======================================

    if (loading) {
        return (
            <div className="client-project-details-loading">
                <RefreshCw
                    size={22}
                    className="client-project-loading-spin"
                />

                <span>Loading project details...</span>
            </div>
        );
    }

    // ======================================
    // ERROR STATE
    // ======================================

    if (error || !project) {
        return (
            <div className="client-project-details-error">
                <p>{error || "Client project not found."}</p>

                <button onClick={fetchProject}>
                    Try Again
                </button>
            </div>
        );
    }
    

    // ======================================
    // MAIN UI
    // ======================================

    return (
        <div className="client-project-details-page">

            {/* BACK BUTTON */}

            <button
                className="client-project-back-btn"
                onClick={() =>
                    navigate("/api/admin/dashboard/client-projects")
                }
            >
                <ArrowLeft size={17} />
                Back to Client Projects
            </button>

            {/* HEADER */}

            <div className="client-project-details-header">
                <div>
                    <span className="client-projects-eyebrow">
                        PROJECT MANAGEMENT
                    </span>

                    <h1>{project.projectName}</h1>

                    <p>{project.projectNumber}</p>
                </div>

                <div className="client-project-header-actions">
                    <div className="client-project-status-control">
                        <label>Project Status</label>

                        <select
                            value={project.status}
                            onChange={(e) => handleStatusChange(e.target.value)}
                            disabled={updatingStatus}
                        >
                            <option value="planning">Planning</option>
                            <option value="in-progress">In Progress</option>
                            <option value="on-hold">On Hold</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>

                        {updatingStatus && <span>Updating status...</span>}

                        {statusError && (
                            <p className="client-project-status-error">
                                {statusError}
                            </p>
                        )}
                    </div>

                    <button
                        className="client-project-edit-btn"
                        onClick={openEditForm}
                    >
            Edit Project
        </button>
    </div>
</div>
            {/* EDIT PROJECT FORM */}

            {isEditing && (
                <form
                        className="client-project-edit-form"
                        onSubmit={handleUpdateProject}
                    >
                    <h2>Edit Project Details</h2>

                    {updateError && (
                        <p className="client-project-form-error">
                            {updateError}
                        </p>
                    )}

                    <div className="client-project-form-grid">
                        <div className="client-project-form-group">
                            <label>Project Name</label>
                            <input
                                type="text"
                                name="projectName"
                                value={formData.projectName}
                                onChange={handleInputChange}
                                required
                            />
                        </div>

                        <div className="client-project-form-group">
                            <label>Start Date</label>
                            <input
                                type="date"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleInputChange}
                            />
                        </div>

                        <div className="client-project-form-group">
                            <label>Expected Completion Date</label>
                            <input
                                type="date"
                                name="expectedCompletionDate"
                                value={formData.expectedCompletionDate}
                                onChange={handleInputChange}
                            />
                        </div>
                        <div className="client-project-form-group">
                            <label>Project Manager</label>

                            <select
                                name="projectManagerId"
                                value={formData.projectManagerId}
                                onChange={handleInputChange}
                                disabled={loadingAdmins}
                            >
                                <option value="">
                                    {loadingAdmins ? "Loading admins..." : "Unassigned"}
                                </option>

                                {admins.map((admin) => (
                                    <option key={admin._id} value={admin._id}>
                                        {admin.name} ({admin.email})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="client-project-form-group">
                            <label>Scope of Work</label>
                            <textarea
                                name="scopeOfWork"
                                value={formData.scopeOfWork}
                                onChange={handleInputChange}
                                rows={4}
                            />
                        </div>

                        <div className="client-project-form-group">
                            <label>Internal Notes</label>
                            <textarea
                                name="internalNotes"
                                value={formData.internalNotes}
                                onChange={handleInputChange}
                                rows={4}
                            />
                        </div>
                    </div>

                    <div className="client-project-form-actions">
                        <button
                            type="button"
                            onClick={() => setIsEditing(false)}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            )}
           
            {/* PROJECT OVERVIEW */}

            <div className="client-project-details-grid">

                {/* CUSTOMER INFORMATION */}

                <section className="client-project-detail-card">
                    <h3>Customer Information</h3>

                    <div className="client-project-info-list">

                        <div>
                            <span>Customer Name</span>
                            <strong>
                                {project.customerDetails?.name || "—"}
                            </strong>
                        </div>

                        <div>
                            <span>Phone</span>
                            <strong>
                                {project.customerDetails?.phone || "—"}
                            </strong>
                        </div>

                        <div>
                            <span>Email</span>
                            <strong>
                                {project.customerDetails?.email || "—"}
                            </strong>
                        </div>

                        <div>
                            <span>Address</span>
                            <strong>
                                {project.customerDetails?.address || "—"}
                            </strong>
                        </div>

                    </div>
                </section>

                {/* PROJECT INFORMATION */}

                <section className="client-project-detail-card">
                    <h3>Project Information</h3>

                    <div className="client-project-info-list">

                        <div>
                            <span>Project Type</span>
                            <strong>
                                {project.projectDetails?.projectType || "—"}
                            </strong>
                        </div>

                        <div>
                            <span>Service</span>
                            <strong>
                                {project.projectDetails?.service || "—"}
                            </strong>
                        </div>

                        <div>
                            <span>Property Type</span>
                            <strong>
                                {project.projectDetails?.propertyType || "—"}
                            </strong>
                        </div>

                        <div>
                            <span>Location</span>
                            <strong>
                                {project.projectDetails?.location || "—"}
                            </strong>
                        </div>

                        <div>
                            <span>Area</span>
                            <strong>
                                {project.projectDetails?.areaSqFt
                                    ? `${project.projectDetails.areaSqFt} sq. ft.`
                                    : "—"}
                            </strong>
                        </div>

                    </div>
                </section>

                {/* PROJECT TIMELINE */}

                <section className="client-project-detail-card">
                    <h3>Project Timeline</h3>

                    <div className="client-project-info-list">

                        <div>
                            <span>Start Date</span>
                            <strong>
                                {formatProjectDate(project.startDate)}
                            </strong>
                        </div>

                        <div>
                            <span>Expected Completion</span>
                            <strong>
                                {formatProjectDate(
                                    project.expectedCompletionDate
                                )}
                            </strong>
                        </div>

                        <div>
                            <span>Actual Completion</span>
                            <strong>
                                {formatProjectDate(
                                    project.actualCompletionDate
                                )}
                            </strong>
                        </div>

                        <div>
                            <span>Project Manager</span>
                            <strong>
                                {project.projectManager?.name || "Not assigned"}
                            </strong>
                        </div>

                    </div>
                </section>

                {/* QUOTATION INFORMATION */}

                <section className="client-project-detail-card">
                    <h3>Quotation Information</h3>

                    <div className="client-project-info-list">

                        <div>
                            <span>Quotation Number</span>
                            <strong>
                                {project.quotationDetails?.quotationNumber || "—"}
                            </strong>
                        </div>

                        <div>
                            <span>Subtotal</span>
                            <strong>
                                {formatProjectCurrency(
                                    project.quotationDetails?.subtotal
                                )}
                            </strong>
                        </div>

                        <div>
                            <span>Discount</span>
                            <strong>
                                {formatProjectCurrency(
                                    project.quotationDetails?.discount?.amount
                                )}
                            </strong>
                        </div>

                        <div>
                            <span>GST</span>
                            <strong>
                                {formatProjectCurrency(
                                    project.quotationDetails?.gst?.amount
                                )}
                            </strong>
                        </div>

                        <div>
                            <span>Total Project Value</span>
                            <strong className="client-project-total-value">
                                {formatProjectCurrency(
                                    project.quotationDetails?.grandTotal
                                )}
                            </strong>
                        </div>

                    </div>
                </section>

            </div>

            {/* SCOPE OF WORK */}

            <section className="client-project-detail-card client-project-wide-card">
                <h3>Scope of Work</h3>

                <p>
                    {project.projectDetails?.scopeOfWork ||
                        "No scope of work added."}
                </p>
            </section>

            {/* INTERNAL NOTES */}

            <section className="client-project-detail-card client-project-wide-card">
                <h3>Internal Notes</h3>

                <p>
                    {project.internalNotes ||
                        "No internal notes available."}
                </p>
            </section>

        </div>
    );
}

export default ClientProjectDetails;
