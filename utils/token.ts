import jwt from "jsonwebtoken";
import { config } from "../config/index.js";


export async function generateToken(payload: { email: string; [key: string]: any }) {
    const token = jwt.sign(payload, config.secrets.jwtSecretKey, {
      expiresIn: "7d",
    });
    return token;
  }
  
  export async function generateRefreshToken(payload) {
    const token = jwt.sign(payload, config.secrets.jwtSecretKey, {
      expiresIn: "7d",
    });
    return token;
  }

