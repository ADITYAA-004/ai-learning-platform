async function testAI() {
  try {
    console.log('🔍 Testing AI Tutor System...');
    
    // Login student and instructor
    const studentResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'TestPassword123!'
      })
    });
    
    const studentData = await studentResponse.json();
    const studentToken = studentData.token;
    
    const instructorResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'instructor@example.com',
        password: 'InstructorPass123!'
      })
    });
    
    const instructorData = await instructorResponse.json();
    const instructorToken = instructorData.token;
    
    if (studentData.success && instructorData.success) {
      console.log('✅ Both users logged in');
      
      // Create and enroll in course
      const courseResponse = await fetch('http://localhost:5000/api/courses', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${instructorToken}`
        },
        body: JSON.stringify({
          title: 'Test Course for AI',
          description: 'Course for testing AI functionality.',
          videoUrl: 'https://example.com/video.mp4'
        })
      });
      
      const courseData = await courseResponse.json();
      
      if (courseData.success) {
        console.log('✅ Course created');
        const courseId = courseData.course._id;
        
        // Enroll student
        await fetch(`http://localhost:5000/api/enroll/${courseId}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${studentToken}` }
        });
        
        // Test AI chat
        console.log('Testing AI chat functionality...');
        const aiResponse = await fetch('http://localhost:5000/api/ai/ask', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${studentToken}`
          },
          body: JSON.stringify({
            courseId,
            question: 'What is this course about?'
          })
        });
        
        const aiData = await aiResponse.json();
        
        if (aiData.success) {
          console.log('✅ AI chat responded successfully');
          console.log('AI Response:', aiData.answer);
          
          // Test chat history
          console.log('Testing chat history...');
          const historyResponse = await fetch(`http://localhost:5000/api/ai/history/${courseId}`, {
            headers: { Authorization: `Bearer ${studentToken}` }
          });
          
          const historyData = await historyResponse.json();
          
          if (historyData.success) {
            console.log('✅ Chat history retrieved successfully');
            console.log('Chat History:', historyData.messages);
          } else {
            console.log('❌ Chat history retrieval failed:', historyData.message);
          }
        } else {
          console.log('❌ AI chat failed:', aiData.message);
        }
        
        // Test instructor cannot use AI
        console.log('Testing instructor AI restrictions...');
        const instructorAIResponse = await fetch('http://localhost:5000/api/ai/ask', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${instructorToken}`
          },
          body: JSON.stringify({
            courseId,
            question: 'Test question'
          })
        });
        
        const instructorAIData = await instructorAIResponse.json();
        
        if (!instructorAIData.success && instructorAIResponse.status === 403) {
          console.log('✅ Instructors properly restricted from AI');
        } else {
          console.log('❌ Instructors can use AI (security issue)');
        }
      } else {
        console.log('❌ Course creation failed:', courseData.message);
      }
    } else {
      console.log('❌ User login failed');
    }
    
  } catch (error) {
    console.error('❌ AI test error:', error.message);
  }
}

testAI();
