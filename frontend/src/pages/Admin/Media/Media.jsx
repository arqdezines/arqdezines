
import { useEffect, useRef, useState } from "react";
import {
    Upload,
    Search,
    Image as ImageIcon,
    Copy,
    Trash2,
    X,
    FolderOpen,
    ChevronLeft,
    ChevronRight,
    LoaderCircle,
    CheckCircle,
    AlertCircle,
    ImagePlus,
    FileImage
} from "lucide-react";

import api from "../../../services/api";
import "./Media.css";

const folders = [
    "All",
    "Projects",
    "Services",
    "Deliverables",
    "Homepage",
    "About",
    "General"
];

const Media = () => {
    const fileInputRef = useRef(null);

    const [media, setMedia] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);

    const [selectedFolder, setSelectedFolder] = useState("All");
    const [search, setSearch] = useState("");
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [previewMedia, setPreviewMedia] = useState(null);

    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        total: 0,
        totalPages: 1,
        limit: 24
    });

    const [notification, setNotification] = useState({
        type: "",
        message: ""
    });

    const [uploadFolder, setUploadFolder] = useState("General");

    const fetchMedia = async () => {
        try {
            setLoading(true);

            const params = {
                page,
                limit: 24
            };

            if (selectedFolder !== "All") {
                params.folder = selectedFolder;
            }

            if (search.trim()) {
                params.search = search.trim();
            }

            const response = await api.get("/media", { params });

            setMedia(response.data.data || []);
            setPagination(
                response.data.pagination || {
                    total: 0,
                    totalPages: 1,
                    limit: 24
                }
            );
        } catch (error) {
            showNotification(
                "error",
                error.response?.data?.message || "Failed to load media."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMedia();
    }, [page, selectedFolder, search]);

    const showNotification = (type, message) => {
        setNotification({ type, message });
    };

    const handleFileChange = (event) => {
        const files = Array.from(event.target.files || []);

        if (!files.length) return;

        if (files.length > 10) {
            showNotification("error", "You can upload maximum 10 images at a time.");
            event.target.value = "";
            return;
        }

        const invalidFile = files.find(
            (file) =>
                !["image/jpeg", "image/png", "image/webp"].includes(file.type)
        );

        if (invalidFile) {
            showNotification("error", "Only JPG, PNG and WebP images are allowed.");
            event.target.value = "";
            return;
        }

        const oversizedFile = files.find(
            (file) => file.size > 5 * 1024 * 1024
        );

        if (oversizedFile) {
            showNotification("error", "Each image must be smaller than 5MB.");
            event.target.value = "";
            return;
        }

        setSelectedFiles(files);
    };

    const handleUpload = async () => {
        if (!selectedFiles.length) {
            showNotification("error", "Please select images first.");
            return;
        }

        try {
            setUploading(true);

            const formData = new FormData();

            selectedFiles.forEach((file) => {
                formData.append("files", file);
            });

            formData.append("folder", uploadFolder);

            const response = await api.post("/media/upload", formData, {
                headers: {
                    "Content-Type": undefined
                }
            });

            showNotification(
                "success",
                response.data.message || "Images uploaded successfully."
            );

            setSelectedFiles([]);

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

            setPage(1);

            if (selectedFolder === "All" || selectedFolder === uploadFolder) {
                await fetchMedia();
            } else {
                await fetchMedia();
            }
        } catch (error) {
            showNotification(
                "error",
                error.response?.data?.message || "Image upload failed."
            );
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (item) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${item.originalName}"?`
        );

        if (!confirmed) return;

        try {
            await api.delete(`/media/${item._id}`);

            showNotification("success", "Image deleted successfully.");

            if (previewMedia?._id === item._id) {
                setPreviewMedia(null);
            }

            await fetchMedia();
        } catch (error) {
            showNotification(
                "error",
                error.response?.data?.message || "Unable to delete image."
            );
        }
    };

    const handleCopyUrl = async (url) => {
        try {
            await navigator.clipboard.writeText(url);
            showNotification("success", "Image URL copied to clipboard.");
        } catch {
            showNotification("error", "Could not copy image URL.");
        }
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return "0 KB";

        return bytes >= 1024 * 1024
            ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
            : `${(bytes / 1024).toFixed(1)} KB`;
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const handleFolderChange = (folder) => {
        setSelectedFolder(folder);
        setPage(1);
    };

    const handleSearchChange = (value) => {
        setSearch(value);
        setPage(1);
    };

    return (
        <div className="media-page">

            {/* Page Header */}
            <div className="media-page-header">
                <div>
                    <span className="media-eyebrow">CONTENT MANAGEMENT</span>
                    <h1>Media Library</h1>
                    <p>Manage and organize your website images.</p>
                </div>

                <button
                    className="media-upload-trigger"
                    onClick={() => fileInputRef.current?.click()}
                >
                    <Upload size={17} />
                    Upload Images
                </button>
            </div>

            {/* Notification */}
            {notification.message && (
                <div className={`media-notification ${notification.type}`}>
                    {notification.type === "success" ? (
                        <CheckCircle size={18} />
                    ) : (
                        <AlertCircle size={18} />
                    )}

                    <span>{notification.message}</span>

                    <button onClick={() => setNotification({ type: "", message: "" })}>
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* Upload Section */}
            <section className="media-upload-section">
                <div className="media-upload-heading">
                    <div className="media-section-icon">
                        <ImagePlus size={19} />
                    </div>

                    <div>
                        <h3>Upload New Images</h3>
                        <p>JPG, PNG and WebP · Maximum 5MB per image · Up to 10 images</p>
                    </div>
                </div>

                <div className="media-upload-controls">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        hidden
                        onChange={handleFileChange}
                    />

                    <button
                        className="media-choose-files"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                    >
                        <FileImage size={17} />
                        Choose Images
                    </button>

                    <select
                        value={uploadFolder}
                        onChange={(e) => setUploadFolder(e.target.value)}
                        disabled={uploading}
                    >
                        {folders.filter((folder) => folder !== "All").map((folder) => (
                            <option key={folder} value={folder}>
                                {folder}
                            </option>
                        ))}
                    </select>

                    <button
                        className="media-upload-submit"
                        onClick={handleUpload}
                        disabled={!selectedFiles.length || uploading}
                    >
                        {uploading ? (
                            <>
                                <LoaderCircle size={17} className="media-spinner" />
                                Uploading...
                            </>
                        ) : (
                            <>
                                <Upload size={17} />
                                Upload {selectedFiles.length > 0 ? `(${selectedFiles.length})` : ""}
                            </>
                        )}
                    </button>
                </div>

                {selectedFiles.length > 0 && (
                    <div className="media-selected-files">
                        {selectedFiles.map((file, index) => (
                            <div className="media-selected-file" key={`${file.name}-${index}`}>
                                <FileImage size={15} />
                                <span>{file.name}</span>
                                <small>{formatFileSize(file.size)}</small>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Statistics */}
            <div className="media-stats">
                <div className="media-stat-card">
                    <div className="media-stat-icon">
                        <ImageIcon size={20} />
                    </div>
                    <div>
                        <span>Total Media</span>
                        <strong>{pagination.total}</strong>
                    </div>
                </div>

                <div className="media-stat-card">
                    <div className="media-stat-icon">
                        <FolderOpen size={20} />
                    </div>
                    <div>
                        <span>Current Folder</span>
                        <strong>{selectedFolder}</strong>
                    </div>
                </div>
            </div>

            {/* Media Toolbar */}
            <section className="media-library-section">

                <div className="media-library-header">
                    <div>
                        <h2>Your Images</h2>
                        <p>{pagination.total} images available</p>
                    </div>

                    <div className="media-search">
                        <Search size={17} />
                        <input
                            type="text"
                            placeholder="Search images..."
                            value={search}
                            onChange={(e) => handleSearchChange(e.target.value)}
                        />

                        {search && (
                            <button onClick={() => handleSearchChange("")}>
                                <X size={15} />
                            </button>
                        )}
                    </div>
                </div>

                {/* Folder Filters */}
                <div className="media-folder-filters">
                    {folders.map((folder) => (
                        <button
                            key={folder}
                            className={selectedFolder === folder ? "active" : ""}
                            onClick={() => handleFolderChange(folder)}
                        >
                            {folder}
                        </button>
                    ))}
                </div>

                {/* Media Grid */}
                {loading ? (
                    <div className="media-loading">
                        <LoaderCircle size={30} className="media-spinner" />
                        <p>Loading media library...</p>
                    </div>
                ) : media.length === 0 ? (
                    <div className="media-empty">
                        <div className="media-empty-icon">
                            <ImageIcon size={35} />
                        </div>
                        <h3>No images found</h3>
                        <p>Upload images or change your search and folder filters.</p>
                    </div>
                ) : (
                    <div className="media-grid">
                        {media.map((item) => (
                            <div className="media-card" key={item._id}>
                                <button
                                    className="media-card-image"
                                    onClick={() => setPreviewMedia(item)}
                                    title="Preview image"
                                >
                                    <img
                                        src={item.url}
                                        alt={item.originalName}
                                        loading="lazy"
                                    />
                                </button>

                                <div className="media-card-info">
                                    <strong title={item.originalName}>
                                        {item.originalName}
                                    </strong>

                                    <div className="media-card-meta">
                                        <span>{item.folder}</span>
                                        <span>{formatFileSize(item.size)}</span>
                                    </div>

                                    <div className="media-card-actions">
                                        <button
                                            onClick={() => handleCopyUrl(item.url)}
                                            title="Copy URL"
                                        >
                                            <Copy size={15} />
                                            Copy URL
                                        </button>

                                        <button
                                            className="media-delete-button"
                                            onClick={() => handleDelete(item)}
                                            title="Delete image"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {!loading && pagination.totalPages > 1 && (
                    <div className="media-pagination">
                        <button
                            disabled={page <= 1}
                            onClick={() => setPage((prev) => prev - 1)}
                        >
                            <ChevronLeft size={17} />
                            Previous
                        </button>

                        <span>
                            Page <strong>{page}</strong> of{" "}
                            <strong>{pagination.totalPages}</strong>
                        </span>

                        <button
                            disabled={page >= pagination.totalPages}
                            onClick={() => setPage((prev) => prev + 1)}
                        >
                            Next
                            <ChevronRight size={17} />
                        </button>
                    </div>
                )}
            </section>

            {/* Image Preview Modal */}
            {previewMedia && (
                <div
                    className="media-modal-backdrop"
                    onClick={() => setPreviewMedia(null)}
                >
                    <div
                        className="media-preview-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="media-modal-header">
                            <div>
                                <h3>Image Details</h3>
                                <p>Media information and image preview</p>
                            </div>

                            <button onClick={() => setPreviewMedia(null)}>
                                <X size={21} />
                            </button>
                        </div>

                        <div className="media-preview-image">
                            <img
                                src={previewMedia.url}
                                alt={previewMedia.originalName}
                            />
                        </div>

                        <div className="media-preview-details">
                            <div>
                                <span>File Name</span>
                                <strong>{previewMedia.originalName}</strong>
                            </div>

                            <div>
                                <span>Folder</span>
                                <strong>{previewMedia.folder}</strong>
                            </div>

                            <div>
                                <span>File Size</span>
                                <strong>{formatFileSize(previewMedia.size)}</strong>
                            </div>

                            <div>
                                <span>Dimensions</span>
                                <strong>
                                    {previewMedia.width || "-"} × {previewMedia.height || "-"} px
                                </strong>
                            </div>

                            <div>
                                <span>Format</span>
                                <strong>{previewMedia.format?.toUpperCase() || "-"}</strong>
                            </div>

                            <div>
                                <span>Uploaded On</span>
                                <strong>{formatDate(previewMedia.createdAt)}</strong>
                            </div>
                        </div>

                        <div className="media-preview-url">
                            <label>Image URL</label>
                            <div>
                                <input value={previewMedia.url} readOnly />
                                <button onClick={() => handleCopyUrl(previewMedia.url)}>
                                    <Copy size={16} />
                                    Copy
                                </button>
                            </div>
                        </div>

                        <div className="media-modal-footer">
                            <button
                                className="media-modal-delete"
                                onClick={() => handleDelete(previewMedia)}
                            >
                                <Trash2 size={16} />
                                Delete Image
                            </button>

                            <button
                                className="media-modal-close"
                                onClick={() => setPreviewMedia(null)}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Media;
