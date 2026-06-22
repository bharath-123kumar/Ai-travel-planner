"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = exports.register = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
const schemas_1 = require("../validations/schemas");
const generateToken = (id, email) => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET env variable is missing');
    }
    return jsonwebtoken_1.default.sign({ id, email }, secret, {
        expiresIn: '30d',
    });
};
const register = async (req, res, next) => {
    try {
        const validatedData = schemas_1.registerSchema.parse(req.body);
        // Check if email already exists
        const userExists = await User_1.User.findOne({ email: validatedData.email });
        if (userExists) {
            return res.status(400).json({ message: 'User with this email already exists' });
        }
        const user = await User_1.User.create({
            name: validatedData.name,
            email: validatedData.email,
            password: validatedData.password,
        });
        const token = generateToken(user._id.toString(), user.email);
        return res.status(201).json({
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
            token,
        });
    }
    catch (error) {
        if (error.name === 'ZodError') {
            return res.status(400).json({ message: error.errors[0].message });
        }
        return next(error);
    }
};
exports.register = register;
const login = async (req, res, next) => {
    try {
        const validatedData = schemas_1.loginSchema.parse(req.body);
        const user = await User_1.User.findOne({ email: validatedData.email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }
        const isMatch = await user.comparePassword(validatedData.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }
        const token = generateToken(user._id.toString(), user.email);
        return res.status(200).json({
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
            token,
        });
    }
    catch (error) {
        if (error.name === 'ZodError') {
            return res.status(400).json({ message: error.errors[0].message });
        }
        return next(error);
    }
};
exports.login = login;
