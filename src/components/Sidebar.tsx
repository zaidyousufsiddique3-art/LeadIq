import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Target, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';

export const Sidebar = () => {
    const { role } = useAuth();

    const links = [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/leads', label: 'Leads', icon: Users },
        { to: '/icps', label: 'ICPs', icon: Target },
    ];

    if (role === 'superadmin') {
        links.push({ to: '/admin/users', label: 'Admin', icon: Shield });
    }

    return (
        <aside className="w-64 h-screen fixed left-0 top-0 glass border-r border-white/10 flex flex-col p-6 z-50">
            {/* Branding */}
            <div className="mb-10">
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                    LeadIQ
                </h1>
                <p className="text-xs text-gray-400 font-light mt-1 tracking-wider opacity-70">
                    by TalentlyX
                </p>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-2">
                {links.map((link) => (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        className={({ isActive }) => cn(
                            "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group",
                            isActive
                                ? "bg-primary/20 text-primary border border-primary/20 shadow-[0_0_15px_rgba(79,140,244,0.15)]"
                                : "text-gray-400 hover:text-white hover:bg-white/5"
                        )}
                    >
                        <link.icon className="w-5 h-5" />
                        <span className="font-medium text-sm">{link.label}</span>
                    </NavLink>
                ))}
            </nav>

            {/* User Info */}
            <div className="mt-auto pt-6 border-t border-white/10">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary" />
                    <div className="flex flex-col">
                        <span className="text-sm font-medium text-white">Workspace</span>
                        <span className="text-xs text-gray-500 capitalize">{role}</span>
                    </div>
                </div>
            </div>
        </aside>
    );
};
