
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Search,
    FileText,
    Plus,
    ChevronLeft,
    ChevronRight,
    Eye,
    RefreshCw,
} from "lucide-react";
import api from "../../../services/api";
import "./Quotations.css";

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
    draft: "Draft",
    sent: "Sent",
    accepted: "Accepted",
    rejected: "Rejected",
    expired: "Expired",
};

function Quotations() {
    const navigate = useNavigate();

    const [quotations, setQuotations] = useState([]);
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

    const fetchQuotations = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/quotations", {
                params: {
                    page,
                    limit,
                    search,
                    status,
                },
            });

            setQuotations(response.data.data || []);
            setPagination({
                total: response.data.total || 0,
                totalPages: response.data.totalPages || 1,
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load quotations."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuotations();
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
        <div className="quotations-page">
            <div className="quotations-header">
                <div>
                    <span className="quotations-eyebrow">
                        BUSINESS MANAGEMENT
                    </span>
                    <h1>Quotations</h1>
                    <p>
                        Create, manage and track your project quotations.
                    </p>
                </div>

                <button
                    className="quotation-create-btn"
                    onClick={() => navigate("create")}
                >
                    <Plus size={18} />
                    Create Quotation
                </button>
            </div>

            <div className="quotation-summary">
                <div className="quotation-summary-icon">
                    <FileText size={22} />
                </div>
                <div>
                    <span>Total Quotations</span>
                    <h2>{pagination.total}</h2>
                </div>
            </div>

            <div className="quotations-toolbar">
                <form
                    className="quotation-search"
                    onSubmit={handleSearch}
                >
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search quotation, customer or phone..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                    />
                    <button type="submit">Search</button>
                </form>

                <select
                    className="quotation-status-filter"
                    value={status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                >
                    <option value="">All Statuses</option>
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                    <option value="accepted">Accepted</option>
                    <option value="rejected">Rejected</option>
                    <option value="expired">Expired</option>
                </select>

                <button
                    className="quotation-refresh-btn"
                    onClick={fetchQuotations}
                    title="Refresh"
                >
                    <RefreshCw size={17} />
                </button>
            </div>

            <div className="quotations-table-container">
                {loading ? (
                    <div className="quotation-loading">
                        <RefreshCw size={22} className="loading-spin" />
                        <span>Loading quotations...</span>
                    </div>
                ) : error ? (
                    <div className="quotation-error">
                        <p>{error}</p>
                        <button onClick={fetchQuotations}>
                            Try Again
                        </button>
                    </div>
                ) : quotations.length === 0 ? (
                    <div className="quotation-empty">
                        <FileText size={34} />
                        <h3>No quotations found</h3>
                        <p>
                            Create a quotation from an existing lead to get started.
                        </p>
                    </div>
                ) : (
                    <table className="quotations-table">
                        <thead>
                            <tr>
                                <th>QUOTATION</th>
                                <th>CUSTOMER</th>
                                <th>PROJECT</th>
                                <th>DATE</th>
                                <th>VALID UNTIL</th>
                                <th>AMOUNT</th>
                                <th>STATUS</th>
                                <th>ACTION</th>
                            </tr>
                        </thead>

                        <tbody>
                            {quotations.map((quotation) => (
                                <tr key={quotation._id}>
                                    <td>
                                        <span className="quotation-number">
                                            {quotation.quotationNumber}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="quotation-customer">
                                            <strong>
                                                {quotation.customerDetails?.name || "—"}
                                            </strong>
                                            <span>
                                                {quotation.customerDetails?.phone || "—"}
                                            </span>
                                        </div>
                                    </td>

                                    <td>
                                        <div className="quotation-project">
                                            <strong>
                                                {quotation.projectDetails?.projectType || "—"}
                                            </strong>
                                            <span>
                                                {quotation.projectDetails?.service || "—"}
                                            </span>
                                        </div>
                                    </td>

                                    <td>{formatDate(quotation.createdAt)}</td>

                                    <td>{formatDate(quotation.validUntil)}</td>

                                    <td className="quotation-amount">
                                        {formatCurrency(quotation.grandTotal)}
                                    </td>

                                    <td>
                                        <span
                                            className={`quotation-status status-${quotation.status}`}
                                        >
                                            {statusLabels[quotation.status] ||
                                                quotation.status}
                                        </span>
                                    </td>

                                    <td>
                                        <button
                                            className="quotation-view-btn"
                                            title="View quotation"
                                            onClick={() =>
                                                navigate(quotation._id)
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

            {!loading && !error && quotations.length > 0 && (
                <div className="quotations-pagination">
                    <span>
                        Showing {quotations.length} of {pagination.total} quotations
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
        </div>
    );
}

export default Quotations;
