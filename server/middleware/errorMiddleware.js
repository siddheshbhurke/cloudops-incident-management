export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

export const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let code = err.name || "InternalServerError";
  let message = "Something went wrong";
  let details;

  if (err.name === "ValidationError") {
    statusCode = 400;
    code = "ValidationError";
    message = "Validation failed";
    details = Object.values(err.errors || {}).map((validationError) => ({
      field: validationError.path,
      message: validationError.message,
    }));
  } else if (err.name === "CastError") {
    statusCode = 400;
    code = "CastError";
    message = "Invalid resource identifier";
  } else if (err.code === 11000) {
    statusCode = 409;
    code = "DuplicateKeyError";
    message = "A record with those values already exists";
  } else if (["TokenExpiredError", "JsonWebTokenError", "NotBeforeError"].includes(err.name)) {
    statusCode = 401;
    code = "AuthenticationError";
    message = "Invalid or expired token";
  } else if (err.name === "VersionError") {
    statusCode = 409;
    code = "ConflictError";
    message = "The incident was modified by another request; please retry";
  } else if (statusCode === 404) {
    code = "NotFound";
    message = err.message || "Resource not found";
  }

  if (statusCode >= 500) {
    console.error("Unhandled request error", {
      method: req.method,
      path: req.originalUrl,
      name: err.name,
      message: err.message,
      stack: err.stack,
    });
  }

  const response = {
    success: false,
    error: {
      code,
      message,
    },
  };

  if (details?.length) response.error.details = details;

  res.status(statusCode).json(response);
};
