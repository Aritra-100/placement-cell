export function evaluateEligibility(profile, job) {
  const rules = job.eligibility || {};
  const reasons = [];

  if (rules.minCgpa && profile.cgpa < rules.minCgpa) {
    reasons.push(`Minimum CGPA is ${rules.minCgpa} (yours is ${profile.cgpa})`);
  }
  if (rules.maxActiveBacklogs !== undefined && rules.maxActiveBacklogs !== null
      && (profile.backlogs ?? 0) > rules.maxActiveBacklogs) {
    reasons.push(`At most ${rules.maxActiveBacklogs} active backlogs allowed`);
  }
  if (rules.departments?.length && !rules.departments.includes(profile.department)) {
    reasons.push(`Open only to departments: ${rules.departments.join(', ')}`);
  }
  if (rules.programs?.length && !rules.programs.includes(profile.program)) {
    reasons.push(`Open only to programs: ${rules.programs.join(', ')}`);
  }
  if (rules.batches?.length && !rules.batches.includes(profile.batch)) {
    reasons.push(`Open only to batches: ${rules.batches.join(', ')}`);
  }

  return { eligible: reasons.length === 0, reasons };
}