class ApiError extends Error {
    constructor(statusCode, message, data = null) {
        super(message);

        this.statusCode = statusCode;
        this.success = false;
        this.isOperational = true;
        this.data = data

        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = ApiError