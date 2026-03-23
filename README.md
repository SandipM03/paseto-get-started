# PASETO Authentication Project

This project demonstrates how to implement secure user authentication using PASETO (Platform-Agnostic Security Tokens) in a Node.js/Express backend and a React frontend.

## How to Use PASETO (Node.js)

Implementing PASETO in Node.js is incredibly straightforward and removes the cryptographic footguns found in older token formats.

**1. Install Dependencies:**
```bash
npm install paseto
```

**2. Configure a Secret Key:**
PASETO (specifically V1 and V3 local tokens) requires an exact 32-byte secret key for symmetric encryption.
```javascript
import { createSecretKey } from 'crypto';

// In production, load this from process.env
const secretKey = createSecretKey(Buffer.from("super-secret-key-32-bytes-long!!"));
```

**3. Generate (Encrypt) a Token:**
Use `V3.encrypt` to generate a token. We encapsulate it inside an `httpOnly` cookie for security.
```javascript
import { V3 } from "paseto";

const generateToken = async (res, userId) => {
    const token = await V3.encrypt({ userId }, secretKey, { expiresIn: '1d' });
    
    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV !== "development",
        sameSite: "strict",
        maxAge: 86400000 // 1 day
    });
}
```

**4. Verify (Decrypt) a Token:**
Extract the token from the request cookie and use `V3.decrypt`.
```javascript
const payload = await V3.decrypt(token, secretKey);
// payload yields { userId: '...'}
```

---

## PASETO vs JWT vs Cookies (5-Point Comparison)

Here is a 5-point look at how PASETO stands out against JSON Web Tokens (JWT) and traditional Session Cookies:

**1. Security by Default (Algorithm Agility)**
- **JWT:** Contains an explosive flaw known as "algorithm agility" where the header dictates the algorithm. Attackers have historically exploited this by changing the header to `alg: none` to bypass security.
- **PASETO:** Explicitly versioned (V1, V2, V3, V4). The algorithm is tied to the version, taking the choice entirely out of the attacker’s (and developer's) hands.

**2. Payload Visibility (Encryption)**
- **JWT:** Typically just base64-encoded. Anyone who intercepts a JWT (or grabs it from local storage) can trivially decode and read the user data inside the payload.
- **PASETO:** "Local" PASETO tokens (V1/V3 symmetric) naturally encrypt the entire payload. Even if intercepted, the data inside the token is unreadable garbage without the 32-byte server secret.

**3. Foolproof Implementation**
- **JWT:** Gives developers far too many options. Developers often make mistakes, such as using weak parsing libraries or mishandling symmetric vs asymmetric validation boundaries. 
- **PASETO:** Built around a specification restricting options down to the bare minimum. You only choose "Local" (Symmetric key for your own API) or "Public" (Asymmetric key pairs for third parties), making it extremely hard to mess up.

**4. Tamper Resistance**
- **JWT:** Relies on signatures appended to the base64 string.
- **PASETO:** Enforces strict Authenticated Encryption with Associated Data (AEAD) natively. If even a single byte of the token gets altered or tampered with, the mathematical decryption forcefully rejects it immediately.

**5. Storage vs Token Format (The Role of Cookies)**
- **Cookies:** Cookies are *not* a token format; they are a browser transport mechanism. Traditional session cookies rely on saving complex session states in a server database.
- **PASETO & JWT:** Both are *Stateless* token formats. However, the best practice is to **combine them**: store your encrypted PASETO token *inside* an `httpOnly` Cookie! This gives you the statelessness of PASETO while making it immune to frontend XSS (Cross-site Scripting) attacks, which is what we implemented in this application.