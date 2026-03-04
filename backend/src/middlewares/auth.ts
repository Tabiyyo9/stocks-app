import { Request, Response, NextFunction } from 'express';
import jwt, { GetPublicKeyOrSecret } from 'jsonwebtoken';
import jwksClient from 'jwks-rsa';
import { db } from '../db';
import { users, userPlantAccess } from '../db/schema';
import { eq } from 'drizzle-orm';

// Extend Express Request type
export interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        email: string;
        role: string;
        allowedPlants: string[];
    };
}

export const requireAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            res.status(401).json({ error: 'Missing or invalid authorization header' });
            return;
        }

        const token = authHeader.split(' ')[1];

        // Create a JWT verifier that checks for JWKS first, then falls back to Symmetric Secret
        const verifyToken = (tokenStr: string): Promise<jwt.JwtPayload> => {
            return new Promise((resolve, reject) => {
                const getSigningKey: GetPublicKeyOrSecret = (header, callback) => {
                    // Strategy 1: JWKS / Asymmetric (Recommended)
                    if (process.env.JWKS_URI) {
                        const client = jwksClient({
                            jwksUri: process.env.JWKS_URI,
                            cache: true,
                            rateLimit: true
                        });

                        client.getSigningKey(header.kid, (err, key) => {
                            if (err) {
                                // If JWKS fails but symmetric secret exists, try fallback
                                if (process.env.JWT_SECRET) {
                                    return callback(null, process.env.JWT_SECRET);
                                }
                                return callback(err, undefined);
                            }
                            const signingKey = key?.getPublicKey();
                            callback(null, signingKey);
                        });
                    }
                    // Strategy 2: Symmetric Secret (Legacy)
                    else if (process.env.JWT_SECRET) {
                        callback(null, process.env.JWT_SECRET);
                    } else {
                        callback(new Error('No JWT verification strategy configured'), undefined);
                    }
                };

                jwt.verify(tokenStr, getSigningKey, (err, decoded) => {
                    if (err) return reject(err);
                    resolve(decoded as jwt.JwtPayload);
                });
            });
        };

        const decoded = await verifyToken(token);

        // Standard Supabase tokens use 'sub' for the UUID or 'email' depending on the payload format.
        // We check either to accommodate different mock/production payloads.
        const userEmail = decoded.email;
        if (!userEmail) {
            res.status(401).json({ error: 'Invalid token payload' });
            return;
        }

        // User lookup in our DB for role
        const dbUsers = await db.select().from(users).where(eq(users.email, userEmail)).limit(1);
        const user = dbUsers[0];

        if (!user || !user.isActive) {
            res.status(401).json({ error: 'User not found or inactive' });
            return;
        }

        // Lookup all assigned plants for this user
        const plantRecords = await db.select().from(userPlantAccess).where(eq(userPlantAccess.userId, user.id));
        const allowedPlants = plantRecords.map((p: any) => p.plant);

        req.user = {
            id: user.id,
            email: user.email,
            role: user.role,
            allowedPlants
        };

        next();
    } catch (error) {
        console.error('Auth error:', error);
        res.status(401).json({ error: 'Invalid or expired token' });
        return;
    }
};

export const requireRole = (role: 'admin' | 'cs_user') => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        if (req.user.role !== role) {
            res.status(403).json({ error: 'Forbidden: Insufficient privileges' });
            return;
        }
        next();
    };
};
