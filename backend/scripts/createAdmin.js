
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const email = "admin@gmail.com";
        const password = "Admin@123";

        let admin = await User.findOne({ email }).select("+password");

        if (admin) {
            admin.name = "Admin";
            admin.password = password;
            admin.role = "admin";
            admin.status = 1;

            await admin.save();

            console.log("Admin account updated successfully.");
        } else {
            admin = await User.create({
                name: "Admin",
                email,
                password,
                role: "admin",
                status: 1
            });

            console.log("Admin account created successfully.");
        }

        const passwordMatch = await admin.comparePassword(password);

        console.log("Email:", admin.email);
        console.log("Role:", admin.role);
        console.log("Status:", admin.status);
        console.log("Password Verified:", passwordMatch);

    } catch (error) {
        console.error("Admin Error:", error);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
