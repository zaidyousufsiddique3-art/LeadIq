import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export const AdminUsers = () => {
    const { user, role } = useAuth();
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || role !== 'superadmin') return;
        const fetchUsers = async () => {
            try {
                const token = await user.getIdToken();
                const res = await fetch('/api/adminListUsers', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await res.json();
                setUsers(data.users || []);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, [user, role]);

    if (role !== 'superadmin') return <div>Access Denied</div>;
    if (loading) return <div>Loading Users...</div>;

    return (
        <div>
            <h1 className="text-2xl font-bold text-white mb-6">User Administration</h1>
            <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-white/5 text-gray-400 text-sm uppercase">
                        <tr>
                            <th className="p-4 font-medium">Email</th>
                            <th className="p-4 font-medium">Display Name</th>
                            <th className="p-4 font-medium">Role</th>
                            <th className="p-4 font-medium">Created At</th>
                            <th className="p-4 font-medium">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-white/5 text-gray-300">
                        {users.map(u => (
                            <tr key={u.uid} className="hover:bg-white/5 transition-colors">
                                <td className="p-4">{u.email}</td>
                                <td className="p-4">{u.displayName || 'N/A'}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded text-xs ${u.role === 'superadmin' ? 'bg-secondary/20 text-secondary' : 'bg-white/10 text-gray-400'}`}>
                                        {u.role}
                                    </span>
                                </td>
                                <td className="p-4">{new Date(u.createdAt).toLocaleDateString()}</td>
                                <td className="p-4">
                                    <Link to={`/admin/users/${u.uid}`} className="text-primary hover:text-white">
                                        View
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
