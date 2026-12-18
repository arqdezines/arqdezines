
import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
    ArrowRight,
    MapPin,
    Phone,
    Mail,
    LoaderCircle,
    CheckCircle2,
    AlertCircle,
} from "lucide-react";

import api from "../../services/api";
import "./Contact.css";

const initialForm = {
    name: "",
    phone: "",
    email: "",
    service: "",
    projectType: "",
    propertyType: "",
    location: "",
    areaSqFt: "",
    estimatedBudget: "",
    requirements: "",
    preferredContact: "phone",
};

function Contact() {
    const [searchParams] = useSearchParams();

    const [services, setServices] = useState([]);
    const [form, setForm] = useState(initialForm);

    const [loadingServices, setLoadingServices] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const response = await api.get("/services");

                const result = response.data?.data;

                const serviceList = Array.isArray(result)
                    ? result
                    : result?.services ||
                      response.data?.services ||
                      [];

                setServices(serviceList);

                const selectedService = searchParams.get("service");

                if (selectedService) {
                    const matchedService = serviceList.find(
                        (service) =>
                            service.slug === selectedService ||
                            service.title === selectedService
                    );

                    if (matchedService) {
                        setForm((prev) => ({
                            ...prev,
                            service: matchedService.title,
                        }));
                    }
                }
            } catch (err) {
                console.error("Services fetch error:", err);
                setError(
                    "Unable to load services. You can still submit your enquiry."
                );
            } finally {
                setLoadingServices(false);
            }
        };

        fetchServices();
    }, [searchParams]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        setError("");
        setSuccess("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!form.name.trim() || !form.phone.trim()) {
            setError("Please enter your name and phone number.");
            return;
        }

        if (form.name.trim().length < 2) {
            setError("Please enter a valid name.");
            return;
        }

        if (!/^[0-9+\-\s()]{7,20}$/.test(form.phone.trim())) {
            setError("Please enter a valid phone number.");
            return;
        }

        if (
            form.email.trim() &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
        ) {
            setError("Please enter a valid email address.");
            return;
        }

        try {
            setSubmitting(true);

            const payload = {
                name: form.name.trim(),
                phone: form.phone.trim(),
                email: form.email.trim(),
                service: form.service,
                projectType: form.projectType,
                propertyType: form.propertyType,
                location: form.location.trim(),
                requirements: form.requirements.trim(),
                preferredContact: form.preferredContact,
            };

            if (form.areaSqFt !== "") {
                payload.areaSqFt = Number(form.areaSqFt);
            }

            if (form.estimatedBudget !== "") {
                payload.estimatedBudget = Number(form.estimatedBudget);
            }

            await api.post("/leads", payload);

            setSuccess(
                "Thank you! Your enquiry has been submitted successfully. Our team will contact you soon."
            );

            setForm(initialForm);
        } catch (err) {
            console.error("Enquiry submission error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to submit your enquiry. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="contact-page">

            {/* HERO */}

            <section className="contact-hero">
                <span className="contact-eyebrow">
                    GET IN TOUCH
                </span>

                <h1>
                    Let's Create
                    <br />
                    Something <span>Beautiful.</span>
                </h1>

                <p>
                    Every great space begins with a conversation.
                    Tell us about your vision, and let's bring it to life.
                </p>
            </section>

            {/* CONTACT CONTENT */}

            <section className="contact-main">

                <div className="contact-info">

                    <span className="contact-eyebrow">
                        START A CONVERSATION
                    </span>

                    <h2>
                        We'd Love to
                        <br />
                        Hear From You.
                    </h2>

                    <p className="contact-info-description">
                        Whether you're planning a new home, redesigning
                        an existing space, or looking for architectural
                        guidance, we're here to help.
                    </p>

                    <div className="contact-info-items">

                        <div className="contact-info-item">
                            <div className="contact-info-icon">
                                <Phone size={19} />
                            </div>

                            <div>
                                <span>CALL US</span>
                                <p>Get in touch with our team</p>
                            </div>
                        </div>

                        <div className="contact-info-item">
                            <div className="contact-info-icon">
                                <Mail size={19} />
                            </div>

                            <div>
                                <span>EMAIL US</span>
                                <p>Share your project requirements</p>
                            </div>
                        </div>

                        <div className="contact-info-item">
                            <div className="contact-info-icon">
                                <MapPin size={19} />
                            </div>

                            <div>
                                <span>OUR LOCATION</span>
                                <p>Bihar Sharif, Bihar, India</p>
                            </div>
                        </div>

                    </div>

                    <div className="contact-info-note">
                        <span>ARQ DEZINES</span>
                        <p>
                            Thoughtful spaces. Timeless design.
                        </p>
                    </div>

                </div>

                {/* ENQUIRY FORM */}

                <div className="contact-form-wrapper">

                    <div className="contact-form-heading">
                        <span className="contact-eyebrow">
                            PROJECT ENQUIRY
                        </span>

                        <h2>Tell Us About Your Project</h2>

                        <p>
                            Fill in the details below and we'll get
                            back to you.
                        </p>
                    </div>

                    {success && (
                        <div className="contact-alert contact-alert-success">
                            <CheckCircle2 size={20} />
                            <p>{success}</p>
                        </div>
                    )}

                    {error && (
                        <div className="contact-alert contact-alert-error">
                            <AlertCircle size={20} />
                            <p>{error}</p>
                        </div>
                    )}

                    <form
                        className="contact-form"
                        onSubmit={handleSubmit}
                    >

                        <div className="contact-form-grid">

                            <div className="contact-field">
                                <label htmlFor="name">
                                    Your Name *
                                </label>

                                <input
                                    id="name"
                                    type="text"
                                    name="name"
                                    placeholder="Enter your full name"
                                    value={form.name}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="contact-field">
                                <label htmlFor="phone">
                                    Phone Number *
                                </label>

                                <input
                                    id="phone"
                                    type="tel"
                                    name="phone"
                                    placeholder="Enter your phone number"
                                    value={form.phone}
                                    onChange={handleChange}
                                    maxLength={20}
                                    required
                                />
                            </div>

                            <div className="contact-field">
                                <label htmlFor="email">
                                    Email Address
                                </label>

                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    placeholder="Enter your email"
                                    value={form.email}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="contact-field">
                                <label htmlFor="location">
                                    Project Location
                                </label>

                                <input
                                    id="location"
                                    type="text"
                                    name="location"
                                    placeholder="City / Area"
                                    value={form.location}
                                    onChange={handleChange}
                                    maxLength={200}
                                />
                            </div>

                            <div className="contact-field">
                                <label htmlFor="service">
                                    Interested Service
                                </label>

                                <select
                                    id="service"
                                    name="service"
                                    value={form.service}
                                    onChange={handleChange}
                                >
                                    <option value="">
                                        Select a service
                                    </option>

                                    {services.map((service) => (
                                        <option
                                            key={service._id || service.slug}
                                            value={service.title}
                                        >
                                            {service.title}
                                        </option>
                                    ))}
                                </select>

                                {loadingServices && (
                                    <small>Loading services...</small>
                                )}
                            </div>

                            <div className="contact-field">
                                <label htmlFor="projectType">
                                    Project Type
                                </label>

                                <select
                                    id="projectType"
                                    name="projectType"
                                    value={form.projectType}
                                    onChange={handleChange}
                                >
                                    <option value="">Select project type</option>
                                    <option value="Residential">Residential</option>
                                    <option value="Commercial">Commercial</option>
                                    <option value="Renovation">Renovation</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div className="contact-field">
                                <label htmlFor="propertyType">
                                    Property Type
                                </label>

                                <select
                                    id="propertyType"
                                    name="propertyType"
                                    value={form.propertyType}
                                    onChange={handleChange}
                                >
                                    <option value="">Select property type</option>
                                    <option value="Independent House">Independent House</option>
                                    <option value="Apartment">Apartment</option>
                                    <option value="Villa">Villa</option>
                                    <option value="Office">Office</option>
                                    <option value="Shop">Shop</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div className="contact-field">
                                <label htmlFor="areaSqFt">
                                    Area (Sq. Ft.)
                                </label>

                                <input
                                    id="areaSqFt"
                                    type="number"
                                    name="areaSqFt"
                                    min="1"
                                    placeholder="e.g. 1500"
                                    value={form.areaSqFt}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="contact-field">
                                <label htmlFor="estimatedBudget">
                                    Estimated Budget (₹)
                                </label>

                                <input
                                    id="estimatedBudget"
                                    type="number"
                                    name="estimatedBudget"
                                    min="1"
                                    placeholder="Your approximate budget"
                                    value={form.estimatedBudget}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="contact-field">
                                <label htmlFor="preferredContact">
                                    Preferred Contact Method
                                </label>

                                <select
                                    id="preferredContact"
                                    name="preferredContact"
                                    value={form.preferredContact}
                                    onChange={handleChange}
                                >
                                    <option value="phone">Phone Call</option>
                                    <option value="whatsapp">WhatsApp</option>
                                    <option value="email">Email</option>
                                </select>
                            </div>

                        </div>

                        <div className="contact-field contact-message-field">
                            <label htmlFor="requirements">
                                Tell Us About Your Requirements
                            </label>

                            <textarea
                                id="requirements"
                                name="requirements"
                                placeholder="Describe your project, ideas and expectations..."
                                rows="5"
                                maxLength={3000}
                                value={form.requirements}
                                onChange={handleChange}
                            />
                        </div>

                        <button
                            type="submit"
                            className="contact-submit"
                            disabled={submitting}
                        >
                            {submitting ? (
                                <>
                                    <LoaderCircle
                                        size={18}
                                        className="contact-submit-spinner"
                                    />
                                    Submitting...
                                </>
                            ) : (
                                <>
                                    Submit Enquiry
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>

                        <p className="contact-form-disclaimer">
                            Your information will only be used to respond
                            to your project enquiry.
                        </p>

                    </form>

                </div>

            </section>

            {/* BOTTOM CTA */}

            <section className="contact-bottom">
                <span className="contact-eyebrow">
                    HAVE A PROJECT IN MIND?
                </span>

                <h2>
                    Let's Build Something
                    <br />
                    Meaningful Together.
                </h2>

                <Link to="/portfolio" className="contact-bottom-link">
                    Explore Our Projects
                    <ArrowRight size={18} />
                </Link>
            </section>

        </main>
    );
}

export default Contact;
