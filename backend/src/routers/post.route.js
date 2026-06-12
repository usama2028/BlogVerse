import {Router} from "express"
import VerifyJwt from "../middlewares/auth.middleware.js"
import upload from "../middlewares/multer.middleware.js"
import { 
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
} from  "../controllers/post.controller.js"

const router = Router()

// protected routes
router.route("/").get(getAllPosts)
router.route("/with-comments").get(getPostsWithComments)
router.route("/").post(VerifyJwt,upload.single("image"), createPost)

router.route("/:postId").put(VerifyJwt, upload.single("image"), updatePost).delete(VerifyJwt, deletePost)
router.route("/:postId").get(getPost)
router.route("/user/:userId").get(getUserPosts)
router.route("/category/:category").get(getCategoryPosts)
router.route("/likes/:postId").get(getPostLikes)
router.route("/like-unlike/:postId").post(VerifyJwt, likeUnlikePost)
export default router