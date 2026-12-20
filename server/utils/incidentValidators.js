import { body, query, param } from "express-validator";

const severities = ["Critical", "High", "Medium", "Low"];
const priorities = ["P1", "P2", "P3", "P4"];
const statuses = ["Open", "In Progress", "Resolved", "Closed"];
const categories = ["Infrastructure", "Network", "Application", "Security", "Other"];

const oneOf = (values) => (value) => {
  if (!values.includes(value)) throw new Error(`Value must be one of: ${values.join(", ")}`);
  return true;
};

export const incidentIdValidator = [param("id").isMongoId().withMessage("Invalid incident ID")];

export const listIncidentsValidator = [
  query("status").optional().custom(oneOf(statuses)),
  query("severity").optional().custom(oneOf(severities)),
  query("priority").optional().custom(oneOf(priorities)),
  query("category").optional().custom(oneOf(categories)),
  query("assignedTo").optional().isMongoId().withMessage("assignedTo must be a valid user ID"),
  query("page").optional().isInt({ min: 1 }).withMessage("page must be a positive integer"),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("limit must be between 1 and 100"),
];

export const createIncidentValidator = [
  body("title").trim().isLength({ min: 1, max: 150 }).withMessage("Title must be between 1 and 150 characters"),
  body("description").trim().isLength({ min: 1 }).withMessage("Description is required"),
  body("severity").optional().custom(oneOf(severities)),
  body("priority").optional().custom(oneOf(priorities)),
  body("category").optional().custom(oneOf(categories)),
];

export const updateIncidentValidator = [
  ...incidentIdValidator,
  body().custom((value) => {
    const allowed = ["title", "description", "severity", "priority", "status", "category"];
    const keys = Object.keys(value);
    if (!keys.length) throw new Error("At least one incident field is required");
    if (keys.some((key) => !allowed.includes(key))) throw new Error("Only incident fields may be updated");
    return true;
  }),
  body("title").optional().trim().isLength({ min: 1, max: 150 }),
  body("description").optional().trim().isLength({ min: 1 }),
  body("severity").optional().custom(oneOf(severities)),
  body("priority").optional().custom(oneOf(priorities)),
  body("status").optional().custom(oneOf(statuses)),
  body("category").optional().custom(oneOf(categories)),
];

export const assignmentValidator = [
  ...incidentIdValidator,
  body("assignedTo")
    .exists().withMessage("assignedTo is required")
    .custom((value) => value === null || /^[a-f\d]{24}$/i.test(value))
    .withMessage("assignedTo must be a valid engineer ID or null"),
];
