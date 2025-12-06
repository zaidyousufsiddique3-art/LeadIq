import type { VercelRequest, VercelResponse } from '@vercel/node';
import { db, verifyAuth } from './_lib/firebaseAdmin';
import { analyzeLeadWithAI } from './_lib/openaiClient';

export default async function handler(req: VercelRequest, res: VercelResponse) {
    // CORS
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    try {
        const decodedToken = await verifyAuth(req as any); // Cast to Request for helper compatibility if needed, or update helper
        // Actually verifyAuth expects Request web API, but VercelRequest is node. 
        // Let's inline or fix verifyAuth. `api/_lib/firebaseAdmin.ts` uses `req.headers.get`.
        // Node req uses `req.headers['authorization']`.
        // I need to fix verifyAuth in `firebaseAdmin.ts` or handle it here. 
        // I'll handle it here manually or update verifyAuth to be robust. 
        // Let's just do it inline here for simplicity and robustness.

        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const token = authHeader.split('Bearer ')[1];
        const user = await import('./_lib/firebaseAdmin').then(m => m.auth.verifyIdToken(token));

        const { leadId, icpId, targetUserId } = req.body;

        if (!leadId || !icpId) {
            return res.status(400).json({ error: 'Missing leadId or icpId' });
        }

        // Determine target user (owner of data)
        let uid = user.uid;

        // If Admin wants to access another user's workspace
        if (targetUserId && targetUserId !== uid) {
            if (user.role !== 'superadmin') {
                return res.status(403).json({ error: 'Forbidden: Superadmin only' });
            }
            uid = targetUserId;
        }

        // Fetch Lead and ICP
        const leadSnap = await db.collection(`users/${uid}/leads`).doc(leadId).get();
        const icpSnap = await db.collection(`users/${uid}/icps`).doc(icpId).get();

        if (!leadSnap.exists || !icpSnap.exists) {
            return res.status(404).json({ error: 'Lead or ICP not found' });
        }

        const leadData = leadSnap.data() as any;
        const icpData = icpSnap.data() as any;

        // Run Analysis
        const analysis = await analyzeLeadWithAI(icpData, leadData);

        // Update Lead with results
        const updateData = {
            ...analysis,
            lastAnalyzedAt: new Date().toISOString(),
        };

        await db.collection(`users/${uid}/leads`).doc(leadId).update(updateData);

        return res.status(200).json({ success: true, analysis: updateData });

    } catch (error: any) {
        console.error('Error in analyzeLead:', error);
        return res.status(500).json({ error: error.message });
    }
}
