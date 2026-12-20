
import express from "express";

import { register, login } from "../controllers/authController.js";
import { validateRequest } from "../middleware/validationMiddleware.js";
import {
  registerValidator,
  loginValidator,
} from "../utils/authValidators.js";

const router = express.Router();

router.post("/register", registerValidator, validateRequest, register);
router.post("/login", loginValidator, validateRequest, login);

export default router;
