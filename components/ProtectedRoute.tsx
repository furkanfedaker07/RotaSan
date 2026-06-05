'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { authService } from '@/lib/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'MECHANIC' | 'CUSTOMER';
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = authService.getToken();

        // Token yoksa login'e yönlendir
        if (!token) {
          router.push('/login');
          return;
        }

        // Token geçerliliğini kontrol et
        try {
          const user = await authService.getMe();
          const userRole = user.role || authService.getRole();

          // Role kontrolü
          if (requiredRole) {
            const normalizedRole = userRole?.toUpperCase();
            if (normalizedRole !== requiredRole) {
              // Role uyuşmuyor, unauthorized'a yönlendir
              router.push('/unauthorized');
              return;
            }
          }

          // Tüm kontroller geçti
          setIsAuthorized(true);
        } catch (error: any) {
          // Token geçersiz (401/403)
          console.error('Token validation failed:', error);
          if (error.response?.status === 401 || error.response?.status === 403) {
            // Token geçersiz, localStorage'ı temizle ve login'e yönlendir
            authService.logout();
          } else {
            // Diğer hatalar için de login'e yönlendir
            router.push('/login');
          }
          return;
        }
      } catch (error) {
        console.error('Auth check error:', error);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router, requiredRole, pathname]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Yükleniyor...</span>
          </div>
          <p className="mt-3 text-muted">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return <>{children}</>;
}
