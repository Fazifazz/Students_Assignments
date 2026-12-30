import { body } from "express-validator";

const emailRule = () =>
  body("email")
    .exists({ values: "null" })
    .withMessage("Email is required")
    .bail()
    .isString()
    .withMessage("Email must be text")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .bail()
    .isEmail()
    .withMessage("Please provide a valid email address")
    .bail()
    .toLowerCase();

export const registerRules = [
  body("name")
    .exists({ values: "null" })
    .withMessage("Name is required")
    .bail()
    .isString()
    .withMessage("Name must be text")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .bail()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),
  emailRule(),
  body("password")
    .exists({ values: "null" })
    .withMessage("Password is required")
    .bail()
    .isString()
    .withMessage("Password must be text")
    .bail()
    .isLength({ min: 8, max: 64 })
    .withMessage("Password must be between 8 and 64 characters")
    .bail()
    .matches(/[A-Za-z]/)
    .withMessage("Password must contain at least one letter")
    .bail()
    .matches(/\d/)
    .withMessage("Password must contain at least one number"),
];

export const loginRules = [
  emailRule(),
  body("password")
    .exists({ values: "null" })
    .withMessage("Password is required")
    .bail()
    .isString()
    .withMessage("Password must be text")
    .bail()
    .notEmpty()
    .withMessage("Password is required"),
];
