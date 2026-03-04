import { Link } from 'react-router-dom';

export default function NotFound() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4 text-center">
            <h1 className="text-6xl font-bold text-gray-300">404</h1>
            <p className="text-gray-600 mt-4 text-lg">Halaman tidak ditemukan</p>
            <Link to="/" className="mt-6 text-sky-600 font-medium hover:underline">
                Kembali ke Beranda
            </Link>
        </div>
    );
}
