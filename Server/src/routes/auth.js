import { Router } from "express";
import { login, signup } from "../controllers/auth.js";
import { validateBody } from "../middleware/validate.js";
import { loginDTO, signupDTO } from "./DTO/auth.js";

export const authRouter = Router();

authRouter.post("/api/auth/signup", validateBody(signupDTO), signup);
authRouter.post("/api/auth/login", validateBody(loginDTO), login);

export default authRouter;
