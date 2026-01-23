const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const { generateTutorResponse } = require('../services/geminiService');
const aiController = require('../controllers/aiController');

// POST /api/ai/tutor - Main Gemini AI tutor endpoint
router.post('/tutor', protect, async (req, res) => {
  try {
    const user = req.user;
    
    // Only students can use the AI tutor
    if (user.role !== 'student') {
      return res.status(403).json({ 
        success: false, 
        message: 'Only students can use the AI tutor' 
      });
    }

    const { message } = req.body || {};
    
    // Validate input
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Message is required and must be a non-empty string'
      });
    }

    console.log('🤖 Generating Gemini response...');
    console.log('👤 User:', user.email);
    console.log('📝 Message:', message);

    // Generate response using Gemini
    const result = await generateTutorResponse({
      user,
      course: { title: 'Current Course', description: 'Course description', level: 'intermediate', category: 'Programming' },
      progress: { percentComplete: 50, completedVideos: ['video1'], completedPDFs: [] },
      question: message
    });

    console.log('✅ Gemini Response Generated');

    return res.json({
      success: true,
      reply: result.answer,
      recommendation: result.recommendation,
      confidence: result.confidence,
      modelUsed: result.modelUsed,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ AI Tutor Error:', error.message || error);
    
    // Return appropriate error responses
    if (error.message.includes('GEMINI_API_KEY')) {
      return res.status(500).json({
        success: false,
        message: 'Gemini API key not configured'
      });
    } else if (error.message.includes('quota')) {
      return res.status(429).json({
        success: false,
        message: 'API quota exceeded. Please try again later.'
      });
    } else if (error.message.includes('safety')) {
      return res.status(400).json({
        success: false,
        message: 'Content blocked by safety filters. Please rephrase your question.'
      });
    } else {
      return res.status(500).json({
        success: false,
        message: error.message || 'An error occurred while processing your request'
      });
    }
  }
});

// GET /api/test/gemini-public - Public test endpoint for local testing
// DELETE AFTER TESTING - This endpoint bypasses authentication for testing purposes only
router.get('/test/gemini-public', async (req, res) => {
  try {
    console.log('🧪 Testing Gemini API (public)...');
    console.log('🔑 API Key configured:', !!process.env.GEMINI_API_KEY);

    // Test with a simple prompt
    const testPrompt = "Hello! Please respond with a simple greeting and mention you are Gemini.";
    
    const { generateTutorReply } = require('../services/geminiService');
    const response = await generateTutorReply(testPrompt);
    
    console.log('✅ Gemini Response:', response);

    return res.json({
      success: true,
      message: 'Gemini public test completed',
      reply: response.reply,
      modelUsed: response.modelUsed,
      apiConfigured: !!process.env.GEMINI_API_KEY,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Public Gemini test error:', error.message || error);
    
    return res.status(500).json({
      success: false,
      message: error.message || 'Gemini test failed',
      error: error.message || 'Unknown error'
    });
  }
});

// Legacy endpoints - keep for compatibility (now using Gemini instead of OpenAI)
router.post('/ask', protect, aiController.ask);
router.get('/history/:courseId', protect, aiController.history);
router.post('/cache/clear', protect, protect.authorize('instructor'), aiController.clearCache);

module.exports = router;
