import { prisma } from '../utils/prisma';
import { AppError } from '../middleware/error.middleware';

export interface CreatePartData {
  name: string;
  defaultUnitPrice: number;
  stock?: number;
}

export interface AddPartToServiceRecordData {
  partId?: string; // Optional: if partName is provided, partId is not needed
  partName?: string; // Optional: if provided, find or create part by name
  quantity: number;
  unitPriceAtTime: number; // Required: user must provide unit price
}

export const createPart = async (data: CreatePartData) => {
  const part = await prisma.part.create({
    data,
  });

  return part;
};

export const getParts = async () => {
  const parts = await prisma.part.findMany({
    orderBy: {
      name: 'asc',
    },
  });

  return parts;
};

export const addPartToServiceRecord = async (
  serviceRecordId: string,
  data: AddPartToServiceRecordData
) => {
  try {
    console.log('addPartToServiceRecord called with:', { serviceRecordId, data });

    const serviceRecord = await prisma.serviceRecord.findUnique({
      where: { id: serviceRecordId },
    });

    if (!serviceRecord) {
      throw new AppError('Service record not found', 404);
    }

    // Validate: either partId or partName must be provided
    if (!data.partId && !data.partName) {
      throw new AppError('Either partId or partName must be provided', 400);
    }

    if (!data.unitPriceAtTime || data.unitPriceAtTime <= 0) {
      throw new AppError('unitPriceAtTime must be provided and greater than 0', 400);
    }

    let part;

    if (data.partName) {
      // Find or create part by name
      const normalizedPartName = data.partName.trim();
      console.log('Looking for part with name:', normalizedPartName);
      
      // Try to find existing part by name (case-insensitive)
      // MSSQL doesn't support mode: 'insensitive', so we'll use a workaround
      const allParts = await prisma.part.findMany();
      part = allParts.find(p => p.name.toLowerCase() === normalizedPartName.toLowerCase());

      if (!part) {
        console.log('Part not found, creating new part');
        // Create new part with the provided name and unit price as default
        part = await prisma.part.create({
          data: {
            name: normalizedPartName,
            defaultUnitPrice: data.unitPriceAtTime,
          },
        });
        console.log('Created new part:', part);
      } else {
        console.log('Found existing part:', part);
      }
    } else if (data.partId) {
      // Find part by ID
      part = await prisma.part.findUnique({
        where: { id: data.partId },
      });

      if (!part) {
        throw new AppError('Part not found', 404);
      }
    } else {
      throw new AppError('Either partId or partName must be provided', 400);
    }

    // Calculate line total
    const lineTotal = data.unitPriceAtTime * data.quantity;
    console.log('Calculated lineTotal:', lineTotal);

    const serviceRecordPart = await prisma.serviceRecordPart.create({
      data: {
        serviceRecordId,
        partId: part.id,
        quantity: data.quantity,
        unitPriceAtTime: data.unitPriceAtTime,
        lineTotal,
      },
      include: {
        part: true,
      },
    });

    console.log('Created serviceRecordPart:', serviceRecordPart);
    return serviceRecordPart;
  } catch (error: any) {
    console.error('Error in addPartToServiceRecord:', error);
    console.error('Error stack:', error.stack);
    throw error;
  }
};

export const removePartFromServiceRecord = async (
  serviceRecordId: string,
  partLineId: string
) => {
  const serviceRecordPart = await prisma.serviceRecordPart.findFirst({
    where: {
      id: partLineId,
      serviceRecordId,
    },
  });

  if (!serviceRecordPart) {
    throw new AppError('Part line not found in this service record', 404);
  }

  await prisma.serviceRecordPart.delete({
    where: { id: partLineId },
  });

  return { message: 'Part removed successfully' };
};

