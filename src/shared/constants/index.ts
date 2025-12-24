export const CONSTANTS = {
  // JWT
  JWT_EXPIRY: '15m',
  REFRESH_TOKEN_EXPIRY: '7d',
  BCRYPT_SALT_ROUNDS: 10,

  // Rate Limiting
  THROTTLE_TTL: 60,
  THROTTLE_LIMIT: 10,
  THROTTLE_SEARCH_LIMIT: 30,
  THROTTLE_REGISTER_LIMIT: 5,
  THROTTLE_UPLOAD_LIMIT: 5,

  // File Upload
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_FORMATS: ['jpg', 'jpeg', 'png', 'webp'],
  COVER_IMAGE_DIMENSIONS: {
    width: 800,
    height: 1200,
  },

  // Pagination
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,

  // ElasticSearch
  ELASTICSEARCH_INDEX_PREFIX: 'bookhub_',
} as const;

export const ROLES = {
  USER: 'user',
  MODERATOR: 'moderator',
  ADMIN: 'admin',
} as const;

export const MESSAGES_ES = {
  USER: {
    NOT_FOUND: 'El usuario no fue encontrado.',
    ACTIVATED: 'El usuario ha sido activado exitosamente.',
    DEACTIVATED: 'El usuario ha sido desactivado exitosamente.',
    OAUTH_ERROR: 'Los usuarios de OAuth no pueden cambiar la contraseña.',
    PASSWORD_ERROR: 'La contraseña actual es incorrecta.',
    NICKNAME_TAKEN: 'El apodo ya está en uso.',
  },
  ROLES: {
    INSUFFICIENT_PERMISSIONS:
      'Permisos insuficientes para realizar esta acción.',
    ROLE_INVALID: 'El rol proporcionado no es válido.',
  },
  AUTH: {
    INVALID_CREDENTIALS: 'Credenciales inválidas.',
    UNAUTHORIZED: 'No autorizado.',
  },
  GENERIC: {
    INTERNAL_ERROR: 'Ha ocurrido un error interno.',
    VALIDATION_ERROR: 'Error de validación de datos.',
  },
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];
