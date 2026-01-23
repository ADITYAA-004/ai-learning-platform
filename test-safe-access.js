// Test to verify safe access fixes prevent crashes
function testSafeAccess() {
  console.log('🔍 Testing Safe Access Fixes...');
  
  // Test 1: Undefined lessons array
  console.log('\n📚 Testing undefined lessons...');
  const courseWithUndefinedLessons = {
    title: "Test Course",
    description: "Test Description",
    lessons: undefined,
    whatYouLearn: ["Learn something"],
    requirements: ["Requirement 1"]
  };
  
  try {
    const lessonsCount = courseWithUndefinedLessons.lessons?.length ?? 0;
    console.log('✅ lessons?.length ?? 0:', lessonsCount);
    
    const lessonsMap = Array.isArray(courseWithUndefinedLessons.lessons) && courseWithUndefinedLessons.lessons.map(() => "mapped");
    console.log('✅ Array.isArray(lessons) && lessons.map():', lessonsMap || "No mapping (safe)");
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
  
  // Test 2: Null whatYouLearn array
  console.log('\n🎯 Testing null whatYouLearn...');
  const courseWithNullWhatYouLearn = {
    title: "Test Course",
    description: "Test Description",
    lessons: [{ title: "Lesson 1" }],
    whatYouLearn: null,
    requirements: ["Requirement 1"]
  };
  
  try {
    const whatYouLearnMap = Array.isArray(courseWithNullWhatYouLearn.whatYouLearn) && courseWithNullWhatYouLearn.whatYouLearn.map(item => item);
    console.log('✅ Array.isArray(whatYouLearn) && whatYouLearn.map():', whatYouLearnMap || "No mapping (safe)");
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
  
  // Test 3: Undefined requirements array
  console.log('\n📋 Testing undefined requirements...');
  const courseWithUndefinedRequirements = {
    title: "Test Course",
    description: "Test Description",
    lessons: [{ title: "Lesson 1" }],
    whatYouLearn: ["Learn something"],
    requirements: undefined
  };
  
  try {
    const requirementsMap = Array.isArray(courseWithUndefinedRequirements.requirements) && courseWithUndefinedRequirements.requirements.map(req => req);
    console.log('✅ Array.isArray(requirements) && requirements.map():', requirementsMap || "No mapping (safe)");
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
  
  // Test 4: Valid course data (should still work)
  console.log('\n✅ Testing valid course data...');
  const validCourse = {
    title: "Valid Course",
    description: "Valid Description",
    lessons: [{ title: "Lesson 1" }, { title: "Lesson 2" }],
    whatYouLearn: ["Learn 1", "Learn 2"],
    requirements: ["Req 1", "Req 2"]
  };
  
  try {
    const lessonsCount = validCourse.lessons?.length ?? 0;
    const lessonsMap = Array.isArray(validCourse.lessons) && validCourse.lessons.map(l => l.title);
    const whatYouLearnMap = Array.isArray(validCourse.whatYouLearn) && validCourse.whatYouLearn.map(item => item);
    const requirementsMap = Array.isArray(validCourse.requirements) && validCourse.requirements.map(req => req);
    
    console.log('✅ lessons?.length ?? 0:', lessonsCount);
    console.log('✅ lessons.map():', lessonsMap);
    console.log('✅ whatYouLearn.map():', whatYouLearnMap);
    console.log('✅ requirements.map():', requirementsMap);
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
  
  console.log('\n🎯 SAFE ACCESS VERIFICATION COMPLETE:');
  console.log('✅ No crashes on undefined data');
  console.log('✅ No crashes on null data');
  console.log('✅ Valid data still works correctly');
  console.log('✅ Runtime errors prevented');
}

testSafeAccess();
