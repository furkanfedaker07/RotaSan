import { z } from 'zod';
import { UserRole, PaymentMethod, ServiceStatus } from '../types/enums';

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.nativeEnum(UserRole),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().optional(),
  specialty: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const createVehicleSchema = z.object({
  customerId: z.string().uuid(),
  plateNo: z.string().min(1, 'Plate number is required'),
  brandId: z.string().uuid(),
  model: z.string().min(1, 'Model is required'),
  year: z.number().int().min(1900).max(new Date().getFullYear() + 1).optional(),
});

export const createCustomerVehicleSchema = z.object({
  plateNo: z.string().min(1, 'Plate number is required'),
  brandId: z.string().uuid().optional(),
  brandName: z.string().optional(),
  model: z.string().optional(), // Model is optional, backend will use default if not provided
  year: z.number().int().min(1900).max(new Date().getFullYear() + 1).optional(),
  customerId: z.string().uuid().optional(), // Optional: if provided, vehicle will be created for that customer instead of the logged-in customer
});

export const createServiceRecordSchema = z.preprocess(
  (data: any) => {
    // Remove undefined and null values from the data object
    const cleaned: any = {};
    Object.keys(data || {}).forEach((key) => {
      if (data[key] !== undefined && data[key] !== null) {
        cleaned[key] = data[key];
      }
    });
    return cleaned;
  },
  z.object({
    // Either vehicleId OR (customerId + plateNo + vehicleModel) must be provided
    vehicleId: z.union([z.string().uuid(), z.undefined()]).optional(),
    customerId: z.union([z.string().uuid(), z.undefined()]).optional(),
    plateNo: z.union([z.string().min(1), z.undefined()]).optional(),
    vehicleModel: z.union([z.string().min(1), z.undefined()]).optional(),
    brandName: z.string().optional(),
    serviceTypeId: z.union([z.string().uuid(), z.undefined()]).optional(),
    serviceTypeName: z.union([z.string().min(1), z.undefined()]).optional(),
    description: z.string().optional(),
    startAt: z.string().datetime(),
    endAt: z.string().datetime().optional(),
    status: z.nativeEnum(ServiceStatus).optional(),
  })
).superRefine((data, ctx) => {
  // Remove undefined values for validation
  const cleaned: any = {};
  Object.keys(data).forEach((key) => {
    if (data[key as keyof typeof data] !== undefined) {
      cleaned[key] = data[key as keyof typeof data];
    }
  });
  
  // Check if vehicleId is provided and valid
  if (cleaned.vehicleId !== undefined) {
    const vehicleIdResult = z.string().uuid().safeParse(cleaned.vehicleId);
    if (!vehicleIdResult.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'vehicleId must be a valid UUID',
        path: ['vehicleId'],
      });
    }
    return; // vehicleId is provided, no need to check other fields
  }
  
  // If vehicleId is not provided, at least customerId must be provided
  // plateNo and vehicleModel are optional (can be filled manually or selected from customer vehicles)
  if (cleaned.customerId === undefined) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Either vehicleId or customerId must be provided',
      path: ['customerId'],
    });
    return;
  }
  
  // Validate customerId
  const customerIdResult = z.string().uuid().safeParse(cleaned.customerId);
  if (!customerIdResult.success) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'customerId must be a valid UUID',
      path: ['customerId'],
    });
  }
  
  // plateNo and vehicleModel are optional - validate only if provided
  if (cleaned.plateNo !== undefined) {
    const plateNoResult = z.string().min(1).safeParse(cleaned.plateNo);
    if (!plateNoResult.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'plateNo must be non-empty if provided',
        path: ['plateNo'],
      });
    }
  }
  
  if (cleaned.vehicleModel !== undefined) {
    const vehicleModelResult = z.string().min(1).safeParse(cleaned.vehicleModel);
    if (!vehicleModelResult.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'vehicleModel must be non-empty if provided',
        path: ['vehicleModel'],
      });
    }
  }
}).superRefine((data, ctx) => {
  // Check serviceTypeId or serviceTypeName
  const cleaned: any = {};
  Object.keys(data).forEach((key) => {
    if (data[key as keyof typeof data] !== undefined) {
      cleaned[key] = data[key as keyof typeof data];
    }
  });
  
  if (!cleaned.serviceTypeId && (!cleaned.serviceTypeName || typeof cleaned.serviceTypeName !== 'string' || cleaned.serviceTypeName.trim().length === 0)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Either serviceTypeId or serviceTypeName must be provided',
      path: ['serviceTypeId'],
    });
  }
});

export const updateServiceRecordSchema = z.object({
  description: z.string().optional(),
  startAt: z.string().datetime().optional(),
  endAt: z.string().datetime().optional(),
  status: z.nativeEnum(ServiceStatus).optional(),
});

export const addPartToServiceRecordSchema = z.object({
  partId: z.string().uuid().optional(),
  partName: z.string().min(1, 'Part name is required').optional(),
  quantity: z.coerce.number().int().positive('Quantity must be positive'),
  unitPriceAtTime: z.coerce.number().positive('Unit price must be positive'),
}).refine(
  (data) => data.partId || (data.partName && data.partName.trim().length > 0),
  {
    message: 'Either partId or partName must be provided',
    path: ['partId'],
  }
);

export const createPaymentSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  method: z.nativeEnum(PaymentMethod),
  note: z.string().optional(),
});

export const createPartSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  defaultUnitPrice: z.number().positive('Price must be positive'),
  stock: z.number().int().nonnegative().optional(),
});

export const validate = (schema: z.ZodSchema) => {
  return (req: any, res: any, next: any) => {
    try {
      // Remove undefined and null values from request body before validation
      // Keep empty strings for required fields like plateNo (they will be validated by schema)
      const cleanedBody: any = {};
      Object.keys(req.body || {}).forEach((key) => {
        const value = req.body[key];
        // Keep the value if it's not undefined or null
        // Empty strings are kept so validation can check them
        if (value !== undefined && value !== null) {
          cleanedBody[key] = value;
        }
      });
      req.body = cleanedBody;
      
      console.log('Validation - Request body:', JSON.stringify(req.body, null, 2));
      const result = schema.parse(req.body);
      console.log('Validation - Parsed result:', JSON.stringify(result, null, 2));
      req.body = result; // Use parsed result (with coerced values)
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error('Validation error:', JSON.stringify(error.errors, null, 2));
        return res.status(400).json({
          error: 'Validation error',
          details: error.errors,
        });
      }
      next(error);
    }
  };
};

