const jwt = require('jsonwebtoken');
const User = require("../models/user");


const protect = async (req, res, next) => {
  try {
    console.log('🔐 Auth Middleware: Checking request to:', req.path);
    console.log('🔐 Auth Headers:', req.headers.authorization);
    
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
      console.log('🔐 Token extracted successfully');
    }

    if (!token) {
      console.log('🔐 No token found in headers');
      return res.status(401).json({ 
        success: false,
        message: 'Not authorized, no token' 
      });
    }

    console.log('🔐 Verifying token...');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('🔐 Token decoded, user ID:', decoded.id);
    console.log('🔐 Token decoded, user role:', decoded.role);
    console.log('🔐 Token decoded, full payload:', JSON.stringify(decoded, null, 2));
    
    req.user = await User.findById(decoded.id).select('-password');
    console.log('🔐 User found:', req.user ? 'YES' : 'NO');
    if (req.user) {
      console.log('🔐 User role from DB:', req.user.role);
      console.log('🔐 User email from DB:', req.user.email);
    }

    if (!req.user) {
      return res.status(401).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    console.log('🔐 Authentication successful for user:', req.user.email);
    next();
  } catch (error) {
    console.error('🔐 Auth Middleware Error:', error);
    return res.status(401).json({ 
      success: false,
      message: 'Not authorized, token failed' 
    });
  }
};

module.exports = protect;

// Attach authorize helper so existing `require('../middleware/authMiddleware')` still works
// Usage: protect.authorize('instructor') or protect.authorize('student')
protect.authorize = (requiredRole) => {
  return (req, res, next) => {
    try {
      const routeInfo = `${req.method} ${req.originalUrl}`;
      const userEmail = req.user ? req.user.email : 'NONE';
      const userRole = req.user ? req.user.role : 'NONE';
      
      console.log('🔒 Authorization Check:');
      console.log('   Route:', routeInfo);
      console.log('   Required Role:', requiredRole);
      console.log('   User Email:', userEmail);
      console.log('   User Role:', userRole);
      
      if (!req.user) {
        console.log(`❌ [${routeInfo}] Authorization failed: No user in request`);
        return res.status(401).json({ 
          success: false, 
          message: 'Not authorized - no user found',
          code: 'AUTH_NO_USER'
        });
      }

      if (req.user.role !== requiredRole) {
        console.log(`❌ [${routeInfo}] User "${userEmail}" (role: ${userRole}) denied - required: ${requiredRole}`);
        return res.status(403).json({ 
          success: false, 
          message: `Access denied. Required role: ${requiredRole}, your role: ${userRole}`,
          code: 'AUTH_INSUFFICIENT_ROLE',
          required: requiredRole,
          actual: userRole
        });
      }

      console.log(`✅ [${routeInfo}] ${userEmail} (${userRole}) authorized`);
      next();
    } catch (error) {
      console.error('🔒 Authorize Middleware Error:', error.message);
      return res.status(500).json({ 
        success: false, 
        message: 'Authorization check failed',
        code: 'AUTH_ERROR'
      });
    }
  };
};
