import { body, param, query } from "express-validator";
import { CATEGORIES } from "../config/constants.js";

export const PRODUCT_FIELDS = ["name", "category", "price", "originalPrice", "rating", "imageUrl", "description", "badge"];

const matchesCategory = (value) =>
  typeof value === "string" && CATEGORIES.some((c) => c.toLowerCase() === value.trim().toLowerCase());

const singleValue = (value) => !Array.isArray(value);

export const productIdRule = [param("id").isMongoId().withMessage("Invalid product id")];

// Note: Express 5 re-parses req.query on every access, so query values are only
// validated here; the controller does the conversion.
export const listProductsRules = [
  query("category")
    .optional({ values: "falsy" })
    .custom(singleValue)
    .withMessage("Provide a single category")
    .bail()
    .custom((value) => value.trim().toLowerCase() === "all" || matchesCategory(value))
    .withMessage(`Category must be one of: ${CATEGORIES.join(", ")}`),
  query("maxPrice")
    .optional({ values: "falsy" })
    .custom(singleValue)
    .withMessage("Provide a single maxPrice")
    .bail()
    .isFloat({ min: 0 })
    .withMessage("maxPrice must be a number greater than or equal to 0"),
];

/**
 * Field rules for create (all required fields enforced) or update (everything optional,
 * but at least one product field must be present).
 */
function productBodyRules({ partial }) {
  const required = (chain, label) =>
    partial ? chain.optional() : chain.exists({ values: "null" }).withMessage(`${label} is required`).bail();

  return [
    required(body("name"), "Name")
      .isString()
      .withMessage("Name must be text")
      .bail()
      .trim()
      .isLength({ min: 2, max: 120 })
      .withMessage("Name must be between 2 and 120 characters"),
    required(body("category"), "Category")
      .custom(matchesCategory)
      .withMessage(`Category must be one of: ${CATEGORIES.join(", ")}`)
      .bail()
      .customSanitizer((value) => CATEGORIES.find((c) => c.toLowerCase() === value.trim().toLowerCase())),
    required(body("price"), "Price")
      .isFloat({ min: 0 })
      .withMessage("Price must be a number greater than or equal to 0")
      .bail()
      .toFloat(),
    body("originalPrice")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Original price must be a number greater than or equal to 0")
      .bail()
      .toFloat(),
    body("rating")
      .optional()
      .isFloat({ min: 0, max: 5 })
      .withMessage("Rating must be a number between 0 and 5")
      .bail()
      .toFloat(),
    required(body("imageUrl"), "Image URL")
      .isString()
      .withMessage("Image URL must be text")
      .bail()
      .trim()
      .isURL({ protocols: ["http", "https"], require_protocol: true })
      .withMessage("Image URL must be a valid http(s) URL"),
    body("description")
      .optional()
      .isString()
      .withMessage("Description must be text")
      .bail()
      .trim()
      .isLength({ max: 1000 })
      .withMessage("Description cannot exceed 1000 characters"),
    body("badge")
      .optional()
      .isString()
      .withMessage("Badge must be text")
      .bail()
      .trim()
      .isLength({ max: 30 })
      .withMessage("Badge cannot exceed 30 characters"),
  ];
}

export const createProductRules = productBodyRules({ partial: false });

export const updateProductRules = [
  ...productIdRule,
  body()
    .custom((value) => value && typeof value === "object" && PRODUCT_FIELDS.some((f) => value[f] !== undefined))
    .withMessage(`Provide at least one field to update: ${PRODUCT_FIELDS.join(", ")}`),
  ...productBodyRules({ partial: true }),
];
