'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                <i className="bi bi-tools text-white text-xl"></i>
              </div>
              <span className="text-xl font-bold text-gray-800">Oto Tamir Yönetim</span>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="outline" className="flex items-center gap-2">
                  <i className="bi bi-box-arrow-in-right"></i>
                  Giriş Yap
                </Button>
              </Link>
              <Link href="/register">
                <Button className="flex items-center gap-2">
                  <i className="bi bi-person-plus"></i>
                  Kayıt Ol
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6 leading-tight">
                Oto Tamir Atölyesi Yönetim Sistemi
              </h1>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                Servis kayıtlarını dijital ortamda takip edin. Ustalar işlemleri kaydeder, 
                müşteriler araç ve servis geçmişini görüntüler.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/login">
                  <Button size="lg" className="flex items-center gap-2 px-8">
                    <i className="bi bi-box-arrow-in-right"></i>
                    Giriş Yap
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="lg" variant="outline" className="flex items-center gap-2 px-8">
                    <i className="bi bi-person-plus"></i>
                    Kayıt Ol
                  </Button>
                </Link>
              </div>
            </div>
            <div>
              <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 via-indigo-600 to-purple-600 px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                      <i className="bi bi-speedometer2 text-white text-xl"></i>
                    </div>
                    <h3 className="text-xl font-bold text-white">Dashboard Önizleme</h3>
                  </div>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                          <i className="bi bi-clipboard-check text-green-600 text-lg"></i>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-700">Servis Kayıtları</p>
                          <p className="text-xs text-gray-500">24 Aktif</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-200">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <i className="bi bi-people text-blue-600 text-lg"></i>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-700">Müşteriler</p>
                          <p className="text-xs text-gray-500">156 Kayıtlı</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-4 border border-yellow-200">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                          <i className="bi bi-puzzle text-yellow-600 text-lg"></i>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-700">Parçalar</p>
                          <p className="text-xs text-gray-500">89 Stokta</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-4 border border-red-200">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                          <i className="bi bi-cash-coin text-red-600 text-lg"></i>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-700">Ödemeler</p>
                          <p className="text-xs text-gray-500">₺12,450</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">Özellikler</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 hover:shadow-2xl transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center mb-4">
                <i className="bi bi-clipboard-data text-white text-2xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">Servis Kayıtları</h3>
              <p className="text-gray-600 leading-relaxed">
                Tüm servis kayıtlarını dijital ortamda takip edin. Başlangıç, bitiş tarihleri 
                ve durum bilgilerini kolayca yönetin. Marka, model ve yıl bilgilerini kaydedin.
              </p>
            </div>
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 hover:shadow-2xl transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mb-4">
                <i className="bi bi-car-front text-white text-2xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">Araç Yönetimi</h3>
              <p className="text-gray-600 leading-relaxed">
                Müşteriler araçlarını ekleyebilir, görüntüleyebilir ve yönetebilir. 
                Plaka, marka, model ve yıl bilgilerini takip edin.
              </p>
            </div>
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 hover:shadow-2xl transition-all duration-300">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mb-4">
                <i className="bi bi-receipt text-white text-2xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">Parça & Ödeme Takibi</h3>
              <p className="text-gray-600 leading-relaxed">
                Kullanılan parçaları ve ödemeleri detaylı şekilde kaydedin. 
                Fiyat ve stok bilgilerini anlık takip edin.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* User Roles Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">Kimler İçin?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-orange-500 to-red-600 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                    <i className="bi bi-tools text-white text-2xl"></i>
                  </div>
                  <h3 className="text-2xl font-bold text-white">Ustalar İçin</h3>
                </div>
              </div>
              <div className="p-6">
                <ul className="space-y-4">
                  <li className="flex items-start gap-3">
                    <i className="bi bi-check-circle-fill text-green-500 text-xl flex-shrink-0 mt-0.5"></i>
                    <span className="text-gray-700">Servis kaydı oluştur ve durumu yönet (Beklemede, Devam Ediyor, Tamamlandı)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <i className="bi bi-check-circle-fill text-green-500 text-xl flex-shrink-0 mt-0.5"></i>
                    <span className="text-gray-700">Araç bilgilerini güncelle (Marka, Model, Yıl)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <i className="bi bi-check-circle-fill text-green-500 text-xl flex-shrink-0 mt-0.5"></i>
                    <span className="text-gray-700">Kullanılan parçaları ekle ve fiyatlandır</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <i className="bi bi-check-circle-fill text-green-500 text-xl flex-shrink-0 mt-0.5"></i>
                    <span className="text-gray-700">Ödeme kayıtlarını takip et</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <i className="bi bi-check-circle-fill text-green-500 text-xl flex-shrink-0 mt-0.5"></i>
                    <span className="text-gray-700">Servis kayıtlarını filtrele ve arama yap</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <i className="bi bi-check-circle-fill text-green-500 text-xl flex-shrink-0 mt-0.5"></i>
                    <span className="text-gray-700">Dashboard'da istatistikleri görüntüle</span>
                  </li>
                </ul>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                    <i className="bi bi-person-badge text-white text-2xl"></i>
                  </div>
                  <h3 className="text-2xl font-bold text-white">Müşteriler İçin</h3>
                </div>
              </div>
              <div className="p-6">
                <ul className="space-y-4">
                  <li className="flex items-start gap-3">
                    <i className="bi bi-check-circle-fill text-green-500 text-xl flex-shrink-0 mt-0.5"></i>
                    <span className="text-gray-700">Araçlarımı görüntüle, ekle ve yönet</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <i className="bi bi-check-circle-fill text-green-500 text-xl flex-shrink-0 mt-0.5"></i>
                    <span className="text-gray-700">Servis geçmişini detaylı şekilde takip et</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <i className="bi bi-check-circle-fill text-green-500 text-xl flex-shrink-0 mt-0.5"></i>
                    <span className="text-gray-700">Kullanılan parçaları ve ödemeleri görüntüle</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <i className="bi bi-check-circle-fill text-green-500 text-xl flex-shrink-0 mt-0.5"></i>
                    <span className="text-gray-700">Servis durumlarını anlık takip et</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <i className="bi bi-check-circle-fill text-green-500 text-xl flex-shrink-0 mt-0.5"></i>
                    <span className="text-gray-700">Servis kayıtlarını filtrele ve arama yap</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <i className="bi bi-check-circle-fill text-green-500 text-xl flex-shrink-0 mt-0.5"></i>
                    <span className="text-gray-700">Dashboard'da özet bilgileri görüntüle</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-md border-t border-gray-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-gray-600">
            <p className="font-medium">© 2025 Oto Tamir Atölyesi Yönetim Sistemi</p>
            <p className="text-sm mt-2">Tüm hakları saklıdır.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
