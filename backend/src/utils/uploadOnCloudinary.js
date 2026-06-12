import dotenv from 'dotenv'
dotenv.config();

import { v2 as cloudinary } from 'cloudinary'
import fs from 'fs';

cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET
});



const uploadTOCloudinary=async(fileLocalPath)=>{
    if(!fileLocalPath){
        return null;
    }
    try {
        const response=await cloudinary.uploader.upload(fileLocalPath, {
            resource_type: "image",
            folder: "auth-system"
        })
        // Delete the local file after successful upload
        if(fs.existsSync(fileLocalPath)){
            fs.unlinkSync(fileLocalPath);
        }
        return response;

    }
    catch (error) {
        console.error("Error uploading to Cloudinary:", error);
        // Delete the local file even on error
        if(fs.existsSync(fileLocalPath)){
            fs.unlinkSync(fileLocalPath);
        }
        return null;
    }
}

export default uploadTOCloudinary;