import { useEffect, useState } from 'react';
import { GlassCard } from '../components/GlassCard';
import { useAuth } from '../context/AuthContext';
import { useParams } from 'react-router-dom';

export const AdminUserDetail = () => {
    const { userId } = useParams();
    const { user, role } = useAuth();
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || role !== 'superadmin' || !userId) return;
        const fetchData = async () => {
            try {
                const token = await user.getIdToken();
                const res = await fetch('/api/adminGetUserWorkspace', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ userId })
                });
                const d = await res.json();
                setData(d);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user, role, userId]);

    if (loading) return <div>Loading...</div>;
    if (!data) return <div>User not found</div>;

    return (
        <div className="space-y-8">
            <h1 className="text-2xl font-bold text-white">Viewing Workspace: {data.user.email}</h1>

            <section>
                <h2 className="text-xl font-bold text-gray-300 mb-4">ICPs ({data.icps.length})</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {data.icps.map((icp: any) => (
                        <GlassCard key={icp.id}>
                            <h3 className="font-bold text-white">{icp.name}</h3>
                            <p className="text-xs text-gray-500">{icp.id}</p>
                        </GlassCard>
                    ))}
                </div>
            </section>

            <section>
                <h2 className="text-xl font-bold text-gray-300 mb-4">Recent Leads ({data.leads.length})</h2>
                <div className="space-y-2">
                    {data.leads.map((lead: any) => (
                        <div key={lead.id} className="p-4 bg-white/5 rounded-lg border border-white/5 flex justify-between">
                            <div>
                                <span className="text-white font-medium">{lead.fullName}</span>
                                <span className="text-gray-500 text-sm ml-2">{lead.companyName}</span>
                            </div>
                            <div>
                                {lead.isQualified ?
                                    <span className="text-green-400 text-sm">Qualified</span> :
                                    (lead.score ? <span className="text-red-400 text-sm">Disqualified</span> : <span className="text-gray-500 text-sm">Pending</span>)
                                }
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
};
