
import { useAuthStore } from '../../store/authStore';

export default function AdminDashboard() {
    const { user } = useAuthStore();

    return (
        <div className="py-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
            <p className="text-gray-600">Selamat datang, {user?.email}.</p>
            <div className="mt-8 p-6 bg-white rounded-xl shadow border border-gray-100 items-center justify-center flex flex-col">
                <p className="text-gray-400 text-sm">Modul Admin akan dikembangkan pada fase berikutnya.</p>
            </div>
        </div>
    );
}
