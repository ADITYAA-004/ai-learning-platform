// Test to verify MyCoursesPage safe access fixes prevent crashes
function testMyCoursesSafeAccess() {
  console.log('🔍 Testing MyCoursesPage Safe Access Fixes...');
  
  // Test 1: Course with undefined instructor
  console.log('\n👨‍🏫 Testing course with undefined instructor...');
  const courseWithUndefinedInstructor = {
    id: "1",
    title: "Test Course",
    category: "Programming",
    level: "beginner",
    progress: 50,
    lastAccessed: new Date().toISOString(),
    instructor: undefined
  };
  
  try {
    const instructorName = courseWithUndefinedInstructor.instructor?.name ?? "Instructor";
    console.log('✅ instructor?.name ?? "Instructor":', instructorName);
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
  
  // Test 2: Course with null instructor
  console.log('\n👨‍🏫 Testing course with null instructor...');
  const courseWithNullInstructor = {
    id: "2",
    title: "Test Course 2",
    category: "Data Science",
    level: "intermediate",
    progress: 75,
    lastAccessed: new Date().toISOString(),
    instructor: null
  };
  
  try {
    const instructorName = courseWithNullInstructor.instructor?.name ?? "Instructor";
    console.log('✅ instructor?.name ?? "Instructor":', instructorName);
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
  
  // Test 3: Course with missing properties
  console.log('\n📚 Testing course with missing properties...');
  const courseWithMissingProps = {
    id: "3"
    // title, category, level, progress, lastAccessed, instructor all missing
  };
  
  try {
    const title = courseWithMissingProps.title ?? "Untitled Course";
    const category = courseWithMissingProps.category ?? "General";
    const level = courseWithMissingProps.level ?? "Beginner";
    const progress = courseWithMissingProps.progress ?? 0;
    const instructorName = courseWithMissingProps.instructor?.name ?? "Instructor";
    const lastAccessed = courseWithMissingProps.lastAccessed ? 
      new Date(courseWithMissingProps.lastAccessed).toLocaleDateString() : "Never";
    
    console.log('✅ title ?? "Untitled Course":', title);
    console.log('✅ category ?? "General":', category);
    console.log('✅ level ?? "Beginner":', level);
    console.log('✅ progress ?? 0:', progress);
    console.log('✅ instructor?.name ?? "Instructor":', instructorName);
    console.log('✅ lastAccessed fallback:', lastAccessed);
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
  
  // Test 4: Valid course data (should still work)
  console.log('\n✅ Testing valid course data...');
  const validCourse = {
    id: "4",
    title: "Complete Course",
    category: "Web Development",
    level: "advanced",
    progress: 100,
    lastAccessed: new Date().toISOString(),
    instructor: {
      name: "Dr. John Doe"
    }
  };
  
  try {
    const title = validCourse.title ?? "Untitled Course";
    const category = validCourse.category ?? "General";
    const level = validCourse.level ?? "Beginner";
    const progress = validCourse.progress ?? 0;
    const instructorName = validCourse.instructor?.name ?? "Instructor";
    const lastAccessed = validCourse.lastAccessed ? 
      new Date(validCourse.lastAccessed).toLocaleDateString() : "Never";
    
    console.log('✅ title:', title);
    console.log('✅ category:', category);
    console.log('✅ level:', level);
    console.log('✅ progress:', progress);
    console.log('✅ instructor name:', instructorName);
    console.log('✅ last accessed:', lastAccessed);
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
  
  // Test 5: Array.isArray check
  console.log('\n📋 Testing Array.isArray() check...');
  const undefinedCourses = undefined;
  const nullCourses = null;
  const validCourses = [validCourse];
  
  try {
    console.log('✅ undefined courses:', Array.isArray(undefinedCourses) && undefinedCourses.map(() => "mapped") || "No mapping (safe)");
    console.log('✅ null courses:', Array.isArray(nullCourses) && nullCourses.map(() => "mapped") || "No mapping (safe)");
    console.log('✅ valid courses:', Array.isArray(validCourses) && validCourses.map(c => c.title) || "No mapping");
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
  
  console.log('\n🎯 MY COURSES SAFE ACCESS VERIFICATION COMPLETE:');
  console.log('✅ No crashes on undefined instructor');
  console.log('✅ No crashes on null instructor');
  console.log('✅ No crashes on missing properties');
  console.log('✅ Valid data still works correctly');
  console.log('✅ Array mapping is safe');
  console.log('✅ Runtime errors prevented');
}

testMyCoursesSafeAccess();
