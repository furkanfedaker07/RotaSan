import { Request, Response, NextFunction } from 'express';
import * as paymentService from '../services/payment.service';

export const createPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const payment = await paymentService.createPayment(id, req.body);
    res.status(201).json(payment);
  } catch (error) {
    next(error);
  }
};

export const getPaymentsByServiceRecord = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const payments = await paymentService.getPaymentsByServiceRecord(id);
    res.json(payments);
  } catch (error) {
    next(error);
  }
};

