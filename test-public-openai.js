// Test the new public OpenAI endpoint
async function testPublicOpenAI() {
  console.log('🔍 Testing Public OpenAI Endpoint...\n');
  
  const API_BASE_URL = 'http://localhost:5000/api';
  
  try {
    // Test the public endpoint
    console.log('🌐 Testing GET /api/test/openai-public');
    const response = await fetch(`${API_BASE_URL}/test/openai-public`);
    
    if (!response.ok) {
      const error = await response.json();
      console.log('❌ Public endpoint failed:', error);
      return;
    }
    
    const data = await response.json();
    console.log('✅ Public endpoint success!');
    console.log('📝 Question:', data.data.question);
    console.log('🤖 Answer:', data.data.answer);
    console.log('🎯 Recommendation:', data.data.recommendation);
    console.log('📊 Confidence:', data.data.confidence);
    console.log('🔑 API Configured:', data.data.apiConfigured);
    console.log('⏰ Timestamp:', data.data.timestamp);
    
    console.log('\n🎯 PUBLIC OPENAI TEST: ✅ WORKING');
    console.log('📋 Endpoint: GET /api/test/openai-public');
    console.log('🔒 Authentication: None (public for testing)');
    console.log('🔑 API Key: Uses process.env.OPENAI_API_KEY');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message || error);
  }
}

testPublicOpenAI();
