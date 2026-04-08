import dotenv from 'dotenv';
dotenv.config();

import User from './src/models/User.model.js';
import { initializeDatabase } from './src/services/database.service.js';

async function test() {
    try {
        console.log('Initializing database...');
        await initializeDatabase();
        
        const email = 'demo@greenx.com';
        const password = 'password123';
        
        console.log(`\n--- Diagnostic Test ---`);
        console.log(`Target Email: ${email}`);
        console.log(`Target Password: ${password}`);
        
        const user = await User.findOne({ where: { email } });
        
        if (!user) {
            console.error('\n❌ RESULT: User not found in database!');
            const allUsers = await User.findAll({ attributes: ['email'] });
            console.log('Available users:', allUsers.map(u => u.email));
            process.exit(1);
        }
        
        console.log(`\n✅ User found: ${user.email} (ID: ${user.id})`);
        console.log(`Stored Hash: ${user.password}`);
        
        const isValid = await user.comparePassword(password);
        console.log(`\nRESULT: Is password valid? ${isValid ? '✅ YES' : '❌ NO'}`);
        
        if (!isValid) {
            // Try a manual check to see if it's maybe plain text
            if (user.password === password) {
                console.log('⚠️ WARNING: The password in DB is stored as PLAIN TEXT but the model expects a hash.');
            } else {
                console.log('❌ The hash does not match the password.');
            }
        }
        
        process.exit(0);
    } catch (err) {
        console.error('Error during test:', err);
        process.exit(1);
    }
}

test();
