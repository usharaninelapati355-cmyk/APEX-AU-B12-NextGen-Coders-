import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;

    if (!uri || !uri.startsWith("mongodb")) {
      throw new Error("Invalid MongoDB connection URL");
    }

    await mongoose.connect(uri);

    console.log("MongoDB Atlas Connected Successfully");

  } catch (error) {
    console.log("MongoDB Connection Error:", error.message);
  }
};

export default connectDB;