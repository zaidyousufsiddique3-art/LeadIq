import { useEffect, useState } from 'react';
import { GlassCard } from '../components/GlassCard';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, query, getDocs, doc, setDoc } from 'firebase/firestore';
import { Plus } from 'lucide-react';

export const ICPs = () => {
    const { user } = useAuth();
    const [icps, setIcps] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    // Form State
    const [newName, setNewName] = useState('');
    const [newDesc, setNewDesc] = useState('');

    const fetchIcps = async () => {
        if (!user) return;
        try {
            const q = query(collection(db, `users/${user.uid}/icps`));
            const snap = await getDocs(q);
            setIcps(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        } catch (e) { console.error(e) } finally { setLoading(false) }
    };

    useEffect(() => {
        fetchIcps();
    }, [user]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        const ref = doc(collection(db, `users/${user.uid}/icps`));
        await setDoc(ref, {
            name: newName,
            description: newDesc,
            industries: [], // Simplification for MVP
            roles: [],
            includeKeywords: [],
            createdAt: new Date().toISOString()
        });
        setNewName('');
        setNewDesc('');
        setShowModal(false);
        fetchIcps();
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-white">Ideal Customer Profiles</h1>
                <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
                    <Plus className="w-4 h-4" /> New ICP
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {icps.map(icp => (
                    <GlassCard key={icp.id} hoverEffect className="cursor-pointer group">
                        <h3 className="text-xl font-bold text-white mb-2 group-hover:text-primary transition-colors">{icp.name}</h3>
                        <p className="text-sm text-gray-400 line-clamp-3">{icp.description}</p>
                    </GlassCard>
                ))}
            </div>

            {/* Simple Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <GlassCard className="w-full max-w-lg">
                        <h2 className="text-xl font-bold text-white mb-4">Create New ICP</h2>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="text-sm text-gray-400">ICP Name</label>
                                <input className="input-field" value={newName} onChange={e => setNewName(e.target.value)} required />
                            </div>
                            <div>
                                <label className="text-sm text-gray-400">Description / Criteria</label>
                                <textarea className="input-field min-h-[100px]" value={newDesc} onChange={e => setNewDesc(e.target.value)} required />
                            </div>
                            <div className="flex justify-end gap-3 mt-4">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-400 hover:text-white">Cancel</button>
                                <button type="submit" className="btn-primary">Create</button>
                            </div>
                        </form>
                    </GlassCard>
                </div>
            )}
        </div>
    );
};
