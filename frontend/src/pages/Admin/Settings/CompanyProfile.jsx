import { useEffect, useRef, useState } from "react";
import api from "../../../services/api";
import "./CompanyProfile.css";

const initialForm = {
    businessName: "",
    logoUrl: "",
    address: "",
    gstin: "",
    contactNumber: "",
    email: "",
    website: "",
    bankDetails: {
        accountHolderName: "",
        bankName: "",
        accountNumber: "",
        ifscCode: "",
        branch: "",
    },
    paymentDetails: {
        upiId: "",
        qrCodeUrl: "",
        qrCodePublicId: "",
        isEnabled: true,
    },
};

function CompanyProfile() {
    const [form, setForm] = useState(initialForm);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingQR, setUploadingQR] = useState(false);
    const [removingQR, setRemovingQR] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const qrInputRef = useRef(null);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await api.get("/company-profile");
            const profile = response.data.data || {};

            setForm({
                ...initialForm,
                ...profile,
                bankDetails: {
                    ...initialForm.bankDetails,
                    ...(profile.bankDetails || {}),
                },
                paymentDetails: {
                    ...initialForm.paymentDetails,
                    ...(profile.paymentDetails || {}),
                },
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load company profile."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setMessage("");
        setError("");

        try {
            const response = await api.put("/company-profile", {
                ...form,
                paymentDetails: {
                    upiId: form.paymentDetails.upiId,
                    isEnabled: form.paymentDetails.isEnabled,
                },
            });

            const profile = response.data.data;

            setForm((prev) => ({
                ...prev,
                ...profile,
                bankDetails: {
                    ...prev.bankDetails,
                    ...(profile.bankDetails || {}),
                },
                paymentDetails: {
                    ...prev.paymentDetails,
                    ...(profile.paymentDetails || {}),
                },
            }));

            setMessage("Company profile updated successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update company profile."
            );
        } finally {
            setSaving(false);
        }
    };

    const handlePaymentChange = (e) => {
        const { name, value, checked, type } = e.target;

        setForm((prev) => ({
            ...prev,
            paymentDetails: {
                ...prev.paymentDetails,
                [name]: type === "checkbox" ? checked : value,
            },
        }));
    };

    const handleQRUpload = async (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        setMessage("");
        setError("");

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Only JPG, PNG and WebP images are allowed.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("QR image size must be less than 5 MB.");
            e.target.value = "";
            return;
        }

        const formData = new FormData();
        formData.append("qrCode", file);

        setUploadingQR(true);

        try {
            const response = await api.post(
                "/company-profile/payment-qr",
                formData
            );

            const profile = response.data.data;

            setForm((prev) => ({
                ...prev,
                paymentDetails: {
                    ...prev.paymentDetails,
                    ...(profile.paymentDetails || {}),
                },
            }));

            setMessage("Payment QR code uploaded successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to upload QR code."
            );
        } finally {
            setUploadingQR(false);

            if (qrInputRef.current) {
                qrInputRef.current.value = "";
            }
        }
    };

    const handleRemoveQR = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to remove this QR code?"
        );

        if (!confirmed) return;

        setRemovingQR(true);
        setMessage("");
        setError("");

        try {
            const response = await api.post(
                "/company-profile/payment-qr",
                formData,
                {
                    headers: {
                        "Content-Type": undefined,
                    },
                }
            );

            const profile = response.data.data;

            setForm((prev) => ({
                ...prev,
                paymentDetails: {
                    ...prev.paymentDetails,
                    ...(profile.paymentDetails || {}),
                },
            }));

            setMessage("Payment QR code removed successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to remove QR code."
            );
        } finally {
            setRemovingQR(false);
        }
    };

    if (loading) {
        return (
            <div className="company-profile-loading">
                Loading company profile...
            </div>
        );
    }

    const paymentDetails = form.paymentDetails;

    return (
        <div className="company-profile-page">
            <div className="company-profile-header">
                <div>
                    <h1>Company Profile</h1>
                    <p>
                        Manage your business information and quotation details.
                    </p>
                </div>

                <button
                    type="submit"
                    form="company-profile-form"
                    disabled={saving}
                >
                    {saving ? "Saving..." : "Save Changes"}
                </button>
            </div>

            {message && (
                <div className="profile-message success">
                    {message}
                </div>
            )}

            {error && (
                <div className="profile-message error">
                    {error}
                </div>
            )}

            <form
                id="company-profile-form"
                onSubmit={handleSubmit}
            >
                {/* BUSINESS INFORMATION */}
                <section className="profile-section">
                    <div className="profile-section-heading">
                        <h2>Business Information</h2>
                        <p>Basic details of your company.</p>
                    </div>

                    <div className="profile-form-grid">
                        <div className="profile-field">
                            <label>Business Name</label>
                            <input
                                name="businessName"
                                value={form.businessName || ""}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="profile-field">
                            <label>Logo URL</label>
                            <input
                                name="logoUrl"
                                value={form.logoUrl || ""}
                                onChange={handleChange}
                                placeholder="https://example.com/logo.png"
                            />
                        </div>

                        <div className="profile-field full-width">
                            <label>Business Address</label>
                            <textarea
                                name="address"
                                value={form.address || ""}
                                onChange={handleChange}
                                rows="3"
                            />
                        </div>

                        <div className="profile-field">
                            <label>GSTIN</label>
                            <input
                                name="gstin"
                                value={form.gstin || ""}
                                onChange={handleChange}
                            />
                        </div>
                    </div>
                </section>

                {/* CONTACT INFORMATION */}
                <section className="profile-section">
                    <div className="profile-section-heading">
                        <h2>Contact Information</h2>
                        <p>Business contact details.</p>
                    </div>

                    <div className="profile-form-grid">
                        <div className="profile-field">
                            <label>Contact Number</label>
                            <input
                                name="contactNumber"
                                value={form.contactNumber || ""}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="profile-field">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={form.email || ""}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="profile-field full-width">
                            <label>Website</label>
                            <input
                                name="website"
                                value={form.website || ""}
                                onChange={handleChange}
                            />
                        </div>
                    </div>
                </section>

                {/* UPI PAYMENT SETTINGS */}
                <section className="profile-section">
                    <div className="profile-section-heading">
                        <h2>UPI Payment Settings</h2>
                        <p>
                            Configure the UPI ID and QR code displayed on
                            quotations and invoices.
                        </p>
                    </div>

                    <div className="payment-settings-content">
                        <div className="profile-field">
                            <label htmlFor="upiId">UPI ID</label>

                            <input
                                id="upiId"
                                name="upiId"
                                value={paymentDetails.upiId || ""}
                                onChange={handlePaymentChange}
                                placeholder="yourname@upi"
                            />

                            <small>
                                Customers can use this UPI ID to make payments.
                            </small>
                        </div>

                        <div className="payment-qr-card">
                            <div className="payment-qr-info">
                                <h3>Payment QR Code</h3>
                                <p>
                                    Upload your business UPI QR code.
                                    Supported formats: JPG, PNG and WebP.
                                    Maximum size: 5 MB.
                                </p>
                            </div>

                            {paymentDetails.qrCodeUrl ? (
                                <div className="payment-qr-preview">
                                    <img
                                        src={paymentDetails.qrCodeUrl}
                                        alt="Business UPI QR Code"
                                    />

                                    <div className="payment-qr-actions">
                                        <button
                                            type="button"
                                            className="qr-replace-btn"
                                            onClick={() =>
                                                qrInputRef.current?.click()
                                            }
                                            disabled={uploadingQR}
                                        >
                                            {uploadingQR
                                                ? "Uploading..."
                                                : "Replace QR"}
                                        </button>

                                        <button
                                            type="button"
                                            className="qr-remove-btn"
                                            onClick={handleRemoveQR}
                                            disabled={removingQR || uploadingQR}
                                        >
                                            {removingQR
                                                ? "Removing..."
                                                : "Remove QR"}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="payment-qr-upload">
                                    <div className="qr-upload-icon">
                                        QR
                                    </div>

                                    <h4>No QR code uploaded</h4>

                                    <p>
                                        Upload your UPI QR code to display it
                                        on payment documents.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            qrInputRef.current?.click()
                                        }
                                        disabled={uploadingQR}
                                    >
                                        {uploadingQR
                                            ? "Uploading..."
                                            : "Upload QR Code"}
                                    </button>
                                </div>
                            )}

                            <input
                                ref={qrInputRef}
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={handleQRUpload}
                                hidden
                            />
                        </div>

                        <div className="payment-enable-row">
                            <div>
                                <h3>Display Payment Details</h3>
                                <p>
                                    Control whether UPI details appear on
                                    quotations and invoices.
                                </p>
                            </div>

                            <label className="payment-toggle">
                                <input
                                    type="checkbox"
                                    name="isEnabled"
                                    checked={paymentDetails.isEnabled ?? true}
                                    onChange={handlePaymentChange}
                                />
                                <span className="payment-toggle-slider" />
                            </label>
                        </div>

                        <div className="payment-status">
                            <span
                                className={
                                    paymentDetails.isEnabled
                                        ? "payment-status-dot active"
                                        : "payment-status-dot inactive"
                                }
                            />

                            {paymentDetails.isEnabled
                                ? "Payment details enabled"
                                : "Payment details disabled"}
                        </div>
                    </div>
                </section>
            </form>
        </div>
    );
}

export default CompanyProfile;