import { Request, Response, NextFunction } from 'express';
import * as serviceRecordService from '../services/service-record.service';
import { prisma } from '../utils/prisma';
import { AppError } from '../middleware/error.middleware';

export const createServiceRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      throw new AppError('Unauthorized', 401);
    }

    const mechanic = await prisma.mechanic.findUnique({
      where: { userId: req.userId },
    });

    if (!mechanic) {
      throw new AppError('Mechanic profile not found', 404);
    }

    console.log('Creating service record with payload:', req.body);

    const data = {
      ...req.body,
      startAt: new Date(req.body.startAt),
      endAt: req.body.endAt ? new Date(req.body.endAt) : undefined,
      mechanicId: mechanic.id,
    };

    const serviceRecord = await serviceRecordService.createServiceRecord(data);
    console.log('Service record created successfully:', serviceRecord.id);
    res.status(201).json(serviceRecord);
  } catch (error) {
    console.error('Error creating service record:', error);
    next(error);
  }
};

export const updateServiceRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const updateData: any = {};

    if (req.body.startAt) updateData.startAt = new Date(req.body.startAt);
    if (req.body.endAt) updateData.endAt = new Date(req.body.endAt);
    if (req.body.description !== undefined) updateData.description = req.body.description;
    if (req.body.status) updateData.status = req.body.status;

    const serviceRecord = await serviceRecordService.updateServiceRecord(id, updateData);
    res.json(serviceRecord);
  } catch (error) {
    next(error);
  }
};

export const getServiceRecordById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const serviceRecord = await serviceRecordService.getServiceRecordById(id);
    res.json(serviceRecord);
  } catch (error) {
    next(error);
  }
};

export const getServiceRecords = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      throw new AppError('Unauthorized', 401);
    }

    // Verify user is a mechanic
    const mechanic = await prisma.mechanic.findUnique({
      where: { userId: req.userId },
    });

    if (!mechanic) {
      throw new AppError('Unauthorized - Mechanic not found', 403);
    }

    const filters = {
      startDate: req.query.startDate as string | undefined,
      endDate: req.query.endDate as string | undefined,
      brandId: req.query.brandId as string | undefined,
      serviceTypeId: req.query.serviceTypeId as string | undefined,
      status: req.query.status as any,
      vehicleId: req.query.vehicleId as string | undefined,
    };

    // Show ALL service records to ALL mechanics (no filtering by mechanicId)
    // This allows mechanics to see each other's service records
    const serviceRecords = await serviceRecordService.getServiceRecords(
      filters,
      undefined // Explicitly undefined to show all records
    );
    
    console.log(`[getServiceRecords] Returning ${serviceRecords.length} service records for mechanic ${mechanic.id}`);
    res.json(serviceRecords);
  } catch (error) {
    next(error);
  }
};

export const getCustomerServiceRecords = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.userId) {
      throw new AppError('Unauthorized', 401);
    }

    const customer = await prisma.customer.findUnique({
      where: { userId: req.userId },
    });

    if (!customer) {
      throw new AppError('Customer profile not found', 404);
    }

    const serviceRecords = await serviceRecordService.getCustomerServiceRecords(customer.id);
    res.json(serviceRecords);
  } catch (error) {
    next(error);
  }
};

export const getCustomerServiceRecordById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.userId) {
      throw new AppError('Unauthorized', 401);
    }

    const customer = await prisma.customer.findUnique({
      where: { userId: req.userId },
    });

    if (!customer) {
      throw new AppError('Customer profile not found', 404);
    }

    const { id } = req.params;
    const serviceRecord = await serviceRecordService.getServiceRecordById(id);

    // Check if this service record belongs to customer's vehicle
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: serviceRecord.vehicleId },
    });

    if (!vehicle || vehicle.customerId !== customer.id) {
      throw new AppError('Service record not found or access denied', 404);
    }

    res.json(serviceRecord);
  } catch (error) {
    next(error);
  }
};

export const deleteServiceRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    console.log('DELETE service record called with id:', req.params.id);
    
    if (!req.userId) {
      throw new AppError('Unauthorized', 401);
    }

    const mechanic = await prisma.mechanic.findUnique({
      where: { userId: req.userId },
    });

    if (!mechanic) {
      throw new AppError('Mechanic profile not found', 404);
    }

    const { id } = req.params;
    console.log('Deleting service record:', id);
    const result = await serviceRecordService.deleteServiceRecord(id);
    console.log('Service record deleted successfully:', id);
    res.json(result);
  } catch (error) {
    console.error('Error deleting service record:', error);
    next(error);
  }
};

