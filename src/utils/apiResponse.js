// File: src/utils/apiResponse.js
// Generated: 2025-10-08 10:55:17 UTC
// Project ID: proj_cedf61006ce8
// Task ID: task_ml5zb0pbm5uy

* @param {Object} res - Express response object
 * @param {*} data - Response data
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code (default: 200)
 * @returns {Object} Express response
 */


const sendSuccess = (res, data = null, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data,
    message,
    statusCode
  });
};

/**
 * Send error response
 * @param {Object} res - Express response object
 * @param {string} error - Error message
 * @param {number} statusCode - HTTP status code (default: 500)
 * @param {*} details - Additional error details (optional)
 * @returns {Object} Express response
 */


const sendError = (res, error = 'Internal Server Error', statusCode = 500, details = null) => {
  const response = {
    success: false,
    error,
    statusCode
  };

  if (details && process.env.NODE_ENV !== 'production') {
    response.details = details;
  }

  return res.status(statusCode).json(response);
};

/**
 * Send created response (201)
 * @param {Object} res - Express response object
 * @param {*} data - Created resource data
 * @param {string} message - Success message
 * @returns {Object} Express response
 */


const sendCreated = (res, data, message = 'Resource created successfully') => {
  return sendSuccess(res, data, message, 201);
};

/**
 * Send no content response (204)
 * @param {Object} res - Express response object
 * @returns {Object} Express response
 */


const sendNoContent = (res) => {
  return res.status(204).send();
};

/**
 * Send bad request response (400)
 * @param {Object} res - Express response object
 * @param {string} error - Error message
 * @param {*} details - Validation errors or additional details
 * @returns {Object} Express response
 */


const sendBadRequest = (res, error = 'Bad Request', details = null) => {
  return sendError(res, error, 400, details);
};

/**
 * Send unauthorized response (401)
 * @param {Object} res - Express response object
 * @param {string} error - Error message
 * @returns {Object} Express response
 */


const sendUnauthorized = (res, error = 'Unauthorized') => {
  return sendError(res, error, 401);
};

/**
 * Send forbidden response (403)
 * @param {Object} res - Express response object
 * @param {string} error - Error message
 * @returns {Object} Express response
 */


const sendForbidden = (res, error = 'Forbidden') => {
  return sendError(res, error, 403);
};

/**
 * Send not found response (404)
 * @param {Object} res - Express response object
 * @param {string} error - Error message
 * @returns {Object} Express response
 */


const sendNotFound = (res, error = 'Resource not found') => {
  return sendError(res, error, 404);
};

/**
 * Send conflict response (409)
 * @param {Object} res - Express response object
 * @param {string} error - Error message
 * @returns {Object} Express response
 */


const sendConflict = (res, error = 'Resource already exists') => {
  return sendError(res, error, 409);
};

/**
 * Send internal server error response (500)
 * @param {Object} res - Express response object
 * @param {string} error - Error message
 * @returns {Object} Express response
 */


const sendInternalError = (res, error = 'Internal Server Error') => {
  return sendError(res, error, 500);
};

/**
 * Send paginated response
 * @param {Object} res - Express response object
 * @param {Array} data - Array of items
 * @param {number} page - Current page number
 * @param {number} limit - Items per page
 * @param {number} total - Total number of items
 * @param {string} message - Success message
 * @returns {Object} Express response
 */


const sendPaginated = (res, data, page, limit, total, message = 'Success') => {
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  return res.status(200).json({
    success: true,
    data,
    message,
    statusCode: 200,
    pagination: {
      currentPage: page,
      totalPages,
      totalItems: total,
      itemsPerPage: limit,
      hasNextPage,
      hasPrevPage
    }
  });
};

module.exports = {
  sendSuccess,
  sendError,
  sendCreated,
  sendNoContent,
  sendBadRequest,
  sendUnauthorized,
  sendForbidden,
  sendNotFound,
  sendConflict,
  sendInternalError,
  sendPaginated
};
