
import { useEffect, useState } from "react";
import { X, ImagePlus, Check, Search } from "lucide-react";
import api from "../../../services/api";
import "./ProjectForm.css";

const initialForm = {
    title: "",
    category: "Residential",
    location: "",
    year: "",
    description: "",
    designConcept: "",
    coverImage: "",
    gallery: "",
    materials: "",
    featured: false,
    isPublished: false,
    sortOrder: 0,
};

const ProjectForm = ({ project, onClose, onSubmit }) => {
    const [form, setForm] = useState(initialForm);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
    const [mediaTarget, setMediaTarget] = useState("cover");
    const [mediaItems, setMediaItems] = useState([]);
    const [mediaLoading, setMediaLoading] = useState(false);
    const [mediaSearch, setMediaSearch] = useState("");
    const [mediaFolder, setMediaFolder] = useState("All");
    const [selectedGallery, setSelectedGallery] = useState([]);

    const isEditing = Boolean(project);

    useEffect(() => {
    if (!project) {
        setForm(initialForm);
        setSelectedGallery([]);
        return;
    }

    setForm({
        title: project.title || "",
        category: project.category || "Residential",
        location: project.location || "",
        year: project.year || "",
        description: project.description || "",
        designConcept: project.designConcept || "",
        coverImage: project.coverImage || "",
        gallery: (project.gallery || [])
            .map((image) => image.url)
            .join("\n"),
        materials: (project.materials || []).join(", "),
        featured: Boolean(project.featured),
        isPublished: Boolean(project.isPublished),
        sortOrder: project.sortOrder ?? 0,
    });

    setSelectedGallery(
        (project.gallery || []).map((image) => ({
            url: image.url,
            publicId: image.publicId || "",
            alt: image.alt || project.title || "",
        }))
    );
}, [project]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm((current) => ({
            ...current,
            [name]: type === "checkbox" ? checked : value,
        }));
    };
    const openMediaPicker = async (target) => {
    setMediaTarget(target);
    setMediaPickerOpen(true);
    setMediaSearch("");
    setMediaFolder("All");
};

    useEffect(() => {
        if (!mediaPickerOpen) return;

        const fetchPickerMedia = async () => {
            try {
                setMediaLoading(true);

                const params = { page: 1, limit: 100 };

                if (mediaFolder !== "All") {
                    params.folder = mediaFolder;
                }

                if (mediaSearch.trim()) {
                    params.search = mediaSearch.trim();
                }

                const response = await api.get("/media", { params });
                setMediaItems(response.data.data || []);
            } catch (error) {
                console.error("Failed to load media:", error);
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

    const handleMediaSelect = (item) => {
        if (mediaTarget === "cover") {
            setForm((current) => ({
                ...current,
                coverImage: item.url
            }));
        } else {
            const currentUrls = form.gallery
                .split("\n")
                .map((url) => url.trim())
                .filter(Boolean);

            if (!currentUrls.includes(item.url)) {
                setForm((current) => ({
                    ...current,
                    gallery: [...currentUrls, item.url].join("\n")
                }));
            }

            setSelectedGallery((current) => {
                const exists = current.some(
                    (image) => image.url === item.url
                );

                return exists
                    ? current
                    : [...current, {
                        url: item.url,
                        publicId: item.publicId,
                        alt: form.title.trim()
                    }];
            });
        }

        setMediaPickerOpen(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const galleryUrls = form.gallery
            .split("\n")
            .map((url) => url.trim())
            .filter(Boolean);

        const materials = form.materials
            .split(",")
            .map((material) => material.trim())
            .filter(Boolean);

        const isValidUrl = (value) => {
            try {
                const url = new URL(value);
                return url.protocol === "http:" || url.protocol === "https:";
            } catch {
                return false;
            }
        };

        if (form.coverImage && !isValidUrl(form.coverImage.trim())) {
            setError("Please enter a valid Cover Image URL.");
            return;
        }

        const invalidGalleryUrl = galleryUrls.find(
            (url) => !isValidUrl(url)
        );

        if (invalidGalleryUrl) {
            setError(`Invalid gallery image URL: ${invalidGalleryUrl}`);
            return;
        }

        const payload = {
            title: form.title.trim(),
            category: form.category,
            location: form.location.trim(),
            description: form.description,
            designConcept: form.designConcept,
            coverImage: form.coverImage.trim(),
            gallery: galleryUrls.map((url) => {
            const selectedImage = selectedGallery.find(
                (image) => image.url === url
            );

            return {
                url,
                publicId: selectedImage?.publicId || "",
                alt: selectedImage?.alt || form.title.trim()
            };
         }),
            materials,
            featured: form.featured,
            isPublished: form.isPublished,
            sortOrder: Number(form.sortOrder) || 0,
        };

        if (form.year !== "") {
            payload.year = Number(form.year);
        }

        try {
            setSaving(true);
            await onSubmit(payload);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to save project."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="project-form-overlay" onMouseDown={onClose}>
            <div
                className="project-form-modal"
                onMouseDown={(e) => e.stopPropagation()}
            >
                <div className="project-form-header">
                    <div>
                        <span className="project-form-eyebrow">
                            CONTENT MANAGEMENT
                        </span>
                        <h2>{isEditing ? "Edit Project" : "Add New Project"}</h2>
                        <p>
                            {isEditing
                                ? "Update your project details."
                                : "Add a new project to your portfolio."}
                        </p>
                    </div>

                    <button
                        type="button"
                        className="project-form-close"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close form"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="project-form-body">
                        {error && (
                            <div className="project-form-error">{error}</div>
                        )}

                        <div className="project-form-section">
                            <h3>Basic Information</h3>

                            <div className="project-form-grid">
                                <div className="project-form-field full-width">
                                    <label htmlFor="project-title">
                                        Project Title *
                                    </label>
                                    <input
                                        id="project-title"
                                        name="title"
                                        value={form.title}
                                        onChange={handleChange}
                                        placeholder="e.g. The Modern Residence"
                                        minLength={2}
                                        maxLength={150}
                                        required
                                    />
                                </div>

                                <div className="project-form-field">
                                    <label htmlFor="project-category">
                                        Category *
                                    </label>
                                    <select
                                        id="project-category"
                                        name="category"
                                        value={form.category}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="Residential">
                                            Residential
                                        </option>
                                        <option value="Commercial">
                                            Commercial
                                        </option>
                                        <option value="Hospitality">
                                            Hospitality
                                        </option>
                                    </select>
                                </div>

                                <div className="project-form-field">
                                    <label htmlFor="project-year">Year</label>
                                    <input
                                        id="project-year"
                                        type="number"
                                        name="year"
                                        value={form.year}
                                        onChange={handleChange}
                                        min="1900"
                                        max="2100"
                                        placeholder="2026"
                                    />
                                </div>

                                <div className="project-form-field full-width">
                                    <label htmlFor="project-location">
                                        Location
                                    </label>
                                    <input
                                        id="project-location"
                                        name="location"
                                        value={form.location}
                                        onChange={handleChange}
                                        placeholder="e.g. Patna, Bihar"
                                        maxLength={200}
                                    />
                                </div>

                                <div className="project-form-field full-width">
                                    <label htmlFor="project-description">
                                        Description
                                    </label>
                                    <textarea
                                        id="project-description"
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        rows={4}
                                        maxLength={5000}
                                        placeholder="Describe the project..."
                                    />
                                </div>

                                <div className="project-form-field full-width">
                                    <label htmlFor="project-concept">
                                        Design Concept
                                    </label>
                                    <textarea
                                        id="project-concept"
                                        name="designConcept"
                                        value={form.designConcept}
                                        onChange={handleChange}
                                        rows={4}
                                        maxLength={3000}
                                        placeholder="Explain the design concept..."
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="project-form-section">
                            <h3>Project Images</h3>

                            <div className="project-form-grid">
                                {/* Cover Image */}
                                <div className="project-form-field full-width">
                                    <label>Cover Image</label>

                                    <button
                                        type="button"
                                        className="project-media-picker-btn"
                                        onClick={() => openMediaPicker("cover")}
                                    >
                                        <ImagePlus size={16} />
                                        Select Cover Image
                                    </button>
                                </div>

                                {form.coverImage && (
                                    <div className="project-cover-preview">
                                        <img
                                            src={form.coverImage}
                                            alt="Cover preview"
                                            onError={(e) => {
                                                e.currentTarget.style.display = "none";
                                            }}
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setForm((current) => ({
                                                    ...current,
                                                    coverImage: "",
                                                }))
                                            }
                                        >
                                            Remove Cover
                                        </button>
                                    </div>
                                )}

                                {/* Gallery Images */}
                                <div className="project-form-field full-width">
                                    <label>Gallery Images</label>

                                    <button
                                        type="button"
                                        className="project-media-picker-btn"
                                        onClick={() => openMediaPicker("gallery")}
                                    >
                                        <ImagePlus size={16} />
                                        Select Gallery Images
                                    </button>

                                    <small>
                                        Select images from your Media Library. You can add multiple
                                        images by opening the picker again.
                                    </small>
                                </div>

                                {form.gallery && (
                                    <div className="project-gallery-preview">
                                        {form.gallery
                                            .split("\n")
                                            .filter(Boolean)
                                            .map((url, index) => (
                                                <div
                                                    className="project-gallery-preview-item"
                                                    key={`${url}-${index}`}
                                                >
                                                    <img src={url} alt={`Gallery ${index + 1}`} />

                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const updatedUrls = form.gallery
                                                                .split("\n")
                                                                .filter(Boolean)
                                                                .filter((_, i) => i !== index);

                                                            setForm((current) => ({
                                                                ...current,
                                                                gallery: updatedUrls.join("\n"),
                                                            }));

                                                            setSelectedGallery((current) =>
                                                                current.filter(
                                                                    (image) => image.url !== url
                                                                )
                                                            );
                                                        }}
                                                    >
                                                        <X size={15} />
                                                    </button>
                                                </div>
                                            ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="project-form-section">
                            <h3>Additional Details</h3>

                            <div className="project-form-grid">
                                <div className="project-form-field full-width">
                                    <label htmlFor="project-materials">
                                        Materials
                                    </label>
                                    <input
                                        id="project-materials"
                                        name="materials"
                                        value={form.materials}
                                        onChange={handleChange}
                                        placeholder="Italian Marble, Natural Wood, Brass"
                                    />
                                    <small>
                                        Separate materials with commas.
                                    </small>
                                </div>

                                <div className="project-form-field">
                                    <label htmlFor="project-sort">
                                        Display Order
                                    </label>
                                    <input
                                        id="project-sort"
                                        type="number"
                                        name="sortOrder"
                                        value={form.sortOrder}
                                        onChange={handleChange}
                                        min="0"
                                    />
                                </div>
                            </div>

                            <div className="project-form-options">
                                <label>
                                    <input
                                        type="checkbox"
                                        name="featured"
                                        checked={form.featured}
                                        onChange={handleChange}
                                    />
                                    <span>
                                        <strong>Featured Project</strong>
                                        <small>
                                            Show this project in featured sections.
                                        </small>
                                    </span>
                                </label>

                                <label>
                                    <input
                                        type="checkbox"
                                        name="isPublished"
                                        checked={form.isPublished}
                                        onChange={handleChange}
                                    />
                                    <span>
                                        <strong>Publish Project</strong>
                                        <small>
                                            Make this project visible on the website.
                                        </small>
                                    </span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="project-form-footer">
                        <button
                            type="button"
                            className="project-form-cancel"
                            onClick={onClose}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="project-form-submit"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : isEditing
                                    ? "Update Project"
                                    : "Save Project"}
                        </button>
                    </div>
                </form>
                {mediaPickerOpen && (
                    <div
                        className="project-media-picker-overlay"
                        onMouseDown={() => setMediaPickerOpen(false)}
                    >
                        <div
                            className="project-media-picker-modal"
                            onMouseDown={(e) => e.stopPropagation()}
                        >
                            <div className="project-media-picker-header">
                                <div>
                                    <h3>
                                        {mediaTarget === "cover"
                                            ? "Select Cover Image"
                                            : "Select Gallery Images"}
                                    </h3>
                                    <p>Choose an image from your Media Library.</p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setMediaPickerOpen(false)}
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="project-media-picker-toolbar">
                                <div className="project-media-picker-search">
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
                                <div className="project-media-picker-empty">
                                    Loading images...
                                </div>
                            ) : mediaItems.length === 0 ? (
                                <div className="project-media-picker-empty">
                                    No images found. Upload images in Media Library first.
                                </div>
                            ) : (
                                <div className="project-media-picker-grid">
                                    {mediaItems.map((item) => (
                                        <button
                                            type="button"
                                            className="project-media-picker-item"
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

                                            <div className="project-media-picker-select">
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

export default ProjectForm;
