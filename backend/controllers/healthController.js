export const getHealth = (req, res) => {
    res.status(200).json({
        success: true,
        message: "Interior Studio API is running",
        timestamp: new Date().toISOString(),
    });
};