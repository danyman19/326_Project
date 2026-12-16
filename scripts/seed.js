import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/userModel.js";
import bcrypt from "bcrypt";

try {
  await mongoose.connect(process.env.MONGODB_URI);

  const email = "admin@gmail.com";
  const password = "supersecret123";

  const find = await User.findOne({ email });
  if (!find) {
    const passwordHash = await bcrypt.hash(password, 10);
    await User.create({ email, passwordHash, role: "admin" });
    console.log("Admin account seeded.");
  } else {
    console.log("admin account already created");
  }
} catch (error) {
  console.log("Seeding failed: ", error);
}

await mongoose.disconnect();
