const chatService = require("../service/chatService");
const ConversationMember = require("../models/ConversationMembers");
const { getIO, onlineUsers } = require("../socket/socket");

// exports.StartConversation = async (req, res) => {
//   try {
//     const login_user_id = req.user.id; // from jwt
//     const { user_id } = req.body;
//     const result = await chatService.StartConversation({
//       login_user_id,
//       selected_user_id: user_id,
//     });
//     // for websocket send event when new conversation started
//     const io = getIO();

//     const receiverSocketId = onlineUsers.get(result.receiverId);
//     console.log("startConversation-result", result);
//     console.log("startConversation-receiverSocketId", receiverSocketId);

//     if (result.isNewConversation && receiverSocketId) {
//       console.log("Emitting : conversation_created");
//       io.to(receiverSocketId).emit("conversation_created",{
//         conversation_id:result.id,
//       });
//     }

//     return res.status(200).json({
//       status: "success",
//       message: "Started Conversation Successfully",
//       conversation_id: result.id,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       status: "error",
//       message: error.message,
//     });
//   }
// };



// exports.SendMessages = async (req, res) => {
//   try {
//     // const { conversation_id, message } = req.body;
//     const { receiver_id, message } = req.body;
//     const login_user_id = req.user.id;
//     const result = await chatService.SendMessages({
//       login_user_id,
//       // conversation_id,
//       receiver_id,
//       message,
//     });
//     // websocket flow
//     const io = getIO();

//     // const receiverSocketId = onlineUsers.get(result.user_id);
//     const receiverSocketId = onlineUsers.get(result.receiver_id);

//     console.log("Receiver Id:", result.receiver_id);
//     console.log("Receiver Socket:", receiverSocketId);
//     console.log("Online Users:", onlineUsers);

//     if (receiverSocketId) {
//       io.to(receiverSocketId).emit("new_message", {
//         conversation_id: result.conversation_id,

//         sender_id: login_user_id,

//         message,
//       });
//     }
//     return res.status(200).json({
//       status: "success",
//       message: "Message sent successfully",
//       data: result.new_message,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       status: "error",
//       message: error.message,
//     });
//   }
// };
// exports.GetMessageHistory = async (req, res) => {
//   try {
//     // const conversation_id = req.params.conversation_id;
//     const login_user_id = req.user.id; // from jwt
//     const selected_user_id = req.params.selected_user_id;
//     const result = await chatService.GetMessageHistory(
//       login_user_id,
//       selected_user_id,
//     );
//     // Notify selected user that their messages were read
//     // const receiverSocketId = onlineUsers.get(
//     //   Number(selected_user_id)
//     // );
//     const receiverSocketId = onlineUsers.get(selected_user_id);

//     if (receiverSocketId) {
//       const io = getIO();

//       io.to(receiverSocketId).emit("messages_read", {
//         conversation_id: result.conversation_id,
//         read_by: login_user_id,
//       });
//     }
//     return res.status(200).json({
//       status: "success",
//       message: "Messages history fetched successfully",
//       data: result.messages,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       status: "error",
//       message: error.message,
//     });
//   }
// };

// exports.ExistingUsersList = async (req, res) => {
//   try {
//     const login_user_id = req.user.id; // from jwt
//     const result = await chatService.ExistingUsersList(login_user_id);
//     return res.status(200).json({
//       status: "success",
//       message: "Existing conversation list fetched successfully",
//       data: result,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       status: "error",
//       message: error.message,
//     });
//   }
// };

exports.SendMessages = async (req, res) => {
    try {

        const {
            type,
            conversation_id,
            receiver_id,
            message
        } = req.body;

        const login_user_id = req.user.id;

        const result = await chatService.SendMessages({
            type,
            conversation_id,
            receiver_id,
            message,
            login_user_id
        });


    // WEBSOCKET
 

    const io = getIO();

    // Get all members of this conversation
    const conversationMembers =
      await ConversationMember.find({
        conversation_id: result.conversation_id
      });


    // Send message to every member
    conversationMembers.forEach((member) => {

      const userId = member.user_id.toString();

      // Don't send again to sender
      if (userId === login_user_id.toString()) {
        return;
      }

      const socketId = onlineUsers.get(userId);

      console.log("User ID:", userId);
      console.log("Socket ID:", socketId);

      if (socketId) {

        io.to(socketId).emit("new_message", {

          conversation_id:
            result.conversation_id,

          sender_id:
            login_user_id,

          message:
            result.new_message.message,

          created_at:
            result.new_message.created_at
        });
      }
    });


        return res.status(201).json({
            status: "success",
            message: "Message sent successfully",
            data: result
        });

    } catch (error) {

        return res.status(500).json({
            status: "error",
            message: error.message
        });
    }
};
exports.GetMessageHistory = async (req, res) => {
    try {

        const conversation_id =
            req.params.conversation_id;

        const login_user_id = req.user.id;

        const result =
            await chatService.GetMessageHistory(
                login_user_id,
                conversation_id
            );



        // WEBSOCKET - MESSAGES READ
  

        const io = getIO();

        // Notify other members that messages
        // have been read
        result.member_ids.forEach((user_id) => {

            // Don't notify yourself
            if (
                user_id.toString() ===
                login_user_id.toString()
            ) {
                return;
            }

            const socketId =
                onlineUsers.get(user_id.toString());

            if (socketId) {

                io.to(socketId).emit(
                    "messages_read",
                    {
                        conversation_id:
                            result.conversation_id,

                        read_by:
                            login_user_id
                    }
                );
            }
        });


        return res.status(200).json({
            status: "success",
            message:
                "Messages history fetched successfully",

            data: result.messages
        });

    } catch (error) {

        return res.status(500).json({
            status: "error",
            message: error.message
        });
    }
};

exports.ExistingUsersList = async (req, res) => {
    try {

        const login_user_id = req.user.id;
        const { type } = req.query;

        const result = await chatService.ExistingUsersList(
            login_user_id,
            type
        );

        return res.status(200).json({
            status: "success",
            message: "Conversation list fetched successfully",
            data: result
        });

    } catch (error) {
        return res.status(500).json({
            status: "error",
            message: error.message
        });
    }
};

// create group

exports.CreateGroup = async (req, res) => {
  try {
    const { group_name, members } = req.body;
    const created_by = req.user.id;
    if (!group_name) {
      return res.status(400).json({
        success: false,
        message: "Group name is required",
      });
    }

    if (!members || !Array.isArray(members) || members.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one member is required",
      });
    }

    const result = await chatService.CreateGroup({
      group_name,
      members,
      created_by,
    });

    res.status(200).json({
      status: "success",
      message: "Group create successfully",
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

exports.AddGroupMembers = async (req, res) => {
  try {
    const { conversation_id, members } = req.body;
    const user_id = req.user.id;

    if (!conversation_id) {
      return res.status(400).json({
        success: false,
        message: "Conversation ID is required",
      });
    }

    if (!members || !Array.isArray(members) || members.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one member is required",
      });
    }

    const result = await chatService.AddGroupMembers({
      conversation_id,
      members,
      user_id,
    });

    return res.status(200).json({
      status: "success",
      message: "Members added successfully",
      data: result,
    });

  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

exports.LeaveGroup = async (req, res) => {
  try {
    const { conversation_id } = req.body;
    const user_id = req.user.id;

    if (!conversation_id) {
      return res.status(400).json({
        success: false,
        message: "Conversation ID is required",
      });
    }

    const result = await chatService.LeaveGroup({
      conversation_id,
      user_id,
    });

    return res.status(200).json({
      status: "success",
      message: "You left the group successfully",
      data: result,
    });

  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};


exports.GetGroupInfo = async (req, res) => {
    try {

        const conversation_id = req.params.conversation_id;
        const login_user_id = req.user.id;

        const result = await chatService.GetGroupInfo(
            conversation_id,
            login_user_id
        );

        return res.status(200).json({
            status: "success",
            message: "Group information fetched successfully",
            data: result
        });

    } catch (error) {

        return res.status(500).json({
            status: "error",
            message: error.message
        });
    }
};
