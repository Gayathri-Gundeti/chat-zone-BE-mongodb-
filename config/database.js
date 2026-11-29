// const { Pool } = require("pg");

// const db = new Pool({
//   host: process.env.DB_HOST,
//   user: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_NAME,
//   port: process.env.DB_PORT || 5432,
//   ssl: {
//     rejectUnauthorized: false, // for render db
//   },
// });

// module.exports = db;

// const mongoose = require("mongoose");

// const connectDB = async () => {
//     try {
//         await mongoose.connect(process.env.MONGODB_URI);

//         console.log("MongoDB Connected Successfully");
        
//     } catch (error) {
//         console.error("MongoDB Connection Failed:", error);
//         process.exit(1);
//     }
// };

// module.exports = connectDB;

const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        let uri = process.env.MONGODB_URI;
        console.log("Connecting with URI:", process.env.MONGODB_URI);

        // Remove any existing retryWrites parameter from the URI string
        uri = uri.replace(/[\?&]retryWrites=(true|false)/gi, "");

        // Append retryWrites=false cleanly
        const separator = uri.includes("?") ? "&" : "?";
        uri = `${uri}${separator}retryWrites=false`;

        await mongoose.connect(uri);

        console.log("MongoDB Connected Successfully");
    } catch (error) {
        console.error("MongoDB Connection Failed:", error);
        process.exit(1);
    }
};

module.exports = connectDB;