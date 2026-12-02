// Operational error carrying an HTTP status code
export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
