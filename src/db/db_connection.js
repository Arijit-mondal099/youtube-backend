import mongoose from "mongoose";

const dbConnection = async () => {
    try {
        const connectionInstance = await mongoose.connect(
            `${process.env.MONGODB_URI}/${process.env.DB_NAME}`
        );
        console.log(
            `DB connected !! DB HOST: ${connectionInstance.connection.host}`
        );
    } catch (error) {
        console.log("DB connection error !!", error);
        process.exit(1);
    }
};

export default dbConnection;
