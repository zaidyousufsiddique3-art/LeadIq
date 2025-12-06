import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import { ThinkingPanel } from '../components/ThinkingPanel';
import { GlassCard } from '../components/GlassCard';
import { ArrowLeft, Linkedin, Briefcase, MapPin } from 'lucide-react';

export const LeadDetail = () => {
    const { leadId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [lead, setLead] = useState<any>(null);
    const [icps, setIcps] = useState<any[]>([]);
    const [selectedIcpId, setSelectedIcpId] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [analyzing, setAnalyzing] = useState(false);

    useEffect(() => {
        if (!user || !leadId) return;
        const fetchLead = async () => {
            try {
                const leadSnap = await getDoc(doc(db, `users/${user.uid}/leads/${leadId}`));
                if (leadSnap.exists()) {
                    setLead({ id: leadSnap.id, ...leadSnap.data() });
                }

                const icpsSnap = await getDocs(collection(db, `users/${user.uid}/icps`));
                const icpsList = icpsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
                setIcps(icpsList);
                if (icpsList.length > 0) setSelectedIcpId(icpsList[0].id);
            } catch (err) {
                console.error("Error fetching lead:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchLead();
    }, [user, leadId]);

    const handleAnalyze = async () => {
        if (!selectedIcpId || !leadId) return;
        setAnalyzing(true);
        try {
            const token = await user?.getIdToken();
            const res = await fetch('/api/analyzeLead', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    leadId,
                    icpId: selectedIcpId
                })
            });

            const data = await res.json();
            if (data.success) {
                setLead((prev: any) => ({ ...prev, ...data.analysis }));
            } else {
                alert("Analysis failed: " + data.error);
            }
        } catch (err) {
            console.error("Analysis Error", err);
        } finally {
            setAnalyzing(false);
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!lead) return <div>Lead not found</div>;

    return (
        <div className="h-[calc(100vh-100px)] grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column: Lead Info */}
            <div className="space-y-6 overflow-y-auto pr-2 custom-scrollbar">
                <button onClick={() => navigate('/leads')} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4">
                    <ArrowLeft className="w-4 h-4" /> Back to Leads
                </button>

                <GlassCard>
                    <div className="flex items-start justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-white mb-1">{lead.fullName}</h1>
                            <p className="text-primary text-lg">{lead.jobTitle}</p>
                        </div>
                        {lead.linkedInUrl && (
                            <a href={lead.linkedInUrl} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-[#0077b5] transition-colors">
                                <Linkedin className="w-6 h-6" />
                            </a>
                        )}
                    </div>

                    <div className="mt-6 space-y-4">
                        <div className="flex items-center gap-3 text-gray-300">
                            <Briefcase className="w-5 h-5 text-gray-500" />
                            <span>{lead.companyName}</span>
                            <span className="text-xs px-2 py-0.5 bg-white/10 rounded">{lead.companyIndustry}</span>
                            <span className="text-xs px-2 py-0.5 bg-white/10 rounded">{lead.companySize}</span>
                        </div>
                        <div className="flex items-center gap-3 text-gray-300">
                            <MapPin className="w-5 h-5 text-gray-500" />
                            <span>{lead.location}</span>
                        </div>
                    </div>
                </GlassCard>

                <GlassCard>
                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">About</h3>
                    <p className="text-gray-300 leading-relaxed text-sm whitespace-pre-line">
                        {lead.profileSummaryText}
                    </p>
                </GlassCard>

                <GlassCard>
                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Recent Posts / Context</h3>
                    <p className="text-gray-300 leading-relaxed text-sm whitespace-pre-line italic opacity-80">
                        {lead.recentPostsText || "No recent activity logged."}
                    </p>
                </GlassCard>

                {/* ICP Selector before analysis */}
                {!lead.isQualified && (
                    <GlassCard>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Analyze against which ICP?</label>
                        <select
                            className="input-field bg-black/40"
                            value={selectedIcpId}
                            onChange={(e) => setSelectedIcpId(e.target.value)}
                        >
                            {icps.map(icp => (
                                <option key={icp.id} value={icp.id}>{icp.name}</option>
                            ))}
                        </select>
                    </GlassCard>
                )}
            </div>

            {/* Right Column: AI Thinking Panel */}
            <div className="h-full">
                <ThinkingPanel
                    analyzing={analyzing}
                    analysis={lead?.score ? lead : null}
                    onAnalyze={handleAnalyze}
                    hasIcp={icps.length > 0}
                />
            </div>
        </div>
    );
};
