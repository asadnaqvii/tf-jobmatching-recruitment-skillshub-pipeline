# 🚀 Complete Pipeline - User Guide

## ✅ System Status

**Server is running at: http://localhost:3002**

## 📋 Quick Start Steps

### Step 1: Open the Application
Open your browser and go to:
**http://localhost:3002**

### Step 2: Create Your Profile
1. Click "👤 Manage Profiles" or go to http://localhost:3002/profile.html
2. Fill in your details:
   - Email address
   - Full name
   - Skills (click Add for each skill)
   - Years of experience
   - Target roles (e.g., "Software Engineer")
   - Preferred location
   - Salary expectations
3. Click "💾 Save Profile"

### Step 3: Run the Pipeline
1. Go back to the main page: http://localhost:3002
2. Select your profile from the dropdown
3. Customize search settings:
   - Job Search Query (defaults to your target role)
   - Location (e.g., "San Francisco" or "Remote")
   - Max Jobs to Process (start with 1 to test)
4. Click "🚀 Run Complete Pipeline"

### Step 4: View Results
The pipeline will:
1. Search for real jobs
2. Match them to your profile
3. Find REAL recruiters at those companies
4. Generate personalized cover letters
5. Show you everything ready to send

## 🎯 What You'll See

### Example Output:
```
Job: Senior Software Engineer at Google
Match Score: 75%
Recruiter Found: Jane Smith - Technical Recruiter
Email: jane.smith@google.com (94% confidence)
Status: Cover letter and outreach email ready
```

## 📊 Features

### Profile Management
- Create multiple profiles
- Store different skill sets
- Track experience and preferences
- Edit profiles anytime

### Pipeline Features
- **Real Job Search**: Finds actual job postings
- **AI Matching**: Calculates match scores based on your skills
- **Real Recruiter Finding**: Uses Hunter.io to find actual HR contacts
- **Content Generation**: Creates personalized cover letters with GPT-4
- **Database Storage**: Everything saved to Supabase

## 🔧 Customization Options

### Search Settings
- **Max Jobs**: 1-5 (start with 1 to save API calls)
- **Min Match Score**: 0-100% (default 30%)
- **Find Recruiters**: Toggle on/off
- **Generate Content**: Toggle on/off

### API Usage
- Hunter.io: 25 free searches/month
- Each pipeline run uses 2-4 API calls
- Monitor usage in console logs

## 📱 Navigation

### Main Pages
1. **Pipeline Tester** (http://localhost:3002)
   - Run the complete job matching pipeline
   - View results and recruiters found

2. **Profile Manager** (http://localhost:3002/profile.html)
   - Create new profiles
   - Edit existing profiles
   - Manage skills and preferences

## 🗄️ Database

All data is stored in Supabase:
- **user_profiles**: Your profile information
- **recruiter_outreach**: Found recruiters and generated content
- **ai_recruiter_applications**: Job applications tracked

## 💰 Cost Tracking

Per pipeline run:
- Minimal mode (1 job): ~$0.08
- Standard mode (3 jobs): ~$0.20
- Full mode (5 jobs): ~$0.30

## ⚡ Quick Tips

1. **Start Small**: Test with 1 job first
2. **Complete Profile**: More skills = better matches
3. **Real Recruiters**: Emails shown are real people
4. **Save API Calls**: Use "Test Connection" first

## 🛑 Troubleshooting

### No profiles showing?
- Create a profile first at http://localhost:3002/profile.html

### No recruiters found?
- Some companies don't have public emails
- Try different companies

### Low match scores?
- Add more skills to your profile
- Lower the minimum match score

## 📝 Example Workflow

1. **Create Profile**:
   - Name: John Smith
   - Skills: JavaScript, React, Node.js
   - Experience: 3 years
   - Target: Software Engineer

2. **Run Pipeline**:
   - Search: "Software Engineer"
   - Location: "San Francisco"
   - Max Jobs: 3

3. **Get Results**:
   - 3 jobs matched
   - 2 recruiters found
   - 2 cover letters generated
   - Ready to send!

## 🎉 Success!

Your complete pipeline is ready to:
- Find real jobs
- Match them to your profile
- Find real recruiters
- Generate personalized outreach
- Store everything for tracking

**Start by creating your profile!**