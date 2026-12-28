
const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const User   = require('../models/user');

const signup = async (req, res, next) => {
    try {
            const { name, email, password } = req.body;

            if (!name || !email || !password) 
                {
                        const err = new Error('Name, Email and password are required');
                        err.statusCode = 400;
                        return next(err);
                }
            
            // Is the email already used?
            const existing = await User.findOne({ email });
    
            if (existing) {
                const err = new Error('Email already registered');
                err.statusCode = 400;
                return next(err);
            }

            // Hash the password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Create the user with the HASH
            const user = await User.create({
                                name,
                                email,
                                password: hashedPassword   
                            });
            
            // Reply WITHOUT the password
            res.status(201).json({ success: true, message: 'Account created successfully',
                                data: {
                                        id: user._id,
                                        name: user.name,
                                        email: user.email,
                                        role: user.role
                                        }});
        } 
        catch (err) 
        { 
            next(err); 
        }

}



const login = async (req, res, next) => {
        try {
                const { email, password } = req.body;
               
                if (!email || !password) {
                        const err = new Error('Email and password are required');
                        err.statusCode = 400;
                        return next(err);
                    }

                const user = await User.findOne({ email }).select('+password');
                if (!user)
                     {
                        const err = new Error('Invalid email or password');
                        err.statusCode = 401;
                        return next(err);
                    }

                // Compare with the stored hash
                const isMatch = await bcrypt.compare(password, user.password);

                if(!isMatch) 
                {
                    const err = new Error('Invalid email or password');
                    err.statusCode = 401;
                    return next(err);
                }

                // Sign a JWT
                const token = jwt.sign(
                    { id: user._id, role: user.role },
                    process.env.JWT_SECRET,
                    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
                    );
       
                // Reply with the token
                res.status(200).json({ success: true, message: 'Login successful', token, data: { id: user._id, name: user.name, role: user.role }
                });
            }
        catch (err) 
        { 
            next(err); 
        }
}

module.exports = { signup, login };