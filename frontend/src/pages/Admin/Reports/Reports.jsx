
import { useEffect, useState } from "react";
import {
    Wallet,
    TrendingUp,
    CreditCard,
    Clock3,
    RefreshCw,
    CalendarDays,
   
} from "lucide-react";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
     PieChart,
    Pie,
    Cell,
    Legend,
} from "recharts";

import api from "../../../services/api";
import "./Reports.css";

const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(value || 0);
};

const Reports = () => {
    const [summary, setSummary] = useState({
        totalRevenue: 0,
        totalCollection: 0,
        totalPaidAmount: 0,
        pendingAmount: 0,
        totalInvoices: 0,
        totalPayments: 0,
    });

    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [monthlyRevenue, setMonthlyRevenue] = useState([]);
    const [monthlyLoading, setMonthlyLoading] = useState(true);
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [paymentMethodsLoading, setPaymentMethodsLoading] = useState(true);
    const [invoiceReports, setInvoiceReports] = useState([]);
    const [invoicePagination, setInvoicePagination] = useState({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
    });
    const [invoiceLoading, setInvoiceLoading] = useState(true);


    const fetchSummary = async (filters = {}) => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/reports/summary", {
                params: filters,
            });

            setSummary(response.data.data);

        } catch (error) {
            console.error("Reports summary error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load financial reports."
            );
        } finally {
            setLoading(false);
        }
    };
    const fetchMonthlyRevenue = async (filters = {}) => {
        try {
            setMonthlyLoading(true);

            const response = await api.get("/reports/monthly-revenue", {
                params: filters,
            });

            setMonthlyRevenue(response.data.data || []);

        } catch (error) {
            console.error("Monthly revenue error:", error);
            setMonthlyRevenue([]);
        } finally {
            setMonthlyLoading(false);
        }
    };
    const fetchPaymentMethods = async (filters = {}) => {
        try {
            setPaymentMethodsLoading(true);

            const response = await api.get("/reports/payment-methods", {
                params: filters,
            });

            setPaymentMethods(response.data.data || []);

        } catch (error) {
            console.error("Payment methods error:", error);
            setPaymentMethods([]);
        } finally {
            setPaymentMethodsLoading(false);
        }
    };
    const fetchInvoiceReports = async (
        filters = {},
        page = 1
    ) => {
        try {
            setInvoiceLoading(true);

            const response = await api.get("/reports/invoice-payments", {
                params: {
                    ...filters,
                    page,
                    limit: 10,
                },
            });

            setInvoiceReports(response.data.data || []);
            setInvoicePagination(response.data.pagination);

        } catch (error) {
            console.error("Invoice payment report error:", error);
            setInvoiceReports([]);
            setInvoicePagination({
                total: 0,
                page: 1,
                limit: 10,
                totalPages: 0,
            });
        } finally {
            setInvoiceLoading(false);
        }
    };

   useEffect(() => {
        fetchSummary();
        fetchMonthlyRevenue();
        fetchPaymentMethods();
        fetchInvoiceReports();  
    }, []);

    const handleApplyFilter = () => {
        if (startDate && endDate && startDate > endDate) {
            setError("Start date cannot be after end date.");
            return;
        }

        fetchSummary({
            ...(startDate && { startDate }),
            ...(endDate && { endDate }),
        });
        fetchMonthlyRevenue({
            ...(startDate && { startDate }),
            ...(endDate && { endDate }),
        });
        fetchPaymentMethods({
            ...(startDate && { startDate }),
            ...(endDate && { endDate }),
        });
        fetchInvoiceReports({
            ...(startDate && { startDate }),
            ...(endDate && { endDate }),
        });
    };

    const handleResetFilter = () => {
        setStartDate("");
        setEndDate("");
        fetchSummary();
        fetchPaymentMethods();
        fetchMonthlyRevenue();
        fetchInvoiceReports();
    };

    const stats = [
        {
            title: "Total Revenue",
            value: summary.totalRevenue,
            description: `${summary.totalInvoices} issued invoices`,
            icon: TrendingUp,
        },
        {
            title: "Total Collection",
            value: summary.totalCollection,
            description: `${summary.totalPayments} recorded payments`,
            icon: Wallet,
        },
        {
            title: "Total Paid Amount",
            value: summary.totalPaidAmount,
            description: "Paid against issued invoices",
            icon: CreditCard,
        },
        {
            title: "Pending Amount",
            value: summary.pendingAmount,
            description: "Outstanding invoice balance",
            icon: Clock3,
        },
    ];

    return (
        <div className="reports-page">

            {/* PAGE HEADER */}

            <div className="reports-header">
                <div>
                    <span className="eyebrow">FINANCIAL OVERVIEW</span>
                    <h1>Business <span>Reports.</span></h1>
                    <p>
                        Track revenue, collections and outstanding payments.
                    </p>
                </div>

                <span className="reports-header-label">
                    FINANCIAL CONTROL PANEL
                </span>
            </div>

            {/* DATE FILTER */}

            <section className="reports-filter-panel">
                <div className="reports-filter-title">
                    <CalendarDays size={18} />
                    <span>Filter by Date</span>
                </div>

                <div className="reports-filter-controls">
                    <div className="reports-date-field">
                        <label htmlFor="report-start-date">From Date</label>
                        <input
                            id="report-start-date"
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                    </div>

                    <div className="reports-date-field">
                        <label htmlFor="report-end-date">To Date</label>
                        <input
                            id="report-end-date"
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>

                    <button
                        type="button"
                        className="reports-filter-btn"
                        onClick={handleApplyFilter}
                        disabled={loading}
                    >
                        Apply Filter
                    </button>

                    <button
                        type="button"
                        className="reports-reset-btn"
                        onClick={handleResetFilter}
                        disabled={loading}
                    >
                        <RefreshCw size={15} />
                        Reset
                    </button>
                </div>
            </section>

            {/* ERROR */}

            {error && (
                <div className="reports-error">
                    {error}
                </div>
            )}

            {/* SUMMARY CARDS */}

            <div className="reports-section-heading">
                <div>
                    <span className="eyebrow">PERFORMANCE</span>
                    <h2>Financial Summary</h2>
                </div>
            </div>

            <div className="reports-stats-grid">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div className="reports-stat-card" key={stat.title}>
                            <div className="reports-stat-top">
                                <span>{stat.title}</span>
                                <Icon size={19} />
                            </div>

                            <strong>
                                {loading ? "Loading..." : formatCurrency(stat.value)}
                            </strong>

                            <small>{stat.description}</small>
                        </div>
                    );
                })}
            </div>

                {/* MONTHLY REVENUE CHART */}

            <section className="reports-chart-panel">
                <div className="reports-chart-heading">
                    <div>
                        <span className="eyebrow">COLLECTION ANALYTICS</span>
                        <h2>Monthly Revenue</h2>
                        <p>Month-wise payment collection overview.</p>
                    </div>
                </div>

                <div className="reports-chart-container">
                    {monthlyLoading ? (
                        <div className="reports-chart-empty">
                            Loading revenue data...
                        </div>
                    ) : monthlyRevenue.length === 0 ? (
                        <div className="reports-chart-empty">
                            No collection data available for this period.
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart
                                data={monthlyRevenue}
                                margin={{
                                    top: 15,
                                    right: 15,
                                    left: 10,
                                    bottom: 5,
                                }}
                            >
                                <defs>
                                    <linearGradient
                                        id="revenueGradient"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="0%"
                                            stopColor="#b6a995"
                                            stopOpacity={0.35}
                                        />
                                        <stop
                                            offset="95%"
                                            stopColor="#b6a995"
                                            stopOpacity={0.02}
                                        />
                                    </linearGradient>
                                </defs>

                                <CartesianGrid
                                    stroke="#eeece7"
                                    strokeDasharray="3 3"
                                    vertical={false}
                                />

                                <XAxis
                                    dataKey="month"
                                    tickFormatter={(value) => {
                                        const [year, month] = value.split("-");
                                        return new Date(
                                            Number(year),
                                            Number(month) - 1
                                        ).toLocaleDateString("en-IN", {
                                            month: "short",
                                            year: "2-digit",
                                        });
                                    }}
                                    tick={{ fill: "#827b6e", fontSize: 10 }}
                                    axisLine={{ stroke: "#e7e4dc" }}
                                    tickLine={false}
                                />

                                <YAxis
                                    tickFormatter={(value) =>
                                        `₹${Number(value).toLocaleString("en-IN")}`
                                    }
                                    tick={{ fill: "#827b6e", fontSize: 10 }}
                                    axisLine={false}
                                    tickLine={false}
                                    width={85}
                                />

                                <Tooltip
                                    formatter={(value) => [
                                        formatCurrency(Number(value)),
                                        "Collection",
                                    ]}
                                    labelFormatter={(value) => {
                                        const [year, month] = value.split("-");
                                        return new Date(
                                            Number(year),
                                            Number(month) - 1
                                        ).toLocaleDateString("en-IN", {
                                            month: "long",
                                            year: "numeric",
                                        });
                                    }}
                                    contentStyle={{
                                        border: "1px solid #ebe9e2",
                                        borderRadius: 0,
                                        fontSize: 11,
                                    }}
                                />

                                <Area
                                    type="monotone"
                                    dataKey="totalCollection"
                                    stroke="#99866b"
                                    strokeWidth={2}
                                    fill="url(#revenueGradient)"
                                    activeDot={{
                                        r: 5,
                                        fill: "#99866b",
                                        stroke: "#fff",
                                        strokeWidth: 2,
                                    }}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </section>


        
            {/* PAYMENT METHOD BREAKDOWN */}

            <section className="reports-chart-panel reports-payment-panel">
                <div className="reports-chart-heading">
                    <div>
                        <span className="eyebrow">PAYMENT ANALYTICS</span>
                        <h2>Payment Method Breakdown</h2>
                        <p>Collection distribution by payment method.</p>
                    </div>
                </div>

                <div className="reports-payment-content">
                    {paymentMethodsLoading ? (
                        <div className="reports-chart-empty">
                            Loading payment methods...
                        </div>
                    ) : paymentMethods.length === 0 ? (
                        <div className="reports-chart-empty">
                            No payment records available for this period.
                        </div>
                    ) : (
                        <>
                            <div className="reports-pie-chart">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={paymentMethods}
                                            dataKey="totalAmount"
                                            nameKey="paymentMode"
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={65}
                                            outerRadius={100}
                                            paddingAngle={3}
                                        >
                                            {paymentMethods.map((item, index) => (
                                                <Cell
                                                    key={item.paymentMode}
                                                    fill={[
                                                        "#99866b",
                                                        "#c5b69d",
                                                        "#77766f",
                                                        "#b6a995",
                                                        "#d9d3c7",
                                                    ][index % 5]}
                                                />
                                            ))}
                                        </Pie>

                                        <Tooltip
                                            formatter={(value) => [
                                                formatCurrency(Number(value)),
                                                "Collection",
                                            ]}
                                        />

                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="reports-payment-list">
                                {paymentMethods.map((item) => (
                                    <div
                                        className="reports-payment-item"
                                        key={item.paymentMode}
                                    >
                                        <div>
                                            <strong>
                                                {item.paymentMode
                                                    .replace("-", " ")
                                                    .replace(/\b\w/g, (char) =>
                                                        char.toUpperCase()
                                                    )}
                                            </strong>
                                            <span>
                                                {item.totalPayments} payments
                                            </span>
                                        </div>

                                        <strong>
                                            {formatCurrency(item.totalAmount)}
                                        </strong>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </section>

            {/* INVOICE-WISE PAYMENT REPORT */}

            <section className="reports-invoice-panel">
                <div className="reports-chart-heading">
                    <div>
                        <span className="eyebrow">TRANSACTION RECORDS</span>
                        <h2>Invoice-wise Payment Report</h2>
                        <p>
                            Track invoice amounts, received payments and outstanding balances.
                        </p>
                    </div>

                    <span className="reports-invoice-count">
                        {invoicePagination.total} Invoices
                    </span>
                </div>

                <div className="reports-table-wrapper">
                    {invoiceLoading ? (
                        <div className="reports-chart-empty">
                            Loading invoice reports...
                        </div>
                    ) : invoiceReports.length === 0 ? (
                        <div className="reports-chart-empty">
                            No issued invoices found for this period.
                        </div>
                    ) : (
                        <table className="reports-invoice-table">
                            <thead>
                                <tr>
                                    <th>Invoice</th>
                                    <th>Client / Project</th>
                                    <th>Invoice Date</th>
                                    <th>Invoice Amount</th>
                                    <th>Paid</th>
                                    <th>Balance</th>
                                    <th>Payments</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {invoiceReports.map((invoice) => (
                                    <tr key={invoice._id}>
                                        <td>
                                            <strong>{invoice.invoiceNumber}</strong>
                                        </td>

                                        <td>
                                            <div className="reports-client-cell">
                                                <strong>
                                                    {invoice.customerDetails?.name || "—"}
                                                </strong>
                                                <span>
                                                    {invoice.projectDetails?.projectName || "—"}
                                                </span>
                                            </div>
                                        </td>

                                        <td>
                                            {invoice.issueDate
                                                ? new Date(invoice.issueDate).toLocaleDateString(
                                                    "en-IN",
                                                    {
                                                        day: "2-digit",
                                                        month: "short",
                                                        year: "numeric",
                                                    }
                                                )
                                                : "—"}
                                        </td>

                                        <td>{formatCurrency(invoice.grandTotal)}</td>

                                        <td className="reports-paid-value">
                                            {formatCurrency(invoice.paidAmount)}
                                        </td>

                                        <td className="reports-balance-value">
                                            {formatCurrency(invoice.balanceDue)}
                                        </td>

                                        <td>{invoice.paymentCount}</td>

                                        <td>
                                            <span
                                                className={`reports-status reports-status-${invoice.paymentStatus}`}
                                            >
                                                {invoice.paymentStatus?.replace("-", " ") || "Unpaid"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {!invoiceLoading && invoicePagination.totalPages > 1 && (
                    <div className="reports-pagination">
                        <span>
                            Page {invoicePagination.page} of {invoicePagination.totalPages}
                        </span>

                        <div>
                            <button
                                type="button"
                                disabled={invoicePagination.page <= 1}
                                onClick={() =>
                                    fetchInvoiceReports(
                                        {
                                            ...(startDate && { startDate }),
                                            ...(endDate && { endDate }),
                                        },
                                        invoicePagination.page - 1
                                    )
                                }
                            >
                                Previous
                            </button>

                            <button
                                type="button"
                                disabled={
                                    invoicePagination.page >= invoicePagination.totalPages
                                }
                                onClick={() =>
                                    fetchInvoiceReports(
                                        {
                                            ...(startDate && { startDate }),
                                            ...(endDate && { endDate }),
                                        },
                                        invoicePagination.page + 1
                                    )
                                }
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </section>


        </div>
    );
};

export default Reports;
