
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { numberToIndianWords } from "../../../utils/numberToIndianWords";
import {
    ArrowLeft,
    Printer,
    RefreshCw,
    CheckCircle,
    XCircle,
    Send,
    ShieldCheck,
    Clock,
    AlertCircle,
} from "lucide-react";
import api from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";
import "./QuotationDetails.css";

const currency = (value, currencyCode = "INR") => {
    const supportedCurrency = /^[A-Z]{3}$/.test(currencyCode || "")
        ? currencyCode
        : "INR";

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: supportedCurrency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value || 0);
};

const getWebsiteUrl = (website) => {
    if (!website) return "";
    return /^https?:\/\//i.test(website) ? website : `https://${website}`;
};

const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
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

function QuotationDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { admin } = useAuth();
    const isAdmin = admin?.role === "admin";

    const [quotation, setQuotation] = useState(null);
    const [companyProfile, setCompanyProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [rejectionReason, setRejectionReason] = useState("");
    const [showRejectForm, setShowRejectForm] = useState(false);

    const fetchQuotation = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(`/quotations/${id}`);
            setQuotation(response.data.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load quotation."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuotation();
    }, [id]);

    useEffect(() => {
        const fetchCompanyProfile = async () => {
            try {
                const response = await api.get("/company-profile");
                setCompanyProfile(response.data?.data || null);
            } catch (err) {
                console.error("Failed to fetch company profile:", err);
                setCompanyProfile(null);
            }
        };

        fetchCompanyProfile();
    }, []);

    const updateStatus = async (status) => {
        const confirmation = window.confirm(
            `Are you sure you want to mark this quotation as ${status}?`
        );

        if (!confirmation) return;

        try {
            setUpdating(true);
            setError("");
            setSuccess("");

            const response = await api.patch(
                `/quotations/${id}/status`,
                { status }
            );

            setQuotation(response.data.data);
            setSuccess(
                `Quotation status updated to ${statusLabels[status]}.`
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update quotation status."
            );
        } finally {
            setUpdating(false);
        }
    };

    const runApprovalAction = async (action, payload = {}) => {
        const messages = {
            submit: "Submit this quotation for admin approval?",
            approve: "Approve this quotation?",
        };

        if (messages[action] && !window.confirm(messages[action])) return;

        try {
            setUpdating(true);
            setError("");
            setSuccess("");

            let response;
            if (action === "submit") {
                response = await api.post(`/quotations/${id}/submit-approval`);
            } else if (action === "approve") {
                response = await api.patch(`/quotations/${id}/approve`);
            } else if (action === "reject") {
                response = await api.patch(`/quotations/${id}/reject`, payload);
            }

            setQuotation(response.data.data);
            setShowRejectForm(false);
            setRejectionReason("");
            setSuccess(response.data.message || "Approval workflow updated successfully.");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to update approval workflow.");
        } finally {
            setUpdating(false);
        }
    };

    const handleRejectApproval = (event) => {
        event.preventDefault();
        const reason = rejectionReason.trim();
        if (!reason) {
            setError("Please enter a rejection reason.");
            return;
        }
        if (reason.length > 1000) {
            setError("Rejection reason cannot exceed 1000 characters.");
            return;
        }
        runApprovalAction("reject", { reason });
    };

    const handlePrint = () => {
        window.print();
    };

    if (loading) {
        return (
            <div className="qd-state">
                <RefreshCw size={22} className="qd-spin" />
                <span>Loading quotation...</span>
            </div>
        );
    }

    if (error && !quotation) {
        return (
            <div className="qd-state qd-error">
                <p>{error}</p>
                <button onClick={fetchQuotation}>Try Again</button>
            </div>
        );
    }

    if (!quotation) return null;

    const isDraft = quotation.status === "draft";
    const isSent = quotation.status === "sent";
    const approvalStatus = quotation.approvalStatus || "draft";
    const canSubmitForApproval = isDraft && ["draft", "rejected"].includes(approvalStatus);
    const isPendingApproval = isDraft && approvalStatus === "pending";
    const isApproved = approvalStatus === "approved";
    const isFinal = ["accepted", "rejected", "expired"].includes(
        quotation.status
    );
    const businessName = companyProfile?.businessName?.trim() || "Business Name";
    const websiteUrl = getWebsiteUrl(companyProfile?.website?.trim());
    const paymentDetails = companyProfile?.paymentDetails;
    const showPaymentDetails = Boolean(
        paymentDetails?.isEnabled &&
        (paymentDetails?.upiId || paymentDetails?.qrCodeUrl)
    );
    const formatAmount = (value) => currency(value, quotation.currency || "INR");

    return (
        <div className="quotation-details-page">

            {/* PAGE HEADER - HIDDEN IN PRINT */}

            <div className="qd-page-header no-print">
                <button
                    className="qd-back-btn"
                    onClick={() =>
                        navigate("/api/admin/dashboard/quotations")
                    }
                >
                    <ArrowLeft size={17} />
                    Back to Quotations
                </button>

                <div className="qd-header-actions">
                    <button
                        className="qd-print-btn"
                        onClick={handlePrint}
                    >
                        <Printer size={17} />
                        Print / Save PDF
                    </button>
                </div>
            </div>

            {error && (
                <div className="qd-alert qd-alert-error no-print">
                    {error}
                </div>
            )}

            {success && (
                <div className="qd-alert qd-alert-success no-print">
                    {success}
                </div>
            )}

            {/* QUOTATION DOCUMENT */}

            <article className="qd-document">

                <header className="qd-document-header">
                    <div className="qd-company">
                        {companyProfile?.logoUrl ? (
                            <img
                                className="qd-company-logo"
                                src={companyProfile.logoUrl}
                                alt={`${businessName} logo`}
                            />
                        ) : (
                            <h1>{businessName}</h1>
                        )}
                        <div className="qd-company-contact">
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
                            {websiteUrl && (
                                <span>
                                    Website: <a href={websiteUrl} target="_blank" rel="noopener noreferrer">{companyProfile.website}</a>
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="qd-document-title">
                        <span>BUSINESS DOCUMENT</span>
                        <h2>QUOTATION</h2>
                        <strong>{quotation.quotationNumber}</strong>
                        <span className={`qd-status qd-status-${quotation.status}`}>
                            {statusLabels[quotation.status] || quotation.status}
                        </span>
                    </div>
                </header>

                <div className="qd-document-divider" />

                {/* CUSTOMER AND QUOTATION INFORMATION */}

                <section className="qd-info-grid">
                    <div className="qd-info-block">
                        <span className="qd-label">QUOTATION PREPARED FOR</span>
                        <h3>{quotation.customerDetails?.name || "—"}</h3>
                        <p>{quotation.customerDetails?.address || "—"}</p>
                        <p>{quotation.customerDetails?.phone || "—"}</p>
                        <p>{quotation.customerDetails?.email || "—"}</p>
                    </div>

                    <div className="qd-info-block qd-info-right">
                        <div>
                            <span className="qd-label">QUOTATION DATE</span>
                            <strong>{formatDate(quotation.createdAt)}</strong>
                        </div>
                        <div>
                            <span className="qd-label">VALID UNTIL</span>
                            <strong>{formatDate(quotation.validUntil)}</strong>
                        </div>
                        <div>
                            <span className="qd-label">CURRENCY</span>
                            <strong>{quotation.currency || "INR"}</strong>
                        </div>
                    </div>
                </section>

                {/* PROJECT INFORMATION */}

                <section className="qd-project-info">
                    <span className="qd-label">PROJECT INFORMATION</span>

                    <div className="qd-project-grid">
                        <div>
                            <span>Project Type</span>
                            <strong>{quotation.projectDetails?.projectType || "—"}</strong>
                        </div>
                        <div>
                            <span>Service</span>
                            <strong>{quotation.projectDetails?.service || "—"}</strong>
                        </div>
                        <div>
                            <span>Property Type</span>
                            <strong>{quotation.projectDetails?.propertyType || "—"}</strong>
                        </div>
                        <div>
                            <span>Location</span>
                            <strong>{quotation.projectDetails?.location || "—"}</strong>
                        </div>
                        <div>
                            <span>Area</span>
                            <strong>
                                {quotation.projectDetails?.areaSqFt
                                    ? `${quotation.projectDetails.areaSqFt} sq.ft.`
                                    : "—"}
                            </strong>
                        </div>
                    </div>

                    {quotation.projectDetails?.description && (
                        <p className="qd-project-description">
                            {quotation.projectDetails.description}
                        </p>
                    )}
                </section>

                {/* ITEM TABLE */}

                <section className="qd-items-section">
                    <span className="qd-label">SCOPE OF WORK & PRICING</span>

                    <table className="qd-items-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Description</th>
                                <th>Qty</th>
                                <th>Unit</th>
                                <th>Rate</th>
                                <th className="qd-text-right">Amount</th>
                            </tr>
                        </thead>

                        <tbody>
                            {quotation.items?.map((item, index) => (
                                <tr key={item._id || index}>
                                    <td>{index + 1}</td>
                                    <td className="qd-item-description">
                                        {item.description}
                                    </td>
                                    <td>{item.quantity}</td>
                                    <td>{item.unit}</td>
                                    <td>{formatAmount(item.rate)}</td>
                                    <td className="qd-text-right">
                                        {formatAmount(item.amount)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                {/* TOTALS */}

                <section className="qd-totals-section">
                    <div className="qd-totals">
                        <div>
                            <span>Subtotal</span>
                            <strong>{formatAmount(quotation.subtotal)}</strong>
                        </div>

                        <div>
                            <span>
                                Discount (
                                {quotation.discount?.type === "percentage"
                                    ? `${quotation.discount.value}%`
                                    : "Fixed"}
                                )
                            </span>
                            <strong>
                                - {formatAmount(quotation.discount?.amount)}
                            </strong>
                        </div>

                        <div>
                            <span>Taxable Amount</span>
                            <strong>{formatAmount(quotation.taxableAmount)}</strong>
                        </div>

                        <div>
                            <span>GST ({quotation.gst?.rate || 0}%)</span>
                            <strong>{formatAmount(quotation.gst?.amount)}</strong>
                        </div>

                        <div className="qd-grand-total">
                            <span>Grand Total</span>
                            <strong>{formatAmount(quotation.grandTotal)}</strong>
                        </div>
                    </div>
                </section>

                {/* AMOUNT IN WORDS */}

                <section className="qd-amount-words">
                    <span className="qd-label">TOTAL AMOUNT PAYABLE</span>
                    <strong>{formatAmount(quotation.grandTotal)}</strong>
                    <p>
                        Amount in words:{" "}
                        {numberToIndianWords(quotation.grandTotal)}
                    </p>
                </section>

                {/* DYNAMIC UPI PAYMENT DETAILS */}

                {showPaymentDetails && (
                    <section className="qd-payment-section">
                        <span className="qd-label">PAYMENT DETAILS</span>

                        <div className="qd-payment-content">
                            <div className="qd-payment-info">
                                <h3>Pay via UPI</h3>

                                {paymentDetails.upiId && (
                                    <div className="qd-upi-id">
                                        <span>UPI ID</span>
                                        <strong>{paymentDetails.upiId}</strong>
                                    </div>
                                )}

                                {paymentDetails.qrCodeUrl && (
                                    <p>Scan the QR code using any UPI application to make your payment.</p>
                                )}
                            </div>

                            {paymentDetails.qrCodeUrl && (
                                <div className="qd-payment-qr">
                                    <img
                                        src={paymentDetails.qrCodeUrl}
                                        alt="UPI Payment QR Code"
                                    />
                                    <span>SCAN TO PAY</span>
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* TERMS */}

                <section className="qd-terms-section">
                    <span className="qd-label">TERMS & CONDITIONS</span>
                    <p>
                        {quotation.termsAndConditions ||
                            "Terms and conditions will be shared separately."}
                    </p>
                </section>

                {/* SIGNATURE */}

                <section className="qd-signature-section">
                    <div>
                        <span>For {businessName}.</span>
                        <div className="qd-signature-line" />
                        <strong>Authorized Signatory</strong>
                    </div>
                </section>

                <footer className="qd-document-footer">
                    <strong>{businessName}.</strong>
                    <span>Thank you for considering our services.</span>
                </footer>
            </article>

            {/* STATUS ACTIONS - HIDDEN IN PRINT */}

            <section className="qd-management no-print">
                <div className="qd-management-summary">
                    <h3>Quotation Management</h3>
                    <p>
                        Quotation status:{" "}
                        <strong>{statusLabels[quotation.status] || quotation.status}</strong>
                    </p>
                    <p>
                        Approval status:{" "}
                        <strong className={`qd-approval-text qd-approval-${approvalStatus}`}>
                            {approvalStatus.charAt(0).toUpperCase() + approvalStatus.slice(1)}
                        </strong>
                    </p>
                    {quotation.rejectionReason && approvalStatus === "rejected" && (
                        <p className="qd-rejection-note">
                            Rejection reason: {quotation.rejectionReason}
                        </p>
                    )}
                </div>

                <div className="qd-management-actions">
                    {canSubmitForApproval && (
                        <button
                            className="qd-action-submit-approval"
                            disabled={updating}
                            onClick={() => runApprovalAction("submit")}
                        >
                            <Send size={16} />
                            {updating ? "Submitting..." : approvalStatus === "rejected" ? "Resubmit for Approval" : "Submit for Approval"}
                        </button>
                    )}

                    {isPendingApproval && (
                        <>
                            {isAdmin ? (
                                <>
                                    <button
                                        className="qd-action-approve"
                                        disabled={updating}
                                        onClick={() => runApprovalAction("approve")}
                                    >
                                        <ShieldCheck size={16} />
                                        {updating ? "Processing..." : "Approve"}
                                    </button>
                                    <button
                                        className="qd-action-reject"
                                        disabled={updating}
                                        onClick={() => setShowRejectForm((value) => !value)}
                                    >
                                        <XCircle size={16} />
                                        Reject Approval
                                    </button>
                                </>
                            ) : (
                                <span className="qd-pending-message">
                                    <Clock size={16} /> Awaiting admin approval
                                </span>
                            )}
                        </>
                    )}

                    {isApproved && isDraft && (
                        <button
                            className="qd-action-send"
                            disabled={updating}
                            onClick={() => updateStatus("sent")}
                        >
                            <Send size={16} />
                            {updating ? "Updating..." : "Mark as Sent"}
                        </button>
                    )}

                    {isSent && (
                        <>
                            <button
                                className="qd-action-accept"
                                disabled={updating}
                                onClick={() => updateStatus("accepted")}
                            >
                                <CheckCircle size={16} />
                                Accept
                            </button>

                            <button
                                className="qd-action-reject"
                                disabled={updating}
                                onClick={() => updateStatus("rejected")}
                            >
                                <XCircle size={16} />
                                Reject
                            </button>
                        </>
                    )}

                    {isFinal && (
                        <span className="qd-final-message">
                            <CheckCircle size={16} />
                            This quotation has reached a final status.
                        </span>
                    )}
                </div>

                {showRejectForm && isAdmin && isPendingApproval && (
                    <form className="qd-rejection-form" onSubmit={handleRejectApproval}>
                        <label htmlFor="qd-rejection-reason">Reason for rejection</label>
                        <textarea
                            id="qd-rejection-reason"
                            value={rejectionReason}
                            onChange={(event) => setRejectionReason(event.target.value)}
                            maxLength={1000}
                            rows={3}
                            placeholder="Explain why this quotation is being rejected..."
                            required
                        />
                        <div className="qd-rejection-form-actions">
                            <button type="button" className="qd-cancel-reject" onClick={() => setShowRejectForm(false)} disabled={updating}>
                                Cancel
                            </button>
                            <button type="submit" className="qd-action-reject" disabled={updating || !rejectionReason.trim()}>
                                {updating ? "Submitting..." : "Confirm Rejection"}
                            </button>
                        </div>
                    </form>
                )}

                {Array.isArray(quotation.approvalHistory) && quotation.approvalHistory.length > 0 && (
                    <div className="qd-approval-history">
                        <h4><Clock size={16} /> Approval History</h4>
                        <div className="qd-approval-history-list">
                            {quotation.approvalHistory.map((entry, index) => (
                                <div className="qd-approval-history-item" key={`${entry._id || entry.performedAt || index}`}>
                                    <strong>{entry.action?.replaceAll("_", " ").replace(/^\w/, (char) => char.toUpperCase()) || "Updated"}</strong>
                                    <span>{formatDate(entry.performedAt)}</span>
                                    <small>Version {entry.version || quotation.version || 1}</small>
                                    {entry.reason && <p>{entry.reason}</p>}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </section>

        </div>
    );
}

export default QuotationDetails;
