import User from './src/models/User.model.js';
import { initializeDatabase } from './src/services/database.service.js';
import bcrypt from 'bcryptjs';

async function fixDemoUser() {
    try {
        await initializeDatabase();
        
        const demoEmail = 'demo@greenx.com';
        const user = await User.findOne({ where: { email: demoEmail } });
        
        if (user) {
            console.log('Found demo user:', user.email);
            // Just update to something else first to ensure 'changed' is true if it was already 'password123'
            await user.update({ password: 'temp_password' });
            await user.update({ password: 'password123' });
            console.log('✓ Demo user password reset to plain text (will be hashed by model hook)');
            
            // Verify
            const sameUser = await User.findOne({ where: { email: demoEmail } });
            const isValid = await sameUser.comparePassword('password123');
            console.log('Verification check:', isValid ? 'SUCCESS' : 'FAILED');
        } else {
            console.log('Demo user not found in DB, creating...');
            await User.create({
                id: 1,
                username: 'demo',
                email: demoEmail,
                password: 'password123',
                firstName: 'Demo',
                lastName: 'User',
                role: 'user',
                isActive: true
            });
            console.log('✓ Demo user created (will be hashed by model hook)');
        }
    } catch (err) {
        console.error('Error fixing demo user:', err);
    } finally {
        process.exit();
    }
}

fixDemoUser();
