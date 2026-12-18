
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Plus,
    Trash2,
    Search,
    UserRound,
    FileText,
    Save,
} from "lucide-react";
import api from "../../../services/api";
import "./CreateQuotation.css";

const initialItem = {
    description: "",
    quantity: 1,
    unit: "Nos",
    rate: 0,
};

const currency = (value) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(value || 0);

function CreateQuotation() {
    const navigate = useNavigate();

    const [leadSearch, setLeadSearch] = useState("");
    const [leads, setLeads] = useState([]);
    const [selectedLead, setSelectedLead] = useState(null);
    const [showLeadResults, setShowLeadResults] = useState(false);
    const [loadingLeads, setLoadingLeads] = useState(false);

    const [items, setItems] = useState([{ ...initialItem }]);
    const [discountType, setDiscountType] = useState("percentage");
    const [discountValue, setDiscountValue] = useState(0);
    const [gstRate, setGstRate] = useState(18);
    const [validUntil, setValidUntil] = useState("");
    const [terms, setTerms] = useState(
        "50% advance payment. Remaining amount upon project completion."
    );

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchLeads = async () => {
            try {
                setLoadingLeads(true);

                const response = await api.get("/leads", {
                    params: {
                        page: 1,
                        limit: 20,
                        search: leadSearch.trim(),
                    },
                });

                setLeads(response.data.data || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load leads."
                );
            } finally {
                setLoadingLeads(false);
            }
        };

        const timer = setTimeout(fetchLeads, 300);
        return () => clearTimeout(timer);
    }, [leadSearch]);

    const subtotal = useMemo(
        () =>
            items.reduce(
                (total, item) =>
                    total +
                    Number(item.quantity || 0) *
                    Number(item.rate || 0),
                0
            ),
        [items]
    );

    const discountAmount = useMemo(() => {
        const value = Number(discountValue || 0);

        if (discountType === "percentage") {
            return Math.min(subtotal, subtotal * value / 100);
        }

        return Math.min(subtotal, value);
    }, [subtotal, discountType, discountValue]);

    const taxableAmount = Math.max(0, subtotal - discountAmount);

    const gstAmount = taxableAmount * Number(gstRate || 0) / 100;

    const grandTotal = taxableAmount + gstAmount;

    const updateItem = (index, field, value) => {
        setItems((previous) =>
            previous.map((item, i) =>
                i === index ? { ...item, [field]: value } : item
            )
        );
    };

    const addItem = () => {
        setItems((previous) => [
            ...previous,
            { ...initialItem },
        ]);
    };

    const removeItem = (index) => {
        if (items.length === 1) return;

        setItems((previous) =>
            previous.filter((_, i) => i !== index)
        );
    };

    const selectLead = (lead) => {
        setSelectedLead(lead);
        setLeadSearch(lead.name);
        setShowLeadResults(false);
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!selectedLead) {
            setError("Please select a customer lead.");
            return;
        }

        if (
            items.some(
                (item) =>
                    !item.description.trim() ||
                    Number(item.quantity) <= 0 ||
                    Number(item.rate) < 0
            )
        ) {
            setError(
                "Please enter valid descriptions, quantities and rates for all items."
            );
            return;
        }

        if (
            discountType === "percentage" &&
            Number(discountValue) > 100
        ) {
            setError("Percentage discount cannot exceed 100%.");
            return;
        }

        if (Number(discountValue) < 0 || Number(gstRate) < 0 || Number(gstRate) > 100) {
            setError("Please enter valid discount and GST values.");
            return;
        }

        try {
            setSubmitting(true);

            const payload = {
                leadId: selectedLead._id,
                items: items.map((item) => ({
                    description: item.description.trim(),
                    quantity: Number(item.quantity),
                    unit: item.unit.trim() || "Nos",
                    rate: Number(item.rate),
                })),
                discount: {
                    type: discountType,
                    value: Number(discountValue),
                },
                gstRate: Number(gstRate),
                validUntil: validUntil || null,
                termsAndConditions: terms,
            };

            const response = await api.post("/quotations", payload);

            navigate(
                `/api/admin/dashboard/quotations/${response.data.data._id}`
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to create quotation."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="create-quotation-page">

            <button
                type="button"
                className="cq-back-btn"
                onClick={() =>
                    navigate("/api/admin/dashboard/quotations")
                }
            >
                <ArrowLeft size={17} />
                Back to Quotations
            </button>

            <div className="cq-header">
                <div>
                    <span className="cq-eyebrow">
                        BUSINESS MANAGEMENT
                    </span>
                    <h1>Create Quotation</h1>
                    <p>Prepare a project quotation for your customer.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit}>

                {/* CUSTOMER SELECTION */}

                <section className="cq-section">
                    <div className="cq-section-heading">
                        <UserRound size={19} />
                        <div>
                            <h2>Customer Details</h2>
                            <p>Select an existing lead from your CRM.</p>
                        </div>
                    </div>

                    <div className="cq-field cq-lead-field">
                        <label>Search Customer *</label>

                        <div className="cq-lead-search">
                            <Search size={17} />

                            <input
                                type="text"
                                value={leadSearch}
                                placeholder="Search by customer name, phone or email..."
                                onChange={(e) => {
                                    setLeadSearch(e.target.value);
                                    setSelectedLead(null);
                                    setShowLeadResults(true);
                                }}
                                onFocus={() => setShowLeadResults(true)}
                            />
                        </div>

                        {showLeadResults && !selectedLead && (
                            <div className="cq-lead-results">
                                {loadingLeads ? (
                                    <p>Searching leads...</p>
                                ) : leads.length === 0 ? (
                                    <p>No leads found.</p>
                                ) : (
                                    leads.map((lead) => (
                                        <button
                                            type="button"
                                            key={lead._id}
                                            onClick={() => selectLead(lead)}
                                        >
                                            <strong>{lead.name}</strong>
                                            <span>
                                                {lead.phone} · {lead.email || "No email"}
                                            </span>
                                        </button>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    {selectedLead && (
                        <div className="cq-selected-lead">
                            <div>
                                <strong>{selectedLead.name}</strong>
                                <span>{selectedLead.phone}</span>
                                <span>{selectedLead.email || "No email provided"}</span>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedLead(null);
                                    setLeadSearch("");
                                    setShowLeadResults(true);
                                }}
                            >
                                Change
                            </button>
                        </div>
                    )}
                </section>

                {/* PROJECT INFORMATION */}

                {selectedLead && (
                    <section className="cq-section">
                        <div className="cq-section-heading">
                            <FileText size={19} />
                            <div>
                                <h2>Project Information</h2>
                                <p>Details copied from the selected lead.</p>
                            </div>
                        </div>

                        <div className="cq-project-grid">
                            <div>
                                <label>Project Type</label>
                                <strong>{selectedLead.projectType || "—"}</strong>
                            </div>
                            <div>
                                <label>Service</label>
                                <strong>{selectedLead.service || "—"}</strong>
                            </div>
                            <div>
                                <label>Property Type</label>
                                <strong>{selectedLead.propertyType || "—"}</strong>
                            </div>
                            <div>
                                <label>Location</label>
                                <strong>{selectedLead.location || "—"}</strong>
                            </div>
                            <div>
                                <label>Area</label>
                                <strong>
                                    {selectedLead.areaSqFt
                                        ? `${selectedLead.areaSqFt} sq.ft.`
                                        : "—"}
                                </strong>
                            </div>
                        </div>
                    </section>
                )}

                {/* QUOTATION ITEMS */}

                <section className="cq-section">
                    <div className="cq-section-heading">
                        <FileText size={19} />
                        <div>
                            <h2>Quotation Items</h2>
                            <p>Add services, materials and their charges.</p>
                        </div>
                    </div>

                    <div className="cq-items-table">
                        <div className="cq-items-header">
                            <span>Description</span>
                            <span>Quantity</span>
                            <span>Unit</span>
                            <span>Rate (₹)</span>
                            <span>Amount</span>
                            <span></span>
                        </div>

                        {items.map((item, index) => (
                            <div className="cq-item-row" key={index}>
                                <input
                                    type="text"
                                    placeholder="Item description"
                                    value={item.description}
                                    onChange={(e) =>
                                        updateItem(index, "description", e.target.value)
                                    }
                                    required
                                />

                                <input
                                    type="number"
                                    min="0.01"
                                    step="any"
                                    value={item.quantity}
                                    onChange={(e) =>
                                        updateItem(index, "quantity", e.target.value)
                                    }
                                    required
                                />

                                <input
                                    type="text"
                                    placeholder="Nos"
                                    value={item.unit}
                                    onChange={(e) =>
                                        updateItem(index, "unit", e.target.value)
                                    }
                                />

                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={item.rate}
                                    onChange={(e) =>
                                        updateItem(index, "rate", e.target.value)
                                    }
                                    required
                                />

                                <strong>
                                    {currency(
                                        Number(item.quantity || 0) *
                                        Number(item.rate || 0)
                                    )}
                                </strong>

                                <button
                                    type="button"
                                    className="cq-remove-item"
                                    disabled={items.length === 1}
                                    onClick={() => removeItem(index)}
                                    title="Remove item"
                                >
                                    <Trash2 size={17} />
                                </button>
                            </div>
                        ))}
                    </div>

                    <button
                        type="button"
                        className="cq-add-item"
                        onClick={addItem}
                    >
                        <Plus size={16} />
                        Add Item
                    </button>
                </section>

                {/* DISCOUNT AND TAX */}

                <section className="cq-section">
                    <div className="cq-section-heading">
                        <FileText size={19} />
                        <div>
                            <h2>Discount & Tax</h2>
                            <p>Configure quotation pricing.</p>
                        </div>
                    </div>

                    <div className="cq-pricing-fields">
                        <div className="cq-field">
                            <label>Discount Type</label>
                            <select
                                value={discountType}
                                onChange={(e) => setDiscountType(e.target.value)}
                            >
                                <option value="percentage">Percentage (%)</option>
                                <option value="fixed">Fixed Amount (₹)</option>
                            </select>
                        </div>

                        <div className="cq-field">
                            <label>
                                Discount {discountType === "percentage" ? "(%)" : "(₹)"}
                            </label>
                            <input
                                type="number"
                                min="0"
                                max={discountType === "percentage" ? 100 : subtotal}
                                step="0.01"
                                value={discountValue}
                                onChange={(e) => setDiscountValue(e.target.value)}
                            />
                        </div>

                        <div className="cq-field">
                            <label>GST Rate (%)</label>
                            <input
                                type="number"
                                min="0"
                                max="100"
                                step="0.01"
                                value={gstRate}
                                onChange={(e) => setGstRate(e.target.value)}
                            />
                        </div>

                        <div className="cq-field">
                            <label>Quotation Valid Until</label>
                            <input
                                type="date"
                                value={validUntil}
                                onChange={(e) => setValidUntil(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="cq-calculation">
                        <div>
                            <span>Subtotal</span>
                            <strong>{currency(subtotal)}</strong>
                        </div>
                        <div>
                            <span>Discount</span>
                            <strong>- {currency(discountAmount)}</strong>
                        </div>
                        <div>
                            <span>Taxable Amount</span>
                            <strong>{currency(taxableAmount)}</strong>
                        </div>
                        <div>
                            <span>GST ({Number(gstRate || 0)}%)</span>
                            <strong>{currency(gstAmount)}</strong>
                        </div>
                        <div className="cq-grand-total">
                            <span>Grand Total</span>
                            <strong>{currency(grandTotal)}</strong>
                        </div>
                    </div>
                </section>

                {/* TERMS */}

                <section className="cq-section">
                    <div className="cq-section-heading">
                        <FileText size={19} />
                        <div>
                            <h2>Terms & Conditions</h2>
                            <p>Specify payment and project conditions.</p>
                        </div>
                    </div>

                    <div className="cq-field">
                        <label>Terms & Conditions</label>
                        <textarea
                            rows="5"
                            maxLength="5000"
                            value={terms}
                            onChange={(e) => setTerms(e.target.value)}
                            placeholder="Enter quotation terms and conditions..."
                        />
                    </div>
                </section>

                {error && (
                    <div className="cq-error">
                        {error}
                    </div>
                )}

                <div className="cq-footer">
                    <button
                        type="button"
                        className="cq-cancel-btn"
                        onClick={() =>
                            navigate("/api/admin/dashboard/quotations")
                        }
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="cq-submit-btn"
                        disabled={submitting}
                    >
                        <Save size={17} />
                        {submitting ? "Creating..." : "Create Quotation"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default CreateQuotation;
