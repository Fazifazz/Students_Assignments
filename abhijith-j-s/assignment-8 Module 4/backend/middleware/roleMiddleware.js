import { ROLES } from "../config/constants.js";
import ApiError from "../utils/ApiError.js";

/**
 * Allow the request only if req.user has one of the given roles.
 * Must run after `protect`. Authenticated users without the role get 403.
 *
 *   router.post("/", protect, authorize("admin"), createProduct);
 */
export const authorize =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user) {
      throw new ApiError(401, "Not authorized: please log in");
    }
    if (!roles.includes(req.user.role)) {
      throw new ApiError(403, `Forbidden: this action requires the ${roles.join(" or ")} role`);
    }
    next();
  };

export const adminOnly = authorize(ROLES.ADMIN);
