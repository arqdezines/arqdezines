
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, LoaderCircle } from "lucide-react";
import api from "../../services/api";
import "./Services.css";

function Services() {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchServices = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/services");

                const result = response.data?.data;

                const serviceList = Array.isArray(result)
                    ? result
                    : result?.services ||
                      response.data?.services ||
                      [];

                setServices(serviceList);
            } catch (err) {
                console.error("Services fetch error:", err);
                setError(
                    err.response?.data?.message ||
                    "Unable to load services. Please try again later."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchServices();
    }, []);

    if (loading) {
        return (
            <main className="services-loading">
                <LoaderCircle className="services-spinner" />
                <p>Loading our services...</p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="services-message">
                <h2>Something went wrong</h2>
                <p>{error}</p>
            </main>
        );
    }

    return (
        <main className="services-page">

            <section className="services-hero">
                <span className="services-eyebrow">WHAT WE DO</span>
                <h1>
                    Thoughtful Design.
                    <br />
                    Exceptional Spaces.
                </h1>
                <p>
                    From architectural planning to detailed interior
                    design, we create spaces that balance aesthetics,
                    functionality and your lifestyle.
                </p>
            </section>

            <section className="services-list-section">
                <div className="services-section-heading">
                    <span className="services-eyebrow">OUR EXPERTISE</span>
                    <h2>Services We Offer</h2>
                </div>

                {services.length === 0 ? (
                    <div className="services-message">
                        <h2>Services Coming Soon</h2>
                        <p>We are currently updating our services.</p>
                    </div>
                ) : (
                    <div className="services-grid">
                        {services.map((service) => (
                            <article
                                className="service-card"
                                key={service._id || service.slug}
                            >
                                <div className="service-card-image">
                                    {service.coverImage ? (
                                        <img
                                            src={service.coverImage}
                                            alt={service.title}
                                        />
                                    ) : (
                                        <div className="service-image-placeholder">
                                            No Image Available
                                        </div>
                                    )}
                                </div>

                                <div className="service-card-content">
                                    <span className="service-card-number">
                                        {String(
                                            services.indexOf(service) + 1
                                        ).padStart(2, "0")}
                                    </span>

                                    <h3>{service.title}</h3>

                                    <p>
                                        {service.shortDescription ||
                                            service.description}
                                    </p>

                                    <Link
                                        to={`/services/${service.slug}`}
                                        className="service-card-link"
                                    >
                                        Explore Service
                                        <ArrowRight size={18} />
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>

        </main>
    );
}

export default Services;
