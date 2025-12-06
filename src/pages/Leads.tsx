import { useEffect, useState } from 'react';
import { GlassCard } from '../components/GlassCard';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, getDocs, doc, setDoc } from 'firebase/firestore';
import { Plus, ChevronRight, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Leads = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [leads, setLeads] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    // Form
    const [fullName, setFullName] = useState('');
    const [jobTitle, setJobTitle] = useState('');
    const [companyName, setCompanyName] = useState('');
    const [profileSummary, setProfileSummary] = useState('');

    const fetchLeads = async () => {
        if (!user) return;
        try {
            const snap = await getDocs(collection(db, `users/${user.uid}/leads`));
            setLeads(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        } catch (e) { console.error(e) } finally { setLoading(false) }
    };

    useEffect(() => {
        fetchLeads();
    }, [user]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        const ref = doc(collection(db, `users/${user.uid}/leads`));
        await setDoc(ref, {
            fullName,
            jobTitle,
            companyName,
            profileSummaryText: profileSummary,
            companyIndustry: 'Tech', // Default/Placeholder
            companySize: '10-50', // Default
            location: 'Remote',

            createdAt: new Date().toISOString(),
            isQualified: null,
            score: null
        });
        setFullName(''); setJobTitle(''); setCompanyName(''); setProfileSummary('');
        setShowModal(false);
        fetchLeads();
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-white">Leads Management</h1>
                <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Add Lead
                </button>
            </div>

            <div className="space-y-4">
                {leads.length === 0 && <div className="text-gray-500 text-center py-10">No leads yet. Add one to get started.</div>}

                {leads.map(lead => (
                    <GlassCard key={lead.id} hoverEffect onClick={() => navigate(`/leads/${lead.id}`)} className="cursor-pointer group flex items-center justify-between p-4">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-white font-bold">
                                {lead.fullName.charAt(0)}
                            </div>
                            <div>
                                <h3 className="font-bold text-white group-hover:text-primary transition-colors">{lead.fullName}</h3>
                                <p className="text-sm text-gray-400">{lead.jobTitle} @ {lead.companyName}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-6">
                            {/* Status Badge */}
                            <div className="flex items-center gap-2">
                                {lead.score !== null ? (
                                    lead.isQualified ? (
                                        <span className="flex items-center gap-1 text-green-400 bg-green-500/10 px-3 py-1 rounded-full text-xs font-bold border border-green-500/20">
                                            <CheckCircle className="w-3 h-3" /> Qualified ({lead.score})
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1 text-red-400 bg-red-500/10 px-3 py-1 rounded-full text-xs font-bold border border-red-500/20">
                                            <XCircle className="w-3 h-3" /> Disqualified ({lead.score})
                                        </span>
                                    )
                                ) : (
                                    <span className="flex items-center gap-1 text-gray-400 bg-gray-500/10 px-3 py-1 rounded-full text-xs font-bold border border-gray-500/20">
                                        <AlertCircle className="w-3 h-3" /> Pending Analysis
                                    </span>
                                )}
                            </div>
                            <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-white transition-colors" />
                        </div>
                    </GlassCard>
                ))}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <GlassCard className="w-full max-w-lg">
                        <h2 className="text-xl font-bold text-white mb-4">Add Manual Lead</h2>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm text-gray-400">Full Name</label>
                                    <input className="input-field" value={fullName} onChange={e => setFullName(e.target.value)} required />
                                </div>
                                <div>
                                    <label className="text-sm text-gray-400">Job Title</label>
                                    <input className="input-field" value={jobTitle} onChange={e => setJobTitle(e.target.value)} required />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm text-gray-400">Company Name</label>
                                <input className="input-field" value={companyName} onChange={e => setCompanyName(e.target.value)} required />
                            </div>
                            <div>
                                <label className="text-sm text-gray-400">Profile Text / Summary</label>
                                <textarea className="input-field min-h-[100px]" value={profileSummary} onChange={e => setProfileSummary(e.target.value)} required />
                            </div>
                            <div className="flex justify-end gap-3 mt-4">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-400 hover:text-white">Cancel</button>
                                <button type="submit" className="btn-primary">Add Lead</button>
                            </div>
                        </form>
                    </GlassCard>
                </div>
            )}
        </div>
    );
};
