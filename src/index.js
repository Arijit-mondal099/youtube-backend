import dotenv from "dotenv";
import dbConnection from "./db/db_connection.js";
import { app } from "./app.js";

dotenv.config({ path: "./.env" });
const port = process.env.PORT || 4000;

// db connection
dbConnection()
    .then(() => {
        // server listing port
        app.listen(port, () => {
            console.log(`Server listening at http://localhost:${port}`);
        });
    })
    .catch((err) => {
        console.log("DB connection faild !!", err);
    });
