/**
 * Test Minimal Pipeline
 * Uses minimum API calls to preserve free tier limits
 * Only processes 1 job and 1 recruiter
 */

require('dotenv').config();
const CompletePipeline = require('./completePipeline');

async function testMinimalPipeline() {
  console.log('\n🔬 TESTING MINIMAL PIPELINE (Preserving API Limits)');
  console.log('=' . repeat(70));
  console.log('This test uses MINIMAL API calls:');
  console.log('  • 1 job search call (RapidAPI)');
  console.log('  • 1 recruiter search call (Hunter.io)');
  console.log('  • 2 GPT-4 calls (cover letter + email)');
  console.log('  • Total: 4 API calls only');
  console.log('=' . repeat(70) + '\n');

  const pipeline = new CompletePipeline();
  
  // Test user ID
  const TEST_USER_ID = 'a1ec2e98-577f-422a-8f53-9a17380b0170';

  try {
    // Run minimal pipeline - only 1 job, 1 recruiter
    const results = await pipeline.execute(TEST_USER_ID, {
      searchQuery: 'Software Engineer',
      location: 'San Francisco',
      maxJobs: 1,            // Only process 1 job
      minMatchScore: 20,      // Lower threshold for testing
      findRecruiters: true,   // Find real recruiter
      generateContent: true   // Generate content
    });

    if (results.success && results.data.length > 0) {
      const match = results.data[0];
      
      console.log('\n✅ SUCCESS - Found Real Match!\n');
      console.log('=' . repeat(70));
      console.log('JOB FOUND:');
      console.log(`  Company: ${match.job.company}`);
      console.log(`  Position: ${match.job.title}`);
      console.log(`  Location: ${match.job.location}`);
      console.log(`  Match Score: ${match.job.matchScore}%`);
      
      if (match.recruiter) {
        console.log('\nREAL RECRUITER FOUND:');
        console.log(`  Name: ${match.recruiter.name}`);
        console.log(`  Position: ${match.recruiter.position}`);
        console.log(`  Email: ${match.recruiter.email}`);
        console.log(`  Confidence: ${match.recruiter.confidence}%`);
        console.log('\n  ✨ This is a REAL person at ${match.job.company}!');
      }
      
      console.log('\nCONTENT GENERATED:');
      console.log(`  Cover Letter: ${match.content.coverLetterGenerated ? '✅' : '❌'}`);
      console.log(`  Outreach Email: ${match.content.outreachEmailGenerated ? '✅' : '❌'}`);
      
      console.log('\n' + '=' . repeat(70));
      console.log('📊 API USAGE:');
      console.log(`  Total Calls: ${results.apiCallsUsed}`);
      console.log(`  Cost: ~$${(results.apiCallsUsed * 0.02).toFixed(2)}`);
      console.log(`  Hunter.io calls remaining today: ${25 - results.apiCallsUsed}`);
      
    } else {
      console.log('No matches found or pipeline failed');
    }

  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testMinimalPipeline().catch(console.error);