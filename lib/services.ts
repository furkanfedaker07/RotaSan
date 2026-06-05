import api from './api';

export interface Brand {
  id: string;
  name: string;
}

export interface ServiceType {
  id: string;
  name: string;
}

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  phone?: string;
  user: {
    email: string;
  };
}

export interface Vehicle {
  id: string;
  plateNo: string;
  model?: string | null;
  year?: number | null;
  brand?: Brand | null;
  customer: Customer;
}

export interface Part {
  id: string;
  name: string;
  defaultUnitPrice: number;
  stock?: number;
}

export interface ServiceRecordPart {
  id: string;
  quantity: number;
  unitPriceAtTime: number;
  lineTotal: number;
  part: Part;
}

export interface Payment {
  id: string;
  amount: number;
  paidAt: string;
  method: 'CASH' | 'CREDIT_CARD' | 'BANK_TRANSFER';
  note?: string;
}

export interface ServiceRecord {
  id: string;
  vehicle: Vehicle;
  mechanic: {
    id: string;
    firstName: string;
    lastName: string;
  };
  serviceType?: ServiceType; // Optional: may not always be included
  serviceTypeId?: string; // Optional: fallback if serviceType not included
  serviceTypeName?: string; // Optional: direct name field (if backend provides)
  description?: string;
  startAt: string;
  endAt?: string;
  durationMinutes?: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  parts: ServiceRecordPart[];
  payments: Payment[];
}

export const serviceApi = {
  async getBrands(): Promise<Brand[]> {
    const response = await api.get<Brand[]>('/brands');
    return response.data;
  },

  async getServiceTypes(): Promise<ServiceType[]> {
    const response = await api.get<ServiceType[]>('/service-types');
    return response.data;
  },

  async getCustomers(): Promise<Customer[]> {
    const response = await api.get<Customer[]>('/customers/list');
    return response.data;
  },

  async getCustomerVehicles(customerId: string): Promise<Vehicle[]> {
    const response = await api.get<Vehicle[]>(`/customers/${customerId}/vehicles`);
    return response.data;
  },

  async getParts(): Promise<Part[]> {
    const response = await api.get<Part[]>('/parts');
    return response.data;
  },

  async createPart(data: { name: string; defaultUnitPrice: number; stock?: number }): Promise<Part> {
    const response = await api.post<Part>('/parts', data);
    return response.data;
  },

  async createVehicle(data: {
    customerId: string;
    plateNo: string;
    brandId: string;
    model: string;
    year?: number;
  }): Promise<Vehicle> {
    const response = await api.post<Vehicle>('/vehicles', data);
    return response.data;
  },

  async getVehicles(): Promise<Vehicle[]> {
    const response = await api.get<Vehicle[]>('/vehicles');
    return response.data;
  },

  async getAllVehicles(): Promise<Vehicle[]> {
    const response = await api.get<Vehicle[]>('/vehicles');
    return response.data;
  },

  async getVehicleById(id: string): Promise<Vehicle> {
    const response = await api.get<Vehicle>(`/vehicles/${id}`);
    return response.data;
  },

  async createServiceRecord(data: {
    vehicleId: string;
    serviceTypeId: string;
    description?: string;
    startAt: string;
    endAt?: string;
    status?: string;
  }): Promise<ServiceRecord> {
    const response = await api.post<ServiceRecord>('/service-records', data);
    return response.data;
  },

  async deleteServiceRecord(id: string): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`/service-records/${id}`);
    return response.data;
  },

  async updateVehicle(id: string, data: { brandName?: string; model?: string | null }): Promise<Vehicle> {
    const response = await api.put<Vehicle>(`/vehicles/${id}`, data);
    return response.data;
  },

  async updateServiceRecord(id: string, data: {
    description?: string;
    startAt?: string;
    endAt?: string;
    status?: string;
  }): Promise<ServiceRecord> {
    const response = await api.put<ServiceRecord>(`/service-records/${id}`, data);
    return response.data;
  },

  async getServiceRecords(filters?: {
    startDate?: string;
    endDate?: string;
    brandId?: string;
    serviceTypeId?: string;
    status?: string;
  }): Promise<ServiceRecord[]> {
    const response = await api.get<ServiceRecord[]>('/service-records', { params: filters });
    return response.data;
  },

  async getServiceRecordById(id: string): Promise<ServiceRecord> {
    const response = await api.get<ServiceRecord>(`/service-records/${id}`);
    return response.data;
  },

  async addPartToServiceRecord(serviceRecordId: string, data: {
    partId?: string;
    partName?: string;
    quantity: number;
    unitPriceAtTime: number;
  }): Promise<ServiceRecordPart> {
    const response = await api.post<ServiceRecordPart>(`/service-records/${serviceRecordId}/parts`, data);
    return response.data;
  },

  async removePartFromServiceRecord(serviceRecordId: string, lineId: string): Promise<void> {
    await api.delete(`/service-records/${serviceRecordId}/parts/${lineId}`);
  },

  async createPayment(serviceRecordId: string, data: {
    amount: number;
    method: 'CASH' | 'CREDIT_CARD' | 'BANK_TRANSFER';
    note?: string;
  }): Promise<Payment> {
    const response = await api.post<Payment>(`/service-records/${serviceRecordId}/payments`, data);
    return response.data;
  },

  async getPayments(serviceRecordId: string): Promise<Payment[]> {
    const response = await api.get<Payment[]>(`/service-records/${serviceRecordId}/payments`);
    return response.data;
  },
};

export const customerApi = {
  async getMe() {
    const response = await api.get('/customers/me');
    return response.data;
  },

  async getMyVehicles(): Promise<Vehicle[]> {
    const response = await api.get<Vehicle[]>('/customers/me/vehicles');
    return response.data;
  },

  async createMyVehicle(data: {
    plateNo: string;
    brandId?: string;
    brandName?: string;
    model: string;
    year?: number;
    customerId?: string; // Optional: if provided, vehicle will be created for that customer instead of the logged-in customer
  }): Promise<Vehicle> {
    const response = await api.post<Vehicle>('/customers/me/vehicles', data);
    return response.data;
  },

  async getMyServiceRecords(): Promise<ServiceRecord[]> {
    const response = await api.get<ServiceRecord[]>('/service-records/customer/service-records');
    return response.data;
  },

  async getMyServiceRecordById(id: string): Promise<ServiceRecord> {
    const response = await api.get<ServiceRecord>(`/service-records/customer/service-records/${id}`);
    return response.data;
  },

  async deleteMyVehicle(id: string): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`/customers/me/vehicles/${id}`);
    return response.data;
  },
};

export const exportApi = {
  /**
   * Tüm tabloları Excel dosyası olarak export eder
   * @returns Promise<void> - Dosya otomatik olarak indirilir
   */
  async exportAllTables(): Promise<void> {
    try {
      const response = await api.get('/export/all', {
        responseType: 'blob',
      });
      
      // Blob'dan URL oluştur
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'all_tables.xlsx');
      document.body.appendChild(link);
      link.click();
      
      // Temizlik
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
      throw error;
    }
  },
};








