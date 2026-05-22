const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Promociones API',
      version: '1.0.0',
      description:
        'API REST para gestión de promociones, cupones y sus aplicaciones en órdenes.',
    },
    servers: [{ url: '/api/v1', description: 'Servidor principal' }],
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key',
        },
      },
      schemas: {
        Promocion: {
          type: 'object',
          properties: {
            Id:                 { type: 'integer' },
            Descripcion:        { type: 'string' },
            ValorDescuento:     { type: 'number' },
            MontoMinimo:        { type: 'number' },
            LimiteUsosTotal:    { type: 'integer', nullable: true },
            LimiteUsosCliente:  { type: 'integer' },
            Apilable:           { type: 'boolean' },
            FechaInicio:        { type: 'string', format: 'date-time' },
            FechaFin:           { type: 'string', format: 'date-time' },
            Estatus:            { type: 'integer' },
            IdTipoPromocion:    { type: 'integer' },
          },
        },
        Cupon: {
          type: 'object',
          properties: {
            Id:             { type: 'integer' },
            Codigo:         { type: 'string' },
            UsosActuales:   { type: 'integer' },
            LimiteUsos:     { type: 'integer', nullable: true },
            Estatus:        { type: 'integer' },
            IdPromocion:    { type: 'integer' },
            IdCuponCliente: { type: 'integer' },
          },
        },
        UsoPromocion: {
          type: 'object',
          properties: {
            Id:             { type: 'integer' },
            MontoOriginal:  { type: 'number' },
            MontoDescuento: { type: 'number' },
            MontoFinal:     { type: 'number' },
            Canal:          { type: 'string', enum: ['WEB', 'APP', 'TIENDA', 'CALL_CENTER'] },
            IdPromocion:    { type: 'integer' },
            IdCupon:        { type: 'integer', nullable: true },
            IdCliente:      { type: 'integer' },
            IdOrden:        { type: 'integer' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
          },
        },
      },
    },
    security: [{ ApiKeyAuth: [] }],
  },
  apis: ['./src/routes/*.js'],
};

module.exports = swaggerJsdoc(options);
