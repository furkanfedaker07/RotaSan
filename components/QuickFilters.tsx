'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';

export interface FilterState {
  dateRange: 'today' | '7days' | '30days' | 'all';
  status: string;
  serviceTypeId: string;
}

interface QuickFiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  serviceTypes: Array<{ id: string; name: string }>;
}

// Fallback service types to ensure all options are available
const FALLBACK_SERVICE_TYPES = [
  { id: 'fallback-1', name: 'Bakım' },
  { id: 'fallback-2', name: 'Ekspertiz / Kontrol' },
  { id: 'fallback-3', name: 'Klima' },
  { id: 'fallback-4', name: 'Lastik / Rot Balans' },
  { id: 'fallback-5', name: 'Motor Tamiri' },
  { id: 'fallback-6', name: 'Fren Sistemi' },
  { id: 'fallback-7', name: 'Elektrik / Elektronik' },
  { id: 'fallback-8', name: 'Kaporta / Boya' },
  { id: 'fallback-9', name: 'Cam Değişimi' },
  { id: 'fallback-10', name: 'Akü Değişimi' },
  { id: 'fallback-11', name: 'Yedek Parça' },
  { id: 'fallback-12', name: 'Diğer' },
];

export default function QuickFilters({ filters, onFiltersChange, serviceTypes }: QuickFiltersProps) {
  // Merge backend service types with fallback to ensure all options are shown
  const displayServiceTypes = useMemo(() => {
    if (serviceTypes.length > 0) {
      // Create a map of backend service types by name (case-insensitive)
      const backendMap = new Map(serviceTypes.map(st => [st.name.toLowerCase(), st]));
      
      // Merge: use backend IDs when name matches, otherwise use fallback
      const merged = FALLBACK_SERVICE_TYPES.map(fallback => {
        const backendMatch = backendMap.get(fallback.name.toLowerCase());
        // Use backend type if found (has real ID), otherwise keep fallback
        return backendMatch ? backendMatch : fallback;
      });
      
      // Add any backend types that aren't in fallback list
      serviceTypes.forEach(backendType => {
        const exists = merged.some(m => 
          m.name.toLowerCase() === backendType.name.toLowerCase() || 
          (m.id && m.id === backendType.id)
        );
        if (!exists) {
          merged.push(backendType);
        }
      });
      
      return merged;
    }
    
    return FALLBACK_SERVICE_TYPES;
  }, [serviceTypes]);
  const handleDateRangeChange = (range: FilterState['dateRange']) => {
    onFiltersChange({ ...filters, dateRange: range });
  };

  const handleStatusChange = (status: string) => {
    onFiltersChange({ ...filters, status: status === 'all' ? '' : status });
  };

  const handleServiceTypeChange = (serviceTypeId: string) => {
    onFiltersChange({ ...filters, serviceTypeId: serviceTypeId === 'all' ? '' : serviceTypeId });
  };

  const clearFilters = () => {
    onFiltersChange({ dateRange: 'all', status: '', serviceTypeId: '' });
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      <div className="bg-gradient-to-r from-purple-500 to-pink-600 px-6 py-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <i className="bi bi-funnel"></i>
          Hızlı Filtreler
        </h3>
      </div>
      <div className="p-6 space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">Tarih Aralığı</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDateRangeChange('today')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                filters.dateRange === 'today'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Bugün
            </button>
            <button
              type="button"
              onClick={() => handleDateRangeChange('7days')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                filters.dateRange === '7days'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              7 Gün
            </button>
            <button
              type="button"
              onClick={() => handleDateRangeChange('30days')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                filters.dateRange === '30days'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              30 Gün
            </button>
            <button
              type="button"
              onClick={() => handleDateRangeChange('all')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                filters.dateRange === 'all'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Tümü
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Durum</label>
          <select
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            value={filters.status || 'all'}
            onChange={(e) => handleStatusChange(e.target.value)}
          >
            <option value="all">Tümü</option>
            <option value="PENDING">Beklemede</option>
            <option value="IN_PROGRESS">Devam Ediyor</option>
            <option value="COMPLETED">Tamamlandı</option>
            <option value="CANCELLED">İptal</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Servis Türü</label>
          <select
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            value={filters.serviceTypeId || 'all'}
            onChange={(e) => handleServiceTypeChange(e.target.value)}
          >
            <option value="all">Tümü</option>
            {displayServiceTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </div>

        <Button
          variant="outline"
          className="w-full flex items-center justify-center gap-2"
          onClick={clearFilters}
        >
          <i className="bi bi-x-circle"></i>
          Filtreleri Temizle
        </Button>
      </div>
    </div>
  );
}
