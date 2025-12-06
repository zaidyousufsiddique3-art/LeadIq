import type { VercelRequest, VercelResponse } from '@vercel/node';
import { db, verifyAuth } from './_lib/firebaseAdmin';

export default async function handler(req: VercelRequest, res: VercelResponse) {
    // CORS
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

    try {
        const user = await verifyAuth(req);
        if (!user) return res.status(401).json({ error: 'Unauthorized' });

        const { leads } = req.body;
        if (!Array.isArray(leads)) return res.status(400).json({ error: 'Leads must be an array' });

        const batch = db.batch();
        const collectionRef = db.collection(`users/${user.uid}/leads`);

        leads.forEach((lead: any) => {
            const docRef = collectionRef.doc();
            batch.set(docRef, {
                ...lead,
                createdAt: new Date().toISOString(),
                isQualified: null, // Reset analysis
                score: null,
            });
        });

        await batch.commit();

        return res.status(200).json({ success: true, count: leads.length });

    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
}
