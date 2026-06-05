import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    console.log('Register endpoint çağrıldı, gelen veri:', { ...req.body, password: '***' });
    const result = await authService.register(req.body);
    console.log('Register başarılı, kullanıcı oluşturuldu:', result.user.email);
    console.log('Gönderilen response:', JSON.stringify(result, null, 2));
    res.status(201).json(result);
  } catch (error) {
    console.error('Register hatası:', error);
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.login(req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const user = await authService.getMe(req.userId);
    res.json(user);
  } catch (error) {
    next(error);
  }
};

