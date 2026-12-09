import bcrypt from "bcryptjs";
import { pool } from "../../db";
import type { ILoginPayload, ISignupPayload } from "./auth.payload";
import jwt, { type Secret, type SignOptions }  from "jsonwebtoken";
import config from "../../config";
import AppError from "../../utils/AppError";

const signupUser = async (payload: ISignupPayload) => {
  const { name, email, password, role = "attendee" } = payload;

  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email],
  );

  if (existingUser.rows.length > 0) {
    console.log("409, 'Email is already registered'");
    throw new Error("409, 'Email is already registered'");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role],
  );

  return result.rows[0];
};

const loginUser = async (payload: ILoginPayload) => {
  const { email, password } = payload;

  const result = await pool.query(
    "SELECT id, name, email, password, role FROM users WHERE email = $1",
    [email],
  );

  const user = result.rows[0];

  if (!user) {
     throw new AppError(401, "Invalid email or password");
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password);
  if (!isPasswordMatch) {
     throw new AppError(401, "Invalid email or password");
  }

  const jwtPayload = {
    id: user.id,
    role: user.role,
  };

  const token = jwt.sign(
  jwtPayload,
  config.jwt_secret as Secret,
  {
    expiresIn: config.jwt_expires_in,
  } as SignOptions
);

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authServices = {
  signupUser,
  loginUser,
};
