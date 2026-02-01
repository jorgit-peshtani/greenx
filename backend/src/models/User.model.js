import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../services/database.service.js';
import bcrypt from 'bcryptjs';

class User extends Model {
    async comparePassword(candidatePassword) {
        return await bcrypt.compare(candidatePassword, this.password);
    }

    toJSON() {
        const values = { ...this.get() };
        delete values.password;
        return values;
    }
}

User.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true
            }
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false
        },
        firstName: {
            type: DataTypes.STRING,
            allowNull: false
        },
        lastName: {
            type: DataTypes.STRING,
            allowNull: false
        },
        phone: {
            type: DataTypes.STRING,
            allowNull: true
        },
        role: {
            type: DataTypes.ENUM('user', 'admin', 'operator'),
            defaultValue: 'user'
        },
        tenantId: {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: 'default'
        },
        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true
        },
        emailVerified: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        profileImage: {
            type: DataTypes.STRING,
            allowNull: true
        },
        preferences: {
            type: DataTypes.JSONB,
            defaultValue: {
                notifications: true,
                language: 'en',
                currency: 'EUR'
            }
        },
        totalPoints: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },
        co2Saved: {
            type: DataTypes.FLOAT,
            defaultValue: 0,
            comment: 'Total CO2 saved in kg'
        }
    },
    {
        sequelize,
        modelName: 'User',
        tableName: 'users',
        timestamps: true,
        hooks: {
            beforeCreate: async (user) => {
                if (user.password) {
                    const salt = await bcrypt.genSalt(10);
                    user.password = await bcrypt.hash(user.password, salt);
                }
            },
            beforeUpdate: async (user) => {
                if (user.changed('password')) {
                    const salt = await bcrypt.genSalt(10);
                    user.password = await bcrypt.hash(user.password, salt);
                }
            }
        }
    }
);

export default User;
