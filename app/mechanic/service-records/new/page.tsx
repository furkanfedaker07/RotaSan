'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { serviceApi, Customer } from '@/lib/services';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Button } from '@/components/ui/button';

function NewServiceRecordPageContent() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    customerId: '',
    plateNo: '',
    brandName: '',
    vehicleModel: '',
    vehicleYear: '',
    serviceTypeId: '',
    customServiceTypeName: '', // Özel servis türü adı (Diğer seçildiğinde)
    description: '',
    startAt: new Date().toISOString().slice(0, 16),
    endAt: '',
    status: 'PENDING' as 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [backendError, setBackendError] = useState<string>('');

  // Reset form when component mounts (ensures clean state on page load)
  useEffect(() => {
    setFormData({
      customerId: '',
      plateNo: '',
      brandName: '',
      vehicleModel: '',
      vehicleYear: '',
      serviceTypeId: '',
      customServiceTypeName: '',
      description: '',
      startAt: new Date().toISOString().slice(0, 16),
      endAt: '',
      status: 'PENDING',
    });
    setErrors({});
    setBackendError('');
  }, []);

  // Fetch customers for dropdown
  const { data: customers = [], isLoading: customersLoading } = useQuery({
    queryKey: ['customers', 'list'],
    queryFn: () => serviceApi.getCustomers(),
    retry: 1,
  });

  // Fallback service types (if backend fails)
  const FALLBACK_SERVICE_TYPES = [
    { id: 'fallback-1', name: 'Bakım' },
    { id: 'fallback-2', name: 'Periyodik Bakım' },
    { id: 'fallback-3', name: 'Yağ ve Filtre Değişimi' },
    { id: 'fallback-4', name: 'Fren Sistemi' },
    { id: 'fallback-5', name: 'Motor Tamiri' },
    { id: 'fallback-6', name: 'Elektrik / Elektronik' },
    { id: 'fallback-7', name: 'Klima' },
    { id: 'fallback-8', name: 'Lastik / Rot Balans' },
    { id: 'fallback-9', name: 'Kaporta' },
    { id: 'fallback-10', name: 'Boya' },
    { id: 'fallback-11', name: 'Ekspertiz / Kontrol' },
    { id: 'fallback-12', name: 'Diğer' },
  ];

  // Fetch service types from backend
  const {
    data: serviceTypes = [],
    isLoading: serviceTypesLoading,
    error: serviceTypesError,
  } = useQuery({
    queryKey: ['serviceTypes', 'new-record'], // Unique key to avoid cache issues
    queryFn: async () => {
      try {
        const types = await serviceApi.getServiceTypes();
        console.log('Service types fetched from backend:', types);
        console.log('Service types count:', types.length);
        // Ensure we always return an array
        if (!Array.isArray(types) || types.length === 0) {
          console.warn('No service types from backend, using fallback');
          return FALLBACK_SERVICE_TYPES;
        }
        return types;
      } catch (error: any) {
        console.error('Failed to fetch service types from backend:', error);
        // Return fallback if backend fails
        if (error.response?.status === 404 || error.response?.status >= 500) {
          console.warn('Using fallback service types');
          return FALLBACK_SERVICE_TYPES;
        }
        throw error;
      }
    },
    retry: 1,
    refetchOnMount: true, // Always refetch when component mounts
    staleTime: 0, // Always consider data stale
  });

  // Always show all service types - merge backend with fallback
  // This ensures all options are available even if backend has limited data
  const displayServiceTypes = useMemo(() => {
    console.log('Backend service types:', serviceTypes);
    console.log('Backend service types count:', serviceTypes.length);
    
    // Always use fallback list to ensure all options are shown
    // Backend types are used for validation, but we display all options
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
      
      console.log('Merged service types count:', merged.length);
      return merged;
    }
    
    console.log('Using fallback service types only');
    return FALLBACK_SERVICE_TYPES;
  }, [serviceTypes]);

  // Check if "Diğer" is selected
  const isOtherSelected = 
    formData.serviceTypeId === 'fallback-12' || 
    (serviceTypes.length > 0 && 
     serviceTypes.some(st => st.name === 'Diğer' && st.id === formData.serviceTypeId));

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: any) => {
      console.log('Creating service record with payload:', data);
      return serviceApi.createServiceRecord(data);
    },
    onSuccess: (data) => {
      // Reset form before navigation
      setFormData({
        customerId: '',
        plateNo: '',
        brandName: '',
        vehicleModel: '',
        vehicleYear: '',
        serviceTypeId: '',
        customServiceTypeName: '',
        description: '',
        startAt: new Date().toISOString().slice(0, 16),
        endAt: '',
        status: 'PENDING',
      });
      setErrors({});
      setBackendError('');
      
      queryClient.invalidateQueries({ queryKey: ['serviceRecords'] });
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
      router.push(`/mechanic/service-records/${data.id}`);
    },
    onError: (error: any) => {
      console.error('=== SERVICE RECORD CREATION ERROR ===');
      console.error('Full error:', error);
      console.error('Error response data:', error.response?.data);
      console.error('Error status:', error.response?.status);
      if (error.response?.data?.details) {
        console.error('Validation errors:', JSON.stringify(error.response.data.details, null, 2));
      }
      console.error('=====================================');
      
      // Handle validation errors
      if (error.response?.data?.details && Array.isArray(error.response.data.details)) {
        const validationErrors: Record<string, string> = {};
        let errorMessages: string[] = [];
        
        error.response.data.details.forEach((detail: any) => {
          const field = detail.path?.[0] || 'general';
          const message = detail.message || 'Geçersiz değer';
          validationErrors[field] = message;
          
          // Map field names to Turkish
          const fieldNames: { [key: string]: string } = {
            'customerId': 'Müşteri',
            'plateNo': 'Araç Plakası',
            'vehicleModel': 'Araç Modeli',
            'serviceTypeId': 'Servis Türü',
            'serviceTypeName': 'Servis Türü',
            'startAt': 'Başlangıç Tarihi',
            'endAt': 'Bitiş Tarihi',
            'status': 'Durum',
          };
          
          const fieldName = fieldNames[field] || field;
          errorMessages.push(`${fieldName}: ${message}`);
        });
        
        setErrors(validationErrors);
        setBackendError(errorMessages.join(', ') || 'Lütfen form alanlarını kontrol edin.');
      } else {
        // General error
        const errorMessage =
          error.response?.data?.error ||
          error.response?.data?.message ||
          error.message ||
          'Servis kaydı oluşturulamadı';
        setBackendError(errorMessage);
      }
    },
  });

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.customerId.trim()) {
      newErrors.customerId = 'Müşteri seçimi zorunludur';
    }

    // plateNo and vehicleModel are optional - no validation needed
    // They can be selected from customer vehicles dropdown or entered manually

    if (!formData.serviceTypeId) {
      newErrors.serviceTypeId = 'Servis türü seçimi zorunludur';
    }

    // If "Diğer" is selected, custom service type name is required
    if (isOtherSelected && !formData.customServiceTypeName.trim()) {
      newErrors.customServiceTypeName = 'Özel servis türü adı zorunludur';
    }

    if (!formData.startAt) {
      newErrors.startAt = 'Başlangıç tarihi zorunludur';
    }

    if (formData.endAt && new Date(formData.endAt) < new Date(formData.startAt)) {
      newErrors.endAt = 'Bitiş tarihi başlangıç tarihinden önce olamaz';
    }

    setErrors(newErrors);
    setBackendError('');
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // Prepare payload - ensure required fields are present
    const trimmedCustomerId = formData.customerId.trim();

    // Validate required fields before sending
    if (!trimmedCustomerId) {
      setBackendError('Müşteri seçimi zorunludur');
      return;
    }

    const trimmedPlateNo = formData.plateNo.trim();
    const trimmedBrandName = formData.brandName.trim();
    const trimmedVehicleModel = formData.vehicleModel.trim();

    // Validate required fields
    if (!trimmedPlateNo) {
      setBackendError('Araç plakası zorunludur');
      return;
    }

    // vehicleModel is optional - no validation needed

    const payload: any = {
      customerId: trimmedCustomerId,
      plateNo: trimmedPlateNo,
      startAt: new Date(formData.startAt).toISOString(),
      status: formData.status,
    };

    // Add vehicleModel only if provided
    if (trimmedVehicleModel) {
      payload.vehicleModel = trimmedVehicleModel;
    }

    // Add vehicleYear only if provided
    if (formData.vehicleYear && formData.vehicleYear.trim()) {
      const year = parseInt(formData.vehicleYear.trim());
      if (!isNaN(year) && year > 1900 && year <= new Date().getFullYear() + 1) {
        payload.vehicleYear = year;
      }
    }

    // Add brandName if provided
    if (trimmedBrandName) {
      payload.brandName = trimmedBrandName;
    }

    // Add optional fields only if they have values (don't send undefined)
    if (formData.description?.trim()) {
      payload.description = formData.description.trim();
    }
    if (formData.endAt) {
      payload.endAt = new Date(formData.endAt).toISOString();
    }

    // If "Diğer" is selected, send custom service type name instead of serviceTypeId
    if (isOtherSelected && formData.customServiceTypeName.trim()) {
      payload.serviceTypeName = formData.customServiceTypeName.trim();
      // Don't send serviceTypeId when using custom name
    } else {
      // Only send serviceTypeId if it's a valid UUID (not a fallback ID)
      // Check if it's a fallback ID (starts with "fallback-")
      if (formData.serviceTypeId && !formData.serviceTypeId.startsWith('fallback-')) {
        payload.serviceTypeId = formData.serviceTypeId;
      } else if (formData.serviceTypeId && formData.serviceTypeId.startsWith('fallback-')) {
        // Fallback ID means backend didn't return service types, use the name from fallback list
        const fallbackType = FALLBACK_SERVICE_TYPES.find(t => t.id === formData.serviceTypeId);
        if (fallbackType && fallbackType.name !== 'Diğer') {
          payload.serviceTypeName = fallbackType.name;
        } else {
          // This shouldn't happen, but handle it
          setBackendError('Geçerli bir servis türü seçmelisiniz');
          return;
        }
      }
    }

    console.log('=== SUBMITTING SERVICE RECORD ===');
    console.log('Full payload:', JSON.stringify(payload, null, 2));
    console.log('Payload fields check:', {
      customerId: payload.customerId ? `✓ "${payload.customerId}"` : '✗ MISSING',
      plateNo: payload.plateNo ? `✓ "${payload.plateNo}"` : '✗ MISSING',
      brandName: payload.brandName ? `✓ "${payload.brandName}"` : '○ OPTIONAL',
      vehicleModel: payload.vehicleModel ? `✓ "${payload.vehicleModel}"` : '○ OPTIONAL',
      serviceTypeId: payload.serviceTypeId ? `✓ "${payload.serviceTypeId}"` : '✗ MISSING',
      serviceTypeName: payload.serviceTypeName ? `✓ "${payload.serviceTypeName}"` : '✗ MISSING',
      startAt: payload.startAt ? `✓ "${payload.startAt}"` : '✗ MISSING',
      status: payload.status ? `✓ "${payload.status}"` : '✗ MISSING',
    });
    console.log('===================================');
    
    createMutation.mutate(payload);
  };

  if (customersLoading || serviceTypesLoading) {
    return (
      <div className="container mt-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Yükleniyor...</span>
          </div>
          <p className="mt-3 text-muted">Veriler yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Modern Header */}
      <nav className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <i className="bi bi-wrench-adjustable text-white text-xl"></i>
              </div>
              <h1 className="text-2xl font-bold text-gray-800 mb-0">Yeni Servis Kaydı</h1>
            </div>
            <Button
              variant="outline"
              onClick={() => router.back()}
              className="flex items-center gap-2"
            >
              <i className="bi bi-arrow-left"></i>
              Geri Dön
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Modern Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            {/* Card Header with Gradient */}
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <i className="bi bi-plus-circle text-white text-2xl"></i>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">Servis Kaydı Oluştur</h2>
                  <p className="text-blue-100 text-sm">Müşteri ve araç bilgilerini girerek yeni servis kaydı oluşturabilirsiniz</p>
                </div>
              </div>
            </div>

            <div className="p-6">
              {backendError && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                  <i className="bi bi-exclamation-triangle-fill text-red-500 text-xl mt-0.5"></i>
                  <div className="flex-1">
                    <p className="text-red-800 font-medium mb-1">Hata</p>
                    <p className="text-red-700 text-sm">{backendError}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Customer Selection */}
                <div>
                  <label htmlFor="customerId" className="block text-sm font-semibold text-gray-700 mb-2">
                    <i className="bi bi-person-badge me-2 text-blue-500"></i>
                    Müşteri <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <i className="bi bi-people text-gray-400"></i>
                    </div>
                    <select
                      id="customerId"
                      className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${
                        errors.customerId ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-gray-300'
                      }`}
                      value={formData.customerId}
                      onChange={(e) => {
                        setFormData({ 
                          ...formData, 
                          customerId: e.target.value,
                          plateNo: '',
                          brandName: '',
                          vehicleModel: '',
                          vehicleYear: '',
                        });
                        setErrors({ ...errors, customerId: '', plateNo: '', vehicleModel: '', vehicleYear: '' });
                        setBackendError('');
                      }}
                      required
                    >
                      <option value="">Müşteri seçin</option>
                      {customers.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {customer.firstName} {customer.lastName}
                          {customer.phone ? ` - ${customer.phone}` : ''}
                          {customer.user?.email ? ` (${customer.user.email})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.customerId && (
                    <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                      <i className="bi bi-exclamation-circle"></i>
                      {errors.customerId}
                    </p>
                  )}
                </div>

                {/* Vehicle Information Section */}
                <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <i className="bi bi-car-front text-blue-500"></i>
                    Araç Bilgileri
                  </h3>
                  <div className="space-y-4">
                    {/* Plate Number */}
                    <div>
                      <label htmlFor="plateNo" className="block text-sm font-semibold text-gray-700 mb-2">
                        <i className="bi bi-123 me-2 text-blue-500"></i>
                        Araç Plakası <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <i className="bi bi-car-front text-gray-400 text-xl"></i>
                        </div>
                        <input
                          type="text"
                          id="plateNo"
                          className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-lg font-semibold tracking-wider ${
                            errors.plateNo
                              ? 'border-red-300 bg-red-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          placeholder="34 ABC 123"
                          value={formData.plateNo}
                          onChange={(e) => {
                            setFormData({ ...formData, plateNo: e.target.value.toUpperCase() });
                            setErrors({ ...errors, plateNo: '' });
                            setBackendError('');
                          }}
                          required
                        />
                      </div>
                      {errors.plateNo && (
                        <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                          <i className="bi bi-exclamation-circle"></i>
                          {errors.plateNo}
                        </p>
                      )}
                    </div>

                    {/* Brand, Model and Year Row */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Brand Name */}
                      <div>
                        <label htmlFor="brandName" className="block text-sm font-semibold text-gray-700 mb-2">
                          <i className="bi bi-award me-2 text-blue-500"></i>
                          Marka
                          <span className="ml-2 text-xs font-normal text-gray-500">(Opsiyonel)</span>
                        </label>
                        <input
                          type="text"
                          id="brandName"
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all hover:border-gray-300"
                          value={formData.brandName}
                          onChange={(e) => {
                            setFormData({ ...formData, brandName: e.target.value });
                          }}
                        />
                      </div>

                      {/* Vehicle Model */}
                      <div>
                        <label htmlFor="vehicleModel" className="block text-sm font-semibold text-gray-700 mb-2">
                          <i className="bi bi-tag me-2 text-blue-500"></i>
                          Araç Modeli
                          <span className="ml-2 text-xs font-normal text-gray-500">(Opsiyonel)</span>
                        </label>
                        <input
                          type="text"
                          id="vehicleModel"
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all hover:border-gray-300"
                          value={formData.vehicleModel}
                          onChange={(e) => {
                            setFormData({ ...formData, vehicleModel: e.target.value });
                            setErrors({ ...errors, vehicleModel: '' });
                          }}
                        />
                      </div>
                      {/* Vehicle Year */}
                      <div>
                        <label htmlFor="vehicleYear" className="block text-sm font-semibold text-gray-700 mb-2">
                          <i className="bi bi-calendar3 me-2 text-blue-500"></i>
                          Model Yılı
                          <span className="ml-2 text-xs font-normal text-gray-500">(Opsiyonel)</span>
                        </label>
                        <input
                          type="number"
                          id="vehicleYear"
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all hover:border-gray-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          min="1900"
                          max={new Date().getFullYear() + 1}
                          value={formData.vehicleYear}
                          onChange={(e) => {
                            setFormData({ ...formData, vehicleYear: e.target.value });
                            setErrors({ ...errors, vehicleYear: '' });
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Service Information Section */}
                <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <i className="bi bi-tools text-blue-500"></i>
                    Servis Bilgileri
                  </h3>

                  {/* Service Type */}
                  <div className="mb-4">
                    <label htmlFor="serviceTypeId" className="block text-sm font-semibold text-gray-700 mb-2">
                      <i className="bi bi-list-check me-2 text-blue-500"></i>
                      Servis Türü <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <i className="bi bi-wrench text-gray-400"></i>
                      </div>
                      <select
                        id="serviceTypeId"
                        className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${
                          errors.serviceTypeId
                            ? 'border-red-300 bg-red-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        value={formData.serviceTypeId}
                        onChange={(e) => {
                          setFormData({ 
                            ...formData, 
                            serviceTypeId: e.target.value,
                            customServiceTypeName: ''
                          });
                          setErrors({ ...errors, serviceTypeId: '', customServiceTypeName: '' });
                        }}
                        required
                        disabled={serviceTypesLoading}
                      >
                        <option value="">Servis Türü Seçin</option>
                        {displayServiceTypes.map((type) => (
                          <option key={type.id} value={type.id}>
                            {type.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {serviceTypesLoading && (
                      <div className="mt-2 flex items-center gap-2 text-gray-500 text-sm">
                        <span className="spinner-border spinner-border-sm" role="status"></span>
                        <span>Servis türleri yükleniyor...</span>
                      </div>
                    )}
                    {serviceTypesError && (
                      <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800 flex items-center gap-2">
                        <i className="bi bi-exclamation-triangle"></i>
                        Backend servis türleri yüklenemedi, geçici liste kullanılıyor.
                      </div>
                    )}
                    {errors.serviceTypeId && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <i className="bi bi-exclamation-circle"></i>
                        {errors.serviceTypeId}
                      </p>
                    )}
                  </div>

                  {/* Custom Service Type Name (shown when "Diğer" is selected) */}
                  {isOtherSelected && (
                    <div>
                      <label htmlFor="customServiceTypeName" className="block text-sm font-semibold text-gray-700 mb-2">
                        <i className="bi bi-pencil me-2 text-blue-500"></i>
                        Özel Servis Türü Adı <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="customServiceTypeName"
                        className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${
                          errors.customServiceTypeName
                            ? 'border-red-300 bg-red-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        placeholder="Örn: Özel Tamir, Özel Bakım, vb."
                        value={formData.customServiceTypeName}
                        onChange={(e) => {
                          setFormData({ ...formData, customServiceTypeName: e.target.value });
                          setErrors({ ...errors, customServiceTypeName: '' });
                        }}
                        required
                      />
                      {errors.customServiceTypeName && (
                        <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                          <i className="bi bi-exclamation-circle"></i>
                          {errors.customServiceTypeName}
                        </p>
                      )}
                      <p className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                        <i className="bi bi-info-circle"></i>
                        "Diğer" seçildiğinde özel servis türü adını yazabilirsiniz.
                      </p>
                    </div>
                  )}
                </div>

                {/* Date & Status Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Start Date */}
                  <div>
                    <label htmlFor="startAt" className="block text-sm font-semibold text-gray-700 mb-2">
                      <i className="bi bi-calendar-event me-2 text-blue-500"></i>
                      Başlangıç Tarihi <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <i className="bi bi-calendar text-gray-400"></i>
                      </div>
                      <input
                        type="datetime-local"
                        id="startAt"
                        className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${
                          errors.startAt
                            ? 'border-red-300 bg-red-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        value={formData.startAt}
                        onChange={(e) => {
                          setFormData({ ...formData, startAt: e.target.value });
                          setErrors({ ...errors, startAt: '' });
                        }}
                        required
                      />
                    </div>
                    {errors.startAt && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <i className="bi bi-exclamation-circle"></i>
                        {errors.startAt}
                      </p>
                    )}
                  </div>

                  {/* End Date */}
                  <div>
                    <label htmlFor="endAt" className="block text-sm font-semibold text-gray-700 mb-2">
                      <i className="bi bi-calendar-check me-2 text-blue-500"></i>
                      Bitiş Tarihi (Opsiyonel)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <i className="bi bi-calendar-check text-gray-400"></i>
                      </div>
                      <input
                        type="datetime-local"
                        id="endAt"
                        className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${
                          errors.endAt
                            ? 'border-red-300 bg-red-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        value={formData.endAt}
                        onChange={(e) => {
                          setFormData({ ...formData, endAt: e.target.value });
                          setErrors({ ...errors, endAt: '' });
                        }}
                      />
                    </div>
                    {errors.endAt && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <i className="bi bi-exclamation-circle"></i>
                        {errors.endAt}
                      </p>
                    )}
                  </div>
                </div>

                {/* Status */}
                <div>
                  <label htmlFor="status" className="block text-sm font-semibold text-gray-700 mb-2">
                    <i className="bi bi-flag me-2 text-blue-500"></i>
                    Durum
                  </label>
                  <select
                    id="status"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        status: e.target.value as typeof formData.status,
                      })
                    }
                  >
                    <option value="PENDING">Beklemede</option>
                    <option value="IN_PROGRESS">Devam Ediyor</option>
                    <option value="COMPLETED">Tamamlandı</option>
                    <option value="CANCELLED">İptal</option>
                  </select>
                </div>

                {/* Description */}
                <div>
                  <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                    <i className="bi bi-file-text me-2 text-blue-500"></i>
                    Açıklama
                  </label>
                  <textarea
                    id="description"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                    rows={4}
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Yapılan işlemler hakkında notlar..."
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t border-gray-200">
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    disabled={createMutation.isPending}
                  >
                    {createMutation.isPending ? (
                      <>
                        <span className="spinner-border spinner-border-sm" role="status"></span>
                        <span>Kaydediliyor...</span>
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle"></i>
                        <span>Servis Kaydı Oluştur</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all flex items-center gap-2"
                    onClick={() => router.back()}
                  >
                    <i className="bi bi-x-circle"></i>
                    İptal
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Help Card */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <i className="bi bi-lightbulb text-blue-500 text-xl mt-0.5"></i>
              <div>
                <p className="text-sm font-medium text-blue-900 mb-1">İpucu</p>
                <p className="text-sm text-blue-700">
                  Servis kaydı oluşturduktan sonra parça ekleyebilir, ödeme alabilir ve durumu güncelleyebilirsiniz.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NewServiceRecordPage() {
  return (
    <ProtectedRoute requiredRole="MECHANIC">
      <NewServiceRecordPageContent />
    </ProtectedRoute>
  );
}
