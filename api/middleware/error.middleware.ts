import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
  }

  // Handle Prisma errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    console.error('Prisma error:', err);
    
    // Handle unique constraint violation (P2002)
    if (err.code === 'P2002') {
      const target = err.meta?.target as string[] | undefined;
      let errorMessage = 'Bu kayıt zaten mevcut';
      
      if (target && target.length > 0) {
        const field = target[0];
        if (field === 'plateNo') {
          errorMessage = 'Bu plaka numarasına sahip bir araç zaten mevcut';
        } else if (field === 'email') {
          errorMessage = 'Bu e-posta adresi zaten kayıtlı';
        } else {
          errorMessage = `${field} alanı için bu değer zaten kullanılıyor`;
        }
      }
      
      return res.status(400).json({
        error: errorMessage,
        ...(process.env.NODE_ENV === 'development' && { 
          code: err.code,
          meta: err.meta 
        }),
      });
    }
    
    // Handle other Prisma errors
    return res.status(400).json({
      error: 'Veritabanı hatası oluştu',
      ...(process.env.NODE_ENV === 'development' && { 
        code: err.code,
        message: err.message,
        meta: err.meta 
      }),
    });
  }

  console.error('Unexpected error:', err);
  console.error('Error stack:', err.stack);
  return res.status(500).json({
    error: 'Sunucu hatası oluştu',
    ...(process.env.NODE_ENV === 'development' && { 
      message: err.message, 
      stack: err.stack,
      name: err.name 
    }),
  });
};

