import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowUpRight, BriefcaseBusiness, CalendarClock, CheckCircle,
    Clock3, Eye, FileText, FolderKanban, Image, RefreshCw,
    Users, Wallet, CircleAlert, IndianRupee, Receipt,
} from "lucide-react";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer,
} from "recharts";
import api from "../../../services/api";
import "./Dashboard.css";

const ROOT = "/api/admin/dashboard";
const count = (n) => n == null ? "—" : Number(n).toLocaleString("en-IN");
const currency = (n) => n == null ? "—" : Number(n).toLocaleString("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 2,
});
const dateLabel = (date) => {
    if (!date || Number.isNaN(new Date(date).getTime())) return "—";
    return new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
    }).format(new Date(date));
};
const monthLabel = (month) => {
    if (!/^\d{4}-\d{2}$/.test(month || "")) return month;
    return new Intl.DateTimeFormat("en-IN", {
        month: "short", year: "2-digit", timeZone: "UTC",
    }).format(new Date(month + "-01T00:00:00Z"));
};

const activityLabels = {
    project: "Portfolio project", service: "Service", media: "Media",
    lead: "Lead", quotation: "Quotation", "client-project": "Client project",
    invoice: "Invoice", payment: "Payment",
};

function MetricCard({ title, value, detail, icon: Icon, to }) {
    const content = (
        <>
            <div className="arqd-metric-top">
                <span>{title}</span>
                <span className="arqd-icon"><Icon size={18} /></span>
            </div>
            <strong className="arqd-value">{value}</strong>
            <div className="arqd-metric-footer">
                <span>{detail}</span>
                {to && <ArrowUpRight size={15} aria-hidden="true" />}
            </div>
        </>
    );
    return to ? (
        <Link to={to} className="arqd-metric">{content}</Link>
    ) : <article className="arqd-metric">{content}</article>;
}

function MetricGrid({ items }) {
    return <div className="arqd-grid">{items.map(item => (
        <MetricCard key={item.title} {...item} />
    ))}</div>;
}

function Panel({ title, children, action }) {
    return <section className="arqd-panel">
        <div className="arqd-panel-heading"><h2>{title}</h2>{action}</div>
        {children}
    </section>;
}

function Breakdown({ items, formatter = count }) {
    const sum = items.reduce((total, item) => total + item.value, 0);
    return <div className="arqd-breakdown">
        {items.map(({ label, value }) => (
            <div key={label}>
                <div className="arqd-breakdown-label">
                    <span>{label}</span><strong>{formatter(value)}</strong>
                </div>
                <progress className="arqd-track" max={sum || 1} value={Math.max(0, value)} aria-label={label} />
            </div>
        ))}
    </div>;
}

export default function Dashboard() {
    const [overview, setOverview] = useState(null);
    const [reports, setReports] = useState({ monthly: null, modes: null });
    const [loading, setLoading] = useState(true);
    const [reportLoading, setReportLoading] = useState(false);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        async function load() {
            setLoading(true);
            setReportLoading(false);
            setError("");
            setOverview(null);
            setReports({ monthly: null, modes: null });
            try {
                const response = await api.get("/dashboard/overview", { signal });
                const data = response.data?.data;
                if (!response.data?.success || !data?.business || !data?.website) {
                    throw new Error("Unexpected dashboard response");
                }
                if (signal.aborted) return;
                setOverview(data);
                setLoading(false);

                // Only request financial reports when backend exposes financial data.
                if (data.financial) {
                    setReportLoading(true);
                    const result = await Promise.allSettled([
                        api.get("/reports/monthly-revenue", { signal }),
                        api.get("/reports/payment-method-breakdown", { signal }),
                    ]);
                    if (signal.aborted) return;
                    const read = (item) => {
                        if (item.status !== "fulfilled") return null;
                        const body = item.value.data;
                        return body?.success && Array.isArray(body.data) ? body.data : null;
                    };
                    setReports({ monthly: read(result[0]), modes: read(result[1]) });
                }
            } catch (err) {
                if (!signal.aborted) {
                    setError(err.response?.data?.message || "Unable to load dashboard. Please try again.");
                }
            } finally {
                if (!signal.aborted) {
                    setLoading(false);
                    setReportLoading(false);
                }
            }
        }

        load();
        return () => controller.abort();
    }, [refreshKey]);

    const refresh = () => setRefreshKey(value => value + 1);

    if (loading) return <main className="arqd-page" aria-busy="true">
        <header className="arqd-header"><h1>Dashboard</h1></header>
        <div className="arqd-grid" aria-hidden="true">
            {Array.from({ length: 8 }, (_, index) => <div key={index} className="arqd-skeleton" />)}
        </div>
        <p className="arqd-state" role="status">Loading dashboard…</p>
    </main>;

    if (error || !overview) return <main className="arqd-page">
        <Panel title="Dashboard unavailable">
            <div className="arqd-state" role="alert">
                <CircleAlert size={26} />
                <p>{error || "No dashboard data received."}</p>
                <button className="arqd-button" onClick={refresh}>Try again</button>
            </div>
        </Panel>
    </main>;

    const { business: b, website: w, financial: f, analytics: a, recentUpdates, generatedAt } = overview;
    const businessCards = [
        { title: "Total leads", value: count(b.totalLeads), detail: count(b.newLeads) + " new leads", icon: Users, to: ROOT + "/leads" },
        { title: "Pending follow-ups", value: count(b.pendingFollowUps), detail: count(b.overdueFollowUps) + " overdue", icon: CalendarClock, to: ROOT + "/follow-ups" },
        { title: "Quotation approvals", value: count(b.pendingQuotationApprovals), detail: "Awaiting approval", icon: FileText, to: ROOT + "/quotations" },
        { title: "Invoice approvals", value: count(b.pendingInvoiceApprovals), detail: "Awaiting approval", icon: Receipt, to: ROOT + "/invoices" },
        { title: "Active client projects", value: count(b.activeClientProjects), detail: count(b.onHoldClientProjects) + " on hold", icon: FolderKanban, to: ROOT + "/client-projects" },
        { title: "Completed projects", value: count(b.completedClientProjects), detail: "Client projects", icon: CheckCircle, to: ROOT + "/client-projects" },
    ];
    const websiteCards = [
        { title: "Portfolio projects", value: count(w.totalProjects), detail: count(w.publishedProjects) + " published · " + count(w.draftProjects) + " draft", icon: FolderKanban, to: ROOT + "/projects" },
        { title: "Active services", value: count(w.publishedServices), detail: count(w.totalServices) + " total services", icon: BriefcaseBusiness, to: ROOT + "/services" },
        { title: "Media files", value: count(w.mediaFiles), detail: "Uploaded assets", icon: Image, to: ROOT + "/media" },
        { title: "Website views", value: count(a?.websiteViews), detail: a?.websiteViews == null ? "Analytics not connected" : "Google Analytics", icon: Eye },
    ];
    const financialCards = f ? [
        { title: "Total invoiced", value: currency(f.totalInvoiced), detail: count(f.totalIssuedInvoices) + " issued invoices", icon: FileText, to: ROOT + "/invoices" },
        { title: "Payments received", value: currency(f.totalPaymentsReceived), detail: count(f.totalPayments) + " recorded payments", icon: Wallet, to: ROOT + "/reports" },
        { title: "Outstanding payments", value: currency(f.outstandingPayments), detail: "Balance on issued invoices", icon: IndianRupee, to: ROOT + "/invoices" },
    ] : [];
    const projects = [
        { label: "Active", value: Number(b.activeClientProjects || 0) },
        { label: "Completed", value: Number(b.completedClientProjects || 0) },
        { label: "On hold", value: Number(b.onHoldClientProjects || 0) },
    ];
    const monthly = reports.monthly?.map(row => ({ month: row.month, collection: Number(row.totalCollection) })) || [];
    const modes = reports.modes?.map(row => ({
        label: String(row.paymentMode || "other").replaceAll("-", " "),
        value: Number(row.totalAmount),
    })) || [];
    const updates = Array.isArray(recentUpdates) ? recentUpdates : [];
    const converted = b.leadConversionRate == null ? null : Number(b.leadConversionRate);

    return <main className="arqd-page">
        <header className="arqd-header">
            <div>
                <h1>Studio overview</h1>
                <p>Manage your business and website performance.</p>
            </div>
            <div className="arqd-header-actions">
                <span>Updated {dateLabel(generatedAt)} IST</span>
                <button className="arqd-button" onClick={refresh} disabled={reportLoading}>
                    <RefreshCw size={16} /> Refresh
                </button>
            </div>
        </header>

        <section className="arqd-section">
            <h2>Business overview</h2>
            <MetricGrid items={businessCards} />
        </section>

        {f && <section className="arqd-section">
            <div className="arqd-section-heading">
                <h2>Financial overview</h2>
                <Link className="arqd-text-link" to={ROOT + "/reports"}>View reports <ArrowUpRight size={15} /></Link>
            </div>
            <MetricGrid items={financialCards} />
            <div className="arqd-two-col arqd-financial-charts">
                <Panel title="Monthly collections">
                    <p className="arqd-muted">Recorded payments in the last 12 months (UTC)</p>
                    {reportLoading ? <p className="arqd-state" role="status">Loading report…</p> :
                        reports.monthly === null ? <p className="arqd-state">Monthly report unavailable.</p> :
                        monthly.length === 0 ? <p className="arqd-state">No payments recorded in this period.</p> :
                        <div className="arqd-chart">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={monthly} margin={{ top: 12, right: 8, bottom: 5, left: 8 }}>
                                    <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="var(--arqd-border)" />
                                    <XAxis dataKey="month" tickFormatter={monthLabel} tick={{ fill: "var(--arqd-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <YAxis tickFormatter={n => "₹" + Number(n).toLocaleString("en-IN", { notation: "compact", maximumFractionDigits: 1 })} tick={{ fill: "var(--arqd-muted)", fontSize: 11 }} axisLine={false} tickLine={false} width={65} />
                                    <Tooltip labelFormatter={monthLabel} formatter={value => [currency(value), "Collections"]} contentStyle={{ background: "var(--arqd-surface)", color: "var(--arqd-text)", borderColor: "var(--arqd-border)", borderRadius: 8 }} />
                                    <Bar dataKey="collection" fill="var(--arqd-accent)" radius={[5, 5, 0, 0]} maxBarSize={48} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>}
                </Panel>
                <Panel title="Payment methods">
                    <p className="arqd-muted">All recorded collections</p>
                    {reportLoading ? <p className="arqd-state" role="status">Loading report…</p> :
                        reports.modes === null ? <p className="arqd-state">Payment report unavailable.</p> :
                        modes.length === 0 ? <p className="arqd-state">No payments recorded.</p> :
                        <Breakdown items={modes} formatter={currency} />}
                </Panel>
            </div>
        </section>}

        <section className="arqd-two-col">
            <Panel title="Lead conversion">
                <div className="arqd-conversion">
                    <strong>{converted == null ? "—" : converted.toLocaleString("en-IN", { maximumFractionDigits: 2 }) + "%"}</strong>
                    <p>{count(b.convertedLeads)} converted out of {count(b.totalLeads)} leads</p>
                    <progress className="arqd-track" max={100} value={Math.min(100, Math.max(0, converted || 0))} aria-label="Lead conversion rate" />
                </div>
                <Link to={ROOT + "/leads"} className="arqd-text-link">View leads <ArrowUpRight size={15} /></Link>
            </Panel>
            <Panel title="Client project status" action={<Link className="arqd-text-link" to={ROOT + "/client-projects"}>View projects <ArrowUpRight size={15} /></Link>}>
                <Breakdown items={projects} />
                <p className="arqd-muted">Planning, in-progress, completed and on-hold projects only.</p>
            </Panel>
        </section>

        <section className="arqd-section">
            <h2>Website overview</h2>
            <MetricGrid items={websiteCards} />
        </section>

        <Panel title="Recent updates" action={<Clock3 size={19} />}>
            {updates.length === 0 ? <p className="arqd-state">No recent updates.</p> :
                <ul className="arqd-activity">
                    {updates.map(item => (
                        <li key={item.type + "-" + item.id}>
                            <Link to={item.path}>
                                <span className="arqd-activity-icon"><Clock3 size={16} /></span>
                                <span className="arqd-activity-text">
                                    <strong>{item.title || "Untitled record"}</strong>
                                    <small>{activityLabels[item.type] || item.type}</small>
                                </span>
                                <time dateTime={item.updatedAt}>{dateLabel(item.updatedAt)}</time>
                                <ArrowUpRight size={16} />
                            </Link>
                        </li>
                    ))}
                </ul>}
        </Panel>
    </main>;
}
