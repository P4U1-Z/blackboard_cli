// Course hrefs look like /ultra/courses/_12345_1/outline — normalize whatever
// the user pastes (full URL, href, or bare id) down to the "_12345_1" segment.
export function normalizeCourseId(input) {
  const match = input.match(/_\d+_\d+/);
  if (!match) {
    throw new Error(`Could not parse a course id out of "${input}". Copy the id shown by "blackboard_cli courses" (e.g. _12345_1).`);
  }
  return match[0];
}
