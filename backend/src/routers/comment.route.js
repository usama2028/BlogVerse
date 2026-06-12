import {Router} from "express"
import { createComment,getAllComments,deleteComment,updateComment } from "../controllers/comment.controller.js"
import VerifyJwt from "../middlewares/auth.middleware.js"

const router =Router()

router.route("/:postId").post(VerifyJwt,createComment).get(getAllComments)
router.route("/:commentId").delete(VerifyJwt,deleteComment).put(VerifyJwt,updateComment)

export default router