
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import SettingsLayout from "./layouts/SettingsLayout/SettingsLayout";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/admin/ProtectedRoute/ProtectedRoute";

import Navbar from "./components/Navbar/Navbar";

import Home from "./pages/Home/Home";
import Portfolio from "./pages/Portfolio/Portfolio";
import ProjectDetails from "./pages/ProjectDetails/ProjectDetails";

import AdminLogin from "./pages/Admin/Login/Login";
import AdminLayout from "./layouts/AdminLayout/AdminLayout";
import Dashboard from "./pages/Admin/Dashboard/Dashboard";
import Projects from "./pages/Admin/Projects/Projects";
import Services from "./pages/Admin/Services/Services";
import Media from "./pages/Admin/Media/Media";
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

import PublicServices from "./pages/Services/Services";
import About from "./pages/About/About";
import ServiceDetails from "./pages/ServiceDetails/ServiceDetails";
import Contact from "./pages/Contact/Contact";
import CompanyProfile from "./pages/Admin/Settings/CompanyProfile";
import Authentication from "./pages/Admin/Settings/Authentication";

import "./styles/global.css";
import "./components/admin/ProtectedRoute/ProtectedRoute.css";

const Placeholder = ({ title }) => (
    <main className="container" style={{ padding: "100px 0" }}>
        <h1>{title}</h1>
        <p>Page development coming next.</p>
    </main>
);

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>

                    {/* CUSTOMER WEBSITE */}

                    <Route
                        path="/"
                        element={<><Navbar /><Home /></>}
                    />

                    <Route
                        path="/portfolio"
                        element={<><Navbar /><Portfolio /></>}
                    />

                    <Route
                        path="/portfolio/:slug"
                        element={<><Navbar /><ProjectDetails /></>}
                    />

                    <Route
                        path="/about"
                        element={
                            <>
                                <Navbar />
                                <About />
                            </>
                        }
                    />

                    <Route
                        path="/services"
                        element={<><Navbar /><PublicServices /></>}
                    />

                    <Route
                        path="/services/:slug"
                        element={<><Navbar /><ServiceDetails /></>}
                    />

                    <Route
                        path="/contact"
                        element={<><Navbar /><Contact /></>}
                    />

                    {/* ADMIN LOGIN */}

                    <Route
                        path="/api/admin"
                        element={<AdminLogin />}
                    />

                    {/* PROTECTED ADMIN PANEL */}

                    <Route element={<ProtectedRoute />}>
                        <Route
                            path="/api/admin/dashboard"
                            element={<AdminLayout />}
                        >

                            {/* OVERVIEW */}

                            <Route
                                index
                                element={<Dashboard />}
                            />

                            {/* BUSINESS MANAGEMENT */}

                            <Route
                                path="leads"
                                element={<Leads />}
                            />

                            <Route
                                path="leads/:id"
                                element={<LeadDetails />}
                            />

                            <Route
                                path="follow-ups"
                                element={<FollowUps />}
                            />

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


                            <Route
                                path="client-projects/:id"
                                element={<ClientProjectDetails />}
                            />

                            <Route
                                path="client-projects"
                                element={<ClientProjects />}
                            />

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

                            <Route
                                path="reports"
                                element={<Reports />}
                            />

                            {/* WEBSITE MANAGEMENT */}

                            <Route
                                path="projects"
                                element={<Projects />}
                            />

                            <Route
                                path="services"
                                element={<Services />}
                            />

                            <Route
                                path="media"
                                element={<Media />}
                            />

                            {/* CONTENT & SETTINGS */}

                            <Route path="settings" element={<SettingsLayout />}>
                                <Route
                                    index
                                    element={<Navigate to="company-profile" replace />}
                                />

                                <Route
                                    path="company-profile"
                                    element={<CompanyProfile />}
                                />

                                <Route
                                    path="authentication"
                                    element={<Authentication />}
                                />

                                <Route
                                    path="users"
                                    element={<Placeholder title="User & Role Management" />}
                                />

                                <Route
                                    path="notifications"
                                    element={<Placeholder title="Notifications" />}
                                />

                                <Route
                                    path="backup"
                                    element={<Placeholder title="Backup & Data" />}
                                />

                                <Route
                                    path="website"
                                    element={<Placeholder title="Website Configuration" />}
                                />
                            </Route>

                        </Route>
                    </Route>

                    {/* 404 */}

                    <Route
                        path="*"
                        element={<Placeholder title="404 - Page Not Found" />}
                    />

                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
