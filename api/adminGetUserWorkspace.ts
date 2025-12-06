import type { VercelRequest, VercelResponse } from '@vercel/node';
import { db, auth, verifyAuth } from './_lib/firebaseAdmin';

export default async function handler(req: VercelRequest, res: VercelResponse) {
    // CORS
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

    try {
        const requester = await verifyAuth(req);
        if (!requester || requester.role !== 'superadmin') {
            return res.status(403).json({ error: 'Forbidden: Superadmin only' });
        }

        const { userId } = req.body;
        if (!userId) return res.status(400).json({ error: 'Missing userId' });

        // Get User Data
        const userRecord = await auth.getUser(userId);
        const userProfileSnap = await db.collection('users').doc(userId).get();

        // Get ICPs
        const icpsSnap = await db.collection(`users/${userId}/icps`).get();
        const icps = icpsSnap.docs.map(d => ({ id: d.id, ...d.data() }));

        // Get Leads
        const leadsSnap = await db.collection(`users/${userId}/leads`).orderBy('lastAnalyzedAt', 'desc').limit(20).get();
        const leads = leadsSnap.docs.map(d => ({ id: d.id, ...d.data() }));

        return res.status(200).json({
            user: {
                ...userRecord,
                ...(userProfileSnap.exists ? userProfileSnap.data() : {}),
            },
            icps,
            leads
        });

    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
}
