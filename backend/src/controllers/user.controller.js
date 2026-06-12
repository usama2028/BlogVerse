import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import AsyncHandler from "../utils/asyncHandler.js";
import User from "../models/user.model.js";
import { StatusCodes } from "http-status-codes";
import uploadTOCloudinary from "../utils/uploadOnCloudinary.js";
import jwt from "jsonwebtoken";
import Post from "../models/post.model.js";
import Comment from "../models/comment.model.js";
import {v2 as cloudinary} from "cloudinary";

const generateToken = async (user) => {
  const accessToken = user.generateAccessToken();
  if (!accessToken) {
    throw new ApiError(
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Failed to generate access token",
    );
  }
  const refreshToken = user.generateRefreshToken();
  if (!refreshToken) {
    throw new ApiError(
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Failed to generate refresh token",
    );
  }
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });
  return { accessToken, refreshToken };
};

const registerUser = AsyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "All fields are required");
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid email format");
  }

  if (password.length < 8) {
    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      "Password must be at least 8 characters",
    );
  }

  const existingUser = await User.findOne({
    $or: [{ email }, { name: username.toLowerCase() }],
  });
  if (existingUser) {
    throw new ApiError(
      StatusCodes.CONFLICT,
      "User already exists with this email or username",
    );
  }

  let userImage = "";
  if (req.file?.path) {
    const profileImageUrl = await uploadTOCloudinary(req.file.path);
    if (!profileImageUrl) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Failed to upload profile image",
      );
    }
    userImage = profileImageUrl.secure_url;
  }

  const newUser = await User.create({
    name: username.toLowerCase(),
    email: email.toLowerCase(),
    password,
    userImage,
  });

  const createdUser = await User.findById(newUser._id).select(
    "-password -refreshToken",
  );

  return res
    .status(StatusCodes.CREATED)
    .json(
      new ApiResponse(
        StatusCodes.CREATED,
        "User registered successfully",
        createdUser,
      ),
    );
});

const loginUser = AsyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      "Email and password are required",
    );
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid email or password");
  }

  const isPasswordValid = await user.verifyPassword(password);
  if (!isPasswordValid) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid email or password");
  }

  const tokens = await generateToken(user);

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken",
  );

  const options = {
    httpOnly: true,
    secure: true,
    sameSite: "Strict",
  };

  return res
    .status(StatusCodes.OK)
    .cookie("refreshToken", tokens.refreshToken, options)
    .cookie("accessToken", tokens.accessToken, options)
    .json(
      new ApiResponse(StatusCodes.OK, "User logged in successfully", {
        user: loggedInUser,
        accessToken: tokens.accessToken,
      }),
    );
});

const logoutUser = AsyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    { $unset: { refreshToken: 1 } },
    { new: true },
  );

  const options = {
    httpOnly: true,
    secure: true,
    sameSite: "Strict",
  };

  return res
    .status(StatusCodes.OK)
    .clearCookie("refreshToken", options)
    .clearCookie("accessToken", options)
    .json(new ApiResponse(StatusCodes.OK, "User logged out successfully", {}));
});

const refreshAccessToken = AsyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "No refresh token provided");
  }

  const decodedToken = jwt.verify(
    incomingRefreshToken,
    process.env.REFRESH_TOKEN_SECRET,
  );
  if (!decodedToken) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid refresh token");
  }

  const user = await User.findById(decodedToken.id);
  if (!user) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }

  if (user.refreshToken !== incomingRefreshToken) {
    throw new ApiError(
      StatusCodes.UNAUTHORIZED,
      "Refresh token expired or invalid",
    );
  }

  const tokens = await generateToken(user);
  const options = {
    httpOnly: true,
    secure: true,
    sameSite: "Strict",
  };

  return res
    .status(StatusCodes.OK)
    .cookie("refreshToken", tokens.refreshToken, options)
    .cookie("accessToken", tokens.accessToken, options)
    .json(
      new ApiResponse(StatusCodes.OK, "Token refreshed successfully", {
        accessToken: tokens.accessToken,
      }),
    );
});

const getUserProfile = AsyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select(
    "-password -refreshToken",
  );
  if (!user) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }
  return res
    .status(StatusCodes.OK)
    .json(
      new ApiResponse(
        StatusCodes.OK,
        "User profile retrieved successfully",
        user,
      ),
    );
});

// update user PROFILE

const updateUserProfile = AsyncHandler(async (req, res) => {
    const { username, email } = req.body;
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) {
        throw new ApiError(StatusCodes.NOT_FOUND, "User not found.");
    }

    // ✅ Validate email format
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Please enter a valid email.");
    }

    // ✅ Check email uniqueness
    if (email && email !== user.email) {
        const emailExists = await User.findOne({ email });
        if (emailExists) {
            throw new ApiError(StatusCodes.CONFLICT, "Email is already in use.");
        }
    }

    let userImage = req.file?.path;
    if (userImage) {
        if (user.userImage) {
            const publicId = user.userImage.split("/").pop().split(".")[0];
            await cloudinary.uploader.destroy(publicId);
        }
        const uploadedImage = await uploadTOCloudinary(userImage);
        if (!uploadedImage) {
            throw new ApiError(StatusCodes.INTERNAL_SERVER_ERROR, "Failed to upload profile image. Please try again later.");
        }
        userImage = uploadedImage.secure_url;
    }

    const updatedUser = await User.findByIdAndUpdate(
        userId,
        {
            name: username || user.name,
            email: email || user.email,
            userImage: userImage || user.userImage
        },
        { new: true }
    ).select("-password -refreshToken");

    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK, "User profile updated successfully.", updatedUser)
    );
});

const deleteUserProfile = AsyncHandler(async (req, res) => {
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) {
        throw new ApiError(StatusCodes.NOT_FOUND, "User not found.");
    }

    // ✅ Delete profile image from Cloudinary
    if (user.userImage) {
        const publicId = user.userImage.split("/").pop().split(".")[0];
        await cloudinary.uploader.destroy(publicId);
    }

    // ✅ Delete all comments by this user
    await Comment.deleteMany({ author: userId });

    // ✅ Delete all posts + their images from Cloudinary
    const userPosts = await Post.find({ author: userId });
    for (const post of userPosts) {
        if (post.image) {
            const publicId = post.image.split("/").pop().split(".")[0];
            await cloudinary.uploader.destroy(publicId);
        }
    }
    await Post.deleteMany({ author: userId });

    // ✅ Delete the user
    await User.findByIdAndDelete(userId);

    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK, "User profile deleted successfully.")
    );
});

const changePassword = AsyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user._id;

    if (!oldPassword || !newPassword) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Both old and new password are required.");
    }

    // ✅ Validate new password length
    if (newPassword.length < 6) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "New password must be at least 6 characters.");
    }

    // ✅ Prevent same password
    if (oldPassword === newPassword) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "New password cannot be same as old password.");
    }

    const user = await User.findById(userId);
    if (!user) {
        throw new ApiError(StatusCodes.NOT_FOUND, "User not found.");
    }

    const isMatch = await user.verifyPassword(oldPassword);
    if (!isMatch) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid old password.");
    }

    user.password = newPassword;
    await user.save({ validateBeforeSave: false });

    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK, "Password changed successfully.")
    );
});

export {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  getUserProfile,
  updateUserProfile,
  deleteUserProfile,
  changePassword,
};
