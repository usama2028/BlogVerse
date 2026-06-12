import mongoose from "mongoose";


//  make the post model of blog app
const postSchema= new mongoose.Schema({
    title:{
        type:String,
        required:[true,"Please enter a title"],
        trim:true
    },
    content:{
        type:String, // rich text html
        required:[true,"Please enter your content"],
        trim:true
    },
    image:{
        type:String, //cloudinary url
    },
    category:{
        type:String,
        required:[true,"Please enter a category"],
        trim:true
    },
    comments:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"Comment"
        }
    ],
    author:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    likes:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    }]


},{timestamps:true})

const post= mongoose.model("Post",postSchema)
export default post;
