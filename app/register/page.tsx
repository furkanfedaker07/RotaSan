'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authService } from '@/lib/auth';
import { Button } from '@/components/ui/button';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'CUSTOMER' as 'MECHANIC' | 'CUSTOMER',
    firstName: '',
    lastName: '',
    phone: '',
    specialty: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Frontend validation
    if (!formData.email.trim()) {
      setError('E-posta adresi zorunludur');
      return;
    }
    if (!formData.password.trim()) {
      setError('Şifre zorunludur');
      return;
    }
    if (formData.password.length < 6) {
      setError('Şifre en az 6 karakter olmalıdır');
      return;
    }
    if (!formData.firstName.trim()) {
      setError('Ad zorunludur');
      return;
    }
    if (!formData.lastName.trim()) {
      setError('Soyad zorunludur');
      return;
    }

    setLoading(true);

    try {
      const data: any = {
        email: formData.email,
        password: formData.password,
        role: formData.role,
        firstName: formData.firstName,
        lastName: formData.lastName,
      };

      if (formData.role === 'CUSTOMER' && formData.phone) {
        data.phone = formData.phone;
      }

      if (formData.role === 'MECHANIC' && formData.specialty) {
        data.specialty = formData.specialty;
      }

      console.log('Kayıt verileri gönderiliyor:', { ...data, password: '***' });
      const response = await authService.register(data);
      console.log('Kayıt başarılı:', response);
      if (response.user.role === 'MECHANIC') {
        router.push('/mechanic/dashboard');
      } else {
        // CUSTOMER: redirect to dashboard
        router.push('/customer/dashboard');
      }
    } catch (err: any) {
      console.error('Kayıt hatası:', err);
      let errorMessage = 'Kayıt başarısız';
      
      // Network hatası kontrolü
      if (!err.response) {
        errorMessage = 'Sunucuya bağlanılamadı. Lütfen backend sunucusunun çalıştığından emin olun.';
      } else if (err.response?.data) {
        // Validation hatalarını işle
        if (err.response.data.details && Array.isArray(err.response.data.details)) {
          const validationErrors = err.response.data.details
            .map((detail: any) => {
              const field = detail.path.join('.');
              // Türkçe alan isimleri
              const fieldNames: { [key: string]: string } = {
                'email': 'E-posta',
                'password': 'Şifre',
                'role': 'Rol',
                'firstName': 'Ad',
                'lastName': 'Soyad',
                'phone': 'Telefon',
                'specialty': 'Uzmanlık Alanı'
              };
              const fieldName = fieldNames[field] || field;
              return `${fieldName}: ${detail.message}`;
            })
            .join(', ');
          errorMessage = validationErrors || err.response.data.error || errorMessage;
        } else {
          errorMessage = err.response.data.error || errorMessage;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="min-h-screen flex">
        {/* Sol Panel - Tanıtım */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-600 items-center justify-center p-12">
          <div className="max-w-md">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                <i className="bi bi-person-plus text-white text-4xl"></i>
              </div>
              <h1 className="text-4xl font-bold text-white mb-4">
                Hesap Oluştur
              </h1>
              <p className="text-indigo-100 text-lg leading-relaxed">
                Dakikalar içinde hesabını oluştur, aracını ekle ve servislerini takip et.
              </p>
            </div>

            <div className="space-y-6 mt-12">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
                  <i className="bi bi-car-front text-white text-xl"></i>
                </div>
                <div>
                  <h3 className="text-white font-bold mb-1">Müşteriler</h3>
                  <p className="text-indigo-100 text-sm">
                    Araçlarını ekler ve servis geçmişini görüntüler.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
                  <i className="bi bi-tools text-white text-xl"></i>
                </div>
                <div>
                  <h3 className="text-white font-bold mb-1">Ustalar</h3>
                  <p className="text-indigo-100 text-sm">
                    Servis kaydı oluşturur ve yönetir.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
                  <i className="bi bi-shield-lock text-white text-xl"></i>
                </div>
                <div>
                  <h3 className="text-white font-bold mb-1">Rol Bazlı Güvenli Erişim</h3>
                  <p className="text-indigo-100 text-sm">
                    Her kullanıcı sadece yetkili olduğu bilgilere erişebilir.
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

        {/* Sağ Panel - Register Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-lg">
            <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                    <i className="bi bi-person-plus text-white text-2xl"></i>
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">Kayıt Ol</h2>
                  <p className="text-indigo-100 text-sm">Bilgilerini girerek hesabını oluştur.</p>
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

                {/* Register Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Role Selection */}
                  <div>
                    <label htmlFor="role" className="block text-sm font-semibold text-gray-700 mb-2">
                      Rol <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <i className="bi bi-person-badge text-gray-400"></i>
                      </div>
                      <select
                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all appearance-none bg-white"
                        id="role"
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value as 'MECHANIC' | 'CUSTOMER' })}
                        disabled={loading}
                        required
                      >
                        <option value="CUSTOMER">Müşteri</option>
                        <option value="MECHANIC">Usta</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                        <i className="bi bi-chevron-down text-gray-400"></i>
                      </div>
                    </div>
                  </div>

                  {/* First Name & Last Name */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="firstName" className="block text-sm font-semibold text-gray-700 mb-2">
                        Ad <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                        id="firstName"
                        placeholder="Adınız"
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                        autoComplete="given-name"
                        required
                        disabled={loading}
                      />
                    </div>
                    <div>
                      <label htmlFor="lastName" className="block text-sm font-semibold text-gray-700 mb-2">
                        Soyad <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                        id="lastName"
                        placeholder="Soyadınız"
                        value={formData.lastName}
                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                        autoComplete="family-name"
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>

                  {/* Email Input */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                      E-posta <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <i className="bi bi-envelope text-gray-400"></i>
                      </div>
                      <input
                        type="email"
                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                        id="email"
                        placeholder="ornek@email.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        autoComplete="username"
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div>
                    <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                      Şifre <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <i className="bi bi-lock text-gray-400"></i>
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        className="w-full pl-12 pr-12 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                        id="password"
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        autoComplete="new-password"
                        required
                        minLength={6}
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
                    <p className="mt-2 text-sm text-gray-500">En az 6 karakter</p>
                  </div>

                  {/* Phone (Customer only) */}
                  {formData.role === 'CUSTOMER' && (
                    <div>
                      <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 mb-2">
                        Telefon <span className="text-gray-500 text-xs">(Opsiyonel)</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <i className="bi bi-telephone text-gray-400"></i>
                        </div>
                        <input
                          type="tel"
                          className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                          id="phone"
                          placeholder="05XX XXX XX XX"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          autoComplete="tel"
                          disabled={loading}
                        />
                      </div>
                    </div>
                  )}

                  {/* Specialty (Mechanic only) */}
                  {formData.role === 'MECHANIC' && (
                    <div>
                      <label htmlFor="specialty" className="block text-sm font-semibold text-gray-700 mb-2">
                        Uzmanlık Alanı <span className="text-gray-500 text-xs">(Opsiyonel)</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <i className="bi bi-briefcase text-gray-400"></i>
                        </div>
                        <input
                          type="text"
                          className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                          id="specialty"
                          placeholder="Örn: Motor Tamiri, Boya"
                          value={formData.specialty}
                          onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                          disabled={loading}
                        />
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 py-6 text-lg"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <div className="inline-block animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Kayıt yapılıyor...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-person-plus"></i>
                        Kayıt Ol
                      </>
                    )}
                  </Button>

                  {/* Link */}
                  <div className="text-center">
                    <p className="text-gray-600">
                      <span>Zaten hesabın var mı? </span>
                      <Link href="/login" className="text-indigo-600 hover:text-indigo-700 font-semibold">
                        Giriş Yap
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
