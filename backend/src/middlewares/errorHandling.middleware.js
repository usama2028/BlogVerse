

import ApiError from "../utils/apiError.js";

const errorHandler = (error, req, res, next) => {
    console.error("API Error:", error);
    let statusCode = 500;
    let message = "Something went wrong";
    let errors = [];

    // Check if error is an instance of ApiError
    if (error instanceof ApiError) {
        statusCode = error.statusCode;
        message = error.message;
        errors = error.errors;
    } else if (error instanceof Error) {
        // Handle other Error instances
        message = error.message;
    }

    // Send error response
    res.status(statusCode).json({
        success: false,
        statusCode: statusCode,
        message: message,
        errors: errors,
        ...(process.env.NODE_ENV === "development" && { stack: error.stack })
    });
};

export default errorHandler;