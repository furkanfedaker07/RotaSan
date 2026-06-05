import { prisma } from '../utils/prisma';
import { AppError } from '../middleware/error.middleware';

export interface CreateVehicleData {
  customerId: string;
  plateNo: string;
  brandId: string;
  model: string;
  year?: number;
}

export const createVehicle = async (data: CreateVehicleData) => {
  const existingVehicle = await prisma.vehicle.findUnique({
    where: { plateNo: data.plateNo },
  });

  if (existingVehicle) {
    throw new AppError('Bu plaka numarasına sahip bir araç zaten mevcut', 400);
  }

  const customer = await prisma.customer.findUnique({
    where: { id: data.customerId },
  });

  if (!customer) {
    throw new AppError('Customer not found', 404);
  }

  const brand = await prisma.brand.findUnique({
    where: { id: data.brandId },
  });

  if (!brand) {
    throw new AppError('Brand not found', 404);
  }

  const vehicle = await prisma.vehicle.create({
    data,
    include: {
      brand: true,
      customer: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
            },
          },
        },
      },
    },
  });

  return vehicle;
};

export const getVehicles = async () => {
  const vehicles = await prisma.vehicle.findMany({
    include: {
      brand: true,
      customer: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
            },
          },
        },
      },
    },
    orderBy: {
      plateNo: 'asc',
    },
  });

  return vehicles;
};

export const getVehicleById = async (id: string) => {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id },
    include: {
      brand: true,
      customer: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
            },
          },
        },
      },
      serviceRecords: {
        include: {
          serviceType: true,
          mechanic: true,
          parts: {
            include: {
              part: true,
            },
          },
          payments: true,
        },
        orderBy: {
          startAt: 'desc',
        },
      },
    },
  });

  if (!vehicle) {
    throw new AppError('Vehicle not found', 404);
  }

  return vehicle;
};

export interface UpdateVehicleData {
  brandName?: string;
  model?: string | null;
  year?: number | null;
}

export const updateVehicle = async (id: string, data: UpdateVehicleData) => {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id },
    include: { brand: true },
  });

  if (!vehicle) {
    throw new AppError('Vehicle not found', 404);
  }

  let brandId = vehicle.brandId;

  // Update brand if brandName is provided
  if (data.brandName !== undefined) {
    if (data.brandName && data.brandName.trim()) {
      const normalizedBrandName = data.brandName.trim();
      // Find existing brand or create new one
      const allBrands = await prisma.brand.findMany();
      let brand = allBrands.find(b => b.name.toLowerCase() === normalizedBrandName.toLowerCase());
      
      if (!brand) {
        brand = await prisma.brand.create({
          data: { name: normalizedBrandName },
        });
      }
      brandId = brand.id;
    } else if (data.brandName === null || data.brandName === '') {
      // Allow setting brand to null if explicitly set to empty
      brandId = null;
    }
    // If undefined, keep existing brandId
  }

  // Update vehicle
  const updatedVehicle = await prisma.vehicle.update({
    where: { id },
    data: {
      brandId,
      model: data.model !== undefined ? (data.model?.trim() || null) : vehicle.model,
      year: data.year !== undefined ? data.year : vehicle.year,
    },
    include: {
      brand: true,
      customer: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
            },
          },
        },
      },
    },
  });

  return updatedVehicle;
};

export const deleteVehicle = async (id: string, customerId: string) => {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id },
    include: {
      serviceRecords: true,
    },
  });

  if (!vehicle) {
    throw new AppError('Vehicle not found', 404);
  }

  // Verify that the vehicle belongs to the customer
  if (vehicle.customerId !== customerId) {
    throw new AppError('Bu araca erişim yetkiniz yok', 403);
  }

  // Check if vehicle has service records
  if (vehicle.serviceRecords.length > 0) {
    const activeRecords = vehicle.serviceRecords.filter(
      (record) => record.status === 'PENDING' || record.status === 'IN_PROGRESS'
    );
    
    if (activeRecords.length > 0) {
      throw new AppError(
        `Bu aracın devam eden servis işlemleri bulunmaktadır. Aktif servis işlemleri tamamlanmadan araç silinemez.`,
        400
      );
    } else {
      throw new AppError(
        `Bu aracın servis kayıtları bulunmaktadır. Servis kayıtları olan araçlar silinemez.`,
        400
      );
    }
  }

  // Delete the vehicle
  await prisma.vehicle.delete({
    where: { id },
  });

  return { message: 'Araç başarıyla silindi' };
};

