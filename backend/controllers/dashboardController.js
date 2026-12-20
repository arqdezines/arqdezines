import Project from "../models/Project.js";
import Service from "../models/Service.js";
import Media from "../models/Media.js";
import Lead from "../models/Lead.js";
import Quotation from "../models/Quotation.js";
import ClientProject from "../models/ClientProject.js";
import Invoice from "../models/Invoice.js";
import Payment from "../models/Payment.js";

// ==========================================
// HELPERS
// ==========================================

const roundAmount = (value) =>
    Number(Number(value || 0).toFixed(2));

const getRecentRecords = async (
    Model,
    titleField,
    type,
    path,
    filter = {}
) => {
    const records = await Model.find(filter)
        .select(`${titleField} createdAt updatedAt`)
        .sort({ updatedAt: -1 })
        .limit(5)
        .lean();

    return records.map((record) => ({
        id: record._id,
        type,
        title: record[titleField],
        path,
        updatedAt: record.updatedAt || record.createdAt,
    }));
};

// ==========================================
// FINANCIAL OVERVIEW
// ==========================================

const getFinancialOverview = async () => {
    const [invoiceSummary, paymentSummary] =
        await Promise.all([
            Invoice.aggregate([
                {
                    $match: {
                        status: "issued",
                    },
                },
                {
                    $group: {
                        _id: null,

                        totalInvoiced: {
                            $sum: "$grandTotal",
                        },

                        outstandingPayments: {
                            $sum: "$balanceDue",
                        },

                        totalIssuedInvoices: {
                            $sum: 1,
                        },
                    },
                },
            ]),

            Payment.aggregate([
                {
                    $group: {
                        _id: null,

                        totalPaymentsReceived: {
                            $sum: "$amount",
                        },

                        totalPayments: {
                            $sum: 1,
                        },
                    },
                },
            ]),
        ]);

    const invoices = invoiceSummary[0] || {};
    const payments = paymentSummary[0] || {};

    return {
        currency: "INR",

        totalInvoiced: roundAmount(
            invoices.totalInvoiced
        ),

        outstandingPayments: roundAmount(
            invoices.outstandingPayments
        ),

        totalPaymentsReceived: roundAmount(
            payments.totalPaymentsReceived
        ),

        totalIssuedInvoices:
            invoices.totalIssuedInvoices || 0,

        totalPayments:
            payments.totalPayments || 0,
    };
};

// ==========================================
// DASHBOARD OVERVIEW
// ==========================================

export const getDashboardOverview = async (
    req,
    res,
    next
) => {
    try {
        const isAdmin = req.admin.role === "admin";

        const now = new Date();

        const [
            totalProjects,
            publishedProjects,
            featuredProjects,
            totalServices,
            publishedServices,
            mediaFiles,
            totalLeads,
            newLeads,
            convertedLeads,
            pendingFollowUpResult,
            pendingQuotationApprovals,
            pendingInvoiceApprovals,
            activeClientProjects,
            completedClientProjects,
            onHoldClientProjects,
            financialOverview,
        ] = await Promise.all([

            // WEBSITE MANAGEMENT

            Project.countDocuments(),

            Project.countDocuments({
                isPublished: true,
            }),

            Project.countDocuments({
                isPublished: true,
                featured: true,
            }),

            Service.countDocuments(),

            Service.countDocuments({
                isPublished: true,
            }),

            Media.countDocuments(),

            // LEAD MANAGEMENT

            Lead.countDocuments(),

            Lead.countDocuments({
                status: "new",
            }),

            Lead.countDocuments({
                status: "converted",
            }),

            // FOLLOW-UP MANAGEMENT

            Lead.aggregate([
                {
                    $unwind: "$followUps",
                },
                {
                    $match: {
                        "followUps.status": "pending",
                    },
                },
                {
                    $group: {
                        _id: null,

                        pending: {
                            $sum: 1,
                        },

                        overdue: {
                            $sum: {
                                $cond: [
                                    {
                                        $lt: [
                                            "$followUps.scheduledAt",
                                            now,
                                        ],
                                    },
                                    1,
                                    0,
                                ],
                            },
                        },
                    },
                },
            ]),

            // INTERNAL APPROVALS

            Quotation.countDocuments({
                approvalStatus: "pending",
            }),

            Invoice.countDocuments({
                approvalStatus: "pending",
            }),

            // CLIENT PROJECT MANAGEMENT

            ClientProject.countDocuments({
                status: {
                    $in: [
                        "planning",
                        "in-progress",
                    ],
                },
            }),

            ClientProject.countDocuments({
                status: "completed",
            }),

            ClientProject.countDocuments({
                status: "on-hold",
            }),

            // FINANCIAL OVERVIEW — ADMIN ONLY

            isAdmin
                ? getFinancialOverview()
                : Promise.resolve(null),
        ]);

        const followUpData =
            pendingFollowUpResult[0] || {};

        const leadConversionRate =
            totalLeads > 0
                ? Number(
                    (
                        (convertedLeads / totalLeads) *
                        100
                    ).toFixed(2)
                )
                : 0;

        // ==========================================
        // RECENT UPDATES
        // ==========================================

        const recentQueries = [
            getRecentRecords(
                Project,
                "title",
                "project",
                "/api/admin/dashboard/projects"
            ),

            getRecentRecords(
                Service,
                "title",
                "service",
                "/api/admin/dashboard/services"
            ),

            getRecentRecords(
                Media,
                "originalName",
                "media",
                "/api/admin/dashboard/media"
            ),

            getRecentRecords(
                Lead,
                "name",
                "lead",
                "/api/admin/dashboard/leads"
            ),

            getRecentRecords(
                Quotation,
                "quotationNumber",
                "quotation",
                "/api/admin/dashboard/quotations"
            ),

            getRecentRecords(
                ClientProject,
                "projectName",
                "client-project",
                "/api/admin/dashboard/client-projects"
            ),

            getRecentRecords(
                Invoice,
                "invoiceNumber",
                "invoice",
                "/api/admin/dashboard/invoices"
            ),
        ];

        if (isAdmin) {
            recentQueries.push(
                getRecentRecords(
                    Payment,
                    "paymentNumber",
                    "payment",
                    "/api/admin/dashboard/reports"
                )
            );
        }

        const recentResults =
            await Promise.all(recentQueries);

        const recentUpdates = recentResults
            .flat()
            .sort(
                (a, b) =>
                    new Date(b.updatedAt) -
                    new Date(a.updatedAt)
            )
            .slice(0, 10);

        // ==========================================
        // FINAL RESPONSE
        // ==========================================

        return res.status(200).json({
            success: true,

            message:
                "Dashboard overview fetched successfully.",

            data: {
                business: {
                    totalLeads,
                    newLeads,
                    convertedLeads,
                    leadConversionRate,

                    pendingFollowUps:
                        followUpData.pending || 0,

                    overdueFollowUps:
                        followUpData.overdue || 0,

                    pendingQuotationApprovals,

                    pendingInvoiceApprovals,

                    totalPendingApprovals:
                        pendingQuotationApprovals +
                        pendingInvoiceApprovals,

                    activeClientProjects,
                    completedClientProjects,
                    onHoldClientProjects,
                },

                website: {
                    totalProjects,
                    publishedProjects,
                    featuredProjects,

                    draftProjects:
                        totalProjects - publishedProjects,

                    totalServices,
                    publishedServices,

                    draftServices:
                        totalServices - publishedServices,

                    mediaFiles,
                },

                financial: financialOverview,

                analytics: {
                    status: "not-configured",
                    websiteViews: null,
                    activeUsers: null,
                    sessions: null,
                },

                recentUpdates,

                generatedAt: new Date().toISOString(),
            },
        });

    } catch (error) {
        console.error(
            "Dashboard overview error:",
            error
        );

        next(error);
    }
};