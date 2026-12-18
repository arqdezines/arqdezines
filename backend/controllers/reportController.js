
import Invoice from "../models/Invoice.js";
import Payment from "../models/Payment.js";

// ==========================================
// DATE FILTER HELPER
// ==========================================

const getDateRange = (query) => {
    const { startDate, endDate } = query;

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

    if (startDate && !dateRegex.test(startDate)) {
        throw new Error("Invalid start date. Use YYYY-MM-DD.");
    }

    if (endDate && !dateRegex.test(endDate)) {
        throw new Error("Invalid end date. Use YYYY-MM-DD.");
    }

    const isValidDate = (value) => {
        if (!value) return true;

        const date = new Date(`${value}T00:00:00.000Z`);

        return (
            !Number.isNaN(date.getTime()) &&
            date.toISOString().slice(0, 10) === value
        );
    };

    if (!isValidDate(startDate) || !isValidDate(endDate)) {
        throw new Error("Invalid calendar date.");
    }

    if (startDate && endDate && startDate > endDate) {
        throw new Error("Start date cannot be after end date.");
    }

    const getFilter = () => {
        const filter = {};

        if (startDate || endDate) {
            filter.$gte = startDate
                ? new Date(`${startDate}T00:00:00.000Z`)
                : new Date("1970-01-01T00:00:00.000Z");

            if (endDate) {
                const nextDay = new Date(
                    `${endDate}T00:00:00.000Z`
                );

                nextDay.setUTCDate(nextDay.getUTCDate() + 1);

                filter.$lt = nextDay;
            }
        }

        return Object.keys(filter).length ? filter : null;
    };

    return {
        invoiceDateFilter: getFilter(),
        paymentDateFilter: getFilter(),
    };
};

// ==========================================
// GET REPORT SUMMARY
// ==========================================

export const getReportSummary = async (req, res) => {
    try {
        let dateFilters;

        try {
            dateFilters = getDateRange(req.query);
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        const {
            invoiceDateFilter,
            paymentDateFilter,
        } = dateFilters;

        const invoiceMatch = {
            status: "issued",
        };

        if (invoiceDateFilter) {
            invoiceMatch.issueDate = invoiceDateFilter;
        }

        const paymentMatch = {};

        if (paymentDateFilter) {
            paymentMatch.paymentDate = paymentDateFilter;
        }

        const [invoiceSummary, paymentSummary] = await Promise.all([
            Invoice.aggregate([
                {
                    $match: invoiceMatch,
                },
                {
                    $group: {
                        _id: null,
                        totalRevenue: {
                            $sum: "$grandTotal",
                        },
                        totalPaidAmount: {
                            $sum: "$paidAmount",
                        },
                        pendingAmount: {
                            $sum: "$balanceDue",
                        },
                        totalInvoices: {
                            $sum: 1,
                        },
                    },
                },
            ]),

            Payment.aggregate([
                {
                    $match: paymentMatch,
                },
                {
                    $group: {
                        _id: null,
                        totalCollection: {
                            $sum: "$amount",
                        },
                        totalPayments: {
                            $sum: 1,
                        },
                    },
                },
            ]),
        ]);

        const invoiceData = invoiceSummary[0] || {};
        const paymentData = paymentSummary[0] || {};

        return res.status(200).json({
            success: true,
            message: "Report summary fetched successfully.",
            data: {
                totalRevenue: Number(
                    (invoiceData.totalRevenue || 0).toFixed(2)
                ),
                totalCollection: Number(
                    (paymentData.totalCollection || 0).toFixed(2)
                ),
                totalPaidAmount: Number(
                    (invoiceData.totalPaidAmount || 0).toFixed(2)
                ),
                pendingAmount: Number(
                    (invoiceData.pendingAmount || 0).toFixed(2)
                ),
                totalInvoices: invoiceData.totalInvoices || 0,
                totalPayments: paymentData.totalPayments || 0,
            },
        });

    } catch (error) {
        console.error("Get report summary error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch report summary.",
        });
    }
};

// ==========================================
// GET MONTHLY REVENUE
// ==========================================

export const getMonthlyRevenue = async (req, res) => {
    try {
        let dateFilters;

        try {
            dateFilters = getDateRange(req.query);
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        const match = {};

        if (dateFilters.paymentDateFilter) {
            match.paymentDate = dateFilters.paymentDateFilter;
        } else {
            // Default: Last 12 months
            const now = new Date();

            const startDate = new Date(Date.UTC(
                now.getUTCFullYear(),
                now.getUTCMonth() - 11,
                1
            ));

            const endDate = new Date(Date.UTC(
                now.getUTCFullYear(),
                now.getUTCMonth() + 1,
                1
            ));

            match.paymentDate = {
                $gte: startDate,
                $lt: endDate,
            };
        }

        const monthlyRevenue = await Payment.aggregate([
            {
                $match: match,
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m",
                            date: "$paymentDate",
                        },
                    },
                    totalCollection: {
                        $sum: "$amount",
                    },
                    totalPayments: {
                        $sum: 1,
                    },
                },
            },
            {
                $sort: {
                    _id: 1,
                },
            },
            {
                $project: {
                    _id: 0,
                    month: "$_id",
                    totalCollection: {
                        $round: ["$totalCollection", 2],
                    },
                    totalPayments: 1,
                },
            },
        ]);

        return res.status(200).json({
            success: true,
            message: "Monthly revenue fetched successfully.",
            data: monthlyRevenue,
        });

    } catch (error) {
        console.error("Get monthly revenue error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch monthly revenue.",
        });
    }
};

// ==========================================
// GET PAYMENT METHOD BREAKDOWN
// ==========================================

export const getPaymentMethodBreakdown = async (req, res) => {
    try {
        let dateFilters;

        try {
            dateFilters = getDateRange(req.query);
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        const match = {};

        if (dateFilters.paymentDateFilter) {
            match.paymentDate = dateFilters.paymentDateFilter;
        }

        const breakdown = await Payment.aggregate([
            {
                $match: match,
            },
            {
                $group: {
                    _id: "$paymentMode",
                    totalAmount: {
                        $sum: "$amount",
                    },
                    totalPayments: {
                        $sum: 1,
                    },
                },
            },
            {
                $project: {
                    _id: 0,
                    paymentMode: "$_id",
                    totalAmount: {
                        $round: ["$totalAmount", 2],
                    },
                    totalPayments: 1,
                },
            },
            {
                $sort: {
                    totalAmount: -1,
                },
            },
        ]);

        return res.status(200).json({
            success: true,
            message: "Payment method breakdown fetched successfully.",
            data: breakdown,
        });

    } catch (error) {
        console.error("Payment method breakdown error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch payment method breakdown.",
        });
    }
};

// ==========================================
// GET INVOICE-WISE PAYMENT REPORT
// ==========================================

export const getInvoicePaymentReport = async (req, res) => {
    try {
        let dateFilters;

        try {
            dateFilters = getDateRange(req.query);
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        const {
            page = "1",
            limit = "10",
        } = req.query;

        const pageNumber = Number(page);
        const pageSize = Number(limit);

        if (
            !Number.isInteger(pageNumber) ||
            !Number.isInteger(pageSize) ||
            pageNumber < 1 ||
            pageSize < 1 ||
            pageSize > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters.",
            });
        }

        const match = {
            status: "issued",
        };

        if (dateFilters.invoiceDateFilter) {
            match.issueDate = dateFilters.invoiceDateFilter;
        }

        const skip = (pageNumber - 1) * pageSize;

        const [invoices, total] = await Promise.all([
            Invoice.aggregate([
                { $match: match },

                { $sort: { issueDate: -1, createdAt: -1 } },

                { $skip: skip },

                { $limit: pageSize },

                {
                    $lookup: {
                        from: "payments",
                        localField: "_id",
                        foreignField: "invoice",
                        as: "payments",
                    },
                },

                {
                    $project: {
                        invoiceNumber: 1,
                        issueDate: 1,
                        customerDetails: 1,
                        projectDetails: 1,
                        grandTotal: 1,
                        paidAmount: 1,
                        balanceDue: 1,
                        paymentStatus: 1,
                        paymentCount: {
                            $size: "$payments",
                        },
                    },
                },
            ]),

            Invoice.countDocuments(match),
        ]);

        return res.status(200).json({
            success: true,
            message: "Invoice payment report fetched successfully.",
            pagination: {
                total,
                page: pageNumber,
                limit: pageSize,
                totalPages: Math.ceil(total / pageSize),
            },
            data: invoices,
        });

    } catch (error) {
        console.error("Invoice payment report error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch invoice payment report.",
        });
    }
};


