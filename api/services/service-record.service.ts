import { PrismaClient, ServiceStatus } from '@prisma/client';
import { AppError } from '../middleware/error.middleware';

const prisma = new PrismaClient();

export interface CreateServiceRecordData {
  vehicleId?: string;
  customerId?: string;
  plateNo?: string;
  vehicleModel?: string;
  vehicleYear?: number;
  brandName?: string;
  serviceTypeId?: string;
  serviceTypeName?: string;
  description?: string;
  startAt: Date;
  endAt?: Date;
  status?: ServiceStatus;
  mechanicId: string;
}

export interface UpdateServiceRecordData {
  description?: string;
  startAt?: Date;
  endAt?: Date;
  status?: ServiceStatus;
}

export interface ServiceRecordFilters {
  startDate?: string;
  endDate?: string;
  brandId?: string;
  serviceTypeId?: string;
  status?: ServiceStatus;
  vehicleId?: string;
}

export const createServiceRecord = async (data: CreateServiceRecordData) => {
  let vehicleId: string;

  // If vehicleId is provided, use it directly
  if (data.vehicleId) {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: data.vehicleId },
    });
    if (!vehicle) {
      throw new AppError('Vehicle not found', 404);
    }
    vehicleId = vehicle.id;
  } else {
    // Otherwise, find or create vehicle using customerId + (plateNo + vehicleModel if provided)
    if (!data.customerId) {
      throw new AppError('Either vehicleId or customerId must be provided', 400);
    }
    
    // If plateNo is not provided, we cannot create a vehicle
    // In this case, the frontend should have selected a vehicle from the dropdown
    if (!data.plateNo) {
      throw new AppError('Either vehicleId or plateNo must be provided when customerId is used', 400);
    }

    // Find customer
    const customer = await prisma.customer.findUnique({
      where: { id: data.customerId },
    });
    if (!customer) {
      throw new AppError('Customer not found', 404);
    }

    // Normalize plate number (uppercase, trim spaces)
    const normalizedPlateNo = data.plateNo.trim().toUpperCase();

    // Check if vehicle with this plate already exists (globally, since plateNo is unique)
    // If exists, reuse it - this allows multiple service records for the same vehicle
    // If not exists, create new one for this customer
    let vehicle = await prisma.vehicle.findUnique({
      where: {
        plateNo: normalizedPlateNo,
      },
    });

    if (!vehicle) {
      // Vehicle doesn't exist, create it
      // Find or create brand
      let brandId: string;
      if (data.brandName) {
        const normalizedBrandName = data.brandName.trim();
        // MSSQL doesn't support mode: 'insensitive', so we'll use a workaround
        const allBrands = await prisma.brand.findMany();
        let brand = allBrands.find(b => b.name.toLowerCase() === normalizedBrandName.toLowerCase());
        
        if (!brand) {
          // Create new brand
          brand = await prisma.brand.create({
            data: {
              name: normalizedBrandName,
            },
          });
        }
        brandId = brand.id;
      } else {
        // If no brand name provided, try to find a default brand or use first available
        const defaultBrand = await prisma.brand.findFirst({
          orderBy: { name: 'asc' },
        });
        if (!defaultBrand) {
          throw new AppError('No brand found. Please provide a brand name or create a brand first.', 400);
        }
        brandId = defaultBrand.id;
      }

      // Create new vehicle
      vehicle = await prisma.vehicle.create({
        data: {
          customerId: data.customerId,
          plateNo: normalizedPlateNo,
          brandId: brandId,
          model: data.vehicleModel?.trim() || null,
          year: data.vehicleYear || null,
        },
      });
    } else {
      // Vehicle exists, but update it if new information is provided
      const updateData: any = {};
      
      // Update brand if provided
      if (data.brandName) {
        const normalizedBrandName = data.brandName.trim();
        const allBrands = await prisma.brand.findMany();
        let brand = allBrands.find(b => b.name.toLowerCase() === normalizedBrandName.toLowerCase());
        
        if (!brand) {
          brand = await prisma.brand.create({
            data: { name: normalizedBrandName },
          });
        }
        updateData.brandId = brand.id;
      }
      
      // Update model if provided
      if (data.vehicleModel !== undefined) {
        updateData.model = data.vehicleModel?.trim() || null;
      }
      
      // Update year if provided
      if (data.vehicleYear !== undefined) {
        updateData.year = data.vehicleYear || null;
      }
      
      // Only update if there are changes
      if (Object.keys(updateData).length > 0) {
        vehicle = await prisma.vehicle.update({
          where: { id: vehicle.id },
          data: updateData,
          include: {
            brand: true,
          },
        });
      } else {
        // Even if no update, fetch with brand to ensure we have all data
        vehicle = await prisma.vehicle.findUnique({
          where: { id: vehicle.id },
          include: {
            brand: true,
          },
        });
        if (!vehicle) {
          throw new AppError('Vehicle not found after update', 404);
        }
      }
    }
    // If vehicle exists, we reuse it - this allows multiple service records for the same vehicle

    vehicleId = vehicle.id;
  }

  // Handle service type: serviceTypeId or serviceTypeName
  let serviceTypeId: string;
  if (data.serviceTypeId) {
    // Use provided serviceTypeId
    const serviceType = await prisma.serviceType.findUnique({
      where: { id: data.serviceTypeId },
    });
    if (!serviceType) {
      throw new AppError('Service type not found', 404);
    }
    serviceTypeId = serviceType.id;
  } else if (data.serviceTypeName && data.serviceTypeName.trim()) {
    // Find or create service type by name
    const normalizedServiceTypeName = data.serviceTypeName.trim();
    // MSSQL doesn't support mode: 'insensitive', so we'll use a workaround
    const allServiceTypes = await prisma.serviceType.findMany();
    let serviceType = allServiceTypes.find(st => st.name.toLowerCase() === normalizedServiceTypeName.toLowerCase());
    
    if (!serviceType) {
      // Create new service type
      serviceType = await prisma.serviceType.create({
        data: {
          name: normalizedServiceTypeName,
        },
      });
      console.log('Created new service type:', serviceType.name);
    }
    serviceTypeId = serviceType.id;
  } else {
    throw new AppError('Either serviceTypeId or serviceTypeName must be provided', 400);
  }

  // Calculate duration
  let durationMinutes: number | null = null;
  if (data.endAt && data.startAt) {
    durationMinutes = Math.floor((data.endAt.getTime() - data.startAt.getTime()) / (1000 * 60));
  }

  // Create service record
  const serviceRecord = await prisma.serviceRecord.create({
    data: {
      vehicleId: vehicleId,
      mechanicId: data.mechanicId,
      serviceTypeId: serviceTypeId,
      description: data.description,
      startAt: data.startAt,
      endAt: data.endAt,
      durationMinutes,
      status: data.status || ServiceStatus.PENDING,
    },
    include: {
      vehicle: {
        include: {
          brand: true,
          customer: true,
        },
      },
      mechanic: true,
      serviceType: true,
      parts: {
        include: {
          part: true,
        },
      },
      payments: true,
    },
  });

  return serviceRecord;
};

export const updateServiceRecord = async (id: string, data: UpdateServiceRecordData) => {
  const existing = await prisma.serviceRecord.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new AppError('Service record not found', 404);
  }

  let durationMinutes = existing.durationMinutes;
  const startAt = data.startAt || existing.startAt;
  const endAt = data.endAt || existing.endAt;

  if (endAt && startAt) {
    durationMinutes = Math.floor((endAt.getTime() - startAt.getTime()) / (1000 * 60));
  }

  const serviceRecord = await prisma.serviceRecord.update({
    where: { id },
    data: {
      ...data,
      durationMinutes,
    },
    include: {
      vehicle: {
        include: {
          brand: true,
          customer: true,
        },
      },
      mechanic: true,
      serviceType: true,
      parts: {
        include: {
          part: true,
        },
      },
      payments: true,
    },
  });

  return serviceRecord;
};

export const getServiceRecordById = async (id: string) => {
  const serviceRecord = await prisma.serviceRecord.findUnique({
    where: { id },
    include: {
      vehicle: {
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
      },
      mechanic: true,
      serviceType: true,
      parts: {
        include: {
          part: true,
        },
      },
      payments: true,
    },
  });

  if (!serviceRecord) {
    throw new AppError('Service record not found', 404);
  }

  return serviceRecord;
};

export const getServiceRecords = async (filters: ServiceRecordFilters, mechanicId?: string) => {
  const where: any = {};

  if (mechanicId) {
    where.mechanicId = mechanicId;
  }

  if (filters.vehicleId) {
    where.vehicleId = filters.vehicleId;
  }

  if (filters.startDate || filters.endDate) {
    where.startAt = {};
    if (filters.startDate) {
      where.startAt.gte = new Date(filters.startDate);
    }
    if (filters.endDate) {
      where.startAt.lte = new Date(filters.endDate);
    }
  }

  if (filters.brandId) {
    where.vehicle = {
      brandId: filters.brandId,
    };
  }

  if (filters.serviceTypeId) {
    where.serviceTypeId = filters.serviceTypeId;
  }

  if (filters.status) {
    where.status = filters.status;
  }

  const serviceRecords = await prisma.serviceRecord.findMany({
    where,
    include: {
      vehicle: {
        include: {
          brand: true,
          customer: true,
        },
      },
      mechanic: true,
      serviceType: true,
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
  });

  return serviceRecords;
};

export const getCustomerServiceRecords = async (customerId: string) => {
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    include: {
      vehicles: {
        include: {
          serviceRecords: {
            include: {
              vehicle: {
                include: {
                  brand: true,
                },
              },
              mechanic: true,
              serviceType: true,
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
      },
    },
  });

  if (!customer) {
    throw new AppError('Customer not found', 404);
  }

  // Map service records to include their vehicle reference
  const serviceRecords = customer.vehicles.flatMap((vehicle) =>
    vehicle.serviceRecords.map((record) => ({
      ...record,
      vehicle: {
        id: vehicle.id,
        plateNo: vehicle.plateNo,
        brandId: vehicle.brandId,
        model: vehicle.model,
        year: vehicle.year, // Explicitly include year
        createdAt: vehicle.createdAt,
        updatedAt: vehicle.updatedAt,
        customerId: vehicle.customerId,
        brand: vehicle.brand,
        customer: {
          id: customer.id,
          firstName: customer.firstName,
          lastName: customer.lastName,
          phone: customer.phone,
        },
      },
    }))
  );

  return serviceRecords;
};

export const deleteServiceRecord = async (id: string) => {
  const existing = await prisma.serviceRecord.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new AppError('Service record not found', 404);
  }

  // Delete related records first (for MSSQL compatibility)
  // Delete payments
  await prisma.payment.deleteMany({
    where: { serviceRecordId: id },
  });

  // Delete service record parts
  await prisma.serviceRecordPart.deleteMany({
    where: { serviceRecordId: id },
  });

  // Finally delete the service record
  await prisma.serviceRecord.delete({
    where: { id },
  });

  return { message: 'Service record deleted successfully' };
};
