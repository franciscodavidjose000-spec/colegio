import { AuthProvider } from '../../contexts/AuthContext.tsx';
import { AdminDashboardPage } from './AdminDashboardPage.tsx';

export function AdminEntry({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <AuthProvider>
      <AdminDashboardPage onNavigate={onNavigate} />
    </AuthProvider>
  );
}

export default AdminEntry;
