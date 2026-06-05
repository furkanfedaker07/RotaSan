import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';
import { AppError } from '../middleware/error.middleware';

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      throw new AppError('Unauthorized', 401);
    }

    const mechanic = await prisma.mechanic.findUnique({
      where: { userId: req.userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
        serviceRecords: {
          take: 10,
          orderBy: {
            startAt: 'desc',
          },
          include: {
            vehicle: {
              include: {
                brand: true,
                customer: true,
              },
            },
            serviceType: true,
          },
        },
      },
    });

    if (!mechanic) {
      throw new AppError('Mechanic profile not found', 404);
    }

    res.json(mechanic);
  } catch (error) {
    next(error);
  }
};

