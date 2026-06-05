import ExcelJS from 'exceljs';
import { prisma } from '../utils/prisma';

/**
 * Kolon isimlerini Türkçe'ye çeviren mapping
 */
const columnTranslations: Record<string, string> = {
  // Genel
  id: 'ID',
  createdAt: 'Oluşturulma Tarihi',
  updatedAt: 'Güncellenme Tarihi',
  
  // User
  email: 'E-posta',
  passwordHash: 'Şifre Hash',
  role: 'Rol',
  
  // Customer
  userId: 'Kullanıcı ID',
  firstName: 'Ad',
  lastName: 'Soyad',
  phone: 'Telefon',
  
  // Mechanic
  specialty: 'Uzmanlık',
  
  // Vehicle
  customerId: 'Müşteri ID',
  plateNo: 'Plaka No',
  brandId: 'Marka ID',
  model: 'Model',
  year: 'Yıl',
  
  // ServiceRecord
  vehicleId: 'Araç ID',
  mechanicId: 'Usta ID',
  serviceTypeId: 'Servis Türü ID',
  description: 'Açıklama',
  startAt: 'Başlangıç Tarihi',
  endAt: 'Bitiş Tarihi',
  durationMinutes: 'Süre (Dakika)',
  status: 'Durum',
  
  // Part
  name: 'Ad',
  defaultUnitPrice: 'Birim Fiyat',
  stock: 'Stok',
  
  // ServiceRecordPart
  serviceRecordId: 'Servis Kayıt ID',
  partId: 'Parça ID',
  quantity: 'Miktar',
  unitPriceAtTime: 'İşlem Anındaki Fiyat',
  lineTotal: 'Satır Toplamı',
  
  // Payment
  amount: 'Tutar',
  paidAt: 'Ödeme Tarihi',
  method: 'Ödeme Yöntemi',
  note: 'Not',
};

/**
 * Kolon ismini Türkçe'ye çevirir
 */
const translateColumnName = (key: string): string => {
  return columnTranslations[key] || key.charAt(0).toUpperCase() + key.slice(1);
};

/**
 * Tüm veritabanı tablolarını Excel dosyasına export eder
 * Her tablo ayrı bir worksheet olarak eklenir
 */
export const exportAllDataToExcel = async (): Promise<ExcelJS.Workbook> => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Auto Repair System';
  workbook.created = new Date();
  workbook.modified = new Date();

  // Tüm tabloları paralel olarak çek
  const [
    users,
    customers,
    mechanics,
    vehicles,
    serviceRecords,
    parts,
    serviceParts,
    payments,
    brands,
    serviceTypes,
  ] = await Promise.all([
    prisma.user.findMany(),
    prisma.customer.findMany(),
    prisma.mechanic.findMany(),
    prisma.vehicle.findMany(),
    prisma.serviceRecord.findMany(),
    prisma.part.findMany(),
    prisma.serviceRecordPart.findMany(),
    prisma.payment.findMany(),
    prisma.brand.findMany(),
    prisma.serviceType.findMany(),
  ]);

  // Users worksheet
  const usersSheet = workbook.addWorksheet('Kullanıcılar');
  const userKeys = users.length > 0 
    ? Object.keys(users[0]) 
    : ['id', 'email', 'passwordHash', 'role', 'createdAt', 'updatedAt'];
  
  // Header row (bold)
  usersSheet.addRow(userKeys.map(key => translateColumnName(key)));
  usersSheet.getRow(1).font = { bold: true };
  
  // Data rows
  users.forEach(user => {
    const row = userKeys.map(key => {
      const value = (user as any)[key];
      if (value === null || value === undefined) return '';
      if (value instanceof Date) return value.toISOString();
      return value;
    });
    usersSheet.addRow(row);
  });
  
  // Auto width columns
  userKeys.forEach((_, index) => {
    usersSheet.getColumn(index + 1).width = 15;
  });

  // Customers worksheet
  const customersSheet = workbook.addWorksheet('Müşteriler');
  const customerKeys = customers.length > 0 
    ? Object.keys(customers[0]) 
    : ['id', 'userId', 'firstName', 'lastName', 'phone', 'createdAt', 'updatedAt'];
  
  customersSheet.addRow(customerKeys.map(key => translateColumnName(key)));
  customersSheet.getRow(1).font = { bold: true };
  
  customers.forEach(customer => {
    const row = customerKeys.map(key => {
      const value = (customer as any)[key];
      if (value === null || value === undefined) return '';
      if (value instanceof Date) return value.toISOString();
      return value;
    });
    customersSheet.addRow(row);
  });
  
  customerKeys.forEach((_, index) => {
    customersSheet.getColumn(index + 1).width = 15;
  });

  // Mechanics worksheet
  const mechanicsSheet = workbook.addWorksheet('Ustalar');
  const mechanicKeys = mechanics.length > 0 
    ? Object.keys(mechanics[0]) 
    : ['id', 'userId', 'firstName', 'lastName', 'specialty', 'createdAt', 'updatedAt'];
  
  mechanicsSheet.addRow(mechanicKeys.map(key => translateColumnName(key)));
  mechanicsSheet.getRow(1).font = { bold: true };
  
  mechanics.forEach(mechanic => {
    const row = mechanicKeys.map(key => {
      const value = (mechanic as any)[key];
      if (value === null || value === undefined) return '';
      if (value instanceof Date) return value.toISOString();
      return value;
    });
    mechanicsSheet.addRow(row);
  });
  
  mechanicKeys.forEach((_, index) => {
    mechanicsSheet.getColumn(index + 1).width = 15;
  });

  // Vehicles worksheet
  const vehiclesSheet = workbook.addWorksheet('Araçlar');
  const vehicleKeys = vehicles.length > 0 
    ? Object.keys(vehicles[0]) 
    : ['id', 'customerId', 'plateNo', 'brandId', 'model', 'year', 'createdAt', 'updatedAt'];
  
  vehiclesSheet.addRow(vehicleKeys.map(key => translateColumnName(key)));
  vehiclesSheet.getRow(1).font = { bold: true };
  
  vehicles.forEach(vehicle => {
    const row = vehicleKeys.map(key => {
      const value = (vehicle as any)[key];
      if (value === null || value === undefined) return '';
      if (value instanceof Date) return value.toISOString();
      return value;
    });
    vehiclesSheet.addRow(row);
  });
  
  vehicleKeys.forEach((_, index) => {
    vehiclesSheet.getColumn(index + 1).width = 15;
  });

  // ServiceRecords worksheet
  const serviceRecordsSheet = workbook.addWorksheet('Servis Kayıtları');
  const serviceRecordKeys = serviceRecords.length > 0 
    ? Object.keys(serviceRecords[0]) 
    : ['id', 'vehicleId', 'mechanicId', 'serviceTypeId', 'description', 'startAt', 'endAt', 'durationMinutes', 'status', 'createdAt', 'updatedAt'];
  
  serviceRecordsSheet.addRow(serviceRecordKeys.map(key => translateColumnName(key)));
  serviceRecordsSheet.getRow(1).font = { bold: true };
  
  serviceRecords.forEach(record => {
    const row = serviceRecordKeys.map(key => {
      const value = (record as any)[key];
      if (value === null || value === undefined) return '';
      if (value instanceof Date) return value.toISOString();
      return value;
    });
    serviceRecordsSheet.addRow(row);
  });
  
  serviceRecordKeys.forEach((_, index) => {
    serviceRecordsSheet.getColumn(index + 1).width = 15;
  });

  // Parts worksheet
  const partsSheet = workbook.addWorksheet('Parçalar');
  const partKeys = parts.length > 0 
    ? Object.keys(parts[0]) 
    : ['id', 'name', 'defaultUnitPrice', 'stock', 'createdAt', 'updatedAt'];
  
  partsSheet.addRow(partKeys.map(key => translateColumnName(key)));
  partsSheet.getRow(1).font = { bold: true };
  
  parts.forEach(part => {
    const row = partKeys.map(key => {
      const value = (part as any)[key];
      if (value === null || value === undefined) return '';
      if (value instanceof Date) return value.toISOString();
      return value;
    });
    partsSheet.addRow(row);
  });
  
  partKeys.forEach((_, index) => {
    partsSheet.getColumn(index + 1).width = 15;
  });

  // ServiceRecordParts worksheet
  const servicePartsSheet = workbook.addWorksheet('Servis Kayıt Parçaları');
  const servicePartKeys = serviceParts.length > 0 
    ? Object.keys(serviceParts[0]) 
    : ['id', 'serviceRecordId', 'partId', 'quantity', 'unitPriceAtTime', 'lineTotal', 'createdAt'];
  
  servicePartsSheet.addRow(servicePartKeys.map(key => translateColumnName(key)));
  servicePartsSheet.getRow(1).font = { bold: true };
  
  serviceParts.forEach(servicePart => {
    const row = servicePartKeys.map(key => {
      const value = (servicePart as any)[key];
      if (value === null || value === undefined) return '';
      if (value instanceof Date) return value.toISOString();
      return value;
    });
    servicePartsSheet.addRow(row);
  });
  
  servicePartKeys.forEach((_, index) => {
    servicePartsSheet.getColumn(index + 1).width = 15;
  });

  // Payments worksheet
  const paymentsSheet = workbook.addWorksheet('Ödemeler');
  const paymentKeys = payments.length > 0 
    ? Object.keys(payments[0]) 
    : ['id', 'serviceRecordId', 'amount', 'paidAt', 'method', 'note', 'createdAt', 'updatedAt'];
  
  paymentsSheet.addRow(paymentKeys.map(key => translateColumnName(key)));
  paymentsSheet.getRow(1).font = { bold: true };
  
  payments.forEach(payment => {
    const row = paymentKeys.map(key => {
      const value = (payment as any)[key];
      if (value === null || value === undefined) return '';
      if (value instanceof Date) return value.toISOString();
      return value;
    });
    paymentsSheet.addRow(row);
  });
  
  paymentKeys.forEach((_, index) => {
    paymentsSheet.getColumn(index + 1).width = 15;
  });

  // Brands worksheet
  const brandsSheet = workbook.addWorksheet('Markalar');
  const brandKeys = brands.length > 0 
    ? Object.keys(brands[0]) 
    : ['id', 'name', 'createdAt', 'updatedAt'];
  
  brandsSheet.addRow(brandKeys.map(key => translateColumnName(key)));
  brandsSheet.getRow(1).font = { bold: true };
  
  brands.forEach(brand => {
    const row = brandKeys.map(key => {
      const value = (brand as any)[key];
      if (value === null || value === undefined) return '';
      if (value instanceof Date) return value.toISOString();
      return value;
    });
    brandsSheet.addRow(row);
  });
  
  brandKeys.forEach((_, index) => {
    brandsSheet.getColumn(index + 1).width = 15;
  });

  // ServiceTypes worksheet
  const serviceTypesSheet = workbook.addWorksheet('Servis Türleri');
  const serviceTypeKeys = serviceTypes.length > 0 
    ? Object.keys(serviceTypes[0]) 
    : ['id', 'name', 'createdAt', 'updatedAt'];
  
  serviceTypesSheet.addRow(serviceTypeKeys.map(key => translateColumnName(key)));
  serviceTypesSheet.getRow(1).font = { bold: true };
  
  serviceTypes.forEach(serviceType => {
    const row = serviceTypeKeys.map(key => {
      const value = (serviceType as any)[key];
      if (value === null || value === undefined) return '';
      if (value instanceof Date) return value.toISOString();
      return value;
    });
    serviceTypesSheet.addRow(row);
  });
  
  serviceTypeKeys.forEach((_, index) => {
    serviceTypesSheet.getColumn(index + 1).width = 15;
  });

  return workbook;
};

