
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Search,
    FileText,
    ChevronLeft,
    ChevronRight,
    Eye,
    RefreshCw,
    Plus,
} from "lucide-react";
import api from "../../../services/api";
import "./Invoices.css";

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

const invoiceStatusLabels = {
    draft: "Draft",
    issued: "Issued",
    cancelled: "Cancelled",
};

const paymentStatusLabels = {
    unpaid: "Unpaid",
    "partially-paid": "Partially Paid",
    paid: "Paid",
};

const invoiceTypeLabels = {
    advance: "Advance",
    progress: "Progress",
    final: "Final",
};

function Invoices() {
    const navigate = useNavigate();

    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [paymentStatus, setPaymentStatus] = useState("");

    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        total: 0,
        totalPages: 1,
    });

    const limit = 10;

    const fetchInvoices = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/invoices", {
                params: {
                    page,
                    limit,
                    search,
                    status,
                    paymentStatus,
                },
            });

            setInvoices(response.data.data || []);

            setPagination({
                total: response.data.total || 0,
                totalPages: response.data.totalPages || 1,
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load invoices."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInvoices();
    }, [page, search, status, paymentStatus]);

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        setSearch(searchInput.trim());
    };

    const handleStatusChange = (value) => {
        setStatus(value);
        setPage(1);
    };

    const handlePaymentStatusChange = (value) => {
        setPaymentStatus(value);
        setPage(1);
    };

    return (
        <div className="invoices-page">

            {/* HEADER */}

            <div className="invoices-header">
                <div>
                    <span className="invoices-eyebrow">
                        BUSINESS MANAGEMENT
                    </span>

                    <h1>Invoices</h1>

                    <p>
                        Create, manage and track your project invoices.
                    </p>
                </div>

                <button
                    className="invoice-create-btn"
                    onClick={() => navigate("create")}
                    type="button"
                >
                    <Plus size={17} />
                    Create Invoice
                </button>
            </div>
            {/* SUMMARY */}

            <div className="invoice-summary">
                <div className="invoice-summary-icon">
                    <FileText size={22} />
                </div>

                <div>
                    <span>Total Invoices</span>
                    <h2>{pagination.total}</h2>
                </div>
            </div>

            {/* TOOLBAR */}

            <div className="invoices-toolbar">

                <form
                    className="invoice-search"
                    onSubmit={handleSearch}
                >
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search invoice, customer or project..."
                        value={searchInput}
                        onChange={(e) =>
                            setSearchInput(e.target.value)
                        }
                    />

                    <button type="submit">
                        Search
                    </button>
                </form>

                <select
                    className="invoice-filter"
                    value={status}
                    onChange={(e) =>
                        handleStatusChange(e.target.value)
                    }
                >
                    <option value="">All Invoice Statuses</option>
                    <option value="draft">Draft</option>
                    <option value="issued">Issued</option>
                    <option value="cancelled">Cancelled</option>
                </select>

                <select
                    className="invoice-filter"
                    value={paymentStatus}
                    onChange={(e) =>
                        handlePaymentStatusChange(e.target.value)
                    }
                >
                    <option value="">All Payment Statuses</option>
                    <option value="unpaid">Unpaid</option>
                    <option value="partially-paid">
                        Partially Paid
                    </option>
                    <option value="paid">Paid</option>
                </select>

                <button
                    className="invoice-refresh-btn"
                    onClick={fetchInvoices}
                    title="Refresh"
                    type="button"
                >
                    <RefreshCw size={17} />
                </button>

            </div>

            {/* INVOICE TABLE */}

            <div className="invoices-table-container">

                {loading ? (
                    <div className="invoice-loading">
                        <RefreshCw
                            size={22}
                            className="invoice-loading-spin"
                        />
                        <span>Loading invoices...</span>
                    </div>

                ) : error ? (
                    <div className="invoice-error">
                        <p>{error}</p>

                        <button onClick={fetchInvoices}>
                            Try Again
                        </button>
                    </div>

                ) : invoices.length === 0 ? (
                    <div className="invoice-empty">
                        <FileText size={34} />

                        <h3>No invoices found</h3>

                        <p>
                            Invoices will appear here once they are created.
                        </p>
                    </div>

                ) : (
                    <table className="invoices-table">

                        <thead>
                            <tr>
                                <th>INVOICE</th>
                                <th>CUSTOMER</th>
                                <th>PROJECT</th>
                                <th>TYPE</th>
                                <th>ISSUE DATE</th>
                                <th>DUE DATE</th>
                                <th>GRAND TOTAL</th>
                                <th>PAID</th>
                                <th>BALANCE</th>
                                <th>STATUS</th>
                                <th>PAYMENT</th>
                                <th>ACTION</th>
                            </tr>
                        </thead>

                        <tbody>
                            {invoices.map((invoice) => (
                                <tr key={invoice._id}>

                                    <td>
                                        <span className="invoice-number">
                                            {invoice.invoiceNumber}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="invoice-customer">
                                            <strong>
                                                {invoice.customerDetails?.name || "—"}
                                            </strong>

                                            <span>
                                                {invoice.customerDetails?.phone || "—"}
                                            </span>
                                        </div>
                                    </td>

                                    <td>
                                        <div className="invoice-project">
                                            <strong>
                                                {invoice.projectDetails?.projectName || "—"}
                                            </strong>

                                            <span>
                                                {invoice.projectDetails?.projectNumber || "—"}
                                            </span>
                                        </div>
                                    </td>

                                    <td>
                                        <span className="invoice-type">
                                            {invoiceTypeLabels[invoice.invoiceType] ||
                                                invoice.invoiceType}
                                        </span>
                                    </td>

                                    <td>{formatDate(invoice.issueDate)}</td>

                                    <td>{formatDate(invoice.dueDate)}</td>

                                    <td className="invoice-amount">
                                        {formatCurrency(invoice.grandTotal)}
                                    </td>

                                    <td>
                                        {formatCurrency(invoice.paidAmount)}
                                    </td>

                                    <td className="invoice-balance">
                                        {formatCurrency(invoice.balanceDue)}
                                    </td>

                                    <td>
                                        <span
                                            className={`invoice-status status-${invoice.status}`}
                                        >
                                            {invoiceStatusLabels[invoice.status] ||
                                                invoice.status}
                                        </span>
                                    </td>

                                    <td>
                                        <span
                                            className={`invoice-payment-status payment-${invoice.paymentStatus}`}
                                        >
                                            {paymentStatusLabels[invoice.paymentStatus] ||
                                                invoice.paymentStatus}
                                        </span>
                                    </td>

                                    <td>
                                        <button
                                            className="invoice-view-btn"
                                            title="View invoice"
                                            onClick={() =>
                                                navigate(invoice._id)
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

            {/* PAGINATION */}

            {!loading && !error && invoices.length > 0 && (
                <div className="invoices-pagination">

                    <span>
                        Showing {invoices.length} of {pagination.total} invoices
                    </span>

                    <div>
                        <button
                            disabled={page <= 1}
                            onClick={() =>
                                setPage((prev) => prev - 1)
                            }
                        >
                            <ChevronLeft size={17} />
                        </button>

                        <span>
                            {page} / {pagination.totalPages}
                        </span>

                        <button
                            disabled={page >= pagination.totalPages}
                            onClick={() =>
                                setPage((prev) => prev + 1)
                            }
                        >
                            <ChevronRight size={17} />
                        </button>
                    </div>

                </div>
            )}

        </div>
    );
}

export default Invoices;
