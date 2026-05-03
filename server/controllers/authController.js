import jwt from "jsonwebtoken";
import User from "../models/User.js";
import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} from "../utils/generateToken.js";

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  bio: user.bio,
  profileImage: user.profileImage,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const sendAuthResponse = async (res, user, statusCode = 200) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  user.refreshToken = hashToken(refreshToken);
  await user.save();

  res.status(statusCode).json({
    message: "Authentication successful",
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  });
};

export const register = async (req, res) => {
  try {
    const { name, email, password, role = "user", adminSignupKey = "" } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ message: "Name, email, and password are required." });
      return;
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      res.status(409).json({ message: "Email is already registered." });
      return;
    }

    const safeRole = role === "admin" ? "admin" : "user";

    if (safeRole === "admin") {
      if (!process.env.ADMIN_SIGNUP_KEY || adminSignupKey !== process.env.ADMIN_SIGNUP_KEY) {
        res.status(403).json({
          message: "Admin registration is not allowed without a valid admin signup key.",
        });
        return;
      }
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: safeRole,
    });

    await sendAuthResponse(res, user, 201);
  } catch (error) {
    res.status(500).json({ message: "Registration failed.", error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: "Email and password are required." });
      return;
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password +refreshToken"
    );

    if (!user) {
      res.status(401).json({ message: "Invalid email or password." });
      return;
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      res.status(401).json({ message: "Invalid email or password." });
      return;
    }

    await sendAuthResponse(res, user);
  } catch (error) {
    res.status(500).json({ message: "Login failed.", error: error.message });
  }
};

export const refreshAccessToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(401).json({ message: "Refresh token is required." });
      return;
    }

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch {
      res.status(401).json({ message: "Invalid or expired refresh token." });
      return;
    }

    const user = await User.findById(decoded.id).select("+refreshToken");
    if (!user || !user.refreshToken) {
      res.status(401).json({ message: "Session not found. Please login again." });
      return;
    }

    const incomingTokenHash = hashToken(refreshToken);
    if (incomingTokenHash !== user.refreshToken) {
      res.status(401).json({ message: "Refresh token mismatch." });
      return;
    }

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);
    user.refreshToken = hashToken(newRefreshToken);
    await user.save();

    res.status(200).json({
      message: "Token refreshed",
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    res.status(500).json({ message: "Could not refresh token.", error: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(200).json({ message: "Logged out successfully." });
      return;
    }

    try {
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
      const user = await User.findById(decoded.id).select("+refreshToken");

      if (user) {
        const incomingTokenHash = hashToken(refreshToken);
        if (user.refreshToken === incomingTokenHash) {
          user.refreshToken = "";
          await user.save();
        }
      }
    } catch {
      // Token can be expired at logout time; client should still clear local session.
    }

    res.status(200).json({ message: "Logged out successfully." });
  } catch (error) {
    res.status(500).json({ message: "Logout failed.", error: error.message });
  }
};
