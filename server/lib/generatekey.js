import { V3 } from "paseto";
import { createSecretKey } from 'crypto';

// For V3.encrypt, the key must be exactly 32 bytes (256 bits).
// In production, keep this in your .env file
const secretKey = createSecretKey(Buffer.from("super-secret-key-32-bytes-long!!"));

const generateToken = async (res, userId) => {
    try {
        const token = await V3.encrypt({ userId }, secretKey, { expiresIn: '1d' });
        
        res.cookie('token', token, {
            secure: process.env.NODE_ENV !== "development",
            httpOnly: true,
            sameSite: "strict",
            maxAge: 1 * 24 * 60 * 60 * 1000 // 1 day
        });
    } catch (error) {
        console.error("Error generating PASETO token:", error);
    }
}

export default generateToken;
