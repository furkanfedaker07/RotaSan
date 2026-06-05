import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../utils/prisma';
import { config } from '../config/env';
import { AppError } from '../middleware/error.middleware';
import { UserRole } from '../types/enums';
import { JWTPayload } from '../middleware/auth.middleware';

export interface RegisterData {
  email: string;
  password: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  phone?: string;
  specialty?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export const register = async (data: RegisterData) => {
  try {
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    throw new AppError('Email already registered', 400);
  }

  const passwordHash = await bcrypt.hash(data.password, 10);

    // Convert enum to string for Prisma
    const roleString = data.role === UserRole.CUSTOMER ? 'CUSTOMER' : 'MECHANIC';

  const user = await prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
        role: roleString,
      ...(data.role === UserRole.CUSTOMER
        ? {
            customer: {
              create: {
                firstName: data.firstName,
                lastName: data.lastName,
                phone: data.phone,
              },
            },
          }
        : {
            mechanic: {
              create: {
                firstName: data.firstName,
                lastName: data.lastName,
                specialty: data.specialty,
              },
            },
          }),
    },
    include: {
      customer: true,
      mechanic: true,
    },
  });

  const token = generateToken({
    userId: user.id,
    role: data.role,
    email: user.email,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      role: user.role as UserRole,
      ...(user.customer && {
        customer: {
          id: user.customer.id,
          firstName: user.customer.firstName,
          lastName: user.customer.lastName,
        },
      }),
      ...(user.mechanic && {
        mechanic: {
          id: user.mechanic.id,
          firstName: user.mechanic.firstName,
          lastName: user.mechanic.lastName,
          specialty: user.mechanic.specialty,
        },
      }),
    },
    token,
  };
  } catch (error: any) {
    console.error('Registration error:', error);
    // Re-throw AppError as-is
    if (error instanceof AppError) {
      throw error;
    }
    // Wrap other errors
    throw new AppError(error?.message || 'Registration failed', 500);
  }
};

export const login = async (data: LoginData) => {
  const user = await prisma.user.findUnique({
    where: { email: data.email },
    include: {
      customer: true,
      mechanic: true,
    },
  });

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isValidPassword = await bcrypt.compare(data.password, user.passwordHash);
  if (!isValidPassword) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = generateToken({
    userId: user.id,
    role: user.role as UserRole,
    email: user.email,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      ...(user.customer && {
        customer: {
          id: user.customer.id,
          firstName: user.customer.firstName,
          lastName: user.customer.lastName,
        },
      }),
      ...(user.mechanic && {
        mechanic: {
          id: user.mechanic.id,
          firstName: user.mechanic.firstName,
          lastName: user.mechanic.lastName,
          specialty: user.mechanic.specialty,
        },
      }),
    },
    token,
  };
};

export const getMe = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      customer: true,
      mechanic: true,
    },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    ...(user.customer && {
      customer: {
        id: user.customer.id,
        firstName: user.customer.firstName,
        lastName: user.customer.lastName,
        phone: user.customer.phone,
      },
    }),
    ...(user.mechanic && {
      mechanic: {
        id: user.mechanic.id,
        firstName: user.mechanic.firstName,
        lastName: user.mechanic.lastName,
        specialty: user.mechanic.specialty,
      },
    }),
  };
};

const generateToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
};

