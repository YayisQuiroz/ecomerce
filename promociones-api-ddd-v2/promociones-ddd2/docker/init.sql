-- ============================================================
--  Script de inicialización – PromocionesDB
--  Se ejecuta la primera vez que el contenedor levanta
-- ============================================================

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'PromocionesDB')
BEGIN
  CREATE DATABASE PromocionesDB;
END
GO

USE PromocionesDB;
GO

-- ── Promocion ────────────────────────────────────────────────────────────────
IF OBJECT_ID('dbo.Promocion', 'U') IS NULL
BEGIN
  CREATE TABLE dbo.Promocion (
    Id                  INT           IDENTITY(1,1) PRIMARY KEY,
    Descripcion         NVARCHAR(MAX),
    ValorDescuento      DECIMAL(10,2) NOT NULL,
    MontoMinimo         DECIMAL(10,2) DEFAULT 0,
    LimiteUsosTotal     INT,
    LimiteUsosCliente   INT           DEFAULT 1,
    Apilable            BIT           DEFAULT 0,
    FechaCreacion       DATETIME2     NOT NULL,
    FechaModificacion   DATETIME2     NOT NULL,
    FechaInicio         DATETIME2     NOT NULL,
    FechaFin            DATETIME2     NOT NULL,
    Estatus             TINYINT       NOT NULL,
    IdUsuarioCrea       INT           NOT NULL,
    IdUsuarioModifica   INT,
    IdTipoPromocion     INT           NOT NULL
  );
END
GO

-- ── Cupon ────────────────────────────────────────────────────────────────────
IF OBJECT_ID('dbo.Cupon', 'U') IS NULL
BEGIN
  CREATE TABLE dbo.Cupon (
    Id                  INT          IDENTITY(1,1) PRIMARY KEY,
    Codigo              VARCHAR(30)  NOT NULL,
    UsosActuales        INT          DEFAULT 0,
    LimiteUsos          INT,
    FechaCreacion       DATETIME2    NOT NULL,
    FechaModificacion   DATETIME2    NOT NULL,
    Estatus             TINYINT      NOT NULL,
    IdUsuarioCrea       INT          NOT NULL,
    IdUsuarioModifica   INT,
    IdCuponCliente      INT          NOT NULL,
    IdPromocion         INT          NOT NULL,
    CONSTRAINT UQ_Cupon_Codigo UNIQUE (Codigo),
    CONSTRAINT FK_Cupon_Promocion FOREIGN KEY (IdPromocion) REFERENCES dbo.Promocion(Id)
  );
END
GO

-- ── CuponCliente ─────────────────────────────────────────────────────────────
IF OBJECT_ID('dbo.CuponCliente', 'U') IS NULL
BEGIN
  CREATE TABLE dbo.CuponCliente (
    Id                  INT       IDENTITY(1,1) PRIMARY KEY,
    FechaCreacion       DATETIME2 NOT NULL,
    FechaModificacion   DATETIME2 NOT NULL,
    Estatus             TINYINT   NOT NULL,
    IdUsuarioCrea       INT       NOT NULL,
    IdUsuarioModifica   INT,
    IdCupon             INT       NOT NULL,
    IdCliente           INT       NOT NULL
  );
END
GO

-- ── ProductoPromocion ────────────────────────────────────────────────────────
IF OBJECT_ID('dbo.ProductoPromocion', 'U') IS NULL
BEGIN
  CREATE TABLE dbo.ProductoPromocion (
    Id                  INT       IDENTITY(1,1) PRIMARY KEY,
    FechaCreacion       DATETIME2 NOT NULL,
    FechaModificacion   DATETIME2 NOT NULL,
    Estatus             TINYINT   NOT NULL,
    IdUsuarioCrea       INT       NOT NULL,
    IdUsuarioModifica   INT,
    IdPromocion         INT       NOT NULL,
    IdProducto          INT,
    IdCategoria         INT,
    IdMarca             INT,
    CONSTRAINT FK_ProductoPromocion_Promocion FOREIGN KEY (IdPromocion) REFERENCES dbo.Promocion(Id)
  );
END
GO

-- ── UsoPromocion ─────────────────────────────────────────────────────────────
IF OBJECT_ID('dbo.UsoPromocion', 'U') IS NULL
BEGIN
  CREATE TABLE dbo.UsoPromocion (
    Id                  BIGINT        IDENTITY(1,1) PRIMARY KEY,
    MontoOriginal       DECIMAL(12,2) NOT NULL,
    MontoDescuento      DECIMAL(12,2) NOT NULL,
    MontoFinal          DECIMAL(12,2) NOT NULL,
    Canal               VARCHAR(20),
    FechaCreacion       DATETIME2     NOT NULL,
    FechaModificacion   DATETIME2     NOT NULL,
    FechaAplicacion     DATETIME2     NOT NULL,
    Estatus             TINYINT       NOT NULL,
    IdUsuarioCrea       INT           NOT NULL,
    IdUsuarioModifica   INT,
    IdPromocion         INT           NOT NULL,
    IdCupon             INT,
    IdCliente           INT           NOT NULL,
    IdOrden             INT           NOT NULL,
    CONSTRAINT FK_UsoPromocion_Promocion FOREIGN KEY (IdPromocion) REFERENCES dbo.Promocion(Id),
    CONSTRAINT FK_UsoPromocion_Cupon     FOREIGN KEY (IdCupon)     REFERENCES dbo.Cupon(Id)
  );
END
GO

PRINT 'PromocionesDB inicializada correctamente.';
GO
