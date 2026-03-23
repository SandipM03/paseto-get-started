import User from "../modules/user.js";
import generateToken from "../lib/generatekey.js";
import bcrypt from 'bcryptjs'
import user from "../modules/user.js";

export const signup= async(req, res)=>{
     const {username, email,password}= req.body;
      try {
        const userExists = await User.findOne({email})
        if(userExists){
            return res.status(400).json({message:"user exists"})

        }
        
        // Hash password before saving in real scenario (though here it might be handled in User model)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        const createuser= await User.create({username,email,password: hashedPassword});
        await generateToken(res,createuser._id); // fixed variable from user._id to createuser._id
        res.status(201).json({ id: createuser._id, email: createuser.email });
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
      }
};

export const login= async(req,res)=>{
    const {email,password}= req.body;
    try {
        const userExists = await User.findOne({email})
        if(!userExists){
            return res.status(400).json({message:"sign up first"})
        }
        const isPasswordCorrect = await bcrypt.compare(password, userExists.password || "");
        
        if(!isPasswordCorrect){
            return res.status(400).json({message:"Invalid credentials"})
        }
        
        await generateToken(res, userExists._id);
        res.status(200).json({ id: userExists._id, email: userExists.email });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
}

export const logout = (req, res) => {
  res.cookie("token", "", { maxAge: 0 });
  res.status(200).json({ message: "Logged out successfully" });
};

export const getMe = async (req, res) => {
  try {
    // req.user is populated by the authMiddleware decoding the PASETO token
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    res.status(200).json({ user: req.user });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};