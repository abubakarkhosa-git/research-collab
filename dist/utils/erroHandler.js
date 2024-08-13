export class AppError extends Error {
    constructor(message, statusCode, isOperational = true) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        Error.captureStackTrace(this, this.constructor);
    }
}
export const handleError = (error) => {
    let errorMessage = "An unknown error occurred";
    let statusCode = 500;
    if (error instanceof AppError) {
        errorMessage = error.message;
        statusCode = error.statusCode;
    }
    else if (error instanceof Error) {
        errorMessage = error.message;
    }
    return { statusCode, message: errorMessage };
};
export function isSuccessUploadResponse(response) {
    return response.error === null;
}
export function isErrorUploadResponse(response) {
    return response.statusCode !== undefined;
}
export function isSuccessMoveResponse(response) {
    return response.error === null;
}
export function isErrorMoveResponse(response) {
    return response.statusCode !== undefined;
}
export function isSuccessStorageResponse(response) {
    return response.error === null;
}
export function isErrorStorageResponse(response) {
    return response.statusCode !== undefined;
}
export function isErrorResponse(response) {
    return response.statusCode !== undefined;
}
