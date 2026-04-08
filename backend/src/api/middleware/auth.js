import jwt from 'jsonwebtoken';
import User from '../../models/User.model.js';

export async function authenticate(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        console.log('AUTH MIDDLEWARE - Header:', authHeader ? 'Present' : 'MISSING');
        
        const token = authHeader?.replace('Bearer ', '');
        if (token) console.log('AUTH MIDDLEWARE - Token snippet:', token.substring(0, 15) + '...');

        if (!token) {
            console.log('AUTH MIDDLEWARE - Rejecting: Token missing');
            return res.status(401).json({
                success: false,
                error: { message: 'Authentication required' }
            });
        }

        // DEMO BYPASS: skip real JWT check for mock tokens
        if (token.trim() === 'mock-jwt-token-123') {
            console.log('AUTH MIDDLEWARE - Mock token detected, bypassing verification');
            req.user = { id: 1, name: 'Demo User', role: 'user', isActive: true };
            return next();
        }

        console.log('AUTH MIDDLEWARE - Verifying real token...');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key_here');
        const user = await User.findByPk(decoded.userId);

        if (!user || !user.isActive) {
            console.log('AUTH MIDDLEWARE - Rejecting: User not found or inactive');
            return res.status(401).json({
                success: false,
                error: { message: 'Invalid or inactive user' }
            });
        }

        req.user = user;
        console.log('AUTH MIDDLEWARE - Verification successful for user:', user.email);
        next();
    } catch (error) {
        console.log('AUTH MIDDLEWARE - Error during verification:', error.message);
        return res.status(401).json({
            success: false,
            error: { message: 'Invalid or expired token: ' + error.message }
        });
    }
}

export function authorize(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: { message: 'Authentication required' }
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                error: { message: 'Insufficient permissions' }
            });
        }

        next();
    };
}
