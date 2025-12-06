import type { VercelRequest, VercelResponse } from '@vercel/node';
import { auth, verifyAuth } from './_lib/firebaseAdmin';

export default async function handler(req: VercelRequest, res: VercelResponse) {
    // CORS
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization');

    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method Not Allowed' });

    try {
        const user = await verifyAuth(req);
        if (!user || user.role !== 'superadmin') {
            return res.status(403).json({ error: 'Forbidden: Superadmin only' });
        }

        const listUsersResult = await auth.listUsers(100);
        const users = listUsersResult.users.map(u => ({
            uid: u.uid,
            email: u.email,
            displayName: u.displayName,
            createdAt: u.metadata.creationTime,
            role: u.customClaims?.role || 'user',
        }));

        return res.status(200).json({ users });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
}
