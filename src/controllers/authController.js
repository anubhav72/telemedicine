import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { User } from "../models/userModel.js";
import { Audit } from "../models/auditModel.js";

const generateToken = (userId, role) => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

export const register = async (req, res) => {
  try {
    const {
      email,
      password,
      first_name,
      last_name,
      phone,
      role,
      specialization,
      license_number,
      experience_years,
      bio,
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User already exists with this email" });
    }

    // Create user
    const user = await User.create({
      email,
      password,
      first_name,
      last_name,
      phone,
      role,
      specialization: role === "doctor" ? specialization : null,
      license_number: role === "doctor" ? license_number : null,
      experience_years: role === "doctor" ? experience_years : null,
      bio: role === "doctor" ? bio : null,
    });

    // Create audit log
    await Audit.create({
      user_id: user.id,
      action: "USER_REGISTER",
      resource_type: "user",
      resource_id: user.id,
      new_values: { email, role, first_name, last_name },
      ip_address: req.ip,
      user_agent: req.get("User-Agent"),
    });

    const token = generateToken(user.id, user.role);

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        specialization: user.specialization,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ message: "Server error during registration" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Create audit log
    await Audit.create({
      user_id: user.id,
      action: "USER_LOGIN",
      resource_type: "user",
      resource_id: user.id,
      ip_address: req.ip,
      user_agent: req.get("User-Agent"),
    });

    const token = generateToken(user.id, user.role);

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        specialization: user.specialization,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ user });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      phone,
      bio,
      specialization,
      experience_years,
    } = req.body;

    const oldUser = await User.findById(req.user.userId);

    const updatedUser = await User.update(req.user.userId, {
      first_name,
      last_name,
      phone,
      bio,
      specialization,
      experience_years,
    });

    // Create audit log
    await Audit.create({
      user_id: req.user.userId,
      action: "PROFILE_UPDATE",
      resource_type: "user",
      resource_id: req.user.userId,
      old_values: oldUser,
      new_values: updatedUser,
      ip_address: req.ip,
      user_agent: req.get("User-Agent"),
    });

    res.json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
