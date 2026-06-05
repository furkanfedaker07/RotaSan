import { Request, Response, NextFunction } from 'express';
import * as customerService from '../services/customer.service';
import { prisma } from '../utils/prisma';
import { AppError } from '../middleware/error.middleware';

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      throw new AppError('Unauthorized', 401);
    }

    const customer = await prisma.customer.findUnique({
      where: { userId: req.userId },
    });

    if (!customer) {
      throw new AppError('Müşteri profili bulunamadı', 404);
    }

    const customerData = await customerService.getCustomerById(customer.id);
    res.json(customerData);
  } catch (error) {
    next(error);
  }
};

export const getMyVehicles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      throw new AppError('Unauthorized', 401);
    }

    const customer = await prisma.customer.findUnique({
      where: { userId: req.userId },
    });

    if (!customer) {
      throw new AppError('Müşteri profili bulunamadı', 404);
    }

    const vehicles = await customerService.getCustomerVehicles(customer.id);
    res.json(vehicles);
  } catch (error) {
    next(error);
  }
};

export const deleteMyVehicle = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      throw new AppError('Unauthorized', 401);
    }

    const customer = await prisma.customer.findUnique({
      where: { userId: req.userId },
    });

    if (!customer) {
      throw new AppError('Müşteri profili bulunamadı', 404);
    }

    const { id } = req.params;
    const result = await customerService.deleteVehicle(id, customer.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getCustomersList = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customers = await prisma.customer.findMany({
      include: {
        user: {
          select: {
            email: true,
          },
        },
      },
      orderBy: { firstName: 'asc' },
    });
    res.json(customers);
  } catch (error) {
    next(error);
  }
};

export const getCustomerVehiclesByCustomerId = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { customerId } = req.params;
    
    if (!customerId) {
      throw new AppError('Customer ID is required', 400);
    }

    const vehicles = await customerService.getCustomerVehicles(customerId);
    res.json(vehicles);
  } catch (error) {
    next(error);
  }
};

export const createMyVehicle = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      throw new AppError('Unauthorized', 401);
    }

    // Find customer from JWT userId
    const loggedInCustomer = await prisma.customer.findUnique({
      where: { userId: req.userId },
    });

    if (!loggedInCustomer) {
      throw new AppError('Müşteri profili bulunamadı', 404);
    }

    // Determine target customer: if customerId is provided, use that; otherwise use logged-in customer
    let targetCustomerId: string;
    if (req.body.customerId) {
      // Verify that the target customer exists
      const targetCustomer = await prisma.customer.findUnique({
        where: { id: req.body.customerId },
      });
      if (!targetCustomer) {
        throw new AppError('Hedef müşteri bulunamadı', 404);
      }
      targetCustomerId = req.body.customerId;
    } else {
      targetCustomerId = loggedInCustomer.id;
    }

    console.log('Creating vehicle for customer:', targetCustomerId, 'with payload:', req.body);

    // Validate plateNo exists
    if (!req.body.plateNo || typeof req.body.plateNo !== 'string') {
      throw new AppError('Plaka numarası zorunludur', 400);
    }

    // Normalize plate number (uppercase, trim)
    const normalizedPlateNo = req.body.plateNo.trim().toUpperCase();
    
    if (!normalizedPlateNo) {
      throw new AppError('Plaka numarası boş olamaz', 400);
    }

    // Check if vehicle with this plate already exists
    const existingVehicle = await prisma.vehicle.findUnique({
      where: { plateNo: normalizedPlateNo },
    });

    if (existingVehicle) {
      throw new AppError('Bu plaka numarasına sahip bir araç zaten mevcut', 400);
    }

    // Handle brand: brandId or brandName (optional)
    let brandId: string | undefined = undefined;
    if (req.body.brandId) {
      const brand = await prisma.brand.findUnique({
        where: { id: req.body.brandId },
      });
      if (!brand) {
        throw new AppError('Marka bulunamadı', 404);
      }
      brandId = brand.id;
    } else if (req.body.brandName && req.body.brandName.trim()) {
      // Find or create brand by name
      const normalizedBrandName = req.body.brandName.trim();
      let brand = await prisma.brand.findFirst({
        where: {
          name: {
            equals: normalizedBrandName,
            mode: 'insensitive',
          },
        },
      });
      if (!brand) {
        brand = await prisma.brand.create({
          data: { name: normalizedBrandName },
        });
      }
      brandId = brand.id;
    }
    // If no brand provided, brandId will be null/undefined

    // Model is optional
    const model = req.body.model && req.body.model.trim() 
      ? req.body.model.trim() 
      : undefined;

    // Create vehicle
    const vehicle = await prisma.vehicle.create({
      data: {
        customerId: targetCustomerId,
        plateNo: normalizedPlateNo,
        brandId: brandId || null,
        model: model || null,
        year: req.body.year || undefined,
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

    console.log('Vehicle created successfully:', vehicle.id);
    res.status(201).json(vehicle);
  } catch (error) {
    console.error('Error creating vehicle:', error);
    next(error);
  }
};

