function checkEligibility(studentProfile, drive) {
  const reasons = [];
  if (!studentProfile) {
    return { eligible: false, reasons: ['Complete your student profile first.'] };
  }

  const criteria = drive.eligibility || {};

  if (typeof criteria.minCgpa === 'number' && studentProfile.cgpa < criteria.minCgpa) {
    reasons.push(`Minimum CGPA required is ${criteria.minCgpa.toFixed(1)} (yours: ${studentProfile.cgpa.toFixed(1)}).`);
  }

  if (
    typeof criteria.maxBacklogs === 'number' &&
    studentProfile.activeBacklogs > criteria.maxBacklogs
  ) {
    reasons.push(
      `Maximum allowed active backlogs: ${criteria.maxBacklogs} (yours: ${studentProfile.activeBacklogs}).`
    );
  }

  if (
    Array.isArray(criteria.allowedDepartments) &&
    criteria.allowedDepartments.length > 0 &&
    !criteria.allowedDepartments.includes(studentProfile.department)
  ) {
    reasons.push(
      `Open to ${criteria.allowedDepartments.join(', ')} (yours: ${studentProfile.department || 'Not set'}).`
    );
  }

  if (
    criteria.graduationYear &&
    studentProfile.graduationYear &&
    Number(studentProfile.graduationYear) !== Number(criteria.graduationYear)
  ) {
    reasons.push(
      `Open to Class of ${criteria.graduationYear} (yours: ${studentProfile.graduationYear}).`
    );
  }

  if (drive.requireResume && !studentProfile.resume?.storedName) {
    reasons.push('A valid resume upload is required before applying.');
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}

module.exports = { checkEligibility };
