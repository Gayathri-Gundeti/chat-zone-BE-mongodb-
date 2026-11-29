const express = require("express");
const router = express.Router();

const {verifyToken} = require("../middleware/jwtAuth");
const chatController = require("../controller/chatController");

// router.post("/start-conversation",verifyToken,chatController.StartConversation);
router.post("/send-message",verifyToken,chatController.SendMessages);
// router.get("/get-messages-history/:selected_user_id",verifyToken,chatController.GetMessageHistory);
router.get("/get-messages-history/:conversation_id",verifyToken,chatController.GetMessageHistory);
router.get("/existing-users-list",verifyToken,chatController.ExistingUsersList);
router.post("/create-group",verifyToken,chatController.CreateGroup);
router.put("/add-group-members",verifyToken,chatController.AddGroupMembers);
router.put("/leave-group",verifyToken,chatController.LeaveGroup);
router.get("/group-info/:conversation_id",verifyToken,chatController.GetGroupInfo);

module.exports=router;