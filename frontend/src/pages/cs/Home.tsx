import { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../lib/api';
import { useNavigate } from 'react-router-dom';

export default function CSHome() {
    const { user, activePlant } = useAuthStore();
    const [stats, setStats] = useState({ items: 0 });
    const navigate = useNavigate();

    useEffect(() => {
        if (!activePlant) return;

        const fetchStats = async () => {
            try {
                const res = await api.get(`/stocks?plant=${activePlant}`);
                setStats({ items: res.data.length });
            } catch (err) {
                console.error("Failed to fetch initial stats", err);
            }
        };

        fetchStats();
    }, [activePlant]);

    return (
        <div className="pb-8">
            <div className="mb-6">
                <h2 className="text-3xl font-bold tracking-tight">Halo, <span className="text-primary">{user?.email?.split('@')[0] || 'Operator'}</span></h2>
                <p className="text-slate-500 text-sm mt-1">Status operasional shift pagi.</p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bento-card flex flex-col justify-between aspect-square lg:aspect-auto lg:h-32 border-l-4 border-l-primary">
                    <div className="text-primary opacity-80">
                        <span className="material-symbols-outlined text-2xl">inventory_2</span>
                    </div>
                    <div>
                        <p className="text-2xl font-bold">{stats.items} <span className="text-sm font-medium text-slate-400 uppercase">Pail</span></p>
                        <p className="text-[11px] font-semibold text-slate-500 mt-1 uppercase tracking-tight">Pemakaian Hari Ini</p>
                    </div>
                </div>

                <div className="bento-card flex flex-col justify-between aspect-square lg:aspect-auto lg:h-32 border-l-4 border-l-amber-500">
                    <div className="text-amber-500 opacity-80">
                        <span className="material-symbols-outlined text-2xl">sync_problem</span>
                    </div>
                    <div>
                        <p className="text-2xl font-bold">3</p>
                        <p className="text-[11px] font-semibold text-slate-500 mt-1 uppercase tracking-tight">Pending Sync</p>
                    </div>
                </div>

                <div className="bento-card flex flex-col justify-between aspect-square lg:aspect-auto lg:h-32">
                    <div className="text-slate-400">
                        <span className="material-symbols-outlined text-2xl">schedule</span>
                    </div>
                    <div>
                        <p className="text-xl font-bold">09:45</p>
                        <p className="text-[11px] font-semibold text-slate-500 mt-1 uppercase tracking-tight">Last Capture</p>
                    </div>
                </div>

                <div className="bento-card flex flex-col justify-between aspect-square lg:aspect-auto lg:h-32">
                    <div className="text-slate-400">
                        <span className="material-symbols-outlined text-2xl">shutter_speed</span>
                    </div>
                    <div className="space-y-2">
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div className="bg-primary h-full w-[65%] rounded-full"></div>
                        </div>
                        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-tight">Shift Progress</p>
                    </div>
                </div>
            </div>

            <button onClick={() => navigate('/cs/input')} className="w-full max-w-sm bg-primary active:scale-[0.98] transition-transform text-white p-5 rounded-2xl flex items-center justify-between shadow-xl shadow-primary/20 mb-6 outline-none md:hidden">
                <div className="flex items-center gap-4">
                    <div className="bg-white/20 p-2 rounded-xl">
                        <span className="material-symbols-outlined text-white font-bold">add</span>
                    </div>
                    <span className="font-bold text-lg tracking-tight">Input Pemakaian</span>
                </div>
                <span className="material-symbols-outlined opacity-50">arrow_forward_ios</span>
            </button>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
                <button onClick={() => navigate('/cs/stocks')} className="bento-card flex items-center gap-3 active:bg-slate-50 transition-colors py-4 text-left group lg:py-6">
                    <div className="bg-slate-100 p-2 rounded-lg text-slate-600 group-hover:text-primary transition-colors">
                        <span className="material-symbols-outlined text-xl">package_2</span>
                    </div>
                    <span className="font-bold text-sm lg:text-base tracking-tight">Cek Stok</span>
                </button>
                <button onClick={() => navigate('/cs/history')} className="bento-card flex items-center gap-3 active:bg-slate-50 transition-colors py-4 text-left group lg:py-6">
                    <div className="bg-slate-100 p-2 rounded-lg text-slate-600 group-hover:text-primary transition-colors">
                        <span className="material-symbols-outlined text-xl">history</span>
                    </div>
                    <span className="font-bold text-sm lg:text-base tracking-tight">Riwayat</span>
                </button>
            </div>
        </div>
    );
}
