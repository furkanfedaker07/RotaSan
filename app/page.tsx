'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/auth';
import LandingPage from '@/components/LandingPage';

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [showLanding, setShowLanding] = useState(false);

  useEffect(() => {
    const checkAuthAndRedirect = async () => {
      try {
        const token = authService.getToken();
        
        // Token yoksa direkt anasayfayı göster
        if (!token) {
          setShowLanding(true);
          setLoading(false);
          return;
        }

        // Token varsa geçerliliğini kontrol et ve dashboard'a yönlendir
        try {
          const user = await authService.getMe();
          const role = user.role || authService.getRole();
          
          // Role'a göre dashboard'a yönlendir
          if (role === 'MECHANIC') {
            router.replace('/mechanic/dashboard');
            return; // Yönlendirme yapıldı, loading state'te kal
          } else if (role === 'CUSTOMER') {
            router.replace('/customer/dashboard');
            return; // Yönlendirme yapıldı, loading state'te kal
          } else {
            // Geçersiz role, anasayfayı göster
            authService.logout();
            setShowLanding(true);
            setLoading(false);
          }
        } catch (error: any) {
          // Token geçersiz (401/403) veya network hatası
          console.error('Token validation failed:', error);
          if (error.response?.status === 401 || error.response?.status === 403) {
            // Token geçersiz, localStorage'ı temizle
            authService.logout();
          }
          // Her durumda anasayfayı göster
          setShowLanding(true);
          setLoading(false);
        }
      } catch (error) {
        console.error('Auth check error:', error);
        // Hata durumunda da anasayfayı göster
        setShowLanding(true);
        setLoading(false);
      }
    };

    checkAuthAndRedirect();
  }, [router]);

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

  // Token yoksa veya geçersizse anasayfayı göster
  if (showLanding) {
    return <LandingPage />;
  }

  // Token varsa ve geçerliyse yönlendirme yapılıyor (loading state gösteriliyor)
  // Yönlendirme sırasında loading göster
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Yönlendiriliyor...</span>
        </div>
        <p className="mt-3 text-muted">Yönlendiriliyor...</p>
      </div>
    </div>
  );
}
