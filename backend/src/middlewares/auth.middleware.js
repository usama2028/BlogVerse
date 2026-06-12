

import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import ApiError from "../utils/apiError.js";

const VerifyJwt = async (req, res, next) => {
    try {
        let token = req.cookies.accessToken || req.headers.authorization?.replace("Bearer ", "");
        
        if (!token) {
            return next(new ApiError(StatusCodes.UNAUTHORIZED, "No token provided"));
        }

        // Trim whitespace from token
        token = token.trim();
        
        // Verify token format (should be JWT format: header.payload.signature)
        if (token.split('.').length !== 3) {
            return next(new ApiError(StatusCodes.UNAUTHORIZED, "Invalid token format"));
        }
        
        let decodedToken;
        try {
            decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        } catch (jwtError) {
            console.error("JWT Verification Error:", jwtError.message);
            return next(new ApiError(StatusCodes.UNAUTHORIZED, `Token validation failed: ${jwtError.message}`));
        }
        
        if (!decodedToken) {
            return next(new ApiError(StatusCodes.UNAUTHORIZED, "Invalid token"));
        }
        
        const user = await User.findById(decodedToken.id);
        
        if (!user) {
            return next(new ApiError(StatusCodes.UNAUTHORIZED, "User not found"));
        }

        // Check if user is still logged in by verifying refreshToken exists
        if (!user.refreshToken) {
            return next(new ApiError(StatusCodes.UNAUTHORIZED, "User has been logged out. Please login again."));
        }
        
        req.user = user;
        next();

    } catch (error) {
        console.error("Auth Middleware Error:", error);
        return next(new ApiError(StatusCodes.UNAUTHORIZED, error.message || "Invalid token"));
    }
}

export default VerifyJwt;