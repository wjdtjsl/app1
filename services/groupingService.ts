import { Group } from "../types";

export const distributeStudents = (
  studentCount: number,
  groupCount: number,
  groupNames: string[]
): Group[] => {
  // 1. Create array of student numbers [1, 2, ..., N]
  const students = Array.from({ length: studentCount }, (_, i) => i + 1);

  // 2. Fisher-Yates Shuffle
  for (let i = students.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [students[i], students[j]] = [students[j], students[i]];
  }

  // 3. Initialize groups
  const groups: Group[] = Array.from({ length: groupCount }, (_, i) => ({
    id: i,
    name: groupNames[i] || `${i + 1}모둠`, // Fallback name
    members: [],
  }));

  // 4. Distribute students
  // Method: Round robin distribution to ensure even spread
  students.forEach((studentNum, index) => {
    const groupIndex = index % groupCount;
    groups[groupIndex].members.push(studentNum);
  });

  // 5. Sort members within each group for readability
  groups.forEach(group => {
    group.members.sort((a, b) => a - b);
  });

  return groups;
};