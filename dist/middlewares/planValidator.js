"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireStandard = exports.requirePro = void 0;
const http_status_codes_1 = require("http-status-codes");
const errorHandler_1 = require("./errorHandler");
const requirePro = (req, res, next) => {
  let { plan } = req.config;
  if (plan != "pro")
    throw new errorHandler_1.AppError(
      http_status_codes_1.StatusCodes.UNAUTHORIZED,
      "REQUIRES_PRO_PLAN",
      "Require PRO plan, please upgrade",
    );
  next();
};
exports.requirePro = requirePro;
const requireStandard = (req, res, next) => {
  let { plan } = req.config;
  console.log(plan, "++++plan");

  if (plan == "free")
    throw new errorHandler_1.AppError(
      http_status_codes_1.StatusCodes.UNAUTHORIZED,
      "REQUIRES_PRO/STD_PLAN",
      "Require PRO/Standard plan, please upgrade",
    );
  next();
};
exports.requireStandard = requireStandard;
exports.default = exports.requirePro;
// module.exports = { requirePro, requireStandard }
