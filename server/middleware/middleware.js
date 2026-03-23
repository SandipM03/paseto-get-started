import User from '../modules/user.js';
import { V3 } from "paseto";
import { createSecretKey } from 'crypto';

// The key must match the one used in generatekey.js
const secretKey = createSecretKey(Buffer.from("super-secret-key-32-bytes-long!!"));

// handle authentication checks before a user hits a private route.
const authMiddleware = async (req, res, next) => {
    try {
        // Extract the token from cookies (make sure cookie-parser is used in express)
        const token = req.cookies.token;
        if (!token) {
             return res.status(401).json({ message: 'Unauthorized, no token' });
        }
        
        // Decrypt the PASETO token
        const payload = await V3.decrypt(token, secretKey);
        
        const user = await User.findById(payload.userId).select("-password");
        if (!user) {
            return res.status(401).json({ message: 'Unauthorized, user not found' });
        }
        
        req.user = user;
        next();
    } catch (error) {
        console.error("Auth error:", error);
        return res.status(401).json({ message: 'Unauthorized, invalid token' });
    }
}
export default authMiddleware;