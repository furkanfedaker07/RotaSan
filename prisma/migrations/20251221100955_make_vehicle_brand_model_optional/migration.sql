BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[User] (
    [id] NVARCHAR(1000) NOT NULL,
    [email] NVARCHAR(1000) NOT NULL,
    [passwordHash] NVARCHAR(1000) NOT NULL,
    [role] NVARCHAR(1000) NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [User_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [User_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [User_email_key] UNIQUE NONCLUSTERED ([email])
);

-- CreateTable
CREATE TABLE [dbo].[Customer] (
    [id] NVARCHAR(1000) NOT NULL,
    [userId] NVARCHAR(1000) NOT NULL,
    [firstName] NVARCHAR(1000) NOT NULL,
    [lastName] NVARCHAR(1000) NOT NULL,
    [phone] NVARCHAR(1000),
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Customer_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Customer_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Customer_userId_key] UNIQUE NONCLUSTERED ([userId])
);

-- CreateTable
CREATE TABLE [dbo].[Mechanic] (
    [id] NVARCHAR(1000) NOT NULL,
    [userId] NVARCHAR(1000) NOT NULL,
    [firstName] NVARCHAR(1000) NOT NULL,
    [lastName] NVARCHAR(1000) NOT NULL,
    [specialty] NVARCHAR(1000),
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Mechanic_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Mechanic_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Mechanic_userId_key] UNIQUE NONCLUSTERED ([userId])
);

-- CreateTable
CREATE TABLE [dbo].[Brand] (
    [id] NVARCHAR(1000) NOT NULL,
    [name] NVARCHAR(1000) NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Brand_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Brand_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Brand_name_key] UNIQUE NONCLUSTERED ([name])
);

-- CreateTable
CREATE TABLE [dbo].[Vehicle] (
    [id] NVARCHAR(1000) NOT NULL,
    [customerId] NVARCHAR(1000) NOT NULL,
    [plateNo] NVARCHAR(1000) NOT NULL,
    [brandId] NVARCHAR(1000),
    [model] NVARCHAR(1000),
    [year] INT,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Vehicle_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Vehicle_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Vehicle_plateNo_key] UNIQUE NONCLUSTERED ([plateNo])
);

-- CreateTable
CREATE TABLE [dbo].[ServiceType] (
    [id] NVARCHAR(1000) NOT NULL,
    [name] NVARCHAR(1000) NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [ServiceType_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [ServiceType_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [ServiceType_name_key] UNIQUE NONCLUSTERED ([name])
);

-- CreateTable
CREATE TABLE [dbo].[ServiceRecord] (
    [id] NVARCHAR(1000) NOT NULL,
    [vehicleId] NVARCHAR(1000) NOT NULL,
    [mechanicId] NVARCHAR(1000) NOT NULL,
    [serviceTypeId] NVARCHAR(1000) NOT NULL,
    [description] NVARCHAR(1000),
    [startAt] DATETIME2 NOT NULL,
    [endAt] DATETIME2,
    [durationMinutes] INT,
    [status] NVARCHAR(1000) NOT NULL CONSTRAINT [ServiceRecord_status_df] DEFAULT 'PENDING',
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [ServiceRecord_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [ServiceRecord_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Part] (
    [id] NVARCHAR(1000) NOT NULL,
    [name] NVARCHAR(1000) NOT NULL,
    [defaultUnitPrice] FLOAT(53) NOT NULL,
    [stock] INT,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Part_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Part_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[ServiceRecordPart] (
    [id] NVARCHAR(1000) NOT NULL,
    [serviceRecordId] NVARCHAR(1000) NOT NULL,
    [partId] NVARCHAR(1000) NOT NULL,
    [quantity] INT NOT NULL,
    [unitPriceAtTime] FLOAT(53) NOT NULL,
    [lineTotal] FLOAT(53) NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [ServiceRecordPart_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [ServiceRecordPart_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Payment] (
    [id] NVARCHAR(1000) NOT NULL,
    [serviceRecordId] NVARCHAR(1000) NOT NULL,
    [amount] FLOAT(53) NOT NULL,
    [paidAt] DATETIME2 NOT NULL CONSTRAINT [Payment_paidAt_df] DEFAULT CURRENT_TIMESTAMP,
    [method] NVARCHAR(1000) NOT NULL,
    [note] NVARCHAR(1000),
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Payment_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Payment_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateIndex
CREATE NONCLUSTERED INDEX [User_email_idx] ON [dbo].[User]([email]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [User_role_idx] ON [dbo].[User]([role]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Customer_userId_idx] ON [dbo].[Customer]([userId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Mechanic_userId_idx] ON [dbo].[Mechanic]([userId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Brand_name_idx] ON [dbo].[Brand]([name]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Vehicle_customerId_idx] ON [dbo].[Vehicle]([customerId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Vehicle_brandId_idx] ON [dbo].[Vehicle]([brandId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Vehicle_plateNo_idx] ON [dbo].[Vehicle]([plateNo]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ServiceType_name_idx] ON [dbo].[ServiceType]([name]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ServiceRecord_vehicleId_idx] ON [dbo].[ServiceRecord]([vehicleId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ServiceRecord_mechanicId_idx] ON [dbo].[ServiceRecord]([mechanicId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ServiceRecord_serviceTypeId_idx] ON [dbo].[ServiceRecord]([serviceTypeId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ServiceRecord_startAt_idx] ON [dbo].[ServiceRecord]([startAt]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ServiceRecord_status_idx] ON [dbo].[ServiceRecord]([status]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Part_name_idx] ON [dbo].[Part]([name]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ServiceRecordPart_serviceRecordId_idx] ON [dbo].[ServiceRecordPart]([serviceRecordId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ServiceRecordPart_partId_idx] ON [dbo].[ServiceRecordPart]([partId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Payment_serviceRecordId_idx] ON [dbo].[Payment]([serviceRecordId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Payment_paidAt_idx] ON [dbo].[Payment]([paidAt]);

-- AddForeignKey
ALTER TABLE [dbo].[Customer] ADD CONSTRAINT [Customer_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Mechanic] ADD CONSTRAINT [Mechanic_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Vehicle] ADD CONSTRAINT [Vehicle_customerId_fkey] FOREIGN KEY ([customerId]) REFERENCES [dbo].[Customer]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Vehicle] ADD CONSTRAINT [Vehicle_brandId_fkey] FOREIGN KEY ([brandId]) REFERENCES [dbo].[Brand]([id]) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[ServiceRecord] ADD CONSTRAINT [ServiceRecord_vehicleId_fkey] FOREIGN KEY ([vehicleId]) REFERENCES [dbo].[Vehicle]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[ServiceRecord] ADD CONSTRAINT [ServiceRecord_mechanicId_fkey] FOREIGN KEY ([mechanicId]) REFERENCES [dbo].[Mechanic]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[ServiceRecord] ADD CONSTRAINT [ServiceRecord_serviceTypeId_fkey] FOREIGN KEY ([serviceTypeId]) REFERENCES [dbo].[ServiceType]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[ServiceRecordPart] ADD CONSTRAINT [ServiceRecordPart_serviceRecordId_fkey] FOREIGN KEY ([serviceRecordId]) REFERENCES [dbo].[ServiceRecord]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[ServiceRecordPart] ADD CONSTRAINT [ServiceRecordPart_partId_fkey] FOREIGN KEY ([partId]) REFERENCES [dbo].[Part]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Payment] ADD CONSTRAINT [Payment_serviceRecordId_fkey] FOREIGN KEY ([serviceRecordId]) REFERENCES [dbo].[ServiceRecord]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
