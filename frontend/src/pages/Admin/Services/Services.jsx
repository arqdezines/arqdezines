
import { useCallback, useEffect, useState } from "react";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    Eye,
    EyeOff,
    RefreshCw,
} from "lucide-react";

import api from "../../../services/api";
import ServiceForm from "../ServiceForm/ServiceForm";

import "./Services.css";

const Services = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingService, setEditingService] = useState(null);

    const fetchServices = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/services/admin/all");
            const data = response.data?.data;

            setServices(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load services."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchServices();
    }, [fetchServices]);

    const handleAdd = () => {
        setEditingService(null);
        setShowForm(true);
    };

    const handleEdit = (service) => {
        setEditingService(service);
        setShowForm(true);
    };

    const handleSubmit = async (payload) => {
        if (editingService) {
            await api.patch(
                `/services/${editingService._id}`,
                payload
            );
        } else {
            await api.post("/services", payload);
        }

        setShowForm(false);
        setEditingService(null);
        await fetchServices();
    };

    const handleDelete = async (service) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${service.title}"?`
        );

        if (!confirmed) return;

        try {
            await api.delete(`/services/${service._id}`);
            await fetchServices();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to delete service."
            );
        }
    };

    const handleTogglePublish = async (service) => {
        try {
            await api.patch(
                `/services/${service._id}/publish`
            );

            await fetchServices();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to update publishing status."
            );
        }
    };

    const filteredServices = services.filter((service) => {
        const searchText = search.toLowerCase();

        return (
            service.title?.toLowerCase().includes(searchText) ||
            service.category?.toLowerCase().includes(searchText)
        );
    });

    const getPrice = (service) => {
        const pricing = service.pricing || {};

        if (service.category === "2D Designing") {
            return `₹${pricing.nakshaRate ?? "—"} + ₹${pricing.designRate ?? "—"} / sq. ft.`;
        }

        return `₹${pricing.ratePerSqFt ?? "—"} / sq. ft.`;
    };

    return (
        <div className="admin-services-page">
            <div className="services-page-header">
                <div>
                    <span className="admin-page-eyebrow">
                        CONTENT MANAGEMENT
                    </span>
                    <h1>Services</h1>
                    <p>Manage your website services and pricing.</p>
                </div>

                <button
                    className="services-add-btn"
                    onClick={handleAdd}
                >
                    <Plus size={18} />
                    Add Service
                </button>
            </div>

            <div className="services-stats">
                <div className="services-stat-card">
                    <span>Total Services</span>
                    <strong>{services.length}</strong>
                </div>

                <div className="services-stat-card">
                    <span>Published</span>
                    <strong>
                        {services.filter((s) => s.isPublished).length}
                    </strong>
                </div>

                <div className="services-stat-card">
                    <span>Drafts</span>
                    <strong>
                        {services.filter((s) => !s.isPublished).length}
                    </strong>
                </div>
            </div>

            <div className="services-table-container">
                <div className="services-toolbar">
                    <div className="services-search">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search services..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <button
                        className="services-refresh-btn"
                        onClick={fetchServices}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="services-empty-state">
                        Loading services...
                    </div>
                ) : error ? (
                    <div className="services-empty-state services-error">
                        <p>{error}</p>
                        <button onClick={fetchServices}>Try Again</button>
                    </div>
                ) : filteredServices.length === 0 ? (
                    <div className="services-empty-state">
                        <p>No services found.</p>
                    </div>
                ) : (
                    <div className="services-table-scroll">
                        <table className="services-table">
                            <thead>
                                <tr>
                                    <th>Service</th>
                                    <th>Category</th>
                                    <th>Pricing</th>
                                    <th>Deliverables</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredServices.map((service) => (
                                    <tr key={service._id}>
                                        <td>
                                            <div className="service-table-title">
                                                {service.coverImage && (
                                                    <img
                                                        src={service.coverImage}
                                                        alt=""
                                                    />
                                                )}
                                                <div>
                                                    <strong>{service.title}</strong>
                                                    <span>/{service.slug}</span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>{service.category}</td>

                                        <td className="service-price">
                                            {getPrice(service)}
                                        </td>

                                        <td>
                                            {service.deliverables?.length || 0} items
                                        </td>

                                        <td>
                                            <span
                                                className={
                                                    service.isPublished
                                                        ? "service-status published"
                                                        : "service-status draft"
                                                }
                                            >
                                                {service.isPublished
                                                    ? "Published"
                                                    : "Draft"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="service-actions">
                                                <button
                                                    title="Edit"
                                                    onClick={() => handleEdit(service)}
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    title={
                                                        service.isPublished
                                                            ? "Unpublish"
                                                            : "Publish"
                                                    }
                                                    onClick={() =>
                                                        handleTogglePublish(service)
                                                    }
                                                >
                                                    {service.isPublished ? (
                                                        <EyeOff size={16} />
                                                    ) : (
                                                        <Eye size={16} />
                                                    )}
                                                </button>

                                                <button
                                                    className="delete-action"
                                                    title="Delete"
                                                    onClick={() =>
                                                        handleDelete(service)
                                                    }
                                                >
                                                    <Trash2 size={16} />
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

            {showForm && (
                <ServiceForm
                    service={editingService}
                    onClose={() => {
                        setShowForm(false);
                        setEditingService(null);
                    }}
                    onSubmit={handleSubmit}
                />
            )}
        </div>
    );
};

export default Services;
