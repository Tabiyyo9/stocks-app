import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../lib/api';
import { Search, Box } from 'lucide-react';
import clsx from 'clsx';

export default function Stocks() {
    const { activePlant } = useAuthStore();
    const [stocks, setStocks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('Semua');

    const tabs = ['Semua', 'Bahan Baku', 'Kemasan', 'Pelumas'];

    useEffect(() => {
        if (!activePlant) return;
        const fetchStocks = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/stocks?plant=${activePlant}`);
                setStocks(res.data);
            } catch (err) {
                console.error("Failed to fetch stocks", err);
            } finally {
                setLoading(false);
            }
        };
        fetchStocks();
    }, [activePlant]);

    return (
        <div className="py-4 flex flex-col h-full space-y-5">
            {/* Title (Only if we want explicit page title below header, mockup shows it) */}
            <div className="px-1">
                <h1 className="text-2xl font-black text-gray-900 tracking-tight">Stok Saat Ini</h1>
            </div>

            {/* Search Bar */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                    type="text"
                    placeholder="Cari material / part number"
                    className="w-full bg-white border border-gray-100 shadow-[0_4px_16px_rgba(0,0,0,0.04)] rounded-[20px] py-4 pl-12 pr-4 text-[13px] font-bold text-gray-900 focus:ring-2 focus:border-blue-500 focus:ring-blue-500/20 focus:outline-none transition-all placeholder:text-gray-400 placeholder:font-medium"
                />
            </div>

            {/* Scrollable Tabs */}
            <div className="flex overflow-x-auto hide-scrollbar gap-2 pb-2 -mx-4 px-4 snap-x">
                {tabs.map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={clsx(
                            "px-5 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest whitespace-nowrap transition-all snap-start active:scale-95",
                            activeTab === tab ? "bg-blue-600 text-white shadow-[0_4px_12px_rgba(37,99,235,0.3)]" : "bg-white text-gray-500 border border-gray-100 hover:border-gray-200"
                        )}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* List Content */}
            <div className="flex-1 overflow-y-auto space-y-3 pb-8 -mx-4 px-4 safe-area-bottom pt-2">
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-32 text-gray-400">
                        <div className="w-6 h-6 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin mb-3"></div>
                        <p className="text-xs font-bold uppercase tracking-widest">Memuat stok...</p>
                    </div>
                ) : stocks.length === 0 ? (
                    <div className="text-center py-10 bg-gray-50 border border-dashed border-gray-200 rounded-3xl">
                        <Box className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                        <p className="text-sm font-bold text-gray-500">Belum ada data stok</p>
                    </div>
                ) : (
                    stocks.map((s, idx) => (
                        <div key={idx} className="bg-white p-4 rounded-[20px] border border-gray-100 shadow-[0_4px_16px_rgba(0,0,0,0.03)] flex items-center justify-between group active:scale-[0.98] transition-all cursor-pointer hover:border-blue-100">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-blue-50/80 rounded-2xl flex items-center justify-center text-blue-600 shrink-0">
                                    <Box className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-[14px] font-black text-gray-900 leading-tight mb-1">{s.material?.name || 'Unknown Material'}</h3>
                                    <p className="text-[10px] font-bold text-gray-400 tracking-wider uppercase">
                                        Sisa Stok: <span className="text-gray-900">{s.qty} {s.material?.uom || 'PCS'}</span>
                                    </p>
                                </div>
                            </div>
                            <div className="text-right shrink-0">
                                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">Update</p>
                                <p className="text-[10px] font-black text-blue-600">Baru Saja</p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
