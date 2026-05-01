export class AppError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}
export class UnauthorizedError extends AppError {
  constructor(msg = "Unauthorized") {
    super(401, msg);
  }
}
export class ForbiddenError extends AppError {
  constructor(msg = "Forbidden") {
    super(403, msg);
  }
}
export class NotFoundError extends AppError {
  constructor(msg = "Not found") {
    super(404, msg);
  }
}
export class ValidationError extends AppError {
  constructor(msg = "Invalid input") {
    super(400, msg);
  }
}
