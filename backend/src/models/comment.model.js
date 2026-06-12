import mongoose from "mongoose";

const commentSchema= new mongoose.Schema({
    content:{
        type:String,
        required:[true,"Please enter your comment"],
        trim:true
    },
    author:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    post:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Post"
    }

},{timestamps:true})


const comment = mongoose.model("Comment",commentSchema)
export default comment;