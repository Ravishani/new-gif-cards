
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI || process.env.MONGO_URI;

        if (!mongoURI) {
            console.log("Available ENV keys:", Object.keys(process.env).filter(key => key.includes("MONGO")));

            throw new Error("MongoDB URI not found. Check backend/.env");
        }

        await mongoose.connect(mongoURI);

        console.log("MongoDB Connected Successfully");
        console.log("Database Name:", mongoose.connection.name);

    } catch (error) {
        throw error;
    }
};

module.exports = connectDB;
