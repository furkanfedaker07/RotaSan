import { prisma } from '../utils/prisma';
import { AppError } from '../middleware/error.middleware';
import { PaymentMethod } from '../types/enums';

export interface CreatePaymentData {
  amount: number;
  method: PaymentMethod;
  note?: string;
}

export const createPayment = async (serviceRecordId: string, data: CreatePaymentData) => {
  const serviceRecord = await prisma.serviceRecord.findUnique({
    where: { id: serviceRecordId },
  });

  if (!serviceRecord) {
    throw new AppError('Service record not found', 404);
  }

  const payment = await prisma.payment.create({
    data: {
      serviceRecordId,
      ...data,
    },
  });

  return payment;
};

export const getPaymentsByServiceRecord = async (serviceRecordId: string) => {
  const serviceRecord = await prisma.serviceRecord.findUnique({
    where: { id: serviceRecordId },
  });

  if (!serviceRecord) {
    throw new AppError('Service record not found', 404);
  }

  const payments = await prisma.payment.findMany({
    where: { serviceRecordId },
    orderBy: {
      paidAt: 'desc',
    },
  });

  return payments;
};

