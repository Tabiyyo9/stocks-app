import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { api } from '../../lib/api';
import { ArrowLeft, CheckCircle2, Search, Minus, Plus, Box, MapPin, History, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function TransactionInput() {
    const { activePlant } = useAuthStore();
    const navigate = useNavigate();

    // Cascading State
    const [selectedLine, setSelectedLine] = useState('');
    const [selectedVariant, setSelectedVariant] = useState('');
    const [materials, setMaterials] = useState<any[]>([]);
    const [selectedMaterialId, setSelectedMaterialId] = useState('');
    const [qty, setQty] = useState<number>(0);
    const [trxType] = useState<'withdrawal' | 'restock'>('withdrawal');

    const [loading, setLoading] = useState(false);

    // Mocks for Phase 4a
    const mockLines = ['Line 01 - Packaging Utama', 'Line 02 - Assembly'];
    const mockVariants = ['Bahan Baku', 'Suku Cadang'];

    // Fetch Materials when Variant is selected
    useEffect(() => {
        if (selectedVariant && activePlant) {
            fetchMaterials();
        }
    }, [selectedVariant, activePlant]);

    const fetchMaterials = async () => {
        try {
            const res = await api.get('/materials/cascade', {
                params: {
                    plant: activePlant,
                    line: selectedLine,
                    variant: selectedVariant
                }
            });
            setMaterials(res.data);
        } catch (error) {
            console.error("Failed to fetch materials", error);
        }
    };

    const targetMaterial = materials.find((m: any) => m.id === selectedMaterialId);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedMaterialId || !qty || qty <= 0) return;

        setLoading(true);
        try {
            await api.post('/transactions', {
                clientTxnId: crypto.randomUUID(),
                materialId: selectedMaterialId,
                plant: activePlant,
                trxType,
                qtyUsed: qty,
                offlineTimestamp: new Date().toISOString()
            });

            alert('Transaksi Berhasil Tersimpan!');
            setSelectedLine('');
            setSelectedVariant('');
            setSelectedMaterialId('');
            setQty(0);
        } catch (error: any) {
            alert(error.response?.data?.error || 'Gagal menyimpan transaksi');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col bg-background-light absolute inset-0 z-50 font-display text-[#101622] transition-colors">
            {/* Header */}
            <header className="bg-white sticky top-0 z-20 transition-colors shadow-sm">
                <div className="flex items-center p-5 justify-between">
                    <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-gray-900 transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <h1 className="text-[17px] font-bold tracking-tight text-[#101622]">Input Pemakaian</h1>
                    <div className="flex items-center gap-1.5 bg-emerald-50 px-2.5 py-1 rounded-full">
                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500"></div>
                        <span className="text-emerald-600 text-[9px] font-black uppercase tracking-widest">Online</span>
                    </div>
                </div>
            </header>

            <main className="flex-1 overflow-y-auto px-5 py-6 space-y-6 pb-28">

                {/* 1. Line Selection */}
                {selectedLine ? (
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-blue-50/50 flex items-center justify-center">
                                <MapPin className="text-primary w-4 h-4" />
                            </div>
                            <div>
                                <p className="text-[8px] uppercase font-black tracking-widest text-[#101622]/40 leading-none mb-1">Line Produksi</p>
                                <p className="text-sm font-bold text-[#101622]">{selectedLine}</p>
                            </div>
                        </div>
                        <button onClick={() => { setSelectedLine(''); setSelectedVariant(''); setSelectedMaterialId(''); setQty(0); }} className="text-primary text-[11px] font-bold hover:underline">Ubah</button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <label className="text-[10px] uppercase font-bold text-gray-400">Pilih Line Produksi</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {mockLines.map(line => (
                                <button key={line} onClick={() => setSelectedLine(line)} className="p-4 bg-white rounded-[20px] shadow-sm text-[13px] font-bold text-[#101622] active:scale-95 border border-transparent hover:border-primary/20 transition-all text-left">
                                    {line}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* 2. Kategori & Material Selection */}
                {selectedLine && (
                    <div className="flex gap-4">
                        <div className="flex-1 space-y-1.5">
                            <label className="text-[9px] font-black tracking-widest text-[#101622]/40 uppercase">Kategori</label>
                            <div className="relative">
                                <select
                                    value={selectedVariant}
                                    onChange={(e) => { setSelectedVariant(e.target.value); setSelectedMaterialId(''); setQty(0); }}
                                    className="w-full h-12 bg-transparent border-b-2 border-gray-200 text-sm font-bold text-[#101622] appearance-none focus:border-primary outline-none transition-colors pb-2"
                                >
                                    <option value="" disabled>Pilih Kategori</option>
                                    {mockVariants.map(v => <option key={v} value={v}>{v}</option>)}
                                </select>
                                <ChevronDown className="absolute right-0 top-3 text-gray-400 pointer-events-none w-4 h-4" />
                            </div>
                        </div>

                        <div className="flex-[1.5] space-y-1.5">
                            <label className="text-[9px] font-black tracking-widest text-[#101622]/40 uppercase">Material</label>
                            <div className="relative">
                                <select
                                    disabled={!selectedVariant || materials.length === 0}
                                    value={selectedMaterialId}
                                    onChange={(e) => { setSelectedMaterialId(e.target.value); setQty(0); }}
                                    className="w-full h-12 bg-transparent border-b-2 border-gray-200 text-sm font-bold text-[#101622] appearance-none focus:border-primary outline-none disabled:opacity-50 transition-colors pb-2 pr-6 truncate"
                                >
                                    <option value="" disabled>{materials.length === 0 && selectedVariant ? 'Loading...' : 'Pilih Material'}</option>
                                    {materials.map(m => <option key={m.id} value={m.id}>{m.partNumber}</option>)}
                                </select>
                                <Search className="absolute right-0 top-3 text-gray-400 pointer-events-none w-4 h-4" />
                            </div>
                        </div>
                    </div>
                )}

                {/* 3. Sisa Stok Info */}
                {selectedMaterialId && (
                    <div className="bg-blue-50/50 p-5 rounded-[24px] flex items-center justify-between border border-blue-100/50">
                        <div className="flex items-center gap-4">
                            <div className="bg-white p-2.5 rounded-xl shadow-sm">
                                <Box className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                                <p className="text-[8px] uppercase font-black text-primary/60 tracking-widest leading-none mb-1">Sisa Stok Tersedia</p>
                                <p className="text-[22px] font-black text-primary leading-none">1,420 <span className="text-[10px] font-bold uppercase tracking-wider ml-0.5">{targetMaterial?.uom || 'PCS'}</span></p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-[8px] font-bold text-gray-400">Refreshed</p>
                            <p className="text-[9px] font-black text-[#101622]/60">5m ago</p>
                        </div>
                    </div>
                )}

                {/* 4. Qty Form Area */}
                {selectedMaterialId && (
                    <div className="pt-2">
                        <div className="flex items-center justify-between mb-6">
                            <span className="text-[9px] uppercase font-black tracking-widest text-[#101622]/40">Jumlah Pemakaian</span>
                            <span className="text-[9px] font-black tracking-widest text-[#101622]/40 uppercase">Satuan: {targetMaterial?.uom || 'PCS'}</span>
                        </div>

                        <div className="flex items-center justify-between gap-6 px-2 mb-8">
                            <button
                                disabled={qty <= 0}
                                onClick={() => setQty(Math.max(0, qty - 1))}
                                className="w-14 h-14 rounded-full flex items-center justify-center text-[#101622] active:scale-90 transition-all disabled:opacity-30"
                            >
                                <Minus className="w-6 h-6 stroke-[3]" />
                            </button>
                            <div className="flex-1 flex justify-center border-b-2 border-gray-100 pb-2">
                                <input
                                    type="number"
                                    value={qty || ''}
                                    onChange={(e) => setQty(Number(e.target.value))}
                                    onClick={(e) => (e.target as HTMLInputElement).select()}
                                    className="w-full text-[56px] font-black text-[#101622] text-center bg-transparent border-none focus:ring-0 p-0 outline-none tabular-nums placeholder:text-gray-200"
                                    placeholder="0"
                                />
                            </div>
                            <button
                                onClick={() => setQty(qty + 1)}
                                className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-white active:scale-90 transition-all shadow-[0_8px_24px_rgba(19,91,236,0.3)]"
                            >
                                <Plus className="w-6 h-6 stroke-[3]" />
                            </button>
                        </div>

                        <button
                            disabled={qty <= 0 || loading}
                            onClick={handleSubmit}
                            className="w-full h-[60px] bg-primary hover:bg-primary/95 text-white rounded-full font-bold text-[13px] tracking-widest flex items-center justify-center gap-2 shadow-[0_16px_32px_rgba(19,91,236,0.25)] active:scale-[0.98] transition-all disabled:opacity-50 disabled:shadow-none uppercase"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <><CheckCircle2 className="w-5 h-5" /> CATAT PEMAKAIAN</>
                            )}
                        </button>
                    </div>
                )}

                {/* 5. Riwayat Block */}
                <div className="pt-8">
                    <div className="flex items-center justify-between mb-4">
                        <h4 className="text-[9px] font-black tracking-widest text-[#101622]/40 uppercase flex items-center gap-1.5">
                            <History className="w-3.5 h-3.5" />
                            3 Riwayat Terakhir
                        </h4>
                        <button className="text-[9px] font-black tracking-widest text-primary uppercase hover:underline">Lihat Semua</button>
                    </div>
                    <div className="space-y-0">
                        {[
                            { id: 1, qty: 50, mat: 'Steel Plate 2.0mm', time: '14:20', isSynced: true },
                            { id: 2, qty: 12, mat: 'Oil Seal X23', time: '12:45', isSynced: true }
                        ].map((h, idx) => (
                            <div key={h.id} className="flex items-center gap-4 py-4 border-b border-gray-100 last:border-0 relative">
                                <div className="w-2 h-2 rounded-full absolute left-0 bg-white border-2 border-primary z-10 shrink-0"></div>
                                {/* A simple timeline line */}
                                {idx !== 1 && <div className="absolute left-[3px] top-6 w-0.5 h-full bg-gray-100"></div>}

                                <div className="flex-1 flex justify-between items-center pl-6">
                                    <div>
                                        <p className="text-[13px] font-bold text-[#101622]">-{h.qty} Pcs</p>
                                        <p className="text-[9px] text-gray-400 uppercase font-black tracking-widest mt-0.5">{h.mat}</p>
                                    </div>
                                    <span className="text-[10px] text-gray-300 font-bold">{h.time}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </main>
        </div>
    );
}

