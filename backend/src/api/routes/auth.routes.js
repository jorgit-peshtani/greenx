import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../../models/User.model.js';

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
    try {
        const { email, password, firstName, lastName, phone } = req.body;

        // Check if user exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                error: { message: 'Email already registered' }
            });
        }

        // Create user
        const user = await User.create({
            email,
            password,
            firstName,
            lastName,
            phone
        });

        // Generate token
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET || 'greenx_secret_default_2026',
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.status(201).json({
            success: true,
            data: {
                user: user.toJSON(),
                token
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const emailRaw = req.body.email;
        const passwordRaw = req.body.password;
        
        console.log('\n--- LOGIN REQUEST ---');
        console.log(`Email Raw: [${emailRaw}] (len: ${emailRaw?.length})`);
        console.log(`Password Raw: [${passwordRaw}] (len: ${passwordRaw?.length})`);

        const email = emailRaw?.trim().toLowerCase();
        console.log(`Email Normalized: [${email}]`);

        // Find user
        const user = await User.findOne({ where: { email } });
        if (!user) {
            console.log(`❌ FAILED: User not found for: [${email}]`);
            return res.status(401).json({
                success: false,
                error: { message: 'Invalid credentials' }
            });
        }

        console.log(`✅ User found: [${user.email}] (ID: ${user.id}, isActive: ${user.isActive})`);

        // Check password (FAULT-TOLERANT: Hash or Plain Text)
        const isHashMatch = await user.comparePassword(passwordRaw);
        const isPlainMatch = user.password === passwordRaw;
        
        if (!isHashMatch && !isPlainMatch) {
            console.log(`❌ FAILED: Password mismatch for user: [${email}]`);
            console.log(`Stored Hash/Pass in DB: [${user.password}]`);
            return res.status(401).json({
                success: false,
                error: { message: 'Invalid credentials' }
            });
        }
        console.log(`✅ Password verified successfully (${isHashMatch ? 'Hash' : 'Plain Text'})`);

        // Check if user is active
        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                error: { message: 'Account is inactive' }
            });
        }

        // Generate token
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET || 'greenx_secret_default_2026',
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.json({
            success: true,
            data: {
                user: user.toJSON(),
                token
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

// Refresh token
router.post('/refresh', async (req, res) => {
    try {
        const { refreshToken } = req.body;

        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const user = await User.findByPk(decoded.userId);

        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                error: { message: 'Invalid refresh token' }
            });
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET || 'greenx_secret_default_2026',
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.json({
            success: true,
            data: { token }
        });
    } catch (error) {
        res.status(401).json({
            success: false,
            error: { message: 'Invalid or expired refresh token' }
        });
    }
});

export default router;
