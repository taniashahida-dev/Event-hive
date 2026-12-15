import bcrypt from "bcryptjs";
import { pool } from "../../db";
import type { ILoginPayload, ISignupPayload } from "./auth.payload";
import jwt, { type Secret, type SignOptions }  from "jsonwebtoken";
import config from "../../config";
import AppError from "../../utils/AppError";

const signupUser = async (payload: ISignupPayload) => {
  const { name, email, password, role = "attendee" } = payload;

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !password.trim()
  ) {
    throw new AppError(400, "Name, email and password are required");
  }


    const normalizedEmail = email.trim().toLowerCase();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(normalizedEmail)) {
    throw new AppError(400, "Please provide a valid email address");
  }

  const role_ = payload.role ?? "attendee";

  if (role_ !== "attendee" && role_ !== "organizer") {
    throw new AppError(400, "Role must be attendee or organizer");
  }


  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email],
  );

  if (existingUser.rows.length > 0) {
    console.log("409, 'Email is already registered'");
    throw new AppError(409, 'Email is already registered');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at`,
      [name.trim(), normalizedEmail, hashedPassword, role]
    );

    return result.rows[0];
  } catch (error: any) {
  
    if (error.code === "23505") {
      throw new AppError(409, "Email is already registered");
    }

    throw error;
  }
};

const loginUser = async (payload: ILoginPayload) => {
  const { email, password } = payload;
    if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    throw new AppError(400, "Email and password are required");
  }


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
