const db = require("../config/database");
const User = require("../models/User");

exports.SignIn = async (email) => {
  const result = await User.findOne({ email });
  return result;
};

exports.SignUp = async (data) => {
  const { name, email, password, bio } = data;
  await User.create({
    name,
    email,
    password,
    bio,
  });
};

// User.findById(userId)       // correct
// User.findById({ userId })   // wrong
// User.findOne({ _id: userId }) //correct

exports.Getprofile = async (userId) => {
  // Mongoose automatically includes _id
  const result = await User.findById(userId).select(
    "name email bio created_at",
  );
  if (!result) {
    return null;
  }

  return {
    id: result.id,
    name: result.name,
    email: result.email,
    bio: result.bio,
    created_at: result.created_at,
  };
};

exports.UpdateProfile = async (data) => {
  const { userID, name, email, bio } = data;
  const result = await User.updateOne(
    { _id: userID },
    {
      $set: {
        name,
        email,
        bio,
      },
    },
  );
  return result.matchedCount;
};

// exports.GetAllUsers = async (userId) => {
//   // _id is not equal to the logged-in user's ID.
//   const result = await find({ _id: { $ne: userId } }).select(
//     "name email bio created_at",
//   );
//   return result;
// };
exports.GetAllUsers = async (userID) => {
  const result = await User.find({
    _id: { $ne: userID },
  }).select("name email bio created_at");

  return result.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    bio: user.bio,
    created_at: user.created_at,
  }));
};
