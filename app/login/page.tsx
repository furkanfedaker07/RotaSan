'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authService } from '@/lib/auth';
import { Button } from '@/components/ui/button';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Sayfa açıldığında token kontrolü yap
  useEffect(() => {
    const checkExistingAuth = async () => {
      try {
        const token = authService.getToken();
        
        // Token yoksa login sayfasında kal
        if (!token) {
          setCheckingAuth(false);
          return;
        }

        // Token varsa geçerliliğini kontrol et
        try {
          const user = await authService.getMe();
          const role = user.role || authService.getRole();
          
          // Geçerli token varsa role'a göre dashboard'a yönlendir
          if (role === 'MECHANIC') {
            router.push('/mechanic/dashboard');
          } else if (role === 'CUSTOMER') {
            router.push('/customer/dashboard');
          } else {
            // Geçersiz role, token'ı temizle
            authService.logout();
            setCheckingAuth(false);
          }
        } catch (error: any) {
          // Token geçersiz, temizle ve login sayfasında kal
          if (error.response?.status === 401 || error.response?.status === 403) {
            authService.logout();
          }
          setCheckingAuth(false);
        }
      } catch (error) {
        console.error('Auth check error:', error);
        setCheckingAuth(false);
      }
    };

    checkExistingAuth();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setError('');
    setLoading(true);

    try {
      const response = await authService.login(email, password);
      
      // Response'u console'a yaz (ilk defa alan adlarını görmek için)
      console.log('Login response:', response);
      
      // Token'i bul ve localStorage'a kaydet
      const token = response.token || response.accessToken || response.jwt;
      if (!token) {
        console.error('Token bulunamadı:', response);
        setError('Giriş başarısız: Token alınamadı');
        setLoading(false);
        return;
      }
      
      localStorage.setItem('accessToken', token);
      // Eski token key'ini de tut (geriye dönük uyumluluk)
      localStorage.setItem('token', token);
      
      // Role'u bul ve localStorage'a kaydet
      const role = response.user?.role || response.role;
      if (!role) {
        console.error('Role bulunamadı:', response);
        setError('Giriş başarısız: Kullanıcı rolü alınamadı');
        setLoading(false);
        return;
      }
      
      const normalizedRole = typeof role === 'string' ? role.toUpperCase() : role;
      localStorage.setItem('role', normalizedRole);
      
      // Role'a göre redirect
      const userRole = normalizedRole;
      console.log('Redirecting with role:', userRole);
      
      if (userRole === 'MECHANIC') {
        router.replace('/mechanic/dashboard');
      } else if (userRole === 'CUSTOMER') {
        router.replace('/customer/dashboard');
      } else {
        console.error('Geçersiz role:', userRole);
        setError('Geçersiz kullanıcı rolü');
        setLoading(false);
      }
    } catch (err: any) {
      console.error('Login error:', err);
      console.error('Error details:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message,
      });
      
      // Loading state'i hemen false yap ki hata mesajı görünsün
      setLoading(false);
      
      // 401/403 hatalarını özel işle
      if (err.response?.status === 401 || err.response?.status === 403) {
        setError(err.response?.data?.error || 'E-posta veya şifre hatalı');
      } else if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.message) {
        setError(err.message);
      } else {
        setError('Giriş başarısız. Lütfen tekrar deneyin.');
      }
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600 font-medium">Kontrol ediliyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="min-h-screen flex">
        {/* Sol Panel - Tanıtım */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-600 items-center justify-center p-12">
          <div className="max-w-md">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                <i className="bi bi-tools text-white text-4xl"></i>
              </div>
              <h1 className="text-4xl font-bold text-white mb-4">
                Oto Tamir Atölyesi Yönetim Sistemi
              </h1>
              <p className="text-blue-100 text-lg leading-relaxed">
                Servis kayıtlarını dijital ortamda takip edin ve yönetin.
              </p>
            </div>

            <div className="space-y-6 mt-12">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
                  <i className="bi bi-tools text-white text-xl"></i>
                </div>
                <div>
                  <h3 className="text-white font-bold mb-1">Usta</h3>
                  <p className="text-blue-100 text-sm">
                    Servis kaydı oluşturur, durumu yönetir ve parçaları takip eder.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
                  <i className="bi bi-people text-white text-xl"></i>
                </div>
                <div>
                  <h3 className="text-white font-bold mb-1">Müşteri</h3>
                  <p className="text-blue-100 text-sm">
                    Servis geçmişini görüntüler, araçlarını yönetir.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
                  <i className="bi bi-receipt text-white text-xl"></i>
                </div>
                <div>
                  <h3 className="text-white font-bold mb-1">Parça & Ödeme Takibi</h3>
                  <p className="text-blue-100 text-sm">
                    Kullanılan parçaları ve ödemeleri detaylı şekilde takip edin.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-12 pt-8 border-t border-white/20">
              <Link href="/" className="text-white/80 hover:text-white transition-colors text-sm flex items-center gap-2">
                <i className="bi bi-arrow-left"></i>
                Anasayfaya dön
              </Link>
            </div>
          </div>
        </div>

        {/* Sağ Panel - Login Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-md">
            <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                    <i className="bi bi-tools text-white text-2xl"></i>
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">Giriş Yap</h2>
                  <p className="text-blue-100 text-sm">Hesabınıza giriş yapın</p>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                {/* Error Alert */}
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                    <div className="flex items-start gap-3">
                      <i className="bi bi-exclamation-triangle-fill text-red-600 text-xl flex-shrink-0"></i>
                      <div className="flex-1">
                        <p className="text-red-800 font-medium">{error}</p>
                      </div>
                      <button
                        type="button"
                        className="text-red-600 hover:text-red-800"
                        onClick={() => setError('')}
                      >
                        <i className="bi bi-x-lg"></i>
                      </button>
                    </div>
                  </div>
                )}

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Email Input */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                      E-posta
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <i className="bi bi-envelope text-gray-400"></i>
                      </div>
                      <input
                        type="email"
                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        id="email"
                        placeholder="ornek@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="username"
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div>
                    <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                      Şifre
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <i className="bi bi-lock text-gray-400"></i>
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        className="w-full pl-12 pr-12 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        id="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                        disabled={loading}
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={loading}
                      >
                        <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'} text-lg`}></i>
                      </button>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 py-6 text-lg"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <div className="inline-block animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Giriş yapılıyor...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-box-arrow-in-right"></i>
                        Giriş Yap
                      </>
                    )}
                  </Button>

                  {/* Links */}
                  <div className="text-center space-y-3">
                    <p className="text-gray-600">
                      <span>Hesabın yok mu? </span>
                      <Link href="/register" className="text-indigo-600 hover:text-indigo-700 font-semibold">
                        Kayıt Ol
                      </Link>
                    </p>
                    <p>
                      <Link
                        href="#"
                        className="text-gray-500 hover:text-gray-700 text-sm"
                        onClick={(e) => {
                          e.preventDefault();
                          alert('Şifre sıfırlama özelliği yakında eklenecek.');
                        }}
                      >
                        <i className="bi bi-question-circle me-1"></i>
                        Şifremi unuttum?
                      </Link>
                    </p>
                  </div>
                </form>
              </div>
            </div>

            {/* Mobile: Anasayfaya dön linki */}
            <div className="text-center mt-6 lg:hidden">
              <Link href="/" className="text-gray-600 hover:text-gray-800 text-sm flex items-center justify-center gap-2">
                <i className="bi bi-arrow-left"></i>
                Anasayfaya dön
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
