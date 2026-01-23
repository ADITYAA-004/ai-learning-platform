const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini AI client
let geminiClient = null;

function initializeGemini() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY not configured in environment variables');
  }
  
  if (!geminiClient) {
    geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  
  return geminiClient;
}

/**
 * Generate a tutor reply using Google Gemini AI with model fallback
 * @param {string} prompt - The user's question or prompt
 * @param {string} context - Additional context (course materials, progress, etc.)
 * @returns {Promise<{reply: string, modelUsed: string}>} - The AI-generated response and model used
 */
async function generateTutorReply(prompt, context = '') {
  const genAI = initializeGemini();
  
  // List of models to try in order of preference
  const models = [
    'gemini-1.5-flash',
    'gemini-1.5-pro',
    'gemini-2.0-flash-exp'
  ];
  
  let lastError = null;
  
  for (const modelName of models) {
    try {
      console.log(`🤖 Trying model: ${modelName}`);
      
      const model = genAI.getGenerativeModel({ model: modelName });
      
      // Combine context and prompt
      const fullPrompt = context ? `${context}\n\nStudent Question: ${prompt}` : prompt;
      
      // Generate content with safety settings
      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: fullPrompt }] }],
        generationConfig: {
          temperature: 0.2,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 800,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH", 
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      });

      const response = result.response;
      const text = response.text();
      
      console.log(`✅ Model ${modelName} worked successfully`);
      
      return {
        reply: text || 'I apologize, but I could not generate a response at this time.',
        modelUsed: modelName
      };
      
    } catch (error) {
      console.log(`❌ Model ${modelName} failed:`, error.message);
      lastError = error;
      
      // If it's a model not found error, try next model
      if (error.message.includes('not found') || error.message.includes('not supported')) {
        continue;
      }
      
      // If it's an API key error, don't try other models
      if (error.message.includes('API_KEY') || error.message.includes('invalid')) {
        throw error;
      }
      
      // For other errors, try next model
      continue;
    }
  }
  
  // If all models failed, throw the last error
  throw lastError || new Error('All Gemini models failed');
}

/**
 * Generate a comprehensive tutor response with student context
 * @param {Object} params - Parameters including user, course, progress, question
 * @returns {Promise<Object>} - Structured response with answer, recommendation, confidence, modelUsed
 */
async function generateTutorResponse({ user, course, progress, question }) {
  try {
    // Build context from student and course information
    const studentContext = `Student: ${user?.name || 'Student'} (${user?.email || 'unknown'}). Progress: ${progress?.percentComplete || 0}%. Completed videos: ${((progress && progress.completedVideos) || []).join(', ') || 'none'}. Completed PDFs: ${((progress && progress.completedPDFs) || []).join(', ') || 'none'}.`;
    
    const courseContext = `Course: ${course?.title || 'Unknown Course'}\nDescription: ${course?.description || 'No description available'}\nLevel: ${course?.level || 'Unknown'}\nCategory: ${course?.category || 'Unknown'}`;
    
    const fullContext = `${studentContext}\n\n${courseContext}`;
    
    // Generate response using Gemini
    const result = await generateTutorReply(question, fullContext);
    
    // Try to extract structured information from response
    let answer = result.reply;
    let recommendation = `Continue studying ${course?.title || 'this course'}`;
    let confidence = 75;
    
    // Try to parse JSON-like responses
    try {
      // Look for JSON patterns in response
      const jsonMatch = result.reply.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        answer = parsed.answer || parsed.response || answer;
        recommendation = parsed.recommendation || parsed.next || recommendation;
        confidence = parsed.confidence || parsed.conf || confidence;
      }
    } catch (e) {
      // If parsing fails, use raw response as answer
      answer = result.reply;
    }
    
    return {
      answer: answer || 'I apologize, but I could not generate a proper response.',
      recommendation: recommendation || 'Continue studying course materials.',
      confidence: Math.min(Math.max(confidence, 0), 100),
      modelUsed: result.modelUsed
    };
    
  } catch (error) {
    console.error('Tutor Response Generation Error:', error.message || error);
    
    // Return a fallback response
    return {
      answer: 'I apologize, but I encountered an error while generating a response. Please try again.',
      recommendation: 'Continue reviewing your course materials.',
      confidence: 50,
      modelUsed: 'none'
    };
  }
}

module.exports = {
  generateTutorReply,
  generateTutorResponse
};
