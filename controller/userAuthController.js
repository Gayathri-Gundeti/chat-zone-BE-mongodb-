const userAuthService = require("../service/userAuthService");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.SignIn = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(401).json({
        status: "error",
        message: "Email and Password fields are required",
      });
    }
    const result = await userAuthService.SignIn(email);
  if (!result) {
    return res.status(401).json({
        status: "error",
        message: "user not found",
    });
}
    const isMatch = await bcrypt.compare(password, result.password);
    if (!isMatch) {
      return res.status(401).json({
        status: "error",
        message: "Invalid Credentials",
      });
    }
    const token = jwt.sign(
      {
        id: result.id,  //id is a Mongoose virtual getter. Inside Node.js: it will work not required _id
        email: result.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN },
    );
    return res.status(200).json({
      status: "success",
      message: "Signin successful",
      token: token,
      data: {
        id: result.id,
        fullname: result.name,
        email: result.email,
      },
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

exports.SignUp = async (req, res) => {
  try {
    const { name, email, password, bio, confirm_password } = req.body;
    if (!name) {
      return res.status(401).json({
        status: "error",
        message: "Name is required",
      });
    }
    if (!email) {
      return res.status(401).json({
        status: "error",
        message: "Email is required",
      });
    }
    if (!password) {
      return res.status(401).json({
        status: "error",
        message: "Password is required",
      });
    }
    if (!confirm_password) {
      return res.status(401).json({
        status: "error",
        message: "Confirm password is required",
      });
    }
    if (password !== confirm_password) {
      return res.status(401).json({
        status: "success",
        message: "Password and Confirm Password do not match.",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    await userAuthService.SignUp({
      name,
      email,
      password: hashedPassword,
      confirm_password,
      bio,
    });
    return res.status(200).json({
      status: "success",
      message: "Sign up successfull",
    });
  } catch (error) {
    // 23505 - pg unique constraint violation error code
    if (error.code === "23505") {
      if (error.constraint === "users_email_key") {
        return res.status(400).json({
          status: "error",
          message: "Email already exists",
        });
      }
    }
    if (error.code === "23505") {
      if (error.constraint === "users_password_key") {
        return res.status(400).json({
          status: "error",
          message: "Password already exists",
        });
      }
    }
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

exports.GetProfile = async (req, res) => {
  try {
    const userId = req.user.id; // from jwt
    const result = await userAuthService.Getprofile(userId);
    return res.status(200).json({
      status: "success",
      message: "Profile data fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

exports.UpdateProfile = async (req, res) => {
  try {
    const userID = req.user.id;
    const { name, email, bio } = req.body;
    if (!email) {
      return res.status(401).json({
        status: "error",
        message: "Email is required",
      });
    }
    if (!name) {
      return res.status(401).json({
        status: "error",
        message: "Name is required",
      });
    }
    const result = await userAuthService.UpdateProfile({
      userID,
      name,
      email,
      bio,
    });
    if (result === 0) {
      return res.status(401).json({
        status: "error",
        message: "User profile not found",
      });
    }
    return res.status(200).json({
      status: "success",
      message: "Profile updated successfully",
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

exports.GetAllUsers = async (req, res) => {
  try {
    const userID = req.user.id;
    const result = await userAuthService.GetAllUsers(userID);
    return res.status(200).json({
      status: "success",
      message: "Fetched all users list successfully",
      data:result
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};
