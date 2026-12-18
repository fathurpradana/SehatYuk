import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
                <div className="flex flex-col items-center gap-3 text-center">
                    <span className="flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-blue-700 text-base font-extrabold text-white shadow-sm">
                        SY
                    </span>
                    <p className="text-sm font-semibold text-slate-600">
                        Memeriksa sesi akun SehatYuk...
                    </p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/masuk" replace state={{ from: location.pathname }} />;
    }

    return children;
}
