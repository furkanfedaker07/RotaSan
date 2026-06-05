import { Request, Response, NextFunction } from 'express';
import * as partService from '../services/part.service';

export const createPart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const part = await partService.createPart(req.body);
    res.status(201).json(part);
  } catch (error) {
    next(error);
  }
};

export const getParts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parts = await partService.getParts();
    res.json(parts);
  } catch (error) {
    next(error);
  }
};

export const addPartToServiceRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const serviceRecordPart = await partService.addPartToServiceRecord(id, req.body);
    res.status(201).json(serviceRecordPart);
  } catch (error) {
    next(error);
  }
};

export const removePartFromServiceRecord = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id, lineId } = req.params;
    const result = await partService.removePartFromServiceRecord(id, lineId);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

