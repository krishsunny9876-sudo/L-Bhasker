const asyncHandler = (requestHandler) => {
    return (req, res, next) => {
        Promise.resolve()
            .then(() => requestHandler(req, res, next))
            .catch(next);
    };
};

const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        success: false,
        message: err.isOperational
            ? err.message
            : "Internal Server Error",
        data: err.data
    });
};

module.exports = { asyncHandler, errorHandler }