import { useState } from 'react';
import { AlertCircle, RefreshCw, Clock, MapPin } from 'lucide-react';
import clsx from 'clsx';

export default function HistoryLogbook() {
    const [activeTab, setActiveTab] = useState<'Semua' | 'Berhasil' | 'Tunda'>('Tunda');

    // Mock data based on the UI reference
    const pendingItems = [
        { id: 1, name: 'Steel Bolt M8 (Grade A)', qty: -45, date: '14:42', location: 'Line 3 • Station A', status: 'TUNDA', msg: 'OFFLINE' },
        { id: 2, name: 'Industrial Lubricant XL', qty: -1, date: '13:40', location: 'Maintenance', status: 'TUNDA', msg: 'OFFLINE' },
    ];

    const syncedItems = [
        { id: 3, name: 'Safety Gloves (Nitrile)', qty: -12, date: '10:15', location: 'Line 1 • Utama', status: 'BERHASIL' }
    ];

    const displayItems = activeTab === 'Tunda' ? pendingItems : activeTab === 'Berhasil' ? syncedItems : [...pendingItems, ...syncedItems];

    return (
        <div className="py-4 flex flex-col h-full space-y-5">
            {/* Title */}
            <div className="px-1">
                <h1 className="text-2xl font-black text-gray-900 tracking-tight">Riwayat Input</h1>
            </div>

            {/* Scrollable Tabs */}
            <div className="flex overflow-x-auto hide-scrollbar gap-2 pb-2 -mx-4 px-4 snap-x">
                {['Semua', 'Berhasil', 'Tunda'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab as any)}
                        className={clsx(
                            "px-5 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest whitespace-nowrap transition-all snap-start active:scale-95",
                            activeTab === tab ? "bg-blue-600 text-white shadow-[0_4px_12px_rgba(37,99,235,0.3)]" : "bg-white text-gray-500 border border-gray-100 hover:border-gray-200"
                        )}
                    >
                        {tab === 'Tunda' ? (
                            <div className="flex items-center gap-1.5">
                                {tab} <span className={clsx("px-1.5 py-0.5 rounded-full text-[9px] leading-none", activeTab === tab ? "bg-white/20 text-white" : "bg-amber-100 text-amber-600")}>2</span>
                            </div>
                        ) : tab}
                    </button>
                ))}
            </div>

            {/* Sync Alert (If Offline/Tunda exists) */}
            {activeTab === 'Tunda' && pendingItems.length > 0 && (
                <div className="px-1">
                    <div className="bg-amber-50 border border-amber-200/60 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-amber-100 text-amber-600 rounded-full">
                                <AlertCircle className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-amber-800 uppercase tracking-widest mb-0.5">Koneksi Terputus</p>
                                <p className="text-xs font-semibold text-amber-700/80">Data akan dikirim saat online</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Lists Content */}
            <div className="flex-1 overflow-y-auto pb-24 px-1 space-y-6 safe-area-bottom">

                <div className="space-y-4 relative before:absolute before:inset-y-0 before:left-[11px] before:w-px before:bg-gray-200/60 before:-z-10 mt-2">
                    {/* Timeline Header */}
                    <div className="flex items-center gap-3 mb-6 bg-gray-50 py-1">
                        <div className="w-6 h-6 rounded-full border-4 border-gray-50 bg-blue-100 flex items-center justify-center z-10 shadow-sm relative -ml-[1px]">
                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        </div>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Hari Ini • 24 Okt 2023</span>
                    </div>

                    {/* Timeline Items */}
                    {displayItems.map((item) => (
                        <div key={item.id} className="flex gap-4 relative">
                            <div className="pt-4 z-10 relative">
                                {item.status === 'TUNDA' ? (
                                    <div className="w-6 h-6 rounded-full border-4 border-gray-50 bg-amber-100 flex items-center justify-center shadow-sm -ml-[1px]">
                                        <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                                    </div>
                                ) : (
                                    <div className="w-6 h-6 rounded-full border-4 border-gray-50 bg-emerald-100 flex items-center justify-center shadow-sm -ml-[1px]">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                    </div>
                                )}
                            </div>

                            <div className="flex-1 bg-white rounded-[20px] border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.02)] p-4 hover:border-blue-100 transition-colors">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-[14px] font-black text-gray-900 leading-snug pr-4">{item.name}</h3>
                                    <span className="text-[15px] font-black text-gray-900 whitespace-nowrap">{item.qty} Pcs</span>
                                </div>

                                <div className="flex justify-between items-center mb-4 mt-3">
                                    <span className={clsx("text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md", item.status === 'TUNDA' ? "bg-amber-100 text-amber-700" : "bg-emerald-50 text-emerald-600")}>
                                        {item.status}
                                    </span>
                                    <div className="flex items-center gap-1.5 text-gray-400">
                                        <Clock className="w-3.5 h-3.5" />
                                        <span className="text-[10px] font-black">{item.date}</span>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center pt-3 border-t border-gray-50 border-dashed">
                                    <div className="flex items-center gap-1.5 text-gray-400">
                                        <MapPin className="w-3.5 h-3.5" />
                                        <span className="text-[10px] font-bold uppercase tracking-wider">{item.location}</span>
                                    </div>
                                    {item.status === 'TUNDA' && (
                                        <button className="flex items-center gap-1 text-[10px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-700 active:scale-95 transition-transform">
                                            <RefreshCw className="w-3 h-3" /> Sync
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </div>
    );
}
