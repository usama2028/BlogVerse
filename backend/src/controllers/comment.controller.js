import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import AsyncHandler from "../utils/asyncHandler.js";
import Comment from "../models/comment.model.js";
import { StatusCodes } from "http-status-codes";
import Post from "../models/post.model.js";

// create  a new comment

const createComment = AsyncHandler(async(req,res)=>{
    const {content} = req.body;
    const postId = req.params.postId;
    
    if(!content || content.trim()===""){
        throw new ApiError(StatusCodes.BAD_REQUEST,"Comment content is required")
    }
    
    const post = await Post.findById(postId);
    if(!post){
        throw new ApiError(StatusCodes.NOT_FOUND,"Post not found")
    }
    const comment = await Comment.create({
        content,
        author:req.user._id,
        post:postId
    })
    
    // Add comment to post's comments array
    await Post.findByIdAndUpdate(postId,{$push:{comments:comment._id}},{new:true})

    const populatedComment = await Comment.findById(comment._id)
        .populate("author", "name userImage");
    
    res.status(StatusCodes.CREATED).json(new ApiResponse(StatusCodes.CREATED,"Comment created successfully",populatedComment))
})

// get all comments for a post 

const getAllComments = AsyncHandler(async(req,res)=>{
    const postId = req.params.postId;
    const post = await Post.findById(postId);
    if(!post) {
        throw new ApiError(StatusCodes.NOT_FOUND,"post not found.")
    }
    const comments = await Comment.find({post:postId}).populate("post","title content category image").populate("author","name userImage").sort({createdAt:-1});
    res.status(StatusCodes.OK).json(new ApiResponse(StatusCodes.OK,"Comments retrieved successfully",comments))
})

// update a comment 

const updateComment = AsyncHandler(async(req,res)=>{
    const {commentId}=req.params;
    if(!commentId) {
        throw new ApiError(StatusCodes.bad_REQUEST,"Comment id is required.")
    }
    const {content}=req.body;
    if(!content || content.trim()===""){
        throw new ApiError(StatusCodes.BAD_REQUEST,"comment content in required.")
    }
    const comment = await Comment.findById(commentId);
    if(!comment){
        throw new ApiError(StatusCodes.NOT_FOUND,"comment not found.")
    }
    if(comment.author.toString() !== req.user._id.toString()){
        throw new ApiError(StatusCodes.FORBIDDEN,"You are not authorized to update this comment")
    }
    comment.content=content;
    await comment.save();

    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,"comment updated successfully.",comment)
    )
})

// delete a comment

const deleteComment = AsyncHandler(async(req,res)=>{
    const commentId = req.params.commentId;
    const comment = await Comment.findById(commentId);
    if(!comment){
        throw new ApiError(StatusCodes.NOT_FOUND,"Comment not found")
    }
    if(comment.author.toString() !== req.user._id.toString()){
        throw new ApiError(StatusCodes.FORBIDDEN,"You are not authorized to delete this comment")
    }
    
    // Remove comment from post's comments array
    await Post.findByIdAndUpdate(comment.post,{$pull:{comments:commentId}},{new:true})
    
    // Delete the comment
    await Comment.findByIdAndDelete(commentId);
    res.status(StatusCodes.OK).json(new ApiResponse(StatusCodes.OK,"Comment deleted successfully",{}))
})

export {createComment,getAllComments,deleteComment,updateComment}

