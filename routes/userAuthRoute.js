const express = require("express");
const router = express.Router();

const userAuthController = require("../controller/userAuthController");
const {verifyToken}=require("../middleware/jwtAuth");


router.post("/signin",userAuthController.SignIn);
router.post("/signup",userAuthController.SignUp);
router.get("/profile",verifyToken,userAuthController.GetProfile);
router.put("/profile",verifyToken,userAuthController.UpdateProfile);
router.get("/all",verifyToken,userAuthController.GetAllUsers);


module.exports=router;