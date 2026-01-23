/**
 * Test script to verify MongoDB persistence
 * Run: node test-db-persistence.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
// Don't use the model, use mongoose directly to avoid schema dependencies
// const Course = require('./models/Course');

async function testPersistence() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected\n');

    // Query courses collection directly
    const db = mongoose.connection.db;
    const coursesCollection = db.collection('courses');
    const courses = await coursesCollection.find({}).toArray();
    
    console.log(`📚 Found ${courses.length} courses in database:\n`);

    courses.forEach((course, index) => {
      console.log(`\n${index + 1}. ${course.title} (ID: ${course._id})`);
      console.log(`   Created by: ${course.createdBy || 'Unknown'}`);
      console.log(`   Thumbnail: ${course.thumbnail || 'None'}`);
      console.log(`   Lectures: ${course.lectures?.length || 0}`);
      course.lectures?.forEach((lecture, i) => {
        console.log(`      ${i + 1}. ${lecture.title} - ${lecture.videoUrl}`);
      });
      console.log(`   Resources: ${course.resources?.length || 0}`);
      course.resources?.forEach((resource, i) => {
        console.log(`      ${i + 1}. ${resource.title} - ${resource.pdfUrl}`);
      });
    });

    console.log('\n✅ Test complete');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

testPersistence();
