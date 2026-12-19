
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Layouts
import SettingsLayout from "./layouts/SettingsLayout/SettingsLayout";
import AdminLayout from "./layouts/AdminLayout/AdminLayout";

// Authentication
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/admin/ProtectedRoute/ProtectedRoute";

// Shared Components
import Navbar from "./components/Navbar/Navbar";
import SEO from "./components/SEO/SEO";

// Public Pages
import Home from "./pages/Home/Home";
import Portfolio from "./pages/Portfolio/Portfolio";
import ProjectDetails from "./pages/ProjectDetails/ProjectDetails";
import PublicServices from "./pages/Services/Services";
import ServiceDetails from "./pages/ServiceDetails/ServiceDetails";
import About from "./pages/About/About";
import Contact from "./pages/Contact/Contact";

// Admin Authentication
import AdminLogin from "./pages/Admin/Login/Login";

// Admin Overview
import Dashboard from "./pages/Admin/Dashboard/Dashboard";

// Business Management
import Leads from "./pages/Admin/Leads/Leads";
import LeadDetails from "./pages/Admin/Leads/LeadDetails";
import FollowUps from "./pages/Admin/FollowUps/FollowUps";

import Quotations from "./pages/Admin/Quotations/Quotations";
import CreateQuotation from "./pages/Admin/Quotations/CreateQuotation";
import QuotationDetails from "./pages/Admin/Quotations/QuotationDetails";

import ClientProjects from "./pages/Admin/ClientProjects/ClientProjects";
import ClientProjectDetails from "./pages/Admin/ClientProjects/ClientProjectDetails";

import Invoices from "./pages/Admin/Invoices/Invoices";
import InvoiceDetails from "./pages/Admin/Invoices/InvoiceDetails";
import CreateInvoice from "./pages/Admin/Invoices/CreateInvoice";

import Reports from "./pages/Admin/Reports/Reports";

// Website Management
import Projects from "./pages/Admin/Projects/Projects";
import Services from "./pages/Admin/Services/Services";
import Media from "./pages/Admin/Media/Media";

// Admin Settings
import CompanyProfile from "./pages/Admin/Settings/CompanyProfile";
import Authentication from "./pages/Admin/Settings/Authentication";

// Global Styles
import "./styles/global.css";
import "./components/admin/ProtectedRoute/ProtectedRoute.css";

// ==========================================
// PLACEHOLDER COMPONENT
// ==========================================

const Placeholder = ({ title }) => (
    <main
        className="container"
        style={{ padding: "100px 0" }}
    >
        <h1>{title}</h1>
        <p>Page development coming next.</p>
    </main>
);

// ==========================================
// APPLICATION
// ==========================================

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>

                    {/* ==========================================
                        CUSTOMER WEBSITE
                    ========================================== */}

                    {/* HOME */}

                    <Route
                        path="/"
                        element={
                            <>
                                <SEO />
                                <Navbar />
                                <Home />
                            </>
                        }
                    />

                    {/* PORTFOLIO — COMPONENT LEVEL SEO */}

                    <Route
                        path="/portfolio"
                        element={
                            <>
                                <Navbar />
                                <Portfolio />
                            </>
                        }
                    />

                    {/* PROJECT DETAILS — DYNAMIC SEO */}

                    <Route
                        path="/portfolio/:slug"
                        element={
                            <>
                                <Navbar />
                                <ProjectDetails />
                            </>
                        }
                    />

                    {/* ABOUT */}

                    <Route
                        path="/about"
                        element={
                            <>
                                <SEO
                                    title="About Our Architecture & Design Studio"
                                    description="Discover ARQ DEZINES, our design philosophy, architectural expertise and commitment to creating functional, elegant and timeless spaces."
                                />
                                <Navbar />
                                <About />
                            </>
                        }
                    />

                    {/* SERVICES — COMPONENT LEVEL SEO */}

                    <Route
                        path="/services"
                        element={
                            <>
                                <Navbar />
                                <PublicServices />
                            </>
                        }
                    />

                    {/* SERVICE DETAILS — DYNAMIC SEO */}

                    <Route
                        path="/services/:slug"
                        element={
                            <>
                                <Navbar />
                                <ServiceDetails />
                            </>
                        }
                    />

                    {/* CONTACT */}

                    <Route
                        path="/contact"
                        element={
                            <>
                                <SEO
                                    title="Contact Us & Book a Design Consultation"
                                    description="Contact ARQ DEZINES to discuss your architecture, interior design or space planning requirements and book a design consultation."
                                />
                                <Navbar />
                                <Contact />
                            </>
                        }
                    />

                    {/* ==========================================
                        ADMIN LOGIN
                    ========================================== */}

                    <Route
                        path="/api/admin"
                        element={
                            <>
                                <SEO
                                    title="Admin Login"
                                    description="ARQ DEZINES Administration Portal"
                                    noIndex={true}
                                />
                                <AdminLogin />
                            </>
                        }
                    />

                    {/* ==========================================
                        PROTECTED ADMIN PANEL
                    ========================================== */}

                    <Route
                        element={
                            <>
                                <SEO
                                    title="Admin Dashboard"
                                    description="ARQ DEZINES Business Management Portal"
                                    noIndex={true}
                                />
                                <ProtectedRoute />
                            </>
                        }
                    >
                        <Route
                            path="/api/admin/dashboard"
                            element={<AdminLayout />}
                        >

                            {/* ==========================================
                                OVERVIEW
                            ========================================== */}

                            <Route
                                index
                                element={<Dashboard />}
                            />

                            {/* ==========================================
                                BUSINESS MANAGEMENT
                            ========================================== */}

                            {/* LEADS */}

                            <Route
                                path="leads"
                                element={<Leads />}
                            />

                            <Route
                                path="leads/:id"
                                element={<LeadDetails />}
                            />

                            {/* FOLLOW-UPS */}

                            <Route
                                path="follow-ups"
                                element={<FollowUps />}
                            />

                            {/* QUOTATIONS */}

                            <Route
                                path="quotations/create"
                                element={<CreateQuotation />}
                            />

                            <Route
                                path="quotations/:id"
                                element={<QuotationDetails />}
                            />

                            <Route
                                path="quotations"
                                element={<Quotations />}
                            />

                            {/* CLIENT PROJECTS */}

                            <Route
                                path="client-projects/:id"
                                element={<ClientProjectDetails />}
                            />

                            <Route
                                path="client-projects"
                                element={<ClientProjects />}
                            />

                            {/* INVOICES */}

                            <Route
                                path="invoices/create"
                                element={<CreateInvoice />}
                            />

                            <Route
                                path="invoices/:id"
                                element={<InvoiceDetails />}
                            />

                            <Route
                                path="invoices"
                                element={<Invoices />}
                            />

                            {/* REPORTS */}

                            <Route
                                path="reports"
                                element={<Reports />}
                            />

                            {/* ==========================================
                                WEBSITE MANAGEMENT
                            ========================================== */}

                            {/* PROJECT MANAGEMENT */}

                            <Route
                                path="projects"
                                element={<Projects />}
                            />

                            {/* SERVICE MANAGEMENT */}

                            <Route
                                path="services"
                                element={<Services />}
                            />

                            {/* MEDIA MANAGEMENT */}

                            <Route
                                path="media"
                                element={<Media />}
                            />

                            {/* ==========================================
                                CONTENT & SETTINGS
                            ========================================== */}

                            <Route
                                path="settings"
                                element={<SettingsLayout />}
                            >

                                {/* DEFAULT SETTINGS PAGE */}

                                <Route
                                    index
                                    element={
                                        <Navigate
                                            to="company-profile"
                                            replace
                                        />
                                    }
                                />

                                {/* COMPANY PROFILE */}

                                <Route
                                    path="company-profile"
                                    element={<CompanyProfile />}
                                />

                                {/* AUTHENTICATION */}

                                <Route
                                    path="authentication"
                                    element={<Authentication />}
                                />

                                {/* USER & ROLE MANAGEMENT */}

                                <Route
                                    path="users"
                                    element={
                                        <Placeholder
                                            title="User & Role Management"
                                        />
                                    }
                                />

                                {/* NOTIFICATIONS */}

                                <Route
                                    path="notifications"
                                    element={
                                        <Placeholder
                                            title="Notifications"
                                        />
                                    }
                                />

                                {/* BACKUP & DATA */}

                                <Route
                                    path="backup"
                                    element={
                                        <Placeholder
                                            title="Backup & Data"
                                        />
                                    }
                                />

                                {/* WEBSITE CONFIGURATION */}

                                <Route
                                    path="website"
                                    element={
                                        <Placeholder
                                            title="Website Configuration"
                                        />
                                    }
                                />

                            </Route>

                        </Route>
                    </Route>

                    {/* ==========================================
                        404 - PAGE NOT FOUND
                    ========================================== */}

                    <Route
                        path="*"
                        element={
                            <>
                                <SEO
                                    title="404 - Page Not Found"
                                    description="The requested page could not be found."
                                    noIndex={true}
                                />

                                <Placeholder
                                    title="404 - Page Not Found"
                                />
                            </>
                        }
                    />

                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
