import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const userSchema= new mongoose.Schema({
  name:{
    type:String,
    required:[true,"Please enter your name"],
    lowercase:true,
    trim:true
  },
  email:{
    type:String,
    required:[true,"Please enter your email"],
    lowercase:true,
    trim:true,
    unique:true
  },
  password:{
    type:String,
    required:[true,"Please enter your password"],
    minlength:[6,"Password must be at least 6 characters long"],
    trim:true
  },
  userImage:{
    type:String,
  },
  refreshToken:{
    type:String,
  }

},{timestamps:true})


userSchema.pre("save",async function(){
  if(!this.isModified("password")){
    return;
  }
  this.password= await bcrypt.hash(this.password,10)
})

userSchema.methods.verifyPassword=function(password) {
  return bcrypt.compare(password,this.password)
}

userSchema.methods.generateAccessToken=function() {
  return jwt.sign(
    {id:this._id},
    process.env.ACCESS_TOKEN_SECRET,
    {expiresIn:process.env.ACCESS_TOKEN_EXPIRES_IN}
  )
}

userSchema.methods.generateRefreshToken=function() {
  return jwt.sign(
    {id:this._id,username:this.name},
    process.env.REFRESH_TOKEN_SECRET,
    {expiresIn:process.env.REFRESH_TOKEN_EXPIRES_IN}
  )
}

const user = mongoose.model("User",userSchema)
export default user;

