/**
 * Standardized API success response builder.
 */
export class ApiResponse {
  /**
   * @param {number} statusCode
   * @param {string} message
   * @param {*} [data=null]
   * @param {Object|null} [meta=null]
   */
  constructor(statusCode, message, data = null, meta = null) {
    this.success = statusCode < 400;
    this.message = message;
    this.data = data;
    if (meta) {
      this.meta = meta;
    }
  }

  /**
   * Send standardized JSON response.
   * @param {import('express').Response} res
   * @param {number} statusCode
   * @param {string} message
   * @param {*} [data=null]
   * @param {Object|null} [meta=null]
   */
  static send(res, statusCode, message, data = null, meta = null) {
    return res.status(statusCode).json(new ApiResponse(statusCode, message, data, meta));
  }
}
