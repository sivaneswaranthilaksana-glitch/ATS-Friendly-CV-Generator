import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { loginSchema, profileUpdateSchema, registerSchema } from '../utils/validators.js';

function signToken(userId) {
  return jwt.sign({ userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

function serializeUser(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    preferredTheme: user.preferredTheme,
    createdAt: user.createdAt,
  };
}

export const register = asyncHandler(async (req, res) => {
  const payload = registerSchema.parse(req.body);

  const existing = await User.findOne({ email: payload.email });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const passwordHash = await bcrypt.hash(payload.password, 12);
  const user = await User.create({
    fullName: payload.fullName,
    email: payload.email,
    passwordHash,
    ...(payload.preferredTheme ? { preferredTheme: payload.preferredTheme } : {}),
  });

  const token = signToken(user._id);
  res.status(201).json({
    success: true,
    token,
    user: serializeUser(user),
  });
});

export const login = asyncHandler(async (req, res) => {
  const payload = loginSchema.parse(req.body);

  const user = await User.findOne({ email: payload.email }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const valid = await bcrypt.compare(payload.password, user.passwordHash);
  if (!valid) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken(user._id);
  res.json({
    success: true,
    token,
    user: serializeUser(user),
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: serializeUser(req.user),
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = profileUpdateSchema.parse(req.body);

  if (updates.fullName !== undefined) {
    req.user.fullName = updates.fullName;
  }
  if (updates.preferredTheme !== undefined) {
    req.user.preferredTheme = updates.preferredTheme;
  }

  await req.user.save();

  res.json({
    success: true,
    user: serializeUser(req.user),
  });
});
