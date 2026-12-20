import { useEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { useNavigate, useParams } from "react-router-dom";
import { numberToIndianWords } from "../../../utils/numberToIndianWords";
import { useAuth } from "../../../context/AuthContext";
import {
    ArrowLeft,
    Printer,
    RefreshCw,
    CheckCircle,
    XCircle,
    FileText,
    IndianRupee,
    X,
    Send,
    ShieldCheck,
    Clock,
    AlertCircle,
} from "lucide-react";
import api from "../../../services/api";
import "./InvoiceDetails.css";

const currency = (value, currencyCode = "INR") =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: currencyCode || "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value || 0);

const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
};

const invoiceTypeLabels = {
    advance: "Advance Invoice",
    progress: "Progress Invoice",
    final: "Final Invoice",
};

const statusLabels = {
    draft: "Draft",
    issued: "Issued",
    cancelled: "Cancelled",
};

const paymentStatusLabels = {
    unpaid: "Unpaid",
    "partially-paid": "Partially Paid",
    paid: "Paid",
};

const formatPaymentMode = (mode) =>
    (mode || "—").replaceAll("-", " ").toUpperCase();

function PaymentHistoryTable({ payments, currencyCode, onPrintReceipt }) {
    return (
        <div className="invd-payment-table-wrapper">
            <table className="invd-payment-table">
                <thead>
                    <tr>
                        <th>Payment No.</th>
                        <th>Date</th>
                        <th>Mode</th>
                        <th>Reference</th>
                        <th>Received By</th>
                        <th className="invd-text-right">Amount</th>
                        {onPrintReceipt && <th className="no-print">Action</th>}
                    </tr>
                </thead>
                <tbody>
                    {payments.map((payment) => (
                        <tr key={payment._id || payment.paymentNumber}>
                            <td>{payment.paymentNumber}</td>
                            <td>{formatDate(payment.paymentDate)}</td>
                            <td>{formatPaymentMode(payment.paymentMode)}</td>
                            <td>{payment.transactionReference || "—"}</td>
                            <td>{payment.receivedBy?.name || "—"}</td>
                            <td className="invd-text-right">
                                <strong>{currency(payment.amount, currencyCode)}</strong>
                            </td>
                            {onPrintReceipt && (
                                <td className="no-print">
                                    <button type="button" className="invd-receipt-btn"
                                        onClick={() => onPrintReceipt(payment)}
                                        aria-label={`Print receipt ${payment.paymentNumber}`}>
                                        <Printer size={14} /> Receipt
                                    </button>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function PaymentPrintDocument({ invoice, companyProfile, payments, payment }) {
    const isReceipt = Boolean(payment);
    const company = companyProfile?.businessName || "ARQ DEZINES";
    const title = isReceipt ? "PAYMENT RECEIPT" : "PAYMENT STATEMENT";
    const currencyCode = invoice.currency || "INR";
    const total = payments.reduce((sum, row) => sum + Number(row.amount || 0), 0);

    return (
        <article className="invd-document invd-payment-print-document">
            <header className="invd-document-header">
                <div className="invd-company">
                    {companyProfile?.logoUrl && (
                        <img className="invd-company-logo" src={companyProfile.logoUrl} alt={company + " logo"} />
                    )}
                    <h1>{company}</h1>
                    <div className="invd-company-contact">
                        {companyProfile?.address && <span>{companyProfile.address}</span>}
                        {companyProfile?.contactNumber && <span>Phone: {companyProfile.contactNumber}</span>}
                        {companyProfile?.email && <span>Email: {companyProfile.email}</span>}
                        {companyProfile?.gstin && <span>GSTIN: {companyProfile.gstin}</span>}
                        {companyProfile?.website && <span>Website: {companyProfile.website}</span>}
                    </div>
                </div>
                <div className="invd-document-title">
                    <h2>{title}</h2>
                    <strong>{isReceipt ? payment.paymentNumber : invoice.invoiceNumber}</strong>
                </div>
            </header>
            <div className="invd-divider" />

            <section className="invd-info-grid invd-payment-print-parties">
                <div className="invd-info-block">
                    <span className="invd-label">RECEIVED FROM</span>
                    <h3>{invoice.customerDetails?.name || "—"}</h3>
                    <p>{invoice.customerDetails?.address || "—"}</p>
                    <p>{invoice.customerDetails?.phone || "—"}</p>
                    {invoice.customerDetails?.email && <p>{invoice.customerDetails.email}</p>}
                </div>
                <div className="invd-info-right">
                    <div><span className="invd-label">INVOICE NUMBER</span><strong>{invoice.invoiceNumber}</strong></div>
                    <div><span className="invd-label">PROJECT</span><strong>{invoice.projectDetails?.projectName || "—"}</strong></div>
                    <div><span className="invd-label">{isReceipt ? "PAYMENT DATE" : "STATEMENT DATE"}</span>
                        <strong>{formatDate(isReceipt ? payment.paymentDate : new Date())}</strong></div>
                </div>
            </section>

            {isReceipt ? (
                <>
                    <section className="invd-receipt-details">
                        <div><span>Payment number</span><strong>{payment.paymentNumber}</strong></div>
                        <div><span>Payment mode</span><strong>{formatPaymentMode(payment.paymentMode)}</strong></div>
                        <div><span>Transaction reference</span><strong>{payment.transactionReference || "—"}</strong></div>
                        <div><span>Received by</span><strong>{payment.receivedBy?.name || "—"}</strong></div>
                    </section>
                    <section className="invd-amount-words invd-receipt-total">
                        <span className="invd-label">AMOUNT RECEIVED</span>
                        <strong>{currency(payment.amount, currencyCode)}</strong>
                        {currencyCode === "INR" && <p>Amount in words: {numberToIndianWords(payment.amount)}</p>}
                    </section>
                    <p className="invd-receipt-note">This receipt acknowledges the individual payment recorded above against the referenced invoice.</p>
                </>
            ) : (
                <>
                    <section className="invd-payment-history">
                        <div className="invd-payment-history-header">
                            <div><h3>Payment History</h3></div>
                            <strong>{payments.length} Payments</strong>
                        </div>
                        {payments.length ? (
                            <PaymentHistoryTable payments={payments} currencyCode={currencyCode} />
                        ) : <p className="invd-no-payments">No payments recorded yet.</p>}
                    </section>
                    <section className="invd-receipt-details invd-statement-totals">
                        <div><span>Total of listed payments</span><strong>{currency(total, currencyCode)}</strong></div>
                        <div><span>Invoice grand total</span><strong>{currency(invoice.grandTotal, currencyCode)}</strong></div>
                        <div><span>Current invoice paid amount</span><strong>{currency(invoice.paidAmount, currencyCode)}</strong></div>
                        <div><span>Current balance due</span><strong>{currency(invoice.balanceDue, currencyCode)}</strong></div>
                    </section>
                </>
            )}
            <section className="invd-signature-section">
                <div>
                    <span>For {company}</span>
                    <div className="invd-signature-line" />
                    <strong>Authorized Signatory</strong>
                </div>
            </section>
            <footer className="invd-document-footer">
                <strong>{company}</strong>
                <span>Computer-generated {isReceipt ? "payment receipt" : "payment statement"}.</span>
            </footer>
        </article>
    );
}

function InvoiceDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [invoice, setInvoice] = useState(null);
    const [companyProfile, setCompanyProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [payments, setPayments] = useState([]);
    const [paymentsLoading, setPaymentsLoading] = useState(true);
    const [paymentsError, setPaymentsError] = useState("");
    const [loadedPaymentsFor, setLoadedPaymentsFor] = useState(null);
    const paymentRequest = useRef(0);
    const [printSelection, setPrintSelection] = useState({ mode: "invoice", payment: null });
    const [showPaymentForm, setShowPaymentForm] = useState(false);
    const [paymentLoading, setPaymentLoading] = useState(false);
    const { admin } = useAuth();
    const isAdmin = admin?.role === "admin";

    const [rejectionReason, setRejectionReason] = useState("");
    const [showRejectForm, setShowRejectForm] = useState(false);

    const [paymentForm, setPaymentForm] = useState({
        amount: "",
        paymentDate: new Date().toISOString().split("T")[0],
        paymentMode: "upi",
        transactionReference: "",
        notes: "",
    });

    const fetchInvoice = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(`/invoices/${id}`);
            setInvoice(response.data.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load invoice."
            );
        } finally {
            setLoading(false);
        }
    };
    const fetchPayments = async () => {
        const request = ++paymentRequest.current;
        setPaymentsLoading(true);
        setPaymentsError("");
        setLoadedPaymentsFor(null);
        setPayments([]);
        try {
            const response = await api.get(`/payments/invoice/${id}`);
            if (request !== paymentRequest.current) return;
            if (!Array.isArray(response.data?.data)) {
                throw new Error("Unexpected payment history response.");
            }
            setPayments(response.data.data);
            setLoadedPaymentsFor(id);
        } catch (error) {
            if (request !== paymentRequest.current) return;
            setPaymentsError(error.response?.data?.message || "Unable to load payment history.");
            console.error("Failed to fetch payments:", error);
        } finally {
            if (request === paymentRequest.current) setPaymentsLoading(false);
        }
    };

    useEffect(() => {
        setPrintSelection({ mode: "invoice", payment: null });
        fetchInvoice();
        fetchPayments();
        return () => { paymentRequest.current += 1; };
    }, [id]);

    useEffect(() => {
        const fetchCompanyProfile = async () => {
            try {
                const response = await api.get("/company-profile");
                setCompanyProfile(response.data.data || null);
            } catch (err) {
                console.error("Failed to fetch company profile:", err);
                setCompanyProfile(null);
            }
        };

        fetchCompanyProfile();
    }, []);

    const updateInvoiceStatus = async (action) => {
        const actionLabel = action === "issue" ? "issue" : "cancel";

        const confirmation = window.confirm(
            `Are you sure you want to ${actionLabel} this invoice?`
        );

        if (!confirmation) return;

        try {
            setUpdating(true);
            setError("");
            setSuccess("");

            const response = await api.patch(
                `/invoices/${id}/${action}`
            );

            setInvoice(response.data.data);
            setSuccess(
                response.data.message ||
                `Invoice ${actionLabel}d successfully.`
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                `Unable to ${actionLabel} invoice.`
            );
        } finally {
            setUpdating(false);
        }
    };
    const runApprovalAction = async (action, payload = {}) => {
    const messages = {
        submit: "Submit this invoice for approval?",
        approve: "Approve this invoice?",
        reject: "Reject this invoice?",
    };

    if (!window.confirm(messages[action])) return;

    try {
        setUpdating(true);
        setError("");
        setSuccess("");

        let response;

        if (action === "submit") {
            response = await api.patch(`/invoices/${id}/submit`);
        } else if (action === "approve") {
            response = await api.patch(`/invoices/${id}/approve`);
        } else if (action === "reject") {
            response = await api.patch(`/invoices/${id}/reject`, payload);
        }

        setInvoice(response.data.data);
        setShowRejectForm(false);
        setRejectionReason("");
        setSuccess(response.data.message || "Approval workflow updated.");
    } catch (err) {
        setError(
            err.response?.data?.message ||
            "Unable to update invoice approval."
        );
    } finally {
        setUpdating(false);
    }
};

const handleRejectApproval = (e) => {
    e.preventDefault();

    const reason = rejectionReason.trim();

    if (!reason || reason.length > 1000) {
        setError("Enter a rejection reason (maximum 1000 characters).");
        return;
    }

    runApprovalAction("reject", { reason });
};
    const handlePaymentSubmit = async (e) => {
        e.preventDefault();

        try {
            setPaymentLoading(true);
            setError("");
            setSuccess("");

            await api.post("/payments", {
                invoiceId: id,
                amount: Number(paymentForm.amount),
                paymentDate: new Date(
                    `${paymentForm.paymentDate}T00:00:00`
                ).toISOString(),
                paymentMode: paymentForm.paymentMode,
                transactionReference: paymentForm.transactionReference,
                notes: paymentForm.notes,
            });

            setSuccess("Payment recorded successfully.");
            setPaymentForm({
                amount: "",
                paymentDate: new Date().toISOString().split("T")[0],
                paymentMode: "upi",
                transactionReference: "",
                notes: "",
            });

            setShowPaymentForm(false);

            await fetchInvoice();
            await fetchPayments();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to record payment."
            );
        } finally {
            setPaymentLoading(false);
        }
    };

    // A body-level print portal keeps the document outside the admin layout.
    // Reset to invoice mode after printing or cancelling the print dialog.
    useEffect(() => {
        const resetPrint = () => setPrintSelection({ mode: "invoice", payment: null });
        window.addEventListener("afterprint", resetPrint);
        return () => window.removeEventListener("afterprint", resetPrint);
    }, []);

    const canPrintPayments = !paymentsLoading && !paymentsError && !paymentLoading &&
        loadedPaymentsFor === id && String(invoice?._id) === id;

    const handlePrint = (mode = "invoice", payment = null) => {
        if (!canPrintPayments) return;

        // Commit the selected printable document before opening the print dialog.
        flushSync(() => setPrintSelection({ mode, payment }));
        window.print();
    };

    if (loading) {
        return (
            <div className="invd-state">
                <RefreshCw size={22} className="invd-spin" />
                <span>Loading invoice...</span>
            </div>
        );
    }

    if (error && !invoice) {
        return (
            <div className="invd-state invd-error">
                <p>{error}</p>
                <button onClick={fetchInvoice}>Try Again</button>
            </div>
        );
    }

    if (!invoice) return null;

    const isDraft = invoice.status === "draft";
    const isIssued = invoice.status === "issued";
    const isCancelled = invoice.status === "cancelled";
    const approvalStatus = invoice.approvalStatus || "draft";

    const canSubmitForApproval =
        isDraft && ["draft", "rejected"].includes(approvalStatus);

    const isPendingApproval =
        isDraft && approvalStatus === "pending";

    const isApproved =
        isDraft && approvalStatus === "approved";

    const canCancel =
        isIssued && Number(invoice.paidAmount || 0) === 0;

    const renderInvoiceDocument = (printOnly) => (
            <article className="invd-document">

                <header className="invd-document-header">
                    <div className="invd-company">
                        {companyProfile?.logoUrl && (
                            <img
                                className="invd-company-logo"
                                src={companyProfile.logoUrl}
                                alt={`${companyProfile.businessName || "Company"} logo`}
                            />
                        )}
                        <h1>{companyProfile?.businessName || "—"}</h1>

                        <div className="invd-company-contact">
                            {companyProfile?.address && (
                                <span>{companyProfile.address}</span>
                            )}
                            {companyProfile?.contactNumber && (
                                <span>Phone: {companyProfile.contactNumber}</span>
                            )}
                            {companyProfile?.email && (
                                <span>Email: {companyProfile.email}</span>
                            )}
                            {companyProfile?.gstin && (
                                <span>GSTIN: {companyProfile.gstin}</span>
                            )}
                            {companyProfile?.website && (
                                <span>
                                    Website:{" "}
                                    <a
                                        href={
                                            /^https?:\/\//i.test(companyProfile.website)
                                                ? companyProfile.website
                                                : `https://${companyProfile.website}`
                                        }
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        {companyProfile.website}
                                    </a>
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="invd-document-title">
                        <span>BUSINESS DOCUMENT</span>
                        <h2>INVOICE</h2>
                        <strong>{invoice.invoiceNumber}</strong>

                        <span className={`invd-status invd-status-${invoice.status}`}>
                            {statusLabels[invoice.status] || invoice.status}
                        </span>

                        <span className="invd-invoice-type">
                            {invoiceTypeLabels[invoice.invoiceType] ||
                                invoice.invoiceType}
                        </span>
                    </div>
                </header>

                <div className="invd-divider" />

                {/* CUSTOMER AND INVOICE INFORMATION */}

                <section className="invd-info-grid">
                    <div className="invd-info-block">
                        <span className="invd-label">BILL TO</span>

                        <h3>{invoice.customerDetails?.name || "—"}</h3>

                        <p>{invoice.customerDetails?.address || "—"}</p>
                        <p>{invoice.customerDetails?.phone || "—"}</p>
                        <p>{invoice.customerDetails?.email || "—"}</p>
                    </div>

                    <div className="invd-info-right">
                        <div>
                            <span className="invd-label">INVOICE DATE</span>
                            <strong>{formatDate(invoice.issueDate)}</strong>
                        </div>

                        <div>
                            <span className="invd-label">DUE DATE</span>
                            <strong>{formatDate(invoice.dueDate)}</strong>
                        </div>

                        <div>
                            <span className="invd-label">PAYMENT STATUS</span>
                            <strong className={`invd-payment-status invd-payment-${invoice.paymentStatus}`}>
                                {paymentStatusLabels[invoice.paymentStatus] ||
                                    invoice.paymentStatus}
                            </strong>
                        </div>
                    </div>
                </section>

                {/* PROJECT INFORMATION */}

                <section className="invd-project-info">
                    <span className="invd-label">PROJECT INFORMATION</span>

                    <div className="invd-project-grid">
                        <div>
                            <span>Project Name</span>
                            <strong>
                                {invoice.projectDetails?.projectName || "—"}
                            </strong>
                        </div>

                        <div>
                            <span>Project Number</span>
                            <strong>
                                {invoice.projectDetails?.projectNumber || "—"}
                            </strong>
                        </div>

                        <div>
                            <span>Invoice Type</span>
                            <strong>
                                {invoiceTypeLabels[invoice.invoiceType] ||
                                    invoice.invoiceType}
                            </strong>
                        </div>

                        <div>
                            <span>Project Status</span>
                            <strong>
                                {invoice.clientProject?.status || "—"}
                            </strong>
                        </div>
                    </div>
                </section>

                {/* ITEMS TABLE */}

                <section className="invd-items-section">
                    <span className="invd-label">INVOICE DETAILS</span>

                    <table className="invd-items-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Description</th>
                                <th>Qty</th>
                                <th>Unit</th>
                                <th>Rate</th>
                                <th className="invd-text-right">Amount</th>
                            </tr>
                        </thead>

                        <tbody>
                            {invoice.items?.map((item, index) => (
                                <tr key={item._id || index}>
                                    <td>{index + 1}</td>
                                    <td className="invd-item-description">
                                        {item.description}
                                    </td>
                                    <td>{item.quantity}</td>
                                    <td>{item.unit}</td>
                                    <td>{currency(item.rate, invoice.currency)}</td>
                                    <td className="invd-text-right">
                                        {currency(item.amount, invoice.currency)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                {/* TOTALS */}

                <section className="invd-totals-section">
                    <div className="invd-totals">
                        <div>
                            <span>Subtotal</span>
                            <strong>{currency(invoice.subtotal, invoice.currency)}</strong>
                        </div>

                        <div>
                            <span>
                                Discount (
                                {invoice.discount?.type === "percentage"
                                    ? `${invoice.discount.value}%`
                                    : "Fixed"}
                                )
                            </span>
                            <strong>
                                - {currency(invoice.discount?.amount, invoice.currency)}
                            </strong>
                        </div>

                        <div>
                            <span>Taxable Amount</span>
                            <strong>{currency(invoice.taxableAmount, invoice.currency)}</strong>
                        </div>

                        <div>
                            <span>GST ({invoice.gst?.rate || 0}%)</span>
                            <strong>{currency(invoice.gst?.amount, invoice.currency)}</strong>
                        </div>

                        <div className="invd-grand-total">
                            <span>Grand Total</span>
                            <strong>{currency(invoice.grandTotal, invoice.currency)}</strong>
                        </div>

                        <div>
                            <span>Amount Paid</span>
                            <strong>{currency(invoice.paidAmount, invoice.currency)}</strong>
                        </div>

                        <div className="invd-balance">
                            <span>Balance Due</span>
                            <strong>{currency(invoice.balanceDue, invoice.currency)}</strong>
                        </div>
                    </div>
                </section>
                {/* PAYMENT HISTORY */}

                <section className="invd-payment-history">
                    <div className="invd-payment-history-header">
                        <div>
                            <span className="invd-label">PAYMENT RECORDS</span>
                            <h3>Payment History</h3>
                        </div>
                        <div className="invd-payment-history-actions">
                            {!paymentsLoading && !paymentsError && loadedPaymentsFor === id && <strong>{payments.length} Payments</strong>}
                            {!printOnly && (
                                <button type="button" className="invd-receipt-btn no-print"
                                    disabled={!canPrintPayments}
                                    onClick={() => handlePrint("statement")}>
                                    <Printer size={15} /> Print Statement
                                </button>
                            )}
                        </div>
                    </div>
                    {paymentsError ? (
                        <div className="invd-no-payments" role="alert">
                            {paymentsError}
                            {!printOnly && <button type="button" className="invd-receipt-btn no-print"
                                onClick={fetchPayments}>Retry</button>}
                        </div>
                    ) : paymentsLoading || loadedPaymentsFor !== id ? (
                        <p className="invd-no-payments" role="status">Loading payment history...</p>
                    ) : payments.length === 0 ? (
                        <p className="invd-no-payments">No payments recorded yet.</p>
                    ) : (
                        <>
                            <PaymentHistoryTable payments={payments} currencyCode={invoice.currency}
                                onPrintReceipt={printOnly ? null : (payment) => handlePrint("receipt", payment)} />
                            <div className="invd-payment-history-total">
                                <span>Total of listed payments</span>
                                <strong>{currency(payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0), invoice.currency)}</strong>
                            </div>
                        </>
                    )}
                </section>

                {/* AMOUNT IN WORDS */}

                <section className="invd-amount-words">
                    <span className="invd-label">TOTAL INVOICE AMOUNT</span>

                    <strong>{currency(invoice.grandTotal, invoice.currency)}</strong>

                    <p>
                        Amount in words:{" "}
                        {numberToIndianWords(invoice.grandTotal)}
                    </p>
                </section>

                {/* UPI PAYMENT DETAILS */}

                {companyProfile?.paymentDetails?.isEnabled &&
                    (companyProfile.paymentDetails.upiId ||
                        companyProfile.paymentDetails.qrCodeUrl) && (
                        <section className="invd-payment-section">
                            <span className="invd-label">PAYMENT DETAILS</span>

                            <div className="invd-payment-content">
                                <div className="invd-payment-info">
                                    <h3>Pay via UPI</h3>

                                    {companyProfile.paymentDetails.upiId && (
                                        <div className="invd-upi-id">
                                            <span>UPI ID</span>
                                            <strong>
                                                {companyProfile.paymentDetails.upiId}
                                            </strong>
                                        </div>
                                    )}

                                    <p>
                                        {companyProfile.paymentDetails.qrCodeUrl
                                            ? "Scan the QR code using any UPI application to make your payment."
                                            : "Use the UPI ID above to make your payment."}
                                    </p>
                                </div>

                                {companyProfile.paymentDetails.qrCodeUrl && (
                                    <div className="invd-payment-qr">
                                        <img
                                            src={companyProfile.paymentDetails.qrCodeUrl}
                                            alt="UPI Payment QR Code"
                                        />
                                        <span>SCAN TO PAY</span>
                                    </div>
                                )}
                            </div>
                        </section>
                    )}

                {/* NOTES */}

                {invoice.notes && (
                    <section className="invd-notes-section">
                        <span className="invd-label">NOTES</span>
                        <p>{invoice.notes}</p>
                    </section>
                )}

                {/* TERMS */}

                <section className="invd-terms-section">
                    <span className="invd-label">TERMS & CONDITIONS</span>

                    <p>
                        {invoice.termsAndConditions ||
                            "Terms and conditions will be shared separately."}
                    </p>
                </section>

                {/* SIGNATURE */}

                <section className="invd-signature-section">
                    <div>
                        <span>For {companyProfile?.businessName || "—"}</span>
                        <div className="invd-signature-line" />
                        <strong>Authorized Signatory</strong>
                    </div>
                </section>

                <footer className="invd-document-footer">
                    <strong>{companyProfile?.businessName || "—"}</strong>
                    <span>Thank you for your business.</span>
                </footer>

            </article>
    );

    const printDocument = printSelection.mode === "invoice"
        ? renderInvoiceDocument(true)
        : <PaymentPrintDocument invoice={invoice} companyProfile={companyProfile}
            payments={payments} payment={printSelection.mode === "receipt" ? printSelection.payment : null} />;

    return (
        <div className="invoice-details-page">
            {String(invoice._id) === id && createPortal(
                <div className="invd-print-output" aria-hidden="true">{printDocument}</div>,
                document.body
            )}

            {/* PAGE HEADER */}

            <div className="invd-page-header no-print">
                <button
                    className="invd-back-btn"
                    onClick={() =>
                        navigate("/api/admin/dashboard/invoices")
                    }
                >
                    <ArrowLeft size={17} />
                    Back to Invoices
                </button>

                <button
                    className="invd-print-btn"
                    onClick={() => handlePrint("invoice")}
                    disabled={!canPrintPayments}
                >
                    <Printer size={17} />
                    Print / Save PDF
                </button>
            </div>

            {error && (
                <div className="invd-alert invd-alert-error no-print">
                    {error}
                </div>
            )}

            {success && (
                <div className="invd-alert invd-alert-success no-print">
                    {success}
                </div>
            )}

            {/* INVOICE DOCUMENT */}

            {renderInvoiceDocument(false)}

            {/* INVOICE MANAGEMENT */}

            <section className="invd-management no-print">
                <div>
                    <h3>Invoice Management</h3>

                    <p>
                        Invoice Status: <strong>{statusLabels[invoice.status]}</strong>
                    </p>

                    <p>
                        Approval Status: <strong>{approvalStatus.toUpperCase()}</strong>
                    </p>

                    {invoice.rejectionReason && approvalStatus === "rejected" && (
                        <p>
                            Rejection Reason: {invoice.rejectionReason}
                        </p>
                    )}
                </div>

                <div className="invd-management-actions">

                    {canSubmitForApproval && (
                        <button
                            type="button"
                            disabled={updating}
                            onClick={() => runApprovalAction("submit")}
                        >
                            <Send size={16} />
                            {approvalStatus === "rejected"
                                ? "Resubmit for Approval"
                                : "Submit for Approval"}
                        </button>
                    )}

                    {isPendingApproval && (
                        isAdmin ? (
                            <>
                                <button
                                    type="button"
                                    disabled={updating}
                                    onClick={() => runApprovalAction("approve")}
                                >
                                    <ShieldCheck size={16} />
                                    Approve Invoice
                                </button>

                                <button
                                    type="button"
                                    disabled={updating}
                                    onClick={() => setShowRejectForm(true)}
                                >
                                    <XCircle size={16} />
                                    Reject Invoice
                                </button>
                            </>
                        ) : (
                            <span>
                                <Clock size={16} /> Awaiting admin approval
                            </span>
                        )
                    )}

                    {isApproved && (
                        <button
                            type="button"
                            disabled={updating}
                            className="invd-action-issue"
                            onClick={() => updateInvoiceStatus("issue")}
                        >
                            <CheckCircle size={16} />
                            Issue Invoice
                        </button>
                    )}

                    {canCancel && (
                        <button
                            type="button"
                            className="invd-action-cancel"
                            disabled={updating}
                            onClick={() => updateInvoiceStatus("cancel")}
                        >
                            <XCircle size={16} />
                            Cancel Invoice
                        </button>
                    )}
                    {isCancelled && (
                        <p className="invd-cancelled-message">
                            This invoice has been cancelled.
                        </p>
                    )}

                    {isIssued && Number(invoice.balanceDue) > 0 && (
                        <button
                            type="button"
                            className="invoice-action-btn"
                            onClick={() => setShowPaymentForm(true)}
                        >
                            <IndianRupee size={16} />
                            Record Payment
                        </button>
                    )}

                </div>

                {showRejectForm && isAdmin && isPendingApproval && (
                    <form onSubmit={handleRejectApproval}>
                        <label>Reason for rejection</label>

                        <textarea
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            maxLength={1000}
                            required
                            rows={3}
                        />

                        <button type="button" onClick={() => setShowRejectForm(false)}>
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={updating || !rejectionReason.trim()}
                        >
                            Confirm Rejection
                        </button>
                    </form>
                )}

                {Array.isArray(invoice.approvalHistory) &&
                    invoice.approvalHistory.length > 0 && (
                        <div className="invd-approval-history">
                            <h4>Approval History</h4>

                            {invoice.approvalHistory.map((entry, index) => (
                                <div key={entry._id || index}>
                                    <strong>
                                        {entry.action.replaceAll("_", " ").toUpperCase()}
                                    </strong>

                                    <span>{formatDate(entry.performedAt)}</span>

                                    <small>Version {entry.version}</small>

                                    {entry.reason && <p>{entry.reason}</p>}
                                </div>
                            ))}
                        </div>
                    )}
            </section>
            {/* RECORD PAYMENT MODAL */}

            {showPaymentForm && (
                <div className="invd-payment-overlay no-print">
                    <div className="invd-payment-modal">
                        <div className="invd-payment-header">
                            <div>
                                <h3>Record Payment</h3>
                                <p>
                                    Outstanding: {currency(invoice.balanceDue, invoice.currency)}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowPaymentForm(false)}
                                disabled={paymentLoading}
                                aria-label="Close payment form"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handlePaymentSubmit}>
                            <div className="invd-payment-field">
                                <label>Payment Amount *</label>
                                <input
                                    type="number"
                                    min="0.01"
                                    max={invoice.balanceDue}
                                    step="0.01"
                                    value={paymentForm.amount}
                                    onChange={(e) =>
                                        setPaymentForm({
                                            ...paymentForm,
                                            amount: e.target.value,
                                        })
                                    }
                                    placeholder="Enter amount"
                                    required
                                />
                            </div>

                            <div className="invd-payment-field">
                                <label>Payment Date *</label>
                                <input
                                    type="date"
                                    value={paymentForm.paymentDate}
                                    onChange={(e) =>
                                        setPaymentForm({
                                            ...paymentForm,
                                            paymentDate: e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>

                            <div className="invd-payment-field">
                                <label>Payment Mode *</label>
                                <select
                                    value={paymentForm.paymentMode}
                                    onChange={(e) =>
                                        setPaymentForm({
                                            ...paymentForm,
                                            paymentMode: e.target.value,
                                        })
                                    }
                                    required
                                >
                                    <option value="upi">UPI</option>
                                    <option value="cash">Cash</option>
                                    <option value="bank-transfer">Bank Transfer</option>
                                    <option value="cheque">Cheque</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>

                            <div className="invd-payment-field">
                                <label>Transaction Reference</label>
                                <input
                                    type="text"
                                    value={paymentForm.transactionReference}
                                    onChange={(e) =>
                                        setPaymentForm({
                                            ...paymentForm,
                                            transactionReference: e.target.value,
                                        })
                                    }
                                    placeholder="Transaction ID / Cheque number"
                                />
                            </div>

                            <div className="invd-payment-field">
                                <label>Notes</label>
                                <textarea
                                    value={paymentForm.notes}
                                    onChange={(e) =>
                                        setPaymentForm({
                                            ...paymentForm,
                                            notes: e.target.value,
                                        })
                                    }
                                    placeholder="Optional payment notes"
                                    rows={3}
                                />
                            </div>

                            <div className="invd-payment-actions">
                                <button
                                    type="button"
                                    onClick={() => setShowPaymentForm(false)}
                                    disabled={paymentLoading}
                                >
                                    Close
                                </button>

                                <button
                                    type="submit"
                                    disabled={paymentLoading}
                                >
                                    <IndianRupee size={16} />
                                    {paymentLoading ? "Recording..." : "Save Payment"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}

export default InvoiceDetails;
