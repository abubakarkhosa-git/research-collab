import jwt from "jsonwebtoken";
import { config } from "../config/index.js";


export async function generateToken(payload: { email: string; [key: string]: any }) {
  const expiresIn = 7 * 24 * 60 * 60; // 7 days in seconds

  const token = jwt.sign(payload, config.secrets.jwtSecretKey, {
    expiresIn: expiresIn,
  });

  return token;
}
  
export async function generateRefreshToken(payload: { email: string; [key: string]: any }) {
  const expiresIn = 7 * 24 * 60 * 60; // 7 days in seconds
  console.log('Expires In:', expiresIn); // Debugging line

  try {
      const token = jwt.sign(payload, config.secrets.jwtSecretKey, {
          expiresIn: `1m`,
      });
      return token;
  } catch (error) {
      console.error('Error generating token:', error);
      throw error; // or handle the error as needed
  }
}

export async function verifyJwtToken(payload) {
  return jwt.verify(payload, config.secrets.jwtSecretKey);;
}