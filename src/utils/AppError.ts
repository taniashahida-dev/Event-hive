class AppError extends Error {
  public statusCode: number;
  public errors?: { field?: string; message: string }[] | undefined;

  constructor(
    statusCode: number,
    message: string,
    errors?: { field?: string; message: string }[],
    stack = ""
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export default AppError;
