
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";
import api from "../../services/api";
import "./ServiceDetails.css";

function ServiceDetails() {
    const { slug } = useParams();

    const [service, setService] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchService = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(`/services/${slug}`);

                const result = response.data?.data;

                setService(
                    result?.service ||
                    result ||
                    response.data?.service ||
                    null
                );
            } catch (err) {
                console.error("Service detail error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load this service."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchService();
    }, [slug]);

    if (loading) {
        return (
            <main className="service-detail-loading">
                <LoaderCircle className="service-detail-spinner" />
                <p>Loading service details...</p>
            </main>
        );
    }

    if (error || !service) {
        return (
            <main className="service-detail-error">
                <h2>Service Not Found</h2>
                <p>{error || "This service is not available."}</p>
                <Link to="/services">Back to Services</Link>
            </main>
        );
    }

    const deliverables = Array.isArray(service.deliverables)
    ? service.deliverables
        : [];

    const offerings = Array.isArray(service.offerings)
        ? service.offerings
        : [];

    const gallery = Array.isArray(service.gallery)
        ? service.gallery
        : [];

    const process = Array.isArray(service.process)
        ? service.process
        : [];

    const faqs = Array.isArray(service.faqs)
        ? service.faqs
        : [];

    return (
        <main className="service-detail-page">

            {/* HERO */}

            <section className="service-detail-hero">
                <div className="service-detail-hero-content">
                    <Link to="/services" className="service-back-link">
                        <ArrowLeft size={17} />
                        All Services
                    </Link>

                    <span className="service-detail-eyebrow">
                        OUR SERVICES
                    </span>

                    <h1>{service.title}</h1>

                    <p>
                        {service.shortDescription || service.description}
                    </p>
                </div>

                {service.coverImage && (
                    <div className="service-detail-cover">
                        <img
                            src={service.coverImage}
                            alt={service.title}
                        />
                    </div>
                )}
            </section>

            {/* DESCRIPTION */}

            {service.description && (
                <section className="service-detail-description">
                    <span className="service-detail-eyebrow">
                        ABOUT THIS SERVICE
                    </span>

                    <h2>Designed Around Your Vision</h2>

                    <p>{service.description}</p>
                </section>
            )}

            {/* DELIVERABLES */}

            {deliverables.length > 0 && (
                <section className="service-detail-section">
                    <div className="service-detail-heading">
                        <span className="service-detail-eyebrow">
                            WHAT YOU GET
                        </span>
                        <h2>Our Deliverables</h2>
                    </div>

                    <div className="service-deliverables-grid">
                        {deliverables.map((item, index) => (
                            <article
                                className="service-deliverable-card"
                                key={item._id || index}
                            >
                                {item.image && (
                                    <div className="service-deliverable-image">
                                        <img
                                            src={item.image}
                                            alt={item.title}
                                        />
                                    </div>
                                )}

                                <div className="service-deliverable-content">
                                    <span>
                                        {String(index + 1).padStart(2, "0")}
                                    </span>

                                    <h3>{item.title}</h3>

                                    {item.description && (
                                        <p>{item.description}</p>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            )}

            {/* OFFERINGS */}

            {offerings.length > 0 && (
                <section className="service-detail-section service-offerings-section">
                    <div className="service-detail-heading">
                        <span className="service-detail-eyebrow">
                            OUR EXPERTISE
                        </span>
                        <h2>What We Offer</h2>
                    </div>

                    <div className="service-offerings-grid">
                        {offerings.map((item, index) => (
                            <article
                                className="service-offering-card"
                                key={item._id || index}
                            >
                                {item.image && (
                                    <img
                                        src={item.image}
                                        alt={item.title}
                                    />
                                )}

                                <h3>{item.title}</h3>

                                {item.description && (
                                    <p>{item.description}</p>
                                )}
                            </article>
                        ))}
                    </div>
                </section>
            )}

            {/* PROCESS */}

            {process.length > 0 && (
                <section className="service-detail-section">
                    <div className="service-detail-heading">
                        <span className="service-detail-eyebrow">
                            HOW WE WORK
                        </span>
                        <h2>Our Process</h2>
                    </div>

                    <div className="service-process-list">
                        {process.map((item, index) => (
                            <article
                                className="service-process-item"
                                key={item._id || index}
                            >
                                <span>
                                    {String(index + 1).padStart(2, "0")}
                                </span>

                                <div>
                                    <h3>{item.title}</h3>
                                    {item.description && (
                                        <p>{item.description}</p>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            )}

            {/* GALLERY */}

            {gallery.length > 0 && (
                <section className="service-detail-section">
                    <div className="service-detail-heading">
                        <span className="service-detail-eyebrow">
                            OUR WORK
                        </span>
                        <h2>Project Gallery</h2>
                    </div>

                    <div className="service-detail-gallery">
                        {gallery.map((item, index) => {
                            const imageUrl =
                                typeof item === "string"
                                    ? item
                                    : item?.url || item?.image || "";

                            return (
                                <div
                                    className="service-gallery-image"
                                    key={item._id || index}
                                >
                                    {imageUrl && (
                                        <img
                                            src={imageUrl}
                                            alt={
                                                typeof item === "string"
                                                    ? service.title
                                                    : item.alt || service.title
                                            }
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* FAQ */}

            {faqs.length > 0 && (
                <section className="service-detail-section service-faq-section">
                    <div className="service-detail-heading">
                        <span className="service-detail-eyebrow">
                            COMMON QUESTIONS
                        </span>
                        <h2>Frequently Asked Questions</h2>
                    </div>

                    <div className="service-faq-list">
                        {faqs.map((item, index) => (
                            <article
                                className="service-faq-item"
                                key={item._id || index}
                            >
                                <h3>{item.question}</h3>
                                <p>{item.answer}</p>
                            </article>
                        ))}
                    </div>
                </section>
            )}

            {/* CONTACT CTA */}

            <section className="service-detail-cta">
                <span className="service-detail-eyebrow">
                    LET'S CREATE SOMETHING BEAUTIFUL
                </span>

                <h2>Have a Project in Mind?</h2>

                <p>
                    Tell us about your vision. Let's discuss how we can
                    bring your ideas to life.
                </p>

                <Link
                    to={`/contact?service=${encodeURIComponent(service.slug)}`}
                    className="service-cta-link"
                >
                    Get in Touch
                    <ArrowRight size={18} />
                </Link>
            </section>

        </main>
    );
}

export default ServiceDetails;
