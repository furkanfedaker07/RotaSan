-- Mevcut tabloları sil (Foreign key constraint'ler nedeniyle sırayla silinmeli)
IF OBJECT_ID('dbo.Payment', 'U') IS NOT NULL DROP TABLE [dbo].[Payment];
IF OBJECT_ID('dbo.ServiceRecordPart', 'U') IS NOT NULL DROP TABLE [dbo].[ServiceRecordPart];
IF OBJECT_ID('dbo.ServiceRecord', 'U') IS NOT NULL DROP TABLE [dbo].[ServiceRecord];
IF OBJECT_ID('dbo.Vehicle', 'U') IS NOT NULL DROP TABLE [dbo].[Vehicle];
IF OBJECT_ID('dbo.Part', 'U') IS NOT NULL DROP TABLE [dbo].[Part];
IF OBJECT_ID('dbo.ServiceType', 'U') IS NOT NULL DROP TABLE [dbo].[ServiceType];
IF OBJECT_ID('dbo.Brand', 'U') IS NOT NULL DROP TABLE [dbo].[Brand];
IF OBJECT_ID('dbo.Customer', 'U') IS NOT NULL DROP TABLE [dbo].[Customer];
IF OBJECT_ID('dbo.Mechanic', 'U') IS NOT NULL DROP TABLE [dbo].[Mechanic];
IF OBJECT_ID('dbo.User', 'U') IS NOT NULL DROP TABLE [dbo].[User];

-- User tablosu
CREATE TABLE [dbo].[User] (
    [id] NVARCHAR(450) NOT NULL,
    [email] NVARCHAR(255) NOT NULL,
    [passwordHash] NVARCHAR(255) NOT NULL,
    [role] NVARCHAR(50) NOT NULL,
    [createdAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    [updatedAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_User] PRIMARY KEY CLUSTERED ([id] ASC)
);

CREATE UNIQUE INDEX [User_email_key] ON [dbo].[User]([email]);
CREATE INDEX [User_email_idx] ON [dbo].[User]([email]);
CREATE INDEX [User_role_idx] ON [dbo].[User]([role]);

-- Customer tablosu
CREATE TABLE [dbo].[Customer] (
    [id] NVARCHAR(450) NOT NULL,
    [userId] NVARCHAR(450) NOT NULL,
    [firstName] NVARCHAR(255) NOT NULL,
    [lastName] NVARCHAR(255) NOT NULL,
    [phone] NVARCHAR(255) NULL,
    [createdAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    [updatedAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_Customer] PRIMARY KEY CLUSTERED ([id] ASC),
    CONSTRAINT [Customer_userId_key] UNIQUE ([userId]),
    CONSTRAINT [FK_Customer_User] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE CASCADE
);

CREATE INDEX [Customer_userId_idx] ON [dbo].[Customer]([userId]);

-- Mechanic tablosu
CREATE TABLE [dbo].[Mechanic] (
    [id] NVARCHAR(450) NOT NULL,
    [userId] NVARCHAR(450) NOT NULL,
    [firstName] NVARCHAR(255) NOT NULL,
    [lastName] NVARCHAR(255) NOT NULL,
    [specialty] NVARCHAR(255) NULL,
    [createdAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    [updatedAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_Mechanic] PRIMARY KEY CLUSTERED ([id] ASC),
    CONSTRAINT [Mechanic_userId_key] UNIQUE ([userId]),
    CONSTRAINT [FK_Mechanic_User] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE CASCADE
);

CREATE INDEX [Mechanic_userId_idx] ON [dbo].[Mechanic]([userId]);

-- Brand tablosu
CREATE TABLE [dbo].[Brand] (
    [id] NVARCHAR(450) NOT NULL,
    [name] NVARCHAR(255) NOT NULL,
    [createdAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    [updatedAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_Brand] PRIMARY KEY CLUSTERED ([id] ASC),
    CONSTRAINT [Brand_name_key] UNIQUE ([name])
);

CREATE INDEX [Brand_name_idx] ON [dbo].[Brand]([name]);

-- Vehicle tablosu
CREATE TABLE [dbo].[Vehicle] (
    [id] NVARCHAR(450) NOT NULL,
    [customerId] NVARCHAR(450) NOT NULL,
    [plateNo] NVARCHAR(255) NOT NULL,
    [brandId] NVARCHAR(450) NOT NULL,
    [model] NVARCHAR(255) NOT NULL,
    [year] INT NULL,
    [createdAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    [updatedAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_Vehicle] PRIMARY KEY CLUSTERED ([id] ASC),
    CONSTRAINT [Vehicle_plateNo_key] UNIQUE ([plateNo]),
    CONSTRAINT [FK_Vehicle_Customer] FOREIGN KEY ([customerId]) REFERENCES [dbo].[Customer]([id]) ON DELETE CASCADE,
    CONSTRAINT [FK_Vehicle_Brand] FOREIGN KEY ([brandId]) REFERENCES [dbo].[Brand]([id])
);

CREATE INDEX [Vehicle_customerId_idx] ON [dbo].[Vehicle]([customerId]);
CREATE INDEX [Vehicle_brandId_idx] ON [dbo].[Vehicle]([brandId]);
CREATE INDEX [Vehicle_plateNo_idx] ON [dbo].[Vehicle]([plateNo]);

-- ServiceType tablosu
CREATE TABLE [dbo].[ServiceType] (
    [id] NVARCHAR(450) NOT NULL,
    [name] NVARCHAR(255) NOT NULL,
    [createdAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    [updatedAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_ServiceType] PRIMARY KEY CLUSTERED ([id] ASC),
    CONSTRAINT [ServiceType_name_key] UNIQUE ([name])
);

CREATE INDEX [ServiceType_name_idx] ON [dbo].[ServiceType]([name]);

-- Part tablosu
CREATE TABLE [dbo].[Part] (
    [id] NVARCHAR(450) NOT NULL,
    [name] NVARCHAR(255) NOT NULL,
    [defaultUnitPrice] FLOAT NOT NULL,
    [stock] INT NULL,
    [createdAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    [updatedAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_Part] PRIMARY KEY CLUSTERED ([id] ASC)
);

CREATE INDEX [Part_name_idx] ON [dbo].[Part]([name]);

-- ServiceRecord tablosu
CREATE TABLE [dbo].[ServiceRecord] (
    [id] NVARCHAR(450) NOT NULL,
    [vehicleId] NVARCHAR(450) NOT NULL,
    [mechanicId] NVARCHAR(450) NOT NULL,
    [serviceTypeId] NVARCHAR(450) NOT NULL,
    [description] NVARCHAR(MAX) NULL,
    [startAt] DATETIME2 NOT NULL,
    [endAt] DATETIME2 NULL,
    [durationMinutes] INT NULL,
    [status] NVARCHAR(50) NOT NULL DEFAULT 'PENDING',
    [createdAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    [updatedAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_ServiceRecord] PRIMARY KEY CLUSTERED ([id] ASC),
    CONSTRAINT [FK_ServiceRecord_Vehicle] FOREIGN KEY ([vehicleId]) REFERENCES [dbo].[Vehicle]([id]) ON DELETE CASCADE,
    CONSTRAINT [FK_ServiceRecord_Mechanic] FOREIGN KEY ([mechanicId]) REFERENCES [dbo].[Mechanic]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT [FK_ServiceRecord_ServiceType] FOREIGN KEY ([serviceTypeId]) REFERENCES [dbo].[ServiceType]([id])
);

CREATE INDEX [ServiceRecord_vehicleId_idx] ON [dbo].[ServiceRecord]([vehicleId]);
CREATE INDEX [ServiceRecord_mechanicId_idx] ON [dbo].[ServiceRecord]([mechanicId]);
CREATE INDEX [ServiceRecord_serviceTypeId_idx] ON [dbo].[ServiceRecord]([serviceTypeId]);
CREATE INDEX [ServiceRecord_startAt_idx] ON [dbo].[ServiceRecord]([startAt]);
CREATE INDEX [ServiceRecord_status_idx] ON [dbo].[ServiceRecord]([status]);

-- ServiceRecordPart tablosu
CREATE TABLE [dbo].[ServiceRecordPart] (
    [id] NVARCHAR(450) NOT NULL,
    [serviceRecordId] NVARCHAR(450) NOT NULL,
    [partId] NVARCHAR(450) NOT NULL,
    [quantity] INT NOT NULL,
    [unitPriceAtTime] FLOAT NOT NULL,
    [lineTotal] FLOAT NOT NULL,
    [createdAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_ServiceRecordPart] PRIMARY KEY CLUSTERED ([id] ASC),
    CONSTRAINT [FK_ServiceRecordPart_ServiceRecord] FOREIGN KEY ([serviceRecordId]) REFERENCES [dbo].[ServiceRecord]([id]) ON DELETE CASCADE,
    CONSTRAINT [FK_ServiceRecordPart_Part] FOREIGN KEY ([partId]) REFERENCES [dbo].[Part]([id])
);

CREATE INDEX [ServiceRecordPart_serviceRecordId_idx] ON [dbo].[ServiceRecordPart]([serviceRecordId]);
CREATE INDEX [ServiceRecordPart_partId_idx] ON [dbo].[ServiceRecordPart]([partId]);

-- Payment tablosu
CREATE TABLE [dbo].[Payment] (
    [id] NVARCHAR(450) NOT NULL,
    [serviceRecordId] NVARCHAR(450) NOT NULL,
    [amount] FLOAT NOT NULL,
    [paidAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    [method] NVARCHAR(50) NOT NULL,
    [note] NVARCHAR(MAX) NULL,
    [createdAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    [updatedAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_Payment] PRIMARY KEY CLUSTERED ([id] ASC),
    CONSTRAINT [FK_Payment_ServiceRecord] FOREIGN KEY ([serviceRecordId]) REFERENCES [dbo].[ServiceRecord]([id]) ON DELETE CASCADE
);

CREATE INDEX [Payment_serviceRecordId_idx] ON [dbo].[Payment]([serviceRecordId]);
CREATE INDEX [Payment_paidAt_idx] ON [dbo].[Payment]([paidAt]);

