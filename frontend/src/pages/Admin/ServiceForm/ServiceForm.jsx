
import { useEffect, useState } from "react";
import { X, Plus, Trash2, ImagePlus, Search, Check } from "lucide-react";
import api from "../../../services/api";

import "./ServiceForm.css";


const emptyForm = {
    title: "",
    category: "2D Designing",
    shortDescription: "",
    description: "",

    pricing: {
        nakshaRate: 10,
        designRate: 3,
        ratePerSqFt: null,
        layoutCharge: 2000,
        supervisionCharge: 1200,
        fuelExtra: true,
        pricingStatus: "to_be_confirmed",
        pricingNote: "",
    },

    deliverables: [
        {
            title: "",
            description: "",
            image: "",
        },
    ],

    offerings: [],
    process: [],
    gallery: [],
    materials: [],
    benefits: [""],
    faqs: [],

    coverImage: "",
    featured: false,
    isPublished: false,
    sortOrder: 0,

    metaTitle: "",
    metaDescription: "",
};

const ServiceForm = ({ service, onClose, onSubmit }) => {
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
    const [mediaTarget, setMediaTarget] = useState(null);
    const [mediaIndex, setMediaIndex] = useState(null);

    const [mediaItems, setMediaItems] = useState([]);
    const [mediaLoading, setMediaLoading] = useState(false);
    const [mediaSearch, setMediaSearch] = useState("");
    const [mediaFolder, setMediaFolder] = useState("All");

    useEffect(() => {
        if (!service) {
            setForm(emptyForm);
            return;
        }

        setForm({
    ...emptyForm,
    ...service,

    pricing: {
        ...emptyForm.pricing,
        ...(service.pricing || {}),
    },

    deliverables: service.deliverables?.length
        ? service.deliverables.map((item) => {
            // Legacy string format support
            if (typeof item === "string") {
                return {
                    title: item,
                    description: "",
                    image: "",
                };
            }

            return {
                title: item.title || "",
                description: item.description || "",
                image: item.image || "",
            };
        })
        : [{ title: "", description: "", image: "" }],

    offerings: service.offerings || [],
    process: service.process || [],
    gallery: service.gallery || [],

    materials: service.materials?.length
        ? service.materials
        : [""],

    benefits: service.benefits?.length
        ? service.benefits
        : [""],

    faqs: service.faqs || [],
});
    }, [service]);
    // Media Picker: Fetch images from Media Library
useEffect(() => {
    if (!mediaPickerOpen) return;

    const fetchPickerMedia = async () => {
        try {
            setMediaLoading(true);

            const params = {
                page: 1,
                limit: 100,
            };

            if (mediaFolder !== "All") {
                params.folder = mediaFolder;
            }

            if (mediaSearch.trim()) {
                params.search = mediaSearch.trim();
            }

            const response = await api.get("/media", { params });

            setMediaItems(response.data.data || []);
        } catch (error) {
            console.error("Media Library error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load Media Library."
            );
        } finally {
            setMediaLoading(false);
        }
    };

    fetchPickerMedia();
}, [mediaPickerOpen, mediaFolder, mediaSearch]);

    const openMediaPicker = (target, index = null) => {
    setMediaTarget(target);
    setMediaIndex(index);
    setMediaSearch("");
    setMediaFolder("All");
    setMediaPickerOpen(true);
};

const handleMediaSelect = (item) => {
    if (mediaTarget === "cover") {
        updateField("coverImage", item.url);
    }

    if (mediaTarget === "deliverable") {
        updateObjectItem(
            "deliverables",
            mediaIndex,
            "image",
            item.url
        );
    }

    if (mediaTarget === "gallery") {
        updateObjectItem(
            "gallery",
            mediaIndex,
            "url",
            item.url
        );

        updateObjectItem(
            "gallery",
            mediaIndex,
            "publicId",
            item.publicId || ""
        );
    }
    if (mediaTarget === "offering") {
    updateObjectItem(
        "offerings",
        mediaIndex,
        "image",
        item.url
    );
}

    setMediaPickerOpen(false);
};

    const updateField = (field, value) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const updatePricing = (field, value) => {
        setForm((previous) => ({
            ...previous,
            pricing: {
                ...previous.pricing,
                [field]: value,
            },
        }));
    };

    const updateArrayItem = (field, index, value) => {
        setForm((previous) => ({
            ...previous,
            [field]: previous[field].map((item, itemIndex) =>
                itemIndex === index ? value : item
            ),
        }));
    };

    const addArrayItem = (field) => {
        setForm((previous) => ({
            ...previous,
            [field]: [...previous[field], ""],
        }));
    };

    const removeArrayItem = (field, index) => {
        setForm((previous) => ({
            ...previous,
            [field]: previous[field].filter(
                (_, itemIndex) => itemIndex !== index
            ),
        }));
    };

    const updateObjectItem = (field, index, key, value) => {
        setForm((previous) => ({
            ...previous,
            [field]: previous[field].map((item, itemIndex) =>
                itemIndex === index
                    ? { ...item, [key]: value }
                    : item
            ),
        }));
    };

    const addObjectItem = (field, item) => {
        setForm((previous) => ({
            ...previous,
            [field]: [...previous[field], item],
        }));
    };

    const removeObjectItem = (field, index) => {
        setForm((previous) => ({
            ...previous,
            [field]: previous[field].filter(
                (_, itemIndex) => itemIndex !== index
            ),
        }));
    };

    const handleCategoryChange = (category) => {
        setForm((previous) => ({
            ...previous,
            category,
            pricing: {
                ...previous.pricing,
                nakshaRate: category === "2D Designing"
                    ? previous.pricing.nakshaRate ?? 10
                    : null,
                designRate: category === "2D Designing"
                    ? previous.pricing.designRate ?? 3
                    : null,
                ratePerSqFt: category === "2D Designing"
                    ? null
                    : previous.pricing.ratePerSqFt ??
                        (category === "Elevation Design" ? 8 : 20),
            },
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");

        const cleanPricing = { ...form.pricing };

        if (form.category === "2D Designing") {
            cleanPricing.ratePerSqFt = null;
        } else {
            cleanPricing.nakshaRate = null;
            cleanPricing.designRate = null;
            cleanPricing.layoutCharge = null;
            cleanPricing.supervisionCharge = null;
            cleanPricing.fuelExtra = false;
        }

        const payload = {
    ...form,

    pricing: cleanPricing,

    deliverables: form.deliverables
        .map((item) => ({
            title: item.title?.trim() || "",
            description: item.description?.trim() || "",
            image: item.image?.trim() || "",
        }))
        .filter((item) => item.title),

    materials: form.materials
        .map((item) => item.trim())
        .filter(Boolean),

    benefits: form.benefits
        .map((item) => item.trim())
        .filter(Boolean),

    offerings: form.offerings.filter(
        (item) => item.title?.trim()
    ),

    process: form.process.filter(
        (item) => item.title?.trim()
    ),

    gallery: form.gallery.filter(
        (item) => item.url?.trim()
    ),

    faqs: form.faqs.filter(
        (item) => item.question?.trim() && item.answer?.trim()
    ),

    sortOrder: Number(form.sortOrder) || 0,
};

        try {
            await onSubmit(payload);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to save service."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="service-form-overlay" onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) onClose();
        }}>
            <div className="service-form-modal">
                <div className="service-form-header">
                    <div>
                        <span className="service-form-eyebrow">
                            CONTENT MANAGEMENT
                        </span>
                        <h2>{service ? "Edit Service" : "Add New Service"}</h2>
                    </div>

                    <button
                        type="button"
                        className="service-form-close"
                        onClick={onClose}
                        disabled={saving}
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="service-form-body">
                        {error && (
                            <div className="service-form-error">{error}</div>
                        )}

                        {/* BASIC INFORMATION */}
                        <section className="service-form-section">
                            <div className="service-section-heading">
                                <span>01</span>
                                <div>
                                    <h3>Basic Information</h3>
                                    <p>Service name and introduction</p>
                                </div>
                            </div>

                            <div className="service-form-grid">
                                <div className="service-field">
                                    <label>Service Title *</label>
                                    <input
                                        required
                                        maxLength={150}
                                        value={form.title}
                                        onChange={(e) =>
                                            updateField("title", e.target.value)
                                        }
                                        placeholder="e.g. Naksha & 2D Designing"
                                    />
                                </div>

                                <div className="service-field">
                                    <label>Service Category *</label>
                                    <select
                                        value={form.category}
                                        onChange={(e) =>
                                            handleCategoryChange(e.target.value)
                                        }
                                    >
                                        <option value="2D Designing">
                                            2D Designing
                                        </option>
                                        <option value="Elevation Design">
                                            Elevation Design
                                        </option>
                                        <option value="Interior Design">
                                            Interior Design
                                        </option>
                                    </select>
                                </div>

                                <div className="service-field full-width">
                                    <label>Short Description</label>
                                    <textarea
                                        rows={2}
                                        maxLength={300}
                                        value={form.shortDescription}
                                        onChange={(e) =>
                                            updateField(
                                                "shortDescription",
                                                e.target.value
                                            )
                                        }
                                        placeholder="A short introduction to this service"
                                    />
                                </div>

                                <div className="service-field full-width">
                                    <label>Detailed Description</label>
                                    <textarea
                                        rows={5}
                                        maxLength={5000}
                                        value={form.description}
                                        onChange={(e) =>
                                            updateField("description", e.target.value)
                                        }
                                        placeholder="Describe the service in detail..."
                                    />
                                </div>
                            </div>
                        </section>

                        {/* PRICING */}
                        <section className="service-form-section">
                            <div className="service-section-heading">
                                <span>02</span>
                                <div>
                                    <h3>Pricing</h3>
                                    <p>Configure service charges</p>
                                </div>
                            </div>

                            {form.category === "2D Designing" ? (
                                <div className="service-form-grid">
                                    <div className="service-field">
                                        <label>Naksha Rate (₹ / sq. ft.)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={form.pricing.nakshaRate ?? ""}
                                            onChange={(e) =>
                                                updatePricing(
                                                    "nakshaRate",
                                                    e.target.value === ""
                                                        ? null
                                                        : Number(e.target.value)
                                                )
                                            }
                                        />
                                    </div>

                                    <div className="service-field">
                                        <label>Design Rate (₹ / sq. ft.)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={form.pricing.designRate ?? ""}
                                            onChange={(e) =>
                                                updatePricing(
                                                    "designRate",
                                                    e.target.value === ""
                                                        ? null
                                                        : Number(e.target.value)
                                                )
                                            }
                                        />
                                    </div>

                                    <div className="service-field">
                                        <label>Layout Charges (₹)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={form.pricing.layoutCharge ?? ""}
                                            onChange={(e) =>
                                                updatePricing(
                                                    "layoutCharge",
                                                    e.target.value === ""
                                                        ? null
                                                        : Number(e.target.value)
                                                )
                                            }
                                        />
                                    </div>

                                    <div className="service-field">
                                        <label>Supervision / Visit (₹)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={form.pricing.supervisionCharge ?? ""}
                                            onChange={(e) =>
                                                updatePricing(
                                                    "supervisionCharge",
                                                    e.target.value === ""
                                                        ? null
                                                        : Number(e.target.value)
                                                )
                                            }
                                        />
                                    </div>

                                    <div className="service-field">
                                        <label>Pricing Status</label>
                                        <select
                                            value={form.pricing.pricingStatus}
                                            onChange={(e) =>
                                                updatePricing(
                                                    "pricingStatus",
                                                    e.target.value
                                                )
                                            }
                                        >
                                            <option value="to_be_confirmed">
                                                To Be Confirmed
                                            </option>
                                            <option value="confirmed">
                                                Confirmed
                                            </option>
                                        </select>
                                    </div>

                                    <label className="service-checkbox-field">
                                        <input
                                            type="checkbox"
                                            checked={form.pricing.fuelExtra}
                                            onChange={(e) =>
                                                updatePricing(
                                                    "fuelExtra",
                                                    e.target.checked
                                                )
                                            }
                                        />
                                        Fuel charges are extra
                                    </label>
                                </div>
                            ) : (
                                <div className="service-form-grid">
                                    <div className="service-field">
                                        <label>Rate (₹ / sq. ft.)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={form.pricing.ratePerSqFt ?? ""}
                                            onChange={(e) =>
                                                updatePricing(
                                                    "ratePerSqFt",
                                                    e.target.value === ""
                                                        ? null
                                                        : Number(e.target.value)
                                                )
                                            }
                                        />
                                    </div>

                                    <div className="service-field">
                                        <label>Pricing Status</label>
                                        <select
                                            value={form.pricing.pricingStatus}
                                            onChange={(e) =>
                                                updatePricing(
                                                    "pricingStatus",
                                                    e.target.value
                                                )
                                            }
                                        >
                                            <option value="confirmed">Confirmed</option>
                                            <option value="to_be_confirmed">
                                                To Be Confirmed
                                            </option>
                                        </select>
                                    </div>
                                </div>
                            )}

                            <div className="service-field service-pricing-note">
                                <label>Pricing Note</label>
                                <textarea
                                    rows={2}
                                    value={form.pricing.pricingNote}
                                    onChange={(e) =>
                                        updatePricing("pricingNote", e.target.value)
                                    }
                                    placeholder="Additional pricing terms or clarification"
                                />
                            </div>
                        </section>

                        
{/* DELIVERABLES */}
<section className="service-form-section">
    <div className="service-section-heading">
        <span>03</span>
        <div>
            <h3>Deliverables</h3>
            <p>What the client will receive</p>
        </div>
    </div>

    {form.deliverables.map((item, index) => (
        <div className="service-deliverable-card" key={index}>
            <div className="service-deliverable-header">
                <h4>Deliverable {index + 1}</h4>

                <button
                    type="button"
                    onClick={() =>
                        removeArrayItem("deliverables", index)
                    }
                >
                    <Trash2 size={16} />
                    Remove
                </button>
            </div>

            <input
                type="text"
                value={item.title}
                onChange={(e) =>
                    updateArrayItem("deliverables", index, {
                        ...item,
                        title: e.target.value,
                    })
                }
                placeholder="Deliverable title *"
                required
            />

            <textarea
                value={item.description}
                onChange={(e) =>
                    updateArrayItem("deliverables", index, {
                        ...item,
                        description: e.target.value,
                    })
                }
                placeholder="Description (optional)"
                rows={3}
            />

                            <button
                    type="button"
                    className="service-media-picker-btn"
                    onClick={() => openMediaPicker("deliverable", index)}
                >
                    <ImagePlus size={16} />
                    Select Deliverable Image
                </button>

                

            {item.image && (
                <>
                    <div className="service-deliverable-preview">
                        <img
                            src={item.image}
                            alt={item.title || "Deliverable preview"}
                        />
                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            updateObjectItem(
                                "deliverables",
                                index,
                                "image",
                                ""
                            )
                        }
                    >
                        Remove Image
                    </button>
                </>
)}
        </div>
    ))}

    <button
        type="button"
        className="service-add-row"
        onClick={() =>
            setForm((prev) => ({
                ...prev,
                deliverables: [
                    ...prev.deliverables,
                    {
                        title: "",
                        description: "",
                        image: "",
                    },
                ],
            }))
        }
    >
        <Plus size={16} /> Add Deliverable
    </button>
</section>


                        {/* OFFERINGS */}
                        <section className="service-form-section">
                            <div className="service-section-heading">
                                <span>04</span>
                                <div>
                                    <h3>Service Offerings</h3>
                                    <p>Additional features with descriptions and images</p>
                                </div>
                            </div>

                            {form.offerings.map((item, index) => (
                                <div className="service-object-card" key={index}>
                                    <button
                                        type="button"
                                        className="service-remove-card"
                                        onClick={() => removeObjectItem("offerings", index)}
                                    >
                                        <Trash2 size={16} />
                                    </button>

                                    <div className="service-field">
                                        <label>Offering Title</label>
                                        <input
                                            value={item.title || ""}
                                            onChange={(e) =>
                                                updateObjectItem(
                                                    "offerings", index, "title", e.target.value
                                                )
                                            }
                                            placeholder="e.g. Furniture Layout"
                                        />
                                    </div>

                                    <div className="service-field">
                                        <label>Description</label>
                                        <textarea
                                            rows={2}
                                            value={item.description || ""}
                                            onChange={(e) =>
                                                updateObjectItem(
                                                    "offerings", index, "description", e.target.value
                                                )
                                            }
                                            placeholder="Describe this offering"
                                        />
                                    </div>

                                    <div className="service-field">
                                        <label>Offering Image</label>

                                        <button
                                            type="button"
                                            className="service-media-picker-btn"
                                            onClick={() => openMediaPicker("offering", index)}
                                        >
                                            <ImagePlus size={16} />
                                            Select Offering Image
                                        </button>

                                        {item.image && (
                                            <div className="service-deliverable-preview">
                                                <img
                                                    src={item.image}
                                                    alt={item.title || "Offering preview"}
                                                />
                                            </div>
                                        )}

                                        {item.image && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    updateObjectItem("offerings", index, "image", "")
                                                }
                                            >
                                                Remove Image
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}

                            <button
                                type="button"
                                className="service-add-row"
                                onClick={() =>
                                    addObjectItem("offerings", {
                                        title: "",
                                        description: "",
                                        image: "",
                                    })
                                }
                            >
                                <Plus size={16} /> Add Offering
                            </button>
                        </section>

                        {/* PROCESS */}
                        <section className="service-form-section">
                            <div className="service-section-heading">
                                <span>05</span>
                                <div>
                                    <h3>Our Process</h3>
                                    <p>Steps followed while delivering the service</p>
                                </div>
                            </div>

                            {form.process.map((item, index) => (
                                <div className="service-object-card" key={index}>
                                    <button
                                        type="button"
                                        className="service-remove-card"
                                        onClick={() => removeObjectItem("process", index)}
                                    >
                                        <Trash2 size={16} />
                                    </button>

                                    <div className="service-field">
                                        <label>Step Title</label>
                                        <input
                                            value={item.title || ""}
                                            onChange={(e) =>
                                                updateObjectItem(
                                                    "process", index, "title", e.target.value
                                                )
                                            }
                                            placeholder="e.g. Initial Consultation"
                                        />
                                    </div>

                                    <div className="service-field">
                                        <label>Step Description</label>
                                        <textarea
                                            rows={2}
                                            value={item.description || ""}
                                            onChange={(e) =>
                                                updateObjectItem(
                                                    "process", index, "description", e.target.value
                                                )
                                            }
                                            placeholder="Explain this step"
                                        />
                                    </div>
                                </div>
                            ))}

                            <button
                                type="button"
                                className="service-add-row"
                                onClick={() =>
                                    addObjectItem("process", {
                                        title: "",
                                        description: "",
                                    })
                                }
                            >
                                <Plus size={16} /> Add Process Step
                            </button>
                        </section>

                        {/* IMAGES */}
                        <section className="service-form-section">
                            <div className="service-section-heading">
                                <span>06</span>
                                <div>
                                    <h3>Images & Gallery</h3>
                                    <p>Add cover image and gallery image URLs</p>
                                </div>
                            </div>

                            <div className="service-field">
                            <label>Service Cover Image</label>

                            <button
                                type="button"
                                className="service-media-picker-btn"
                                onClick={() => openMediaPicker("cover")}
                            >
                                <ImagePlus size={16} />
                                Select Cover Image
                            </button>

                            {form.coverImage && (
                                <div className="service-cover-preview-wrapper">
                                    <img
                                        className="service-cover-preview"
                                        src={form.coverImage}
                                        alt="Service cover preview"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => updateField("coverImage", "")}
                                    >
                                        Remove Cover
                                    </button>
                                </div>
                            )}
                        </div>

                            {form.gallery.map((item, index) => (
                                <div className="service-object-card" key={index}>
                                    <button
                                        type="button"
                                        className="service-remove-card"
                                        onClick={() => removeObjectItem("gallery", index)}
                                    >
                                        <Trash2 size={16} />
                                    </button>

                                    <div className="service-field">
                                        <label>Gallery Image</label>

                                        <button
                                            type="button"
                                            className="service-media-picker-btn"
                                            onClick={() => openMediaPicker("gallery", index)}
                                        >
                                            <ImagePlus size={16} />
                                            Select Gallery Image
                                        </button>
                                    </div>

                                    <div className="service-field">
                                        <label>Image Alt Text</label>
                                        <input
                                            value={item.alt || ""}
                                            onChange={(e) =>
                                                updateObjectItem(
                                                    "gallery", index, "alt", e.target.value
                                                )
                                            }
                                            placeholder="Describe the image"
                                        />
                                    </div>

                                    {item.url && (
                                        <img
                                            className="service-gallery-preview"
                                            src={item.url}
                                            alt={item.alt || ""}
                                        />
                                    )}
                                </div>
                            ))}

                            <button
                                type="button"
                                className="service-add-row"
                                onClick={() =>
                                    addObjectItem("gallery", {
                                        url: "",
                                        alt: "",
                                        publicId: "",
                                    })
                                }
                            >
                                <ImagePlus size={16} /> Add Gallery Image
                            </button>
                        </section>

                        {/* BENEFITS AND MATERIALS */}
                        <section className="service-form-section">
                            <div className="service-section-heading">
                                <span>07</span>
                                <div>
                                    <h3>Benefits & Materials</h3>
                                    <p>Additional information about the service</p>
                                </div>
                            </div>

                            <div className="service-field">
                                <label>Benefits</label>
                                {form.benefits.map((item, index) => (
                                    <div className="service-dynamic-row" key={index}>
                                        <input
                                            value={item}
                                            onChange={(e) =>
                                                updateArrayItem(
                                                    "benefits", index, e.target.value
                                                )
                                            }
                                            placeholder="Enter a benefit"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeArrayItem("benefits", index)
                                            }
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    className="service-add-row"
                                    onClick={() => addArrayItem("benefits")}
                                >
                                    <Plus size={16} /> Add Benefit
                                </button>
                            </div>

                            <div className="service-field service-materials-field">
                                <label>Materials & Finishes</label>
                                {form.materials.map((item, index) => (
                                    <div className="service-dynamic-row" key={index}>
                                        <input
                                            value={item}
                                            onChange={(e) =>
                                                updateArrayItem(
                                                    "materials", index, e.target.value
                                                )
                                            }
                                            placeholder="Enter material"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeArrayItem("materials", index)
                                            }
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    className="service-add-row"
                                    onClick={() => addArrayItem("materials")}
                                >
                                    <Plus size={16} /> Add Material
                                </button>
                            </div>
                        </section>

                        {/* FAQ */}
                        <section className="service-form-section">
                            <div className="service-section-heading">
                                <span>08</span>
                                <div>
                                    <h3>Frequently Asked Questions</h3>
                                    <p>Questions and answers displayed on the service page</p>
                                </div>
                            </div>

                            {form.faqs.map((item, index) => (
                                <div className="service-object-card" key={index}>
                                    <button
                                        type="button"
                                        className="service-remove-card"
                                        onClick={() => removeObjectItem("faqs", index)}
                                    >
                                        <Trash2 size={16} />
                                    </button>

                                    <div className="service-field">
                                        <label>Question</label>
                                        <input
                                            value={item.question || ""}
                                            onChange={(e) =>
                                                updateObjectItem(
                                                    "faqs", index, "question", e.target.value
                                                )
                                            }
                                            placeholder="Enter question"
                                        />
                                    </div>

                                    <div className="service-field">
                                        <label>Answer</label>
                                        <textarea
                                            rows={3}
                                            value={item.answer || ""}
                                            onChange={(e) =>
                                                updateObjectItem(
                                                    "faqs", index, "answer", e.target.value
                                                )
                                            }
                                            placeholder="Enter answer"
                                        />
                                    </div>
                                </div>
                            ))}

                            <button
                                type="button"
                                className="service-add-row"
                                onClick={() =>
                                    addObjectItem("faqs", {
                                        question: "",
                                        answer: "",
                                    })
                                }
                            >
                                <Plus size={16} /> Add FAQ
                            </button>
                        </section>

                        {/* SEO AND SETTINGS */}
                        <section className="service-form-section">
                            <div className="service-section-heading">
                                <span>09</span>
                                <div>
                                    <h3>SEO & Publishing</h3>
                                    <p>Search engine details and visibility settings</p>
                                </div>
                            </div>

                            <div className="service-form-grid">
                                <div className="service-field">
                                    <label>SEO Title</label>
                                    <input
                                        maxLength={70}
                                        value={form.metaTitle}
                                        onChange={(e) =>
                                            updateField("metaTitle", e.target.value)
                                        }
                                        placeholder="SEO page title"
                                    />
                                </div>

                                <div className="service-field">
                                    <label>Sort Order</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={form.sortOrder}
                                        onChange={(e) =>
                                            updateField("sortOrder", e.target.value)
                                        }
                                    />
                                </div>

                                <div className="service-field full-width">
                                    <label>SEO Description</label>
                                    <textarea
                                        rows={3}
                                        maxLength={160}
                                        value={form.metaDescription}
                                        onChange={(e) =>
                                            updateField(
                                                "metaDescription",
                                                e.target.value
                                            )
                                        }
                                        placeholder="Search engine description"
                                    />
                                </div>
                            </div>

                            <div className="service-publish-options">
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={form.featured}
                                        onChange={(e) =>
                                            updateField("featured", e.target.checked)
                                        }
                                    />
                                    Featured service
                                </label>

                                <label>
                                    <input
                                        type="checkbox"
                                        checked={form.isPublished}
                                        onChange={(e) =>
                                            updateField("isPublished", e.target.checked)
                                        }
                                    />
                                    Publish on website
                                </label>
                            </div>
                        </section>
                    </div>

                    <div className="service-form-footer">
                        <button
                            type="button"
                            className="service-cancel-btn"
                            onClick={onClose}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="service-save-btn"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : service
                                    ? "Update Service"
                                    : "Create Service"}
                        </button>
                    </div>
                </form>
                {mediaPickerOpen && (
                    <div
                        className="service-media-picker-overlay"
                        onMouseDown={() => setMediaPickerOpen(false)}
                    >
                        <div
                            className="service-media-picker-modal"
                            onMouseDown={(e) => e.stopPropagation()}
                        >
                            <div className="service-media-picker-header">
                                <div>
                                    <h3>Select Image</h3>
                                    <p>Choose an image from Media Library.</p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setMediaPickerOpen(false)}
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="service-media-picker-toolbar">
                                <div className="service-media-picker-search">
                                    <Search size={17} />

                                    <input
                                        type="text"
                                        placeholder="Search images..."
                                        value={mediaSearch}
                                        onChange={(e) => setMediaSearch(e.target.value)}
                                    />
                                </div>

                                <select
                                    value={mediaFolder}
                                    onChange={(e) => setMediaFolder(e.target.value)}
                                >
                                    <option value="All">All Folders</option>
                                    <option value="Projects">Projects</option>
                                    <option value="Services">Services</option>
                                    <option value="Deliverables">Deliverables</option>
                                    <option value="Homepage">Homepage</option>
                                    <option value="About">About</option>
                                    <option value="General">General</option>
                                </select>
                            </div>

                            {mediaLoading ? (
                                <div className="service-media-picker-empty">
                                    Loading images...
                                </div>
                            ) : mediaItems.length === 0 ? (
                                <div className="service-media-picker-empty">
                                    No images found. Upload images in Media Library first.
                                </div>
                            ) : (
                                <div className="service-media-picker-grid">
                                    {mediaItems.map((item) => (
                                        <button
                                            type="button"
                                            className="service-media-picker-item"
                                            key={item._id}
                                            onClick={() => handleMediaSelect(item)}
                                        >
                                            <img
                                                src={item.url}
                                                alt={item.originalName}
                                            />

                                            <span>
                                                <strong>{item.originalName}</strong>
                                                <small>{item.folder}</small>
                                            </span>

                                            <div className="service-media-picker-select">
                                                <Check size={17} />
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ServiceForm;
