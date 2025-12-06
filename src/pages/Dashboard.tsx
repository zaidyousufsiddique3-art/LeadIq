import { useEffect, useState } from 'react';
import { GlassCard } from '../components/GlassCard';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { Users, Target, BarChart3, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({ totalLeads: 0, qualified: 0, totalIcps: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        const fetchData = async () => {
            try {
                const leadsRef = collection(db, `users/${user.uid}/leads`);
                const icpsRef = collection(db, `users/${user.uid}/icps`);

                const [leadsSnap, icpsSnap] = await Promise.all([
                    getDocs(leadsRef),
                    getDocs(icpsRef)
                ]);

                const leads = leadsSnap.docs.map(d => d.data());
                const qualified = leads.filter(l => l.isQualified).length;

                setStats({
                    totalLeads: leadsSnap.size,
                    qualified,
                    totalIcps: icpsSnap.size
                });
            } catch (error) {
                console.error("Error fetching stats:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user]);

    if (loading) return <div>Loading Stats...</div>;

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold font-sans text-white">Dashboard Overview</h1>
                <div className="flex gap-4">
                    <Link to="/leads" className="btn-primary flex items-center gap-2">
                        <Plus className="w-4 h-4" /> Add Lead
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <GlassCard hoverEffect className="flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-gray-400">Total Leads</span>
                        <Users className="text-primary w-6 h-6" />
                    </div>
                    <span className="text-4xl font-bold text-white">{stats.totalLeads}</span>
                </GlassCard>

                <GlassCard hoverEffect className="flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-gray-400">Qualified Leads</span>
                        <BarChart3 className="text-secondary w-6 h-6" />
                    </div>
                    <span className="text-4xl font-bold text-white">{stats.qualified}</span>
                </GlassCard>

                <GlassCard hoverEffect className="flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-gray-400">Active ICPs</span>
                        <Target className="text-accent w-6 h-6" />
                    </div>
                    <span className="text-4xl font-bold text-white">{stats.totalIcps}</span>
                </GlassCard>
            </div>

            {/* Recent Activity or Quick Actions could go here */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <GlassCard>
                    <h3 className="text-lg font-bold text-white mb-4">Getting Started</h3>
                    <ul className="space-y-4 text-gray-300">
                        <li className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs">1</span>
                            Create an ICP based on your target market.
                        </li>
                        <li className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-secondary/20 text-secondary flex items-center justify-center text-xs">2</span>
                            Upload or add a lead manually.
                        </li>
                        <li className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-accent/20 text-accent flex items-center justify-center text-xs">3</span>
                            Run AI Analysis to get scores and outreach drafts.
                        </li>
                    </ul>
                </GlassCard>
            </div>
        </div>
    );
};
