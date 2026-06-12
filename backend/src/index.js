import dotenv from 'dotenv';
dotenv.config();

import app from "./app.js";
import connectDB from "./database/db.js";

const PORT= process.env.PORT || 5000;

connectDB()
.then(()=>{
    app.listen(PORT,()=>{
        console.log(`Server is running on port ${PORT}`)
    })
})
.catch((error)=>console.error(`Error connecting to the database: ${error.message}`));