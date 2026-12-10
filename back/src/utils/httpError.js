// Error con código HTTP: throw new HttpError(404, 'Producto no encontrado')
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const badRequest = (msg = 'Datos inválidos') => new HttpError(400, msg);
export const unauthorized = (msg = 'Debes iniciar sesión') => new HttpError(401, msg);
export const notFound = (msg = 'Recurso no encontrado') => new HttpError(404, msg);
export const conflict = (msg = 'Conflicto') => new HttpError(409, msg);
