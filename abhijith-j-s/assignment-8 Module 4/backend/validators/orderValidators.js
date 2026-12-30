import { body, param, query } from "express-validator";
import { MAX_ORDER_LINES, MAX_QUANTITY, ORDER_STATUSES } from "../config/constants.js";

export const orderIdRule = [param("id").isMongoId().withMessage("Invalid order id")];

// Only productId and quantity are read from the client. Names, prices and the
// total are always taken from the database / calculated on the server.
export const createOrderRules = [
  body("items")
    .isArray({ min: 1, max: MAX_ORDER_LINES })
    .withMessage(`items must be a non-empty array (at most ${MAX_ORDER_LINES} products)`),
  body("items.*").isObject().withMessage("Each item must be an object with productId and quantity"),
  body("items.*.productId")
    .exists({ values: "null" })
    .withMessage("Each item needs a productId")
    .bail()
    .isMongoId()
    .withMessage("productId must be a valid product id"),
  body("items.*.quantity")
    .exists({ values: "null" })
    .withMessage("Each item needs a quantity")
    .bail()
    .isInt({ min: 1, max: MAX_QUANTITY })
    .withMessage(`Quantity must be a whole number between 1 and ${MAX_QUANTITY}`)
    .bail()
    .toInt(),
];

export const updateStatusRules = [
  ...orderIdRule,
  body("status")
    .exists({ values: "null" })
    .withMessage("Status is required")
    .bail()
    .isString()
    .withMessage("Status must be text")
    .bail()
    .trim()
    .toLowerCase()
    .isIn(ORDER_STATUSES)
    .withMessage(`Status must be one of: ${ORDER_STATUSES.join(", ")}`),
];

export const listOrdersRules = [
  query("status")
    .optional({ values: "falsy" })
    .custom((value) => typeof value === "string" && ORDER_STATUSES.includes(value.trim().toLowerCase()))
    .withMessage(`Status must be one of: ${ORDER_STATUSES.join(", ")}`),
];
