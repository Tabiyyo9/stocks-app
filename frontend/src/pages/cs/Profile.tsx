import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../lib/supabase';
import { LogOut, ChevronRight, CheckCircle2, Factory, User } from 'lucide-react';

export default function Profile() {
    const { user, activePlant } = useAuthStore();

    const handleLogout = async () => {
        await supabase.auth.signOut();
    };

    return (
        <div className="py-2 px-1 flex flex-col h-full space-y-8 safe-area-bottom pb-24 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-2xl font-black text-gray-900 tracking-tight">Profil Pengguna</h1>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 rounded-full border border-emerald-100/50">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Aktif</span>
                </div>
            </div>

            <div className="flex flex-col items-center">
                <div className="w-28 h-28 bg-blue-50 border-4 border-white shadow-[0_8px_24px_rgba(37,99,235,0.12)] rounded-full flex items-center justify-center text-blue-500 mb-5 relative group">
                    <User className="w-12 h-12" />
                    <div className="absolute inset-0 rounded-full ring-2 ring-blue-500/20 group-hover:ring-blue-500/50 transition-colors"></div>
                </div>
                <h2 className="text-[22px] font-black text-gray-900 mb-1">{user?.email?.split('@')[0] || 'Operator'}</h2>
                <div className="flex items-center gap-1.5 mt-2">
                    <span className="text-[11px] font-black tracking-widest uppercase bg-gray-100 text-gray-500 px-3 py-1.5 rounded-full">ID: {user?.id?.slice(0, 8) || 'CS-8892'}</span>
                </div>
            </div>

            <div className="bg-white rounded-[24px] p-6 border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] space-y-6">
                <div className="flex items-center gap-4 pb-5 border-b border-gray-50">
                    <div className="p-3 bg-gray-50 rounded-2xl text-gray-400 shrink-0">
                        <Factory className="w-6 h-6 text-gray-600" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Plant Terdaftar</p>
                        <p className="text-[15px] font-black text-gray-900">{activePlant || 'Semua Plant'}</p>
                    </div>
                </div>

                <div className="flex items-center gap-4 pb-5 border-b border-gray-50">
                    <div className="p-3 bg-blue-50 rounded-2xl text-blue-500 shrink-0">
                        <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Input Hari Ini</p>
                        <p className="text-[20px] font-black text-gray-900 leading-none">12 <span className="text-[11px] text-gray-400 uppercase tracking-widest">Transaksi</span></p>
                    </div>
                </div>

                <div className="flex items-center justify-between pt-1 cursor-pointer group active:scale-[0.98] transition-all">
                    <div className="flex items-center gap-4 text-gray-600 group-hover:text-gray-900 transition-colors">
                        <div className="p-3 rounded-2xl bg-gray-50 text-gray-400 group-hover:bg-gray-100 group-hover:text-gray-600 transition-colors">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <span className="text-[13px] font-black uppercase tracking-widest">Riwayat Aktivitas</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
                </div>
            </div>

            <div className="pt-4">
                <button
                    onClick={handleLogout}
                    className="w-full bg-white border border-red-100 text-red-500 font-bold py-5 rounded-[24px] shadow-[0_4px_16px_rgba(239,68,68,0.06)] hover:bg-red-50 hover:border-red-200 active:scale-95 transition-all outline-none flex items-center justify-center gap-2"
                >
                    <LogOut className="w-5 h-5" /> Keluar dari Aplikasi
                </button>
            </div>

            <p className="text-center text-[10px] font-bold text-gray-300 tracking-wider uppercase mt-auto">
                ControlStock Version 2.4.0 (Build 882)
            </p>
        </div>
    );
}
