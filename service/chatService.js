const db = require("../config/database");

const Conversation = require("../models/Conversation");
const ConversationMember = require("../models/ConversationMembers");
const Message = require("../models/Message");
const User = require("../models/User");
const mongoose = require("mongoose");

// exports.SendMessages = async (data) => {
//     const { login_user_id, receiver_id, message } = data;

//     // 1. Check whether conversation already exists
//     let conversation = await Conversation.findOne({
//         members: {
//             $all: [login_user_id, receiver_id]
//         }
//     });

//     // 2. Create conversation if it doesn't exist
//     if (!conversation) {
//         conversation = await Conversation.create({
//             members: [
//                 login_user_id,
//                 receiver_id
//             ]
//         });
//     }

//     // 3. Save message
//     const newMessage = await Message.create({
//         conversation_id: conversation._id,
//         sender_id: login_user_id,
//         message: message
//     });

//     return {
//         conversation_id: conversation._id.toString(),
//         receiver_id: receiver_id,
//         new_message: {
//             id: newMessage._id.toString(),
//             conversation_id: newMessage.conversation_id.toString(),
//             sender_id: newMessage.sender_id.toString(),
//             message: newMessage.message,
//             created_at: newMessage.created_at,
//             is_read: newMessage.is_read
//         }
//     };
// };

// exports.GetMessageHistory = async (login_user_id, selected_user_id) => {
//   console.log("login_user_id:", login_user_id);
//   console.log("selected_user_id:", selected_user_id);

//   // 1. Find conversation between both users
//   const conversation = await Conversation.findOne({
//     members: {
//       $all: [login_user_id, selected_user_id],
//     },
//   });

//   if (!conversation) {
//     return {
//       conversation_id: null,
//       messages: [],
//     };
//   }

//   // 2. Mark all received messages as read as receiver opens the chat
//   await Message.updateMany(
//     {
//       conversation_id: conversation._id,
//       sender_id: { $ne: login_user_id },
//       is_read: false,
//     },
//     {
//       $set: {
//         is_read: true,
//       },
//     },
//   );

//   // 3. Get all messages
//   const messages = await Message.find({
//     conversation_id: conversation._id,
//   }).sort({
//     created_at: 1,
//   });

//   // 4. Get sender details
//   const result = [];

//   for (const message of messages) {
//     const user = await User.findById(message.sender_id).select("name");

//     result.push({
//       id: message.id,
//       message: message.message,
//       sender_id: message.sender_id.toString(),
//       is_read: message.is_read,
//       name: user ? user.name : "",
//       created_at: message.created_at,
//     });
//   }

//   return {
//     conversation_id: conversation.id,
//     messages: result,
//   };
// };

// exports.ExistingUsersList = async (login_user_id) => {

//     // 1. Get conversations of logged-in user
//     const conversations = await Conversation.find({
//         members: login_user_id
//     });

//     const result = [];

//     // 2. Process each conversation
//     for (const conversation of conversations) {

//         // Find the other user's ID
//         const otherUserId = conversation.members.find(
//             id => id.toString() !== login_user_id.toString()
//         );

//         // Get other user's details
//         const user = await User.findById(otherUserId)
//             .select("name email");

//         if (!user) {
//             continue;
//         }

//         // Get latest message
//         const lastMessage = await Message.findOne({
//             conversation_id: conversation._id
//         }).sort({
//             created_at: -1
//         });

//         // Get unread message count
//         const unreadCount = await Message.countDocuments({
//             conversation_id: conversation._id,
//             sender_id: { $ne: login_user_id },
//             is_read: false
//         });

//         result.push({
//             conversation_id: conversation._id.toString(),
//             user_id: user._id.toString(),
//             name: user.name,
//             email: user.email,
//             last_message: lastMessage
//                 ? lastMessage.message
//                 : "",
//             last_message_time: lastMessage
//                 ? lastMessage.created_at
//                 : null,
//             unread_count: unreadCount
//         });
//     }

//     // 3. Sort by latest message
//     result.sort((a, b) => {
//         if (!a.last_message_time) return 1;
//         if (!b.last_message_time) return -1;

//         return new Date(b.last_message_time) -
//                new Date(a.last_message_time);
//     });

//     return result;
// };

exports.SendMessages = async ({
    type,
    conversation_id,
    login_user_id,
    receiver_id,
    message
}) => {

    let conversation;


    // PRIVATE CHAT


    if (type === "private") {

        // If conversation_id is already available
        if (conversation_id) {

            conversation = await Conversation.findOne({
                _id: conversation_id,
                type: "private"
            });

            if (!conversation) {
                throw new Error("Private conversation not found");
            }

            // Check logged-in user is a member
            const member = await ConversationMember.findOne({
                conversation_id: conversation_id,
                user_id: login_user_id
            });

            if (!member) {
                throw new Error(
                    "You are not a member of this conversation"
                );
            }

        }

        // If conversation_id is not available
        // find/create private conversation
        else {

            if (!receiver_id) {
                throw new Error("Receiver ID is required");
            }

            // Find all conversations of logged-in user
            const myConversations =
                await ConversationMember.find({
                    user_id: login_user_id
                });


            // Check whether private conversation
            // with receiver already exists
            for (const member of myConversations) {

                const existingConversation =
                    await Conversation.findOne({
                        _id: member.conversation_id,
                        type: "private"
                    });

                if (!existingConversation) {
                    continue;
                }


                // Check whether receiver is also
                // a member of this conversation
                const receiver =
                    await ConversationMember.findOne({
                        conversation_id:
                            existingConversation._id,

                        user_id: receiver_id
                    });


                if (receiver) {

                    conversation = existingConversation;

                    break;
                }
            }


            // No private conversation found
            if (!conversation) {

                conversation = await Conversation.create({
                    type: "private",
                    created_by: login_user_id
                });


                // Add logged-in user
                await ConversationMember.create({
                    conversation_id: conversation._id,
                    user_id: login_user_id,
                    role: "member"
                });


                // Add receiver
                await ConversationMember.create({
                    conversation_id: conversation._id,
                    user_id: receiver_id,
                    role: "member"
                });
            }
        }
    }


    // GROUP CHAT
  

    else if (type === "group") {

        // Group should already exist
        if (!conversation_id) {
            throw new Error(
                "Conversation ID is required for group chat"
            );
        }


        // Find group
        conversation = await Conversation.findOne({
            _id: conversation_id,
            type: "group"
        });

        if (!conversation) {
            throw new Error("Group conversation not found");
        }


        // Check logged-in user is a member
        const member = await ConversationMember.findOne({
            conversation_id: conversation_id,
            user_id: login_user_id
        });

        if (!member) {
            throw new Error(
                "You are not a member of this group"
            );
        }
    }

    else {

        throw new Error("Invalid conversation type");
    }

    // SAVE MESSAGE


    const newMessage = await Message.create({
        conversation_id: conversation._id,
        sender_id: login_user_id,
        message: message
    });



    // RETURN RESPONSE
 

    return {

        conversation_id:
            conversation._id.toString(),

        type:
            conversation.type,

        group_name:
            conversation.group_name || null,

        new_message: {

            id:
                newMessage._id.toString(),

            conversation_id:
                newMessage.conversation_id.toString(),

            sender_id:
                newMessage.sender_id.toString(),

            message:
                newMessage.message,

            created_at:
                newMessage.created_at,

            is_read:
                newMessage.is_read
        }
    };
};

exports.GetMessageHistory = async (
    login_user_id,
    conversation_id
) => {

    // 1. FIND CONVERSATION


    const conversation =
        await Conversation.findById(
            conversation_id
        );

    if (!conversation) {
        throw new Error(
            "Conversation not found"
        );
    }


    // 2. CHECK USER IS MEMBER
  

    const currentMember =
        await ConversationMember.findOne({
            conversation_id: conversation_id,
            user_id: login_user_id
        });

    if (!currentMember) {
        throw new Error(
            "You are not a member of this conversation"
        );
    }


    // 3. GET ALL MEMBERS


    const conversationMembers =
        await ConversationMember.find({
            conversation_id: conversation_id
        });

    const member_ids =
        conversationMembers.map(
            member => member.user_id.toString()
        );


    // 4. MARK MESSAGES AS READ

    await Message.updateMany(
        {
            conversation_id: conversation_id,

            // Don't mark your own messages
            // as read
            sender_id: {
                $ne: login_user_id
            },

            is_read: false
        },
        {
            $set: {
                is_read: true
            }
        }
    );


    // 5. GET MESSAGES

    const messages =
        await Message.find({
            conversation_id: conversation_id
        })
        .sort({
            created_at: 1
        });


    // 6. GET SENDER DETAILS

    const result = [];

    for (const message of messages) {

        const user =
            await User.findById(
                message.sender_id
            ).select("name");


        result.push({

            id:
                message._id.toString(),

            message:
                message.message,

            sender_id:
                message.sender_id.toString(),

            is_read:
                message.is_read,

            name:
                user ? user.name : "",

            created_at:
                message.created_at
        });
    }


    return {

        conversation_id:
            conversation_id.toString(),

        member_ids,

        messages: result
    };
};

exports.ExistingUsersList = async (
    login_user_id,
    type
) => {

    const conversations = await Conversation.find({
        type: type
    });

    const result = [];

    for (const conversation of conversations) {

        const member = await ConversationMember.findOne({
            conversation_id: conversation._id,
            user_id: login_user_id
        });

        // Logged-in user is not part of this conversation
        if (!member) {
            continue;
        }

        // Get latest message
        const lastMessage = await Message.findOne({
            conversation_id: conversation._id
        }).sort({ 
            created_at: -1  //means descending order. latest/newest messages first.
        });

        const unreadCount = await Message.countDocuments({
            conversation_id: conversation._id,
            sender_id: { $ne: login_user_id },
            is_read: false
        });

        // PRIVATE
        if (type === "private") {

            const otherMember =
                await ConversationMember.findOne({
                    conversation_id: conversation._id,
                    user_id: { $ne: login_user_id }
                });

            if (!otherMember) {
                continue;
            }

            const user = await User.findById(
                otherMember.user_id
            ).select("name email");

            if (!user) {
                continue;
            }

            result.push({
                conversation_id: conversation._id.toString(),
                type: "private",
                user_id: user._id.toString(),
                name: user.name,
                email: user.email,
                last_message: lastMessage
                    ? lastMessage.message
                    : "",
                last_message_time: lastMessage
                    ? lastMessage.created_at
                    : null,
                unread_count: unreadCount
            });
        }

        // GROUP
        else if (type === "group") {

            result.push({
                conversation_id: conversation._id.toString(),
                type: "group",
                group_name: conversation.group_name,
                group_image: conversation.group_image || null,
                last_message: lastMessage
                    ? lastMessage.message
                    : "",
                last_message_time: lastMessage
                    ? lastMessage.created_at
                    : null,
                unread_count: unreadCount
            });
        }
    }

    // Sort latest first
    //.sort() runs, JavaScript compares two items at a time.
    result.sort((a, b) => {

        if (!a.last_message_time) return 1;
        if (!b.last_message_time) return -1;

        return new Date(b.last_message_time) -
               new Date(a.last_message_time);
    });

    return result;
};

exports.CreateGroup = async ({
  group_name,
  members,
  created_by
}) => {
  try {

    // 1. Create conversation
    const conversation = await Conversation.create({
      type: "group",
      group_name: group_name,
      created_by: created_by
    });

    const conversationId = conversation._id;

    // 2. Prepare members
    const conversationMembers = [
      {
        conversation_id: conversationId,
        user_id: created_by,
        role: "admin"
      },

      ...members.map((user_id) => ({
        conversation_id: conversationId,
        user_id: user_id,
        role: "member"
      }))
    ];

    // 3. Insert members
    await ConversationMember.insertMany(
      conversationMembers
    );

    return {
      conversation_id: conversationId,
      group_name: group_name,
      type: "group",
      members: conversationMembers
    };

  } catch (error) {
    throw error;
  }
};

exports.AddGroupMembers = async ({
  conversation_id,
  members,
  user_id,
}) => {
  try {
    // 1. Check whether conversation exists
    const conversation = await Conversation.findById(conversation_id);

    if (!conversation) {
      throw new Error("Group not found");
    }

    // 2. Make sure it is actually a group
    if (conversation.type !== "group") {
      throw new Error("This conversation is not a group");
    }

    // 3. Check whether requester is a member/admin
    const currentMember = await ConversationMember.findOne({
      conversation_id,
      user_id,
    });

    if (!currentMember) {
      throw new Error("You are not a member of this group");
    }

    // 4. only admin can add members
    if (currentMember.role !== "admin") {
      throw new Error("Only admin can add members");
    }

    // 5. Get existing members
    const existingMembers = await ConversationMember.find({
      conversation_id,
    }).select("user_id");

    const existingUserIds = existingMembers.map((member) =>
      member.user_id.toString()
    );

    // 6. Remove users who are already members
    const newMembers = members.filter(
      (memberId) => !existingUserIds.includes(memberId.toString())
    );

    if (newMembers.length === 0) {
      throw new Error("All selected users are already members");
    }

    // 7. Prepare new members
    const conversationMembers = newMembers.map((memberId) => ({
      conversation_id,
      user_id: memberId,
      role: "member",
    }));

    // 8. Insert new members
    await ConversationMember.insertMany(conversationMembers);

    return {
      conversation_id,
      added_members: conversationMembers,
    };

  } catch (error) {
    throw error;
  }
};

exports.LeaveGroup = async ({
  conversation_id,
  user_id,
}) => {
  try {
    // 1. Check group
    const conversation = await Conversation.findById(conversation_id);

    if (!conversation) {
      throw new Error("Group not found");
    }

    if (conversation.type !== "group") {
      throw new Error("This conversation is not a group");
    }

    // 2. Check whether user is a member
    const member = await ConversationMember.findOne({
      conversation_id,
      user_id,
    });

    if (!member) {
      throw new Error("You are not a member of this group");
    }

    // 3. Handle admin leaving
    if (member.role === "admin") {
      // Find another member to make admin
      const nextAdmin = await ConversationMember.findOne({
        conversation_id,
        user_id: { $ne: user_id },
      }).sort({ createdAt: 1 });  // firstly added member of group

      // If nobody else is in the group
      if (!nextAdmin) {
        // Delete the group
        await Conversation.deleteOne({
          _id: conversation_id,
        });

        return {
          conversation_id,
          group_deleted: true,
        };
      }

      // Make another member admin
      nextAdmin.role = "admin";
      await nextAdmin.save();
    }

    // 4. Remove current user
    await ConversationMember.deleteOne({
      conversation_id,
      user_id,
    });

    return {
      conversation_id,
      user_id,
      group_deleted: false,
    };

  } catch (error) {
    throw error;
  }
};

exports.GetGroupInfo = async (
    conversation_id,
    login_user_id
) => {

    // 1. Find group
    const conversation = await Conversation.findOne({
        _id: conversation_id,
        type: "group"
    });

    if (!conversation) {
        throw new Error("Group not found");
    }

    // 2. Check logged-in user is a group member
    const currentMember = await ConversationMember.findOne({
        conversation_id: conversation_id,
        user_id: login_user_id
    });

    if (!currentMember) {
        throw new Error(
            "You are not a member of this group"
        );
    }

    // 3. Get all group members
    const members = await ConversationMember.find({
        conversation_id: conversation_id
    });

    const memberList = [];

    for (const member of members) {

        const user = await User.findById(
            member.user_id
        ).select("name email");

        if (!user) {
            continue;
        }

        memberList.push({
            user_id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: member.role,
            joined_at: member.joined_at
        });
    }

    // 4. Return group information
    return {
        conversation_id: conversation._id.toString(),
        type: conversation.type,
        group_name: conversation.group_name,
        created_by: conversation.created_by
            ? conversation.created_by.toString()
            : null,
        created_at: conversation.created_at,
        members: memberList
    };
};