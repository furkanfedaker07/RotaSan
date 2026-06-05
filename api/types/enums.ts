// TypeScript enums for Prisma models
// MSSQL doesn't support enums, so we use strings in Prisma schema
// but TypeScript enums for type safety

export enum UserRole {
  MECHANIC = 'MECHANIC',
  CUSTOMER = 'CUSTOMER',
}

export enum ServiceStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum PaymentMethod {
  CASH = 'CASH',
  CREDIT_CARD = 'CREDIT_CARD',
  BANK_TRANSFER = 'BANK_TRANSFER',
}



