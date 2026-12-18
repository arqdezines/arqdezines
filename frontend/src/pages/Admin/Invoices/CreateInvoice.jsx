
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, ArrowLeft, Save } from "lucide-react";
import "./CreateInvoice.css";

const API_URL = "http://localhost:5000/api";

const today = new Date().toISOString().split("T")[0];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const CreateInvoice = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [projectPage, setProjectPage] = useState(1);
  const [projectTotalPages, setProjectTotalPages] = useState(1);
  const [projectSearch, setProjectSearch] = useState("");

  const [loadingProjects, setLoadingProjects] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    clientProjectId: "",
    invoiceType: "advance",
    issueDate: today,
    dueDate: "",
    discountType: "percentage",
    discountValue: 0,
    gstRate: 18,
    notes: "",
    termsAndConditions: "",
  });

  const [items, setItems] = useState([
    {
      description: "",
      quantity: 1,
      unit: "Nos",
      rate: 0,
    },
  ]);

  const selectedProject = projects.find(
    (project) => project._id === form.clientProjectId
  );

  // Fetch paginated projects
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoadingProjects(true);
        setError("");

        const response = await axios.get(
          `${API_URL}/client-projects`,
          {
            params: {
              page: projectPage,
              limit: 10,
              search: projectSearch,
            },
            withCredentials: true,
          }
        );

        const result = response.data;

        setProjects(result.data || []);
        setProjectTotalPages(result.totalPages || 1);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load client projects."
        );
      } finally {
        setLoadingProjects(false);
      }
    };

    fetchProjects();
  }, [projectPage, projectSearch]);

  // Form field handler
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Item field handler
  const handleItemChange = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        description: "",
        quantity: 1,
        unit: "Nos",
        rate: 0,
      },
    ]);
  };

  const removeItem = (index) => {
    setItems((prev) =>
      prev.length === 1
        ? prev
        : prev.filter((_, i) => i !== index)
    );
  };

  // Live invoice calculations
  const calculations = useMemo(() => {
    const subtotal = items.reduce(
      (total, item) =>
        total +
        (Number(item.quantity) || 0) *
          (Number(item.rate) || 0),
      0
    );

    const discountValue = Number(form.discountValue) || 0;

    const discountAmount =
      form.discountType === "percentage"
        ? (subtotal * discountValue) / 100
        : discountValue;

    const taxableAmount = Math.max(
      0,
      subtotal - discountAmount
    );

    const gstAmount =
      (taxableAmount * (Number(form.gstRate) || 0)) / 100;

    const grandTotal = taxableAmount + gstAmount;

    return {
      subtotal,
      discountAmount,
      taxableAmount,
      gstAmount,
      grandTotal,
    };
  }, [items, form.discountType, form.discountValue, form.gstRate]);

  // Submit invoice
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.clientProjectId) {
      setError("Please select a client project.");
      return;
    }

    if (form.dueDate && form.dueDate < form.issueDate) {
      setError("Due date cannot be earlier than issue date.");
      return;
    }

    if (items.some(
      (item) =>
        !item.description.trim() ||
        Number(item.quantity) <= 0 ||
        Number(item.rate) < 0 ||
        item.quantity === "" ||
        item.rate === ""
    )) {
      setError(
        "Please enter valid description, quantity and rate for every item."
      );
      return;
    }

    const discountValue = Number(form.discountValue) || 0;

    if (
      form.discountType === "percentage" &&
      (discountValue < 0 || discountValue > 100)
    ) {
      setError("Discount percentage must be between 0 and 100.");
      return;
    }

    if (
      form.discountType === "fixed" &&
      (discountValue < 0 ||
        discountValue > calculations.subtotal)
    ) {
      setError("Discount cannot exceed the subtotal.");
      return;
    }

    if (
      Number(form.gstRate) < 0 ||
      Number(form.gstRate) > 100
    ) {
      setError("GST rate must be between 0 and 100.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        clientProjectId: form.clientProjectId,
        invoiceType: form.invoiceType,

        items: items.map((item) => ({
          description: item.description.trim(),
          quantity: Number(item.quantity),
          unit: item.unit.trim() || "Nos",
          rate: Number(item.rate),
        })),

        issueDate: new Date(
          `${form.issueDate}T00:00:00.000Z`
        ).toISOString(),

        dueDate: form.dueDate
          ? new Date(
              `${form.dueDate}T00:00:00.000Z`
            ).toISOString()
          : null,

        discount: {
          type: form.discountType,
          value: discountValue,
        },

        gstRate: Number(form.gstRate),
        notes: form.notes,
        termsAndConditions: form.termsAndConditions,
      };

      const response = await axios.post(
        `${API_URL}/invoices`,
        payload,
        { withCredentials: true }
      );

      const invoiceId = response.data.data._id;

      navigate(`/api/admin/dashboard/invoices/${invoiceId}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create invoice. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="create-invoice-page">
      <div className="create-invoice-header">
        <div>
          <button
            type="button"
            className="invoice-back-btn"
            onClick={() =>
              navigate("/api/admin/dashboard/invoices")
            }
          >
            <ArrowLeft size={16} />
            Back to Invoices
          </button>

          <span className="invoices-eyebrow">
            BUSINESS MANAGEMENT
          </span>

          <h1>Create Invoice</h1>
          <p>Create a new invoice for a client project.</p>
        </div>
      </div>

      {error && (
        <div className="create-invoice-error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Project Selection */}
        <section className="invoice-form-section">
          <div className="invoice-section-heading">
            <h2>Project Details</h2>
            <p>Select the client project for this invoice.</p>
          </div>

          <div className="invoice-project-search">
            <input
              type="text"
              placeholder="Search project name or number..."
              value={projectSearch}
              onChange={(e) => {
                setProjectSearch(e.target.value);
                setProjectPage(1);
              }}
            />
          </div>

          <div className="invoice-form-grid">
            <div className="invoice-form-group">
              <label>Select Client Project *</label>

              <select
                name="clientProjectId"
                value={form.clientProjectId}
                onChange={handleChange}
                required
              >
                <option value="">Choose a project</option>

                {projects.map((project) => (
                  <option
                    key={project._id}
                    value={project._id}
                  >
                    {project.projectName} (
                    {project.projectNumber})
                  </option>
                ))}
              </select>

              {loadingProjects && (
                <small>Loading projects...</small>
              )}

              {!loadingProjects && projects.length === 0 && (
                <small>No projects found.</small>
              )}

              <div className="invoice-project-pagination">
                <button
                  type="button"
                  disabled={projectPage <= 1 || loadingProjects}
                  onClick={() =>
                    setProjectPage((prev) => prev - 1)
                  }
                >
                  Previous
                </button>

                <span>
                  Page {projectPage} of {projectTotalPages}
                </span>

                <button
                  type="button"
                  disabled={
                    projectPage >= projectTotalPages ||
                    loadingProjects
                  }
                  onClick={() =>
                    setProjectPage((prev) => prev + 1)
                  }
                >
                  Next
                </button>
              </div>
            </div>

            <div className="invoice-form-group">
              <label>Invoice Type *</label>

              <select
                name="invoiceType"
                value={form.invoiceType}
                onChange={handleChange}
              >
                <option value="advance">Advance Invoice</option>
                <option value="progress">Progress Invoice</option>
                <option value="final">Final Invoice</option>
              </select>
            </div>
          </div>

          {selectedProject && (
            <div className="invoice-selected-project">
              <h3>{selectedProject.projectName}</h3>

              <p>
                Project No: {selectedProject.projectNumber}
              </p>

              <p>
                Client: {selectedProject.customerDetails?.name || "-"}
              </p>

              <p>
                Phone: {selectedProject.customerDetails?.phone || "-"}
              </p>

              <p>
                Project Value:{" "}
                {formatCurrency(
                  selectedProject.quotationDetails?.grandTotal
                )}
              </p>
            </div>
          )}
        </section>

        {/* Invoice Dates */}
        <section className="invoice-form-section">
          <div className="invoice-section-heading">
            <h2>Invoice Dates</h2>
            <p>Set invoice issue and payment due dates.</p>
          </div>

          <div className="invoice-form-grid">
            <div className="invoice-form-group">
              <label>Issue Date *</label>
              <input
                type="date"
                name="issueDate"
                value={form.issueDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="invoice-form-group">
              <label>Due Date</label>
              <input
                type="date"
                name="dueDate"
                value={form.dueDate}
                min={form.issueDate}
                onChange={handleChange}
              />
            </div>
          </div>
        </section>

        {/* Invoice Items */}
        <section className="invoice-form-section">
          <div className="invoice-section-heading invoice-items-heading">
            <div>
              <h2>Invoice Items</h2>
              <p>Add services or work included in this invoice.</p>
            </div>

            <button
              type="button"
              className="invoice-add-item-btn"
              onClick={addItem}
            >
              <Plus size={16} />
              Add Item
            </button>
          </div>

          <div className="invoice-items-list">
            {items.map((item, index) => (
              <div className="invoice-item-row" key={index}>
                <div className="invoice-form-group invoice-item-description">
                  <label>Description *</label>
                  <input
                    type="text"
                    placeholder="e.g. Interior design consultation"
                    value={item.description}
                    onChange={(e) =>
                      handleItemChange(
                        index,
                        "description",
                        e.target.value
                      )
                    }
                    required
                  />
                </div>

                <div className="invoice-form-group">
                  <label>Quantity *</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={item.quantity}
                    onChange={(e) =>
                      handleItemChange(
                        index,
                        "quantity",
                        e.target.value
                      )
                    }
                    required
                  />
                </div>

                <div className="invoice-form-group">
                  <label>Unit</label>
                  <input
                    type="text"
                    placeholder="Nos"
                    value={item.unit}
                    onChange={(e) =>
                      handleItemChange(
                        index,
                        "unit",
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="invoice-form-group">
                  <label>Rate (₹) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.rate}
                    onChange={(e) =>
                      handleItemChange(
                        index,
                        "rate",
                        e.target.value
                      )
                    }
                    required
                  />
                </div>

                <div className="invoice-item-total">
                  <label>Amount</label>
                  <strong>
                    {formatCurrency(
                      Number(item.quantity) *
                        Number(item.rate)
                    )}
                  </strong>
                </div>

                <button
                  type="button"
                  className="invoice-remove-item-btn"
                  onClick={() => removeItem(index)}
                  disabled={items.length === 1}
                  title="Remove item"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Discount and GST */}
        <section className="invoice-form-section">
          <div className="invoice-section-heading">
            <h2>Tax & Discount</h2>
            <p>Configure discount and GST for this invoice.</p>
          </div>

          <div className="invoice-form-grid">
            <div className="invoice-form-group">
              <label>Discount Type</label>
              <select
                name="discountType"
                value={form.discountType}
                onChange={handleChange}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
            </div>

            <div className="invoice-form-group">
              <label>Discount Value</label>
              <input
                type="number"
                name="discountValue"
                min="0"
                step="0.01"
                value={form.discountValue}
                onChange={handleChange}
              />
            </div>

            <div className="invoice-form-group">
              <label>GST Rate (%)</label>
              <input
                type="number"
                name="gstRate"
                min="0"
                max="100"
                step="0.01"
                value={form.gstRate}
                onChange={handleChange}
              />
            </div>
          </div>
        </section>

        {/* Invoice Summary */}
        <section className="invoice-form-section">
          <div className="invoice-section-heading">
            <h2>Invoice Summary</h2>
            <p>Calculated invoice amount.</p>
          </div>

          <div className="invoice-calculation-box">
            <div>
              <span>Subtotal</span>
              <strong>
                {formatCurrency(calculations.subtotal)}
              </strong>
            </div>

            <div>
              <span>Discount</span>
              <strong>
                - {formatCurrency(calculations.discountAmount)}
              </strong>
            </div>

            <div>
              <span>Taxable Amount</span>
              <strong>
                {formatCurrency(calculations.taxableAmount)}
              </strong>
            </div>

            <div>
              <span>GST ({Number(form.gstRate) || 0}%)</span>
              <strong>
                {formatCurrency(calculations.gstAmount)}
              </strong>
            </div>

            <div className="invoice-grand-total">
              <span>Grand Total</span>
              <strong>
                {formatCurrency(calculations.grandTotal)}
              </strong>
            </div>
          </div>
        </section>

        {/* Additional Information */}
        <section className="invoice-form-section">
          <div className="invoice-section-heading">
            <h2>Additional Information</h2>
          </div>

          <div className="invoice-form-group">
            <label>Notes</label>
            <textarea
              name="notes"
              rows="4"
              placeholder="Additional notes for the client..."
              value={form.notes}
              onChange={handleChange}
            />
          </div>

          <div className="invoice-form-group">
            <label>Terms & Conditions</label>
            <textarea
              name="termsAndConditions"
              rows="4"
              placeholder="Enter payment terms and conditions..."
              value={form.termsAndConditions}
              onChange={handleChange}
            />
          </div>
        </section>

        {/* Actions */}
        <div className="create-invoice-actions">
          <button
            type="button"
            className="invoice-cancel-btn"
            onClick={() =>
              navigate("/api/admin/dashboard/invoices")
            }
          >
            Cancel
          </button>

          <button
            type="submit"
            className="invoice-save-btn"
            disabled={saving || loadingProjects}
          >
            <Save size={17} />
            {saving ? "Creating..." : "Save as Draft"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateInvoice;
