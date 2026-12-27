process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'campusdrive_test_secret_key_min_32_chars';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

const { connectDB, disconnectDB } = require('../src/config/db');
const app = require('../src/app');

describe('CampusDrive REST API Integration Suite', () => {
  let mongoServer;
  let adminToken;
  let recruiterToken;
  let studentToken;
  let studentLowToken;
  let driveId;
  let applicationId;

  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDB(mongoServer.getUri());
    // Create admin directly for tests
    const User = require('../src/models/User');
    await User.create({
      name: 'Admin User',
      email: 'admin@test.edu',
      password: 'Password@123',
      role: 'admin',
    });
  });

  after(async () => {
    await disconnectDB();
    if (mongoServer) await mongoServer.stop();
    const uploadDir = path.resolve(__dirname, '../uploads');
    if (fs.existsSync(uploadDir)) {
      fs.rmSync(uploadDir, { recursive: true, force: true });
    }
  });

  it('reports healthy API + MongoDB connection', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('registers student and recruiter, blocks public admin signup, logs in admin', async () => {
    const blockedAdmin = await request(app).post('/api/auth/register').send({
      name: 'Fake Admin',
      email: 'fake@test.edu',
      password: 'Password@123',
      role: 'admin',
    });
    assert.equal(blockedAdmin.status, 400);

    const rec = await request(app).post('/api/auth/register').send({
      name: 'Recruiter One',
      email: 'hr@acme.com',
      password: 'Password@123',
      role: 'recruiter',
      companyName: 'Acme Corp',
      industry: 'SaaS',
      location: 'Bengaluru',
    });
    assert.equal(rec.status, 201);
    recruiterToken = rec.body.token;

    const stu = await request(app).post('/api/auth/register').send({
      name: 'Eligible Student',
      email: 'eligible@test.edu',
      password: 'Password@123',
      role: 'student',
      rollNumber: 'CD26CSE101',
      department: 'CSE',
      graduationYear: 2026,
      cgpa: 8.6,
    });
    assert.equal(stu.status, 201);
    studentToken = stu.body.token;

    const stuLow = await request(app).post('/api/auth/register').send({
      name: 'Low CGPA Student',
      email: 'low@test.edu',
      password: 'Password@123',
      role: 'student',
      rollNumber: 'CD26ME102',
      department: 'ME',
      graduationYear: 2026,
      cgpa: 6.1,
    });
    assert.equal(stuLow.status, 201);
    studentLowToken = stuLow.body.token;

    const adm = await request(app).post('/api/auth/login').send({
      email: 'admin@test.edu',
      password: 'Password@123',
    });
    assert.equal(adm.status, 200);
    adminToken = adm.body.token;
  });

  it('enforces RBAC so students cannot hit admin or recruiter endpoints', async () => {
    const adminHit = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(adminHit.status, 403);

    const recHit = await request(app)
      .post('/api/recruiter/drives')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Hacked Drive' });
    assert.equal(recHit.status, 403);
  });

  it('uploads PDF resume securely and rejects invalid file types', async () => {
    const bad = await request(app)
      .post('/api/student/resume')
      .set('Authorization', `Bearer ${studentToken}`)
      .attach('resume', Buffer.from('MZ'), { filename: 'evil.exe', contentType: 'application/x-msdownload' });
    assert.equal(bad.status, 400);

    const pdfBuf = Buffer.from('%PDF-1.4\n%CampusDrive test resume\n%%EOF');
    const good = await request(app)
      .post('/api/student/resume')
      .set('Authorization', `Bearer ${studentToken}`)
      .attach('resume', pdfBuf, { filename: 'resume.pdf', contentType: 'application/pdf' });
    assert.equal(good.status, 200);
    assert.equal(good.body.resume.originalName, 'resume.pdf');

    const dl = await request(app)
      .get('/api/student/resume')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(dl.status, 200);
    assert.equal(dl.headers['x-content-type-options'], 'nosniff');
  });

  it('recruiter creates drive, admin approves it, eligibility blocks ineligible student', async () => {
    const created = await request(app)
      .post('/api/recruiter/drives')
      .set('Authorization', `Bearer ${recruiterToken}`)
      .send({
        title: 'SDE Backend',
        jobType: 'full_time',
        packageLpa: 18,
        location: 'Bengaluru',
        workMode: 'hybrid',
        description: 'Build reliable APIs.',
        eligibility: { minCgpa: 7.5, maxBacklogs: 0, allowedDepartments: ['CSE', 'IT'], graduationYear: 2026 },
        requireResume: true,
        driveDate: new Date(Date.now() + 7 * 86400000).toISOString(),
        applicationDeadline: new Date(Date.now() + 5 * 86400000).toISOString(),
        openPositions: 3,
      });
    assert.equal(created.status, 201);
    assert.equal(created.body.drive.status, 'pending');
    driveId = created.body.drive._id;

    // Pending drive hidden from students
    const beforeApprove = await request(app)
      .get('/api/drives')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(beforeApprove.body.drives.length, 0);

    // Admin approves
    const approve = await request(app)
      .patch(`/api/admin/drives/${driveId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved', approvalNote: 'Verified CTC & role' });
    assert.equal(approve.status, 200);

    // Ineligible student blocked
    const rejectedApply = await request(app)
      .post('/api/student/applications')
      .set('Authorization', `Bearer ${studentLowToken}`)
      .send({ driveId });
    assert.equal(rejectedApply.status, 400);

    // Eligible student applies successfully
    const okApply = await request(app)
      .post('/api/student/applications')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ driveId, coverNote: 'Excited to contribute!' });
    assert.equal(okApply.status, 201);
    applicationId = okApply.body.application._id;
  });

  it('recruiter downloads applicant resume, selects candidate, updates student placed status', async () => {
    const resumeDl = await request(app)
      .get(`/api/recruiter/applicants/${applicationId}/resume`)
      .set('Authorization', `Bearer ${recruiterToken}`);
    assert.equal(resumeDl.status, 200);

    const select = await request(app)
      .patch(`/api/recruiter/applicants/${applicationId}/status`)
      .set('Authorization', `Bearer ${recruiterToken}`)
      .send({ status: 'selected', offerPackageLpa: 18, note: 'Strong interview performance' });
    assert.equal(select.status, 200);

    const dash = await request(app)
      .get('/api/student/dashboard')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(dash.body.dashboard.profile.isPlaced, true);
    assert.equal(dash.body.dashboard.profile.placedPackageLpa, 18);
  });

  it('admin fetches analytics, exports CSV report, and broadcasts announcements', async () => {
    const analytics = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(analytics.status, 200);
    assert.equal(analytics.body.analytics.summary.placedStudents, 1);

    const csvRes = await request(app)
      .get('/api/admin/reports/export?type=placements')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(csvRes.status, 200);
    assert.match(csvRes.headers['content-type'], /text\/csv/);
    assert.match(csvRes.text, /CD26CSE101/);

    const ann = await request(app)
      .post('/api/admin/announcements')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Mock Interviews Tomorrow', message: 'Join at 9 AM in Lab 2.', targetRole: 'student', isPinned: true });
    assert.equal(ann.status, 201);

    const notifs = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(notifs.status, 200);
    assert.ok(notifs.body.notifications.some((n) => n.title === 'Mock Interviews Tomorrow'));
  });
});
