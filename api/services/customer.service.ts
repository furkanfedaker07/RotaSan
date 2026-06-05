import { prisma } from '../utils/prisma';
import { AppError } from '../middleware/error.middleware';

export const getCustomerById = async (customerId: string) => {
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          role: true,
        },
      },
      vehicles: {
        include: {
          brand: true,
          serviceRecords: {
            take: 5,
            orderBy: {
              startAt: 'desc',
            },
            include: {
              serviceType: true,
              mechanic: true,
            },
          },
        },
      },
    },
  });

  if (!customer) {
    throw new AppError('Customer not found', 404);
  }

  return customer;
};

export const getCustomerVehicles = async (customerId: string) => {
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    include: {
      vehicles: {
        include: {
          brand: true,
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
      },
    },
  });

  if (!customer) {
    throw new AppError('Customer not found', 404);
  }

  return customer.vehicles;
};

export const deleteVehicle = async (id: string, customerId: string) => {
  // Import vehicle service function
  const { deleteVehicle: deleteVehicleService } = await import('./vehicle.service');
  return deleteVehicleService(id, customerId);
};

