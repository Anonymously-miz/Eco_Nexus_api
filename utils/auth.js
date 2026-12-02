import jwt from "jsonwebtoken";

const SECRET = "0931d73f8beaac67cee1635b8b68d748cdf3a4ed550665cbdce2b91dbb4ead10";

export function createToken(user){
    return jwt.sign(
        {id: user.id, email: user.email, role: user.role},
        SECRET,
        {expiresIn: "24h"}
    );
};

export function verifyToken(token){
    try{
        return jwt.verify(token, SECRET);
    }catch (err){
        return null;
    }
};

export function authMiddleware(req, res, next){
    const authHeader = req.headers.authorization;
    if (!authHeader){
        return res.status(401).json({message: "No token provided"});
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    if (!decoded){
        return res.status(401).json({message: "invalid or expired token"});
    }

    req.user = decoded;

    next();
}

// Middleware factory: Check if logged-in user has required role
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: `Access denied. Required role: ${allowedRoles.join(' or ')}` });
    }

    next();
  };
}