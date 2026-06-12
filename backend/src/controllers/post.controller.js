import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import AsyncHandler from "../utils/asyncHandler.js";
import Post from "../models/post.model.js";
import Comment from "../models/comment.model.js";
import { StatusCodes } from "http-status-codes";
import uploadTOCloudinary from "../utils/uploadOnCloudinary.js";
import {v2 as cloudinary} from "cloudinary";
import { populate } from "dotenv";



// create a new post

const createPost= AsyncHandler(async(req,res)=>{
    const {title,content,category}=req.body;
    if(!title || !content || !category){
        throw new ApiError(StatusCodes.BAD_REQUEST,"Please enter all fields")
    }
    let image="";
    if (req.file?.path) {
        const imageUrl = await uploadTOCloudinary(req.file.path);
        if(!imageUrl) {
            throw new ApiError(StatusCodes.INTERNAL_SERVER_ERROR,"Failed to upload image to cloudinary. Please try again later.")
        }
        image=imageUrl.secure_url;
    }

    const newPost= await Post.create({
        title,
        content,
        category,
        image,
        author:req.user._id
    })

    return res.status(StatusCodes.CREATED).json(
        new ApiResponse(StatusCodes.CREATED,"post created successfully,",newPost)
    )
})

// update a post

const updatePost = AsyncHandler(async(req,res)=>{
    const {postId} = req.params;
    if(!postId) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"Post id is required")
    }
    const {title,content,category}=req.body;
    
    const post= await Post.findById(postId);

    if (!post) {
        throw new ApiError(StatusCodes.NOT_FOUND,"post not found.")
    }

    if (post.author.toString() !== req.user._id.toString()) {
        throw new ApiError(StatusCodes.FORBIDDEN,"You are not authorized to update the post.")
    }

    let image=post.image;
    if (req.file?.path) {
        // delete previous image from cloudinary if exists
        if (post.image) {
            const pulicId = post.image.split("/").pop().split(".")[0];
            try {
                await cloudinary.uploader.destroy(pulicId);
            } catch (error) {
                console.error("Failed to delete previous image from cloudinary:", error);
            }
        }
        const imageUrl = await uploadTOCloudinary(req.file.path);
        if (!imageUrl) {
            throw new ApiError(StatusCodes.INTERNAL_SERVER_ERROR,"Failed to upload image to cloudinary. Please try again later.")
        }
        image=imageUrl.secure_url;
    }

    const updatedPost =await Post.findByIdAndUpdate(postId,{
        title:title || post.title,
        content:content || post.content,
        category:category || post.category,
        image:image
    },{new:true})

    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,"post updated successfully",updatedPost)
    )
})

const deletePost = AsyncHandler(async(req,res)=>{
    const {postId}=req.params;
    if (!postId) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"post id is required.")
    }
    const post =await Post.findById(postId);

    if (!post) {
        throw new ApiError(StatusCodes.NOT_FOUND,"post not found.")
    }

    if (post.author.toString() !== req.user._id.toString()) {
        throw new ApiError(StatusCodes.FORBIDDEN,"You are not authorized to delete the post.")
    }

    // delete image from cloudinary
    if (post.image){
        const publicId = post.image.split("/").pop().split(".")[0];
        await cloudinary.uploader.destroy(publicId);
    }

    // delete comment associated with the post
    await Comment.deleteMany({post:postId});

    // delete the post
    await Post.deleteOne({_id:postId});

    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,"post deleted successfully")
    )
})

const getPost = AsyncHandler(async(req,res)=>{
    const {postId}=req.params;
    if (!postId) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"post id is required.")
    }

    // populate author and nested comment author
    const post =await Post.findById(postId)
    .populate("author","name userImage")
    .populate({path:"comments", populate:{path:"author", select:"name userImage"}})
    .sort({createdAt:-1});

    if (!post) {
        throw new ApiError(StatusCodes.NOT_FOUND,"post not found.")
    }

    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,"post fetched successfully.",post)
    )
})

// get all posts with pagination search by title content category and sort by new posts and old posts

const getAllPosts = AsyncHandler(async(req,res)=>{
    let {page=1,limit=10,search,sortBy}=req.query;

    page=parseInt(page);
    limit=parseInt(limit);

    const query ={}
    if (search) {
        query.$or=[
            {title:{$regex:search,$options:"i"}},
            {content:{$regex:search,$options:"i"}},
            {category:{$regex:search,$options:"i"}},
        ]
    }
    const sortingOptions = {};
    if (sortBy === "new") {
        sortingOptions.createdAt = -1; // Sort by newest first
    } else{
        sortingOptions.createdAt = 1; // Sort by oldest first
    }
    const posts = await Post.find(query)
        .populate("author","name userImage")
        .sort(sortingOptions)
        .skip((page-1) * limit)
        .limit(limit)
        
    
    
    const totalPosts= await Post.countDocuments(query)

    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,"Posts fetched successfully.",{
            posts,
            totalPosts,
            totalPages:Math.ceil(totalPosts/limit),
            currentPage:page
        })  
    )
})

// get all posts of a user

const getUserPosts = AsyncHandler(async(req,res)=>{
    const {userId} = req.params;
    if (!userId) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"user id is required.")
    }

    const posts= await Post.find({author:userId})
    .populate("author","name userImage")
    .populate({path:"comments", populate:{path:"author", select:"name userImage"}})
    .sort({createdAt:-1});

    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,"Posts fetched successfully.",posts)
    )
})

// get posts by a category

const getCategoryPosts = AsyncHandler(async(req,res)=>{
    const {category} = req.params;
    if (!category) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"category is required.")
    }
    const posts= await Post.find({category:category})
    .populate("author","name userImage")
    .sort({createdAt:-1});

    if (!posts.length) {
        return res.status(StatusCodes.OK).json(
            new ApiResponse(StatusCodes.OK,"No posts found for this category.",{})
        );
    }
    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,"posts with category fetched successfully.",posts)
    )
})
    
// get all posts with comments 

const getPostsWithComments = AsyncHandler(async(req,res)=>{
    const posts= await Post.find().populate("author","name userImage").populate({
        path:"comments",
        populate:{path:"author",select:"name userImage"}
    }).sort({createdAt:-1});
    
    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,"Posts fetched successfully.",posts)
    );
})

// like and unlike a post

const likeUnlikePost = AsyncHandler(async(req,res)=>{
    const {postId}=req.params;
    if(!postId) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"post id is required.")
    }
    const post = await Post.findById(postId);
    if (!post) {
        throw new ApiError(StatusCodes.NOT_FOUND,"post not found.")
    }
    const userId = req.user._id;
    if(post.likes.includes(userId)) {
        //unlike the post
        await Post.findByIdAndUpdate(postId,{$pull:{likes:userId}},{new:true})
        return res.status(StatusCodes.OK).json(
            new ApiResponse(StatusCodes.OK,"post unliked successfully.")
        )
    } else {
        //like the post
        await Post.findByIdAndUpdate(postId,{$push:{likes:userId}},{new:true})
        return res.status(StatusCodes.OK).json(
            new ApiResponse(StatusCodes.OK,"post liked successfully.")
        )
    }
})

// get total likes on a post

const getPostLikes = AsyncHandler(async(req,res)=>{
    const {postId}=req.params;
    if(!postId) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"post id is required.")
    }
    const post = await Post.findById(postId);
    if (!post) {
        throw new ApiError(StatusCodes.NOT_FOUND,"post not found.")
    }
    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,"Total likes fetched successfully.",{ totalLikes: post.likes.length })
    );
})

export{
    createPost,
    updatePost,
    deletePost,
    getPost,
    getAllPosts,
    getUserPosts,
    getCategoryPosts,
    getPostLikes,
    likeUnlikePost,
    getPostsWithComments,
}


