import jwt from "jsonwebtoken";

const generateToken = (adminId, tokenVersion = 0) => {
    return jwt.sign(
        {
            id: adminId,
            tokenVersion,
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "1d",
        }
    );
};

export default generateToken;