require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');
const StudentProfile = require('../src/models/StudentProfile');
const CompanyProfile = require('../src/models/CompanyProfile');
const PlacementDrive = require('../src/models/PlacementDrive');
const Application = require('../src/models/Application');
const Notification = require('../src/models/Notification');
const { env } = require('../src/config/env');

async function seed() {
  if (!env.mongodbUri) {
    console.error('MONGODB_URI is required to run the seed script.');
    process.exit(1);
  }

  await mongoose.connect(env.mongodbUri);
  console.log('Connected to MongoDB. Resetting demo collections...');

  await Promise.all([
    User.deleteMany({}),
    StudentProfile.deleteMany({}),
    CompanyProfile.deleteMany({}),
    PlacementDrive.deleteMany({}),
    Application.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  // Admin
  const admin = await User.create({
    name: 'Dr. Meera Kulkarni',
    email: 'admin@campusdrive.edu',
    password: 'Admin@1234',
    role: 'admin',
    avatarColor: '#0D9488',
  });

  // Dedicated Evaluator Account (Admin access for project review)
  await User.create({
    name: 'Project Evaluator',
    email: 'evaluator@campusdrive.edu',
    password: 'Eval@2026',
    role: 'admin',
    avatarColor: '#4F46E5',
  });

  // Companies / Recruiters
  const recruiterData = [
    {
      name: 'Rohan Desai',
      email: 'recruiter@novatech.com',
      companyName: 'NovaTech Systems',
      industry: 'Cloud & SaaS',
      location: 'Bengaluru, India',
      website: 'https://novatech.example.com',
      companySize: '1,200+',
      brandColor: '#0D9488',
      description: 'Enterprise cloud automation and distributed systems platform powering modern engineering teams.',
      isVerified: true,
    },
    {
      name: 'Ananya Verma',
      email: 'hr@quantedge.com',
      companyName: 'QuantEdge Labs',
      industry: 'Data & Analytics',
      location: 'Hyderabad, India',
      website: 'https://quantedge.example.com',
      companySize: '500–1,000',
      brandColor: '#0284C7',
      description: 'Applied machine learning and quantitative decision intelligence products for global enterprises.',
      isVerified: true,
    },
    {
      name: 'Vikram Nair',
      email: 'talent@cloudpulse.ai',
      companyName: 'CloudPulse AI',
      industry: 'Artificial Intelligence',
      location: 'Pune, India',
      website: 'https://cloudpulse.example.com',
      companySize: '150–400',
      brandColor: '#7C3AED',
      description: 'Developer-first AI observability and inference optimization startup backed by Tier-1 VCs.',
      isVerified: true,
    },
    {
      name: 'Sneha Patel',
      email: 'careers@vertexfintech.com',
      companyName: 'Vertex FinTech',
      industry: 'FinTech',
      location: 'Mumbai, India',
      website: 'https://vertexfintech.example.com',
      companySize: '800+',
      brandColor: '#D97706',
      description: 'Next-generation digital payments, lending infrastructure, and real-time risk analytics.',
      isVerified: false,
    },
  ];

  const recruiters = [];
  for (const r of recruiterData) {
    const user = await User.create({
      name: r.name,
      email: r.email,
      password: 'Recruiter@1234',
      role: 'recruiter',
      avatarColor: r.brandColor,
    });
    const company = await CompanyProfile.create({
      user: user._id,
      companyName: r.companyName,
      industry: r.industry,
      location: r.location,
      website: r.website,
      companySize: r.companySize,
      brandColor: r.brandColor,
      description: r.description,
      isVerified: r.isVerified,
    });
    recruiters.push({ user, company });
  }

  // Students
  const studentData = [
    {
      name: 'Aarav Sharma',
      email: 'aarav.sharma@campusdrive.edu',
      rollNumber: 'CD2026CSE001',
      department: 'CSE',
      graduationYear: 2026,
      cgpa: 8.9,
      activeBacklogs: 0,
      phone: '+91 98765 43210',
      skills: ['React', 'Node.js', 'MongoDB', 'TypeScript', 'DSA', 'Docker'],
      bio: 'Full-stack developer passionate about scalable web systems and open-source tooling.',
      isPlaced: false,
    },
    {
      name: 'Priya Menon',
      email: 'priya.menon@campusdrive.edu',
      rollNumber: 'CD2026CSE014',
      department: 'CSE',
      graduationYear: 2026,
      cgpa: 9.3,
      activeBacklogs: 0,
      phone: '+91 98111 22334',
      skills: ['Python', 'PyTorch', 'FastAPI', 'SQL', 'Machine Learning'],
      bio: 'AI/ML enthusiast working on NLP evaluation benchmarks and distributed training.',
      isPlaced: true,
      placedCompany: 'QuantEdge Labs',
      placedRole: 'Machine Learning Engineer',
      placedPackageLpa: 22,
    },
    {
      name: 'Kabir Malhotra',
      email: 'kabir.m@campusdrive.edu',
      rollNumber: 'CD2026IT008',
      department: 'IT',
      graduationYear: 2026,
      cgpa: 8.4,
      activeBacklogs: 0,
      skills: ['Java', 'Spring Boot', 'PostgreSQL', 'AWS', 'Microservices'],
      isPlaced: true,
      placedCompany: 'NovaTech Systems',
      placedRole: 'Backend Engineer',
      placedPackageLpa: 18,
    },
    {
      name: 'Ishita Gupta',
      email: 'ishita.g@campusdrive.edu',
      rollNumber: 'CD2026AIDS004',
      department: 'AI/DS',
      graduationYear: 2026,
      cgpa: 9.1,
      activeBacklogs: 0,
      skills: ['Python', 'TensorFlow', 'Pandas', 'Power BI', 'Deep Learning'],
      isPlaced: true,
      placedCompany: 'CloudPulse AI',
      placedRole: 'AI Research Associate',
      placedPackageLpa: 20,
    },
    {
      name: 'Siddharth Rao',
      email: 'siddharth.rao@campusdrive.edu',
      rollNumber: 'CD2026ECE021',
      department: 'ECE',
      graduationYear: 2026,
      cgpa: 7.8,
      activeBacklogs: 0,
      skills: ['C++', 'Embedded C', 'Verilog', 'Linux', 'Python'],
      isPlaced: false,
    },
    {
      name: 'Neha Choudhary',
      email: 'neha.c@campusdrive.edu',
      rollNumber: 'CD2026IT019',
      department: 'IT',
      graduationYear: 2026,
      cgpa: 8.1,
      activeBacklogs: 0,
      skills: ['JavaScript', 'React', 'Tailwind CSS', 'Next.js', 'Figma'],
      isPlaced: true,
      placedCompany: 'NovaTech Systems',
      placedRole: 'Frontend Engineer',
      placedPackageLpa: 14,
    },
    {
      name: 'Arjun Krishnan',
      email: 'arjun.k@campusdrive.edu',
      rollNumber: 'CD2026ME005',
      department: 'ME',
      graduationYear: 2026,
      cgpa: 7.4,
      activeBacklogs: 1,
      skills: ['AutoCAD', 'SolidWorks', 'MATLAB', 'Python', 'Operations'],
      isPlaced: false,
    },
    {
      name: 'Diya Banerjee',
      email: 'diya.b@campusdrive.edu',
      rollNumber: 'CD2026EEE012',
      department: 'EEE',
      graduationYear: 2026,
      cgpa: 8.5,
      activeBacklogs: 0,
      skills: ['MATLAB', 'Simulink', 'SQL', 'Tableau', 'Python'],
      isPlaced: true,
      placedCompany: 'QuantEdge Labs',
      placedRole: 'Business Analyst',
      placedPackageLpa: 12,
    },
  ];

  const students = [];
  for (const s of studentData) {
    const user = await User.create({
      name: s.name,
      email: s.email,
      password: 'Student@1234',
      role: 'student',
    });
    const profile = await StudentProfile.create({
      user: user._id,
      rollNumber: s.rollNumber,
      department: s.department,
      graduationYear: s.graduationYear,
      cgpa: s.cgpa,
      activeBacklogs: s.activeBacklogs,
      phone: s.phone || '',
      skills: s.skills,
      bio: s.bio || '',
      isPlaced: s.isPlaced,
      placedCompany: s.placedCompany || '',
      placedRole: s.placedRole || '',
      placedPackageLpa: s.placedPackageLpa || 0,
    });
    students.push({ user, profile });
  }

  const daysFromNow = (d) => new Date(Date.now() + d * 24 * 60 * 60 * 1000);

  // Drives
  const drives = await PlacementDrive.insertMany([
    {
      company: recruiters[0].company._id,
      recruiter: recruiters[0].user._id,
      title: 'Software Development Engineer I',
      jobType: 'full_time',
      packageLpa: 18,
      location: 'Bengaluru',
      workMode: 'hybrid',
      description: 'Design and build resilient distributed cloud services, REST/gRPC APIs, and sleek React dashboards.',
      requirements: ['Strong proficiency in DSA & OOP', 'Hands-on experience with React or Node.js/Java', 'Solid understanding of SQL/NoSQL databases'],
      eligibility: { minCgpa: 7.5, maxBacklogs: 0, allowedDepartments: ['CSE', 'IT', 'AI/DS'], graduationYear: 2026 },
      driveDate: daysFromNow(10),
      applicationDeadline: daysFromNow(6),
      openPositions: 8,
      rounds: ['Online Coding Round', 'System Design & DSA', 'HR Discussion'],
      status: 'approved',
    },
    {
      company: recruiters[1].company._id,
      recruiter: recruiters[1].user._id,
      title: 'Machine Learning Engineer',
      jobType: 'full_time',
      packageLpa: 22,
      location: 'Hyderabad',
      workMode: 'onsite',
      description: 'Build production ML pipelines, forecasting models, and LLM-powered analytics workflows.',
      requirements: ['Strong Python & statistics fundamentals', 'Experience with PyTorch or scikit-learn', 'Understanding of model evaluation'],
      eligibility: { minCgpa: 8.0, maxBacklogs: 0, allowedDepartments: ['CSE', 'IT', 'AI/DS', 'ECE'], graduationYear: 2026 },
      driveDate: daysFromNow(14),
      applicationDeadline: daysFromNow(9),
      openPositions: 4,
      rounds: ['ML Case Study', 'Technical Deep Dive', 'VP Engineering Round'],
      status: 'approved',
    },
    {
      company: recruiters[2].company._id,
      recruiter: recruiters[2].user._id,
      title: 'Product Engineering Intern',
      jobType: 'internship',
      stipendMonthly: 45000,
      packageLpa: 16,
      location: 'Remote',
      workMode: 'remote',
      description: '6-month paid engineering internship with PPO opportunity working directly with founding engineers.',
      requirements: ['Comfort with TypeScript/React or Python', 'Shipped side projects on GitHub', 'Curiosity for AI tooling'],
      eligibility: { minCgpa: 7.0, maxBacklogs: 0, allowedDepartments: [], graduationYear: 2026 },
      driveDate: daysFromNow(7),
      applicationDeadline: daysFromNow(4),
      openPositions: 6,
      rounds: ['GitHub Portfolio Review', 'Pair Programming', 'Founder Chat'],
      status: 'approved',
    },
    {
      company: recruiters[0].company._id,
      recruiter: recruiters[0].user._id,
      title: 'Frontend UI Engineer',
      jobType: 'full_time',
      packageLpa: 14,
      location: 'Bengaluru',
      workMode: 'hybrid',
      description: 'Craft accessible, high-performance interfaces and design system components for cloud consoles.',
      requirements: ['Mastery of HTML, CSS, Tailwind, React', 'Attention to visual polish and animations'],
      eligibility: { minCgpa: 7.0, maxBacklogs: 0, allowedDepartments: ['CSE', 'IT', 'ECE', 'AI/DS'], graduationYear: 2026 },
      driveDate: daysFromNow(18),
      applicationDeadline: daysFromNow(12),
      openPositions: 5,
      rounds: ['UI Build Challenge', 'Frontend Architecture', 'Culture Fit'],
      status: 'approved',
    },
    {
      company: recruiters[1].company._id,
      recruiter: recruiters[1].user._id,
      title: 'Business & Data Analyst Intern',
      jobType: 'internship',
      stipendMonthly: 35000,
      packageLpa: 12,
      location: 'Gurugram',
      workMode: 'hybrid',
      description: 'Analyze product metrics, build executive dashboards, and partner with client strategy teams.',
      requirements: ['SQL, Excel, and Tableau/Power BI', 'Strong analytical storytelling'],
      eligibility: { minCgpa: 6.5, maxBacklogs: 1, allowedDepartments: [], graduationYear: 2026 },
      driveDate: daysFromNow(22),
      applicationDeadline: daysFromNow(15),
      openPositions: 5,
      rounds: ['Aptitude Test', 'Case Interview', 'HR Round'],
      status: 'approved',
    },
    {
      company: recruiters[3].company._id,
      recruiter: recruiters[3].user._id,
      title: 'Risk Systems Associate',
      jobType: 'full_time',
      packageLpa: 15,
      location: 'Mumbai',
      workMode: 'onsite',
      description: 'Develop real-time transaction scoring engines and fraud monitoring tools.',
      requirements: ['Strong Java/Python & SQL', 'Interest in financial systems'],
      eligibility: { minCgpa: 7.5, maxBacklogs: 0, allowedDepartments: ['CSE', 'IT', 'EEE', 'ECE'], graduationYear: 2026 },
      driveDate: daysFromNow(25),
      applicationDeadline: daysFromNow(18),
      openPositions: 3,
      rounds: ['Online Test', 'Technical Interview', 'HR Round'],
      status: 'pending',
    },
  ]);

  // Seed applications
  await Application.insertMany([
    {
      drive: drives[0]._id,
      student: students[0].user._id,
      studentProfile: students[0].profile._id,
      company: recruiters[0].company._id,
      status: 'shortlisted',
      currentRound: 'System Design & DSA',
      coverNote: 'Built scalable MERN apps and solved 400+ DSA problems.',
      history: [
        { status: 'applied', note: 'Application submitted', updatedBy: students[0].user._id },
        { status: 'shortlisted', note: 'Cleared Online Coding Round with 96 percentile', updatedBy: recruiters[0].user._id },
      ],
    },
    {
      drive: drives[2]._id,
      student: students[0].user._id,
      studentProfile: students[0].profile._id,
      company: recruiters[2].company._id,
      status: 'interview',
      currentRound: 'Pair Programming',
      interviewDate: daysFromNow(3),
      interviewLink: 'https://meet.google.com/campusdrive-demo',
      interviewNotes: 'Please keep your editor ready for a 45-min React + API task.',
      history: [
        { status: 'applied', note: 'Application submitted', updatedBy: students[0].user._id },
        { status: 'shortlisted', note: 'Strong GitHub portfolio', updatedBy: recruiters[2].user._id },
        { status: 'interview', note: 'Pair programming round scheduled', updatedBy: recruiters[2].user._id },
      ],
    },
    {
      drive: drives[1]._id,
      student: students[1].user._id,
      studentProfile: students[1].profile._id,
      company: recruiters[1].company._id,
      status: 'selected',
      currentRound: 'Offer Issued',
      offerPackageLpa: 22,
      history: [
        { status: 'applied', note: 'Application submitted', updatedBy: students[1].user._id },
        { status: 'selected', note: 'Final offer extended — 22 LPA', updatedBy: recruiters[1].user._id },
      ],
    },
    {
      drive: drives[0]._id,
      student: students[2].user._id,
      studentProfile: students[2].profile._id,
      company: recruiters[0].company._id,
      status: 'selected',
      currentRound: 'Offer Issued',
      offerPackageLpa: 18,
      history: [
        { status: 'applied', note: 'Application submitted', updatedBy: students[2].user._id },
        { status: 'selected', note: 'Offer extended — 18 LPA', updatedBy: recruiters[0].user._id },
      ],
    },
    {
      drive: drives[3]._id,
      student: students[5].user._id,
      studentProfile: students[5].profile._id,
      company: recruiters[0].company._id,
      status: 'selected',
      currentRound: 'Offer Issued',
      offerPackageLpa: 14,
      history: [{ status: 'selected', note: 'Offer extended — 14 LPA', updatedBy: recruiters[0].user._id }],
    },
    {
      drive: drives[4]._id,
      student: students[7].user._id,
      studentProfile: students[7].profile._id,
      company: recruiters[1].company._id,
      status: 'selected',
      currentRound: 'Offer Issued',
      offerPackageLpa: 12,
      history: [{ status: 'selected', note: 'Offer extended — 12 LPA', updatedBy: recruiters[1].user._id }],
    },
    {
      drive: drives[4]._id,
      student: students[4].user._id,
      studentProfile: students[4].profile._id,
      company: recruiters[1].company._id,
      status: 'applied',
      currentRound: 'Aptitude Test',
      history: [{ status: 'applied', note: 'Application submitted', updatedBy: students[4].user._id }],
    },
  ]);

  // Notifications
  await Notification.insertMany([
    {
      targetRole: 'all',
      title: 'Placement Season 2026 Officially Open!',
      message: 'Keep your CGPA, active skills, and latest PDF resume updated in your profile before applying to upcoming drives.',
      type: 'announcement',
      isPinned: true,
      createdBy: admin._id,
    },
    {
      targetRole: 'student',
      title: 'NovaTech Systems Pre-Placement Talk',
      message: 'Mandatory orientation session for shortlisted SDE-I candidates this Friday at 10:00 AM in Seminar Hall A.',
      type: 'drive',
      link: '/student/drives',
      createdBy: admin._id,
    },
    {
      recipient: students[0].user._id,
      targetRole: 'student',
      title: 'CloudPulse AI: Interview Scheduled',
      message: 'Your pair programming interview for Product Engineering Intern has been scheduled. Check Applications for the meeting link.',
      type: 'application',
      link: '/student/applications',
      createdBy: recruiters[2].user._id,
    },
    {
      targetRole: 'admin',
      title: 'Drive Awaiting Approval: Vertex FinTech',
      message: 'Vertex FinTech submitted "Risk Systems Associate" (15 LPA) for placement cell verification.',
      type: 'drive',
      link: '/admin/drives',
      createdBy: recruiters[3].user._id,
    },
  ]);

  console.log('✅ CampusDrive demo data seeded successfully!');
  console.log('Demo Accounts:');
  console.log('  Admin:     admin@campusdrive.edu       / Admin@1234');
  console.log('  Evaluator: evaluator@campusdrive.edu   / Eval@2026');
  console.log('  Student:   aarav.sharma@campusdrive.edu / Student@1234');
  console.log('  Recruiter: recruiter@novatech.com       / Recruiter@1234');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
