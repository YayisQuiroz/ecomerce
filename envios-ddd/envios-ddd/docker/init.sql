-- ============================================================
--  Microservicio de Envíos — Init PostgreSQL para Docker
-- ============================================================

-- ------------------------------------------------------------
--  CATÁLOGOS SIMPLES
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "EstadoEnvio" (
  "Id"                UUID          PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "Descripcion"       VARCHAR(60)   NOT NULL,
  "FechaCreacion"     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  "FechaModificacion" TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  "Estatus"           SMALLINT      NOT NULL DEFAULT 1,
  "IdUsuarioCrea"     INT           NOT NULL,
  "IdUsuarioModifica" INT
);

CREATE TABLE IF NOT EXISTS "EstadoEvento" (
  "Id"                UUID          PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "Descripcion"       VARCHAR(60)   NOT NULL,
  "FechaCreacion"     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  "FechaModificacion" TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  "Estatus"           SMALLINT      NOT NULL DEFAULT 1,
  "IdUsuarioCrea"     INT           NOT NULL,
  "IdUsuarioModifica" INT
);

CREATE TABLE IF NOT EXISTS "TipoIncidencia" (
  "Id"                UUID          PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "Descripcion"       VARCHAR(60)   NOT NULL,
  "FechaCreacion"     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  "FechaModificacion" TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  "Estatus"           SMALLINT      NOT NULL DEFAULT 1,
  "IdUsuarioCrea"     INT           NOT NULL,
  "IdUsuarioModifica" INT
);

CREATE TABLE IF NOT EXISTS "EstadoIncidencia" (
  "Id"                UUID          PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "Descripcion"       VARCHAR(60)   NOT NULL,
  "FechaCreacion"     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  "FechaModificacion" TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  "Estatus"           SMALLINT      NOT NULL DEFAULT 1,
  "IdUsuarioCrea"     INT           NOT NULL,
  "IdUsuarioModifica" INT
);

CREATE TABLE IF NOT EXISTS "TipoRastreo" (
  "Id"                UUID          PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "Descripcion"       VARCHAR(100)  NOT NULL,
  "FechaCreacion"     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  "FechaModificacion" TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  "Estatus"           SMALLINT      NOT NULL DEFAULT 1,
  "IdUsuarioCrea"     INT           NOT NULL,
  "IdUsuarioModifica" INT
);

CREATE TABLE IF NOT EXISTS "TipoEnvio" (
  "Id"                  UUID            PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "Descripcion"         VARCHAR(80)     NOT NULL,
  "DiasEntrega"         INT             NOT NULL,
  "CostoBase"           DECIMAL(10,2)   NOT NULL,
  "EntregaGarantizada"  BOOLEAN         NOT NULL DEFAULT false,
  "FechaCreacion"       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  "FechaModificacion"   TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  "Estatus"             SMALLINT        NOT NULL DEFAULT 1,
  "IdUsuarioCrea"       INT             NOT NULL,
  "IdUsuarioModifica"   INT
);

CREATE TABLE IF NOT EXISTS "Transportista" (
  "Id"                UUID          PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "Nombre"            VARCHAR(100)  NOT NULL,
  "CodigoEmpresa"     VARCHAR(20)   UNIQUE NOT NULL,
  "TelefonoSoporte"   VARCHAR(15),
  "UrlRastreo"        VARCHAR(150),
  "FechaCreacion"     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  "FechaModificacion" TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  "Estatus"           SMALLINT      NOT NULL DEFAULT 1,
  "IdUsuarioCrea"     INT           NOT NULL,
  "IdUsuarioModifica" INT
);

CREATE TABLE IF NOT EXISTS "TipoPaquete" (
  "Id"                UUID            PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "Descripcion"       VARCHAR(30)     NOT NULL,
  "LargoCm"           DECIMAL(10,2)   NOT NULL,
  "Fragil"            BOOLEAN         NOT NULL DEFAULT false,
  "FechaCreacion"     TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  "FechaModificacion" TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  "Estatus"           SMALLINT        NOT NULL DEFAULT 1,
  "IdUsuarioCrea"     INT             NOT NULL,
  "IdUsuarioModifica" INT,
  "IdProductoOrden"   INT             NOT NULL
);

-- ------------------------------------------------------------
--  TABLA PRINCIPAL
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "Envio" (
  "Id"                UUID            PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "NumeroGuia"        VARCHAR(50)     UNIQUE,
  "CostoEnvio"        DECIMAL(10,2)   NOT NULL,
  "Notas"             TEXT,
  "FechaCreacion"     TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  "FechaModificacion" TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  "FechaEntregaReal"  TIMESTAMPTZ,
  "Estatus"           SMALLINT        NOT NULL DEFAULT 1,
  "IdUsuarioCrea"     INT             NOT NULL,
  "IdUsuarioModifica" INT,
  "IdOrden"           UUID            NOT NULL,
  "IdTipoPaquete"     UUID            NOT NULL,
  "IdTransportista"   UUID            NOT NULL,
  "IdTipoEnvio"       UUID            NOT NULL,
  "IdEstadoEnvio"     UUID            NOT NULL
);

-- ------------------------------------------------------------
--  TABLAS TRANSACCIONALES
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS "RastreoEvento" (
  "Id"                UUID          PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "Descripcion"       TEXT,
  "Responsable"       VARCHAR(60),
  "FechaCreacion"     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  "FechaModificacion" TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  "FechaHora"         TIMESTAMPTZ   NOT NULL,
  "Estatus"           SMALLINT      NOT NULL DEFAULT 1,
  "IdUsuarioCrea"     INT           NOT NULL,
  "IdUsuarioModifica" INT,
  "IdEnvio"           UUID          NOT NULL,
  "IdTipoRastreo"     UUID          NOT NULL,
  "IdEstadoEvento"    UUID          NOT NULL
);

CREATE TABLE IF NOT EXISTS "Incidencia" (
  "Id"                  UUID          PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "Descripcion"         TEXT          NOT NULL,
  "Resolucion"          TEXT,
  "FechaCreacion"       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  "FechaModificacion"   TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  "Estatus"             SMALLINT      NOT NULL DEFAULT 1,
  "IdUsuarioCrea"       INT           NOT NULL,
  "IdUsuarioModifica"   INT,
  "IdEnvio"             UUID          NOT NULL,
  "IdTipoIncidencia"    UUID          NOT NULL,
  "IdEstadoIncidencia"  UUID          NOT NULL
);

-- ------------------------------------------------------------
--  FOREIGN KEYS
-- ------------------------------------------------------------

ALTER TABLE "Envio"
  ADD CONSTRAINT "fk_envio_tipopaquete"    FOREIGN KEY ("IdTipoPaquete")   REFERENCES "TipoPaquete"   ("Id") DEFERRABLE INITIALLY IMMEDIATE,
  ADD CONSTRAINT "fk_envio_transportista"  FOREIGN KEY ("IdTransportista") REFERENCES "Transportista" ("Id") DEFERRABLE INITIALLY IMMEDIATE,
  ADD CONSTRAINT "fk_envio_tipoenvio"      FOREIGN KEY ("IdTipoEnvio")     REFERENCES "TipoEnvio"     ("Id") DEFERRABLE INITIALLY IMMEDIATE,
  ADD CONSTRAINT "fk_envio_estadoenvio"    FOREIGN KEY ("IdEstadoEnvio")   REFERENCES "EstadoEnvio"   ("Id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "RastreoEvento"
  ADD CONSTRAINT "fk_rastreo_envio"         FOREIGN KEY ("IdEnvio")        REFERENCES "Envio"        ("Id") DEFERRABLE INITIALLY IMMEDIATE,
  ADD CONSTRAINT "fk_rastreo_tiporastreo"   FOREIGN KEY ("IdTipoRastreo")  REFERENCES "TipoRastreo"  ("Id") DEFERRABLE INITIALLY IMMEDIATE,
  ADD CONSTRAINT "fk_rastreo_estadoevento"  FOREIGN KEY ("IdEstadoEvento") REFERENCES "EstadoEvento" ("Id") DEFERRABLE INITIALLY IMMEDIATE;

ALTER TABLE "Incidencia"
  ADD CONSTRAINT "fk_incidencia_envio"    FOREIGN KEY ("IdEnvio")            REFERENCES "Envio"            ("Id") DEFERRABLE INITIALLY IMMEDIATE,
  ADD CONSTRAINT "fk_incidencia_tipo"     FOREIGN KEY ("IdTipoIncidencia")   REFERENCES "TipoIncidencia"   ("Id") DEFERRABLE INITIALLY IMMEDIATE,
  ADD CONSTRAINT "fk_incidencia_estado"   FOREIGN KEY ("IdEstadoIncidencia") REFERENCES "EstadoIncidencia" ("Id") DEFERRABLE INITIALLY IMMEDIATE;

-- ------------------------------------------------------------
--  ÍNDICES
-- ------------------------------------------------------------

CREATE INDEX "idx_envio_orden"         ON "Envio"         ("IdOrden");
CREATE INDEX "idx_envio_transportista" ON "Envio"         ("IdTransportista");
CREATE INDEX "idx_envio_estado"        ON "Envio"         ("IdEstadoEnvio");
CREATE INDEX "idx_rastreo_envio"       ON "RastreoEvento" ("IdEnvio");
CREATE INDEX "idx_incidencia_envio"    ON "Incidencia"    ("IdEnvio");

-- ------------------------------------------------------------
--  SEEDS
-- ------------------------------------------------------------

INSERT INTO "EstadoEnvio" ("Descripcion", "IdUsuarioCrea") VALUES
  ('PENDIENTE', 1), ('EN_TRANSITO', 1), ('ENTREGADO', 1), ('DEVUELTO', 1), ('CANCELADO', 1);

INSERT INTO "EstadoEvento" ("Descripcion", "IdUsuarioCrea") VALUES
  ('RECOLECTADO', 1), ('EN_BODEGA', 1), ('EN_RUTA', 1), ('INTENTO_FALLIDO', 1), ('ENTREGADO', 1);

INSERT INTO "TipoIncidencia" ("Descripcion", "IdUsuarioCrea") VALUES
  ('PAQUETE_DANADO', 1), ('PERDIDO', 1), ('DIRECCION_INCORRECTA', 1), ('INTENTO_FALLIDO', 1), ('ROBO', 1);

INSERT INTO "EstadoIncidencia" ("Descripcion", "IdUsuarioCrea") VALUES
  ('ABIERTA', 1), ('EN_REVISION', 1), ('RESUELTA', 1), ('CERRADA', 1);

INSERT INTO "TipoRastreo" ("Descripcion", "IdUsuarioCrea") VALUES
  ('ACTUALIZACION_MANUAL', 1), ('ESCANEO_BODEGA', 1), ('GPS_TRANSPORTISTA', 1), ('ENTREGA_FINAL', 1);
