import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed with Bangladeshi context data...');

  // Hash password for all users (using a common test password)
  const hashedPassword = await bcrypt.hash('password123', 10);

  // Bangladeshi Education Boards
  const boards = ['Dhaka', 'Chittagong', 'Rajshahi', 'Comilla', 'Sylhet', 'Barisal', 'Jessore', 'Dinajpur'];

  // Popular Bangladeshi Institutions
  const universities = [
    'University of Dhaka',
    'Bangladesh University of Engineering and Technology (BUET)',
    'Chittagong University',
    'Rajshahi University',
    'Jahangirnagar University',
    'Khulna University',
    'Shahjalal University of Science and Technology',
    'Bangladesh Agricultural University',
    'Dhaka University of Engineering and Technology (DUET)',
    'North South University',
    'BRAC University',
    'Independent University, Bangladesh (IUB)'
  ];

  const colleges = [
    'Notre Dame College',
    'Viqarunnisa Noon School & College',
    'Dhaka College',
    'Rajuk Uttara Model College',
    'Government Science College',
    'Holy Cross College',
    'Eden Girls\' College',
    'Ideal School and College',
    'Motijheel Government Boys\' High School',
    'St. Joseph Higher Secondary School'
  ];

  const schools = [
    'Viqarunnisa Noon School',
    'Ideal School and College',
    'Motijheel Government Boys\' High School',
    'St. Joseph Higher Secondary School',
    'Holy Cross Girls\' High School',
    'Dhanmondi Government Boys\' High School',
    'Government Laboratory High School',
    'Chittagong Collegiate School',
    'Rajshahi Collegiate School',
    'Sylhet Government Pilot High School'
  ];

  // University Majors
  const majors = [
    'Computer Science and Engineering (CSE)',
    'Electrical and Electronic Engineering (EEE)',
    'Business Administration (BBA)',
    'Economics',
    'English',
    'Physics',
    'Chemistry',
    'Mathematics',
    'Biology',
    'Accounting',
    'Finance',
    'Marketing',
    'International Relations',
    'Public Administration',
    'Sociology',
    'Psychology'
  ];

  // Sample Users - School Students
  const schoolUsers = [
    {
      email: 'rahman.school@example.com',
      password: hashedPassword,
      firstName: 'Rahman',
      lastName: 'Ahmed',
      educationLevel: 'school',
      institution: schools[0],
      class: '6',
      board: boards[0], // Dhaka
    },
    {
      email: 'fatima.school@example.com',
      password: hashedPassword,
      firstName: 'Fatima',
      lastName: 'Khan',
      educationLevel: 'school',
      institution: schools[1],
      class: '8',
      board: boards[0], // Dhaka
    },
    {
      email: 'hasan.school@example.com',
      password: hashedPassword,
      firstName: 'Hasan',
      lastName: 'Ali',
      educationLevel: 'school',
      institution: schools[2],
      class: '9',
      group: 'science',
      board: boards[1], // Chittagong
    },
    {
      email: 'nusrat.school@example.com',
      password: hashedPassword,
      firstName: 'Nusrat',
      lastName: 'Rahman',
      educationLevel: 'school',
      institution: schools[3],
      class: '10',
      group: 'commerce',
      board: boards[2], // Rajshahi
    },
    {
      email: 'karim.school@example.com',
      password: hashedPassword,
      firstName: 'Karim',
      lastName: 'Hossain',
      educationLevel: 'school',
      institution: schools[4],
      class: '11',
      group: 'arts',
      board: boards[3], // Comilla
    },
    {
      email: 'sadia.school@example.com',
      password: hashedPassword,
      firstName: 'Sadia',
      lastName: 'Islam',
      educationLevel: 'school',
      institution: schools[5],
      class: '12',
      group: 'science',
      board: boards[4], // Sylhet
    },
  ];

  // Sample Users - College Students
  const collegeUsers = [
    {
      email: 'tahmid.college@example.com',
      password: hashedPassword,
      firstName: 'Tahmid',
      lastName: 'Chowdhury',
      educationLevel: 'college',
      institution: colleges[0],
      year: 1,
      group: 'science',
      board: boards[0], // Dhaka
    },
    {
      email: 'tasnim.college@example.com',
      password: hashedPassword,
      firstName: 'Tasnim',
      lastName: 'Begum',
      educationLevel: 'college',
      institution: colleges[1],
      year: 2,
      group: 'commerce',
      board: boards[0], // Dhaka
    },
    {
      email: 'rafiq.college@example.com',
      password: hashedPassword,
      firstName: 'Rafiq',
      lastName: 'Uddin',
      educationLevel: 'college',
      institution: colleges[2],
      year: 1,
      group: 'arts',
      board: boards[1], // Chittagong
    },
    {
      email: 'jahanara.college@example.com',
      password: hashedPassword,
      firstName: 'Jahanara',
      lastName: 'Khatun',
      educationLevel: 'college',
      institution: colleges[3],
      year: 2,
      group: 'science',
      board: boards[2], // Rajshahi
    },
  ];

  // Sample Users - University Students
  const universityUsers = [
    {
      email: 'arif.university@example.com',
      password: hashedPassword,
      firstName: 'Arif',
      lastName: 'Mahmud',
      educationLevel: 'university',
      institution: universities[0], // University of Dhaka
      year: 1,
      major: majors[0], // CSE
    },
    {
      email: 'sumaiya.university@example.com',
      password: hashedPassword,
      firstName: 'Sumaiya',
      lastName: 'Akter',
      educationLevel: 'university',
      institution: universities[1], // BUET
      year: 2,
      major: majors[1], // EEE
    },
    {
      email: 'sohel.university@example.com',
      password: hashedPassword,
      firstName: 'Sohel',
      lastName: 'Rana',
      educationLevel: 'university',
      institution: universities[2], // Chittagong University
      year: 3,
      major: majors[2], // BBA
    },
    {
      email: 'farhana.university@example.com',
      password: hashedPassword,
      firstName: 'Farhana',
      lastName: 'Yasmin',
      educationLevel: 'university',
      institution: universities[3], // Rajshahi University
      year: 4,
      major: majors[3], // Economics
    },
    {
      email: 'imran.university@example.com',
      password: hashedPassword,
      firstName: 'Imran',
      lastName: 'Hasan',
      educationLevel: 'university',
      institution: universities[4], // Jahangirnagar University
      year: 2,
      major: majors[4], // English
    },
    {
      email: 'nazia.university@example.com',
      password: hashedPassword,
      firstName: 'Nazia',
      lastName: 'Sultana',
      educationLevel: 'university',
      institution: universities[5], // Khulna University
      year: 3,
      major: majors[5], // Physics
    },
    {
      email: 'kamrul.university@example.com',
      password: hashedPassword,
      firstName: 'Kamrul',
      lastName: 'Islam',
      educationLevel: 'university',
      institution: universities[6], // SUST
      year: 1,
      major: majors[6], // Chemistry
    },
    {
      email: 'ruma.university@example.com',
      password: hashedPassword,
      firstName: 'Ruma',
      lastName: 'Akter',
      educationLevel: 'university',
      institution: universities[7], // BAU
      year: 4,
      major: majors[7], // Mathematics
    },
  ];

  // Sample Users - Graduate Students
  const graduateUsers = [
    {
      email: 'shahid.graduate@example.com',
      password: hashedPassword,
      firstName: 'Shahid',
      lastName: 'Ullah',
      educationLevel: 'graduate',
      institution: universities[0], // University of Dhaka
      major: majors[0], // CSE
      unstructuredContext: 'Researching Machine Learning and AI applications in healthcare',
    },
    {
      email: 'mariam.graduate@example.com',
      password: hashedPassword,
      firstName: 'Mariam',
      lastName: 'Chowdhury',
      educationLevel: 'graduate',
      institution: universities[1], // BUET
      major: majors[1], // EEE
      unstructuredContext: 'Pursuing Masters in Power Systems and Renewable Energy',
    },
    {
      email: 'tanvir.graduate@example.com',
      password: hashedPassword,
      firstName: 'Tanvir',
      lastName: 'Rahman',
      educationLevel: 'graduate',
      institution: universities[2], // Chittagong University
      major: majors[2], // BBA
      unstructuredContext: 'MBA student specializing in Finance and Investment',
    },
    {
      email: 'sharmin.graduate@example.com',
      password: hashedPassword,
      firstName: 'Sharmin',
      lastName: 'Begum',
      educationLevel: 'graduate',
      institution: universities[3], // Rajshahi University
      major: majors[3], // Economics
      unstructuredContext: 'PhD candidate in Development Economics',
    },
  ];

  // Combine all users
  const allUsers = [...schoolUsers, ...collegeUsers, ...universityUsers, ...graduateUsers];

  // Create users in database
  console.log(`📝 Creating ${allUsers.length} sample users...`);
  
  for (const userData of allUsers) {
    try {
      await prisma.user.create({
        data: userData,
      });
      console.log(`  ✓ Created user: ${userData.email}`);
    } catch (error: any) {
      if (error.code === 'P2002') {
        console.log(`  ⚠ User already exists: ${userData.email}`);
      } else {
        console.error(`  ✗ Error creating user ${userData.email}:`, error.message);
      }
    }
  }

  console.log('✅ Database seed completed successfully!');
  console.log(`📊 Total users created: ${allUsers.length}`);
  console.log('   - School students: 6');
  console.log('   - College students: 4');
  console.log('   - University students: 8');
  console.log('   - Graduate students: 4');

  // Create comprehensive test user
  console.log('\n🎯 Creating comprehensive test user (test@example.com)...');
  const testPassword = await bcrypt.hash('test123', 10);
  
  let testUser;
  try {
    // Delete existing test user if exists
    await prisma.user.deleteMany({ where: { email: 'test@example.com' } });
    
    testUser = await prisma.user.create({
      data: {
        email: 'test@example.com',
        password: testPassword,
        firstName: 'Test',
        lastName: 'User',
        educationLevel: 'university',
        institution: universities[0], // University of Dhaka
        year: 2,
        major: majors[0], // CSE
        board: boards[0], // Dhaka
        expectedGraduation: new Date('2026-06-30'),
        unstructuredContext: 'Computer Science student interested in AI, web development, and data science. Active learner with multiple projects.',
      },
    });
    console.log('  ✓ Created test user: test@example.com (password: test123)');
  } catch (error: any) {
    console.error('  ✗ Error creating test user:', error.message);
    return;
  }

  // Create Courses with schedules, assignments, and exams
  console.log('  📚 Creating courses...');
  const course1 = await prisma.course.create({
    data: {
      userId: testUser.id,
      courseName: 'Data Structures and Algorithms',
      courseCode: 'CSE 201',
      description: 'Introduction to fundamental data structures and algorithm design',
      credits: 3,
      semester: 'Fall',
      year: 2024,
      status: 'ongoing',
      progress: 65,
      attendance: 92.5,
    },
  });

  const course2 = await prisma.course.create({
    data: {
      userId: testUser.id,
      courseName: 'Database Systems',
      courseCode: 'CSE 301',
      description: 'Relational databases, SQL, and database design principles',
      credits: 3,
      semester: 'Fall',
      year: 2024,
      status: 'ongoing',
      progress: 45,
      attendance: 88.0,
    },
  });

  const course3 = await prisma.course.create({
    data: {
      userId: testUser.id,
      courseName: 'Web Development',
      courseCode: 'CSE 401',
      description: 'Full-stack web development with modern frameworks',
      credits: 3,
      semester: 'Fall',
      year: 2024,
      status: 'ongoing',
      progress: 80,
      attendance: 95.0,
    },
  });

  // Create archived course - update after creation since Prisma client may not have isArchived yet
  const archivedCourse = await prisma.course.create({
    data: {
      userId: testUser.id,
      courseName: 'Introduction to Programming',
      courseCode: 'CSE 101',
      description: 'Basic programming concepts and Python',
      credits: 3,
      semester: 'Spring',
      year: 2024,
      status: 'completed',
      progress: 100,
      attendance: 98.0,
    },
  });
  
  // Update to archive the course (requires Prisma client regeneration after migration)
  try {
    await prisma.course.update({
      where: { id: archivedCourse.id },
      data: { isArchived: true } as any,
    });
  } catch (error) {
    // If isArchived field doesn't exist yet, skip (user needs to run: npx prisma generate)
    console.log('    ⚠ Note: Run "npx prisma generate" after migrations to enable archive field');
  }

  console.log('    ✓ Created 4 courses (3 active, 1 archived)');

  // Create Class Schedules
  const schedules = [
    { courseId: course1.id, day: 'Monday', time: '09:00', type: 'Lecture', location: 'Room 101' },
    { courseId: course1.id, day: 'Wednesday', time: '09:00', type: 'Lab', location: 'Lab 205' },
    { courseId: course2.id, day: 'Tuesday', time: '11:00', type: 'Lecture', location: 'Room 201' },
    { courseId: course2.id, day: 'Thursday', time: '11:00', type: 'Tutorial', location: 'Room 202' },
    { courseId: course3.id, day: 'Monday', time: '14:00', type: 'Lecture', location: 'Room 301' },
    { courseId: course3.id, day: 'Wednesday', time: '14:00', type: 'Lab', location: 'Lab 305' },
  ];

  for (const schedule of schedules) {
    await prisma.classSchedule.create({ data: schedule });
  }
  console.log('    ✓ Created 6 class schedules');

  // Create Assignments
  const assignments = [
    {
      courseId: course1.id,
      title: 'Implement Binary Search Tree',
      description: 'Create a BST with insert, delete, and search operations',
      startDate: new Date('2024-11-20'),
      dueDate: new Date('2024-12-05'),
      status: 'pending',
      points: 100,
      estimatedHours: 8,
      progressPercentage: 30,
    },
    {
      courseId: course1.id,
      title: 'Graph Algorithms Assignment',
      description: 'Implement BFS and DFS algorithms',
      startDate: new Date('2024-12-10'),
      dueDate: new Date('2024-12-20'),
      status: 'pending',
      points: 100,
      estimatedHours: 6,
    },
    {
      courseId: course2.id,
      title: 'Database Design Project',
      description: 'Design a database schema for an e-commerce system',
      startDate: new Date('2024-11-15'),
      dueDate: new Date('2024-12-10'),
      status: 'in-progress',
      points: 150,
      estimatedHours: 12,
      progressPercentage: 60,
    },
    {
      courseId: course3.id,
      title: 'React Portfolio Website',
      description: 'Build a personal portfolio using React and TailwindCSS',
      startDate: new Date('2024-11-25'),
      dueDate: new Date('2024-12-15'),
      status: 'pending',
      points: 200,
      estimatedHours: 15,
      progressPercentage: 20,
    },
    {
      courseId: course3.id,
      title: 'Full-Stack Todo App',
      description: 'Create a todo app with Node.js backend and React frontend',
      startDate: new Date('2024-12-01'),
      dueDate: new Date('2024-12-25'),
      status: 'pending',
      points: 250,
      estimatedHours: 20,
    },
  ];

  for (const assignment of assignments) {
    await prisma.assignment.create({ data: assignment });
  }
  console.log('    ✓ Created 5 assignments');

  // Create Exams
  const exams = [
    { courseId: course1.id, title: 'Midterm Exam', date: new Date('2024-12-15'), type: 'Midterm' },
    { courseId: course1.id, title: 'Final Exam', date: new Date('2025-01-10'), type: 'Final' },
    { courseId: course2.id, title: 'Quiz 1', date: new Date('2024-12-05'), type: 'Quiz' },
    { courseId: course2.id, title: 'Midterm Exam', date: new Date('2024-12-18'), type: 'Midterm' },
    { courseId: course3.id, title: 'Project Presentation', date: new Date('2024-12-20'), type: 'Presentation' },
  ];

  for (const exam of exams) {
    await prisma.exam.create({ data: exam });
  }
  console.log('    ✓ Created 5 exams');

  // Create Skills
  console.log('  🎯 Creating skills...');
  const skill1 = await prisma.skill.create({
    data: {
      userId: testUser.id,
      name: 'React Development',
      category: 'Web Development',
      level: 'intermediate',
      description: 'Building modern web applications with React',
      progress: 70,
      gradient: 'from-blue-500 to-cyan-500',
      timeSpent: '45h',
      resourceCount: 8,
      durationMonths: 3,
      estimatedHours: 60,
      startDate: new Date('2024-09-01'),
      goalStatement: 'Master React and build production-ready applications',
    },
  });

  const skill2 = await prisma.skill.create({
    data: {
      userId: testUser.id,
      name: 'Python Programming',
      category: 'Programming',
      level: 'advanced',
      description: 'Advanced Python for data science and automation',
      progress: 85,
      gradient: 'from-green-500 to-emerald-500',
      timeSpent: '120h',
      resourceCount: 15,
      durationMonths: 6,
      estimatedHours: 100,
      startDate: new Date('2024-06-01'),
      goalStatement: 'Become proficient in Python for data analysis',
    },
  });

  const skill3 = await prisma.skill.create({
    data: {
      userId: testUser.id,
      name: 'Machine Learning',
      category: 'Data Science',
      level: 'beginner',
      description: 'Introduction to ML algorithms and frameworks',
      progress: 25,
      gradient: 'from-purple-500 to-pink-500',
      timeSpent: '15h',
      resourceCount: 5,
      durationMonths: 4,
      estimatedHours: 80,
      startDate: new Date('2024-11-01'),
      goalStatement: 'Learn ML fundamentals and build first model',
    },
  });

  console.log('    ✓ Created 3 skills');

  // Create Milestones for skills
  const milestones = [
    { skillId: skill1.id, userId: testUser.id, name: 'Learn React Basics', status: 'completed', order: 1, progressPercentage: 100 },
    { skillId: skill1.id, userId: testUser.id, name: 'State Management with Redux', status: 'in-progress', order: 2, progressPercentage: 50 },
    { skillId: skill1.id, userId: testUser.id, name: 'Build First Project', status: 'pending', order: 3 },
    { skillId: skill2.id, userId: testUser.id, name: 'Python Fundamentals', status: 'completed', order: 1, progressPercentage: 100 },
    { skillId: skill2.id, userId: testUser.id, name: 'Data Structures in Python', status: 'completed', order: 2, progressPercentage: 100 },
    { skillId: skill2.id, userId: testUser.id, name: 'Pandas and NumPy', status: 'in-progress', order: 3, progressPercentage: 70 },
    { skillId: skill3.id, userId: testUser.id, name: 'ML Basics', status: 'in-progress', order: 1, progressPercentage: 25 },
    { skillId: skill3.id, userId: testUser.id, name: 'Supervised Learning', status: 'pending', order: 2 },
  ];

  for (const milestone of milestones) {
    await prisma.milestone.create({ data: milestone });
  }
  console.log('    ✓ Created 8 milestones');

  // Create Learning Resources
  const resources = [
    { skillId: skill1.id, userId: testUser.id, title: 'React Official Docs', type: 'link', url: 'https://react.dev', description: 'Official React documentation' },
    { skillId: skill1.id, userId: testUser.id, title: 'React Hooks Tutorial', type: 'link', url: 'https://react.dev/reference/react', description: 'Learn about React Hooks' },
    { skillId: skill2.id, userId: testUser.id, title: 'Python Notes', type: 'note', content: 'Key concepts: lists, dictionaries, list comprehensions, decorators', description: 'Personal notes on Python' },
    { skillId: skill2.id, userId: testUser.id, title: 'Pandas Cheat Sheet', type: 'link', url: 'https://pandas.pydata.org/docs/', description: 'Pandas documentation' },
    { skillId: skill3.id, userId: testUser.id, title: 'ML Course Notes', type: 'note', content: 'Linear regression, logistic regression, decision trees basics', description: 'Course notes' },
  ];

  for (const resource of resources) {
    await prisma.learningResource.create({ data: resource });
  }
  console.log('    ✓ Created 5 learning resources');

  // Create Tasks
  console.log('  ✅ Creating tasks...');
  const tasks = [
    {
      userId: testUser.id,
      title: 'Review Data Structures Notes',
      description: 'Go through BST and Graph algorithms',
      type: 'study',
      priority: 'high',
      status: 'pending',
      dueDate: new Date('2024-12-05'),
      estimatedMinutes: 120,
    },
    {
      userId: testUser.id,
      title: 'Practice LeetCode Problems',
      description: 'Solve 3 medium difficulty problems',
      type: 'skill',
      priority: 'medium',
      status: 'in-progress',
      dueDate: new Date('2024-12-08'),
      estimatedMinutes: 180,
      progressPercentage: 40,
    },
    {
      userId: testUser.id,
      title: 'Update Portfolio Website',
      description: 'Add new projects and update resume',
      type: 'personal',
      priority: 'low',
      status: 'pending',
      dueDate: new Date('2024-12-20'),
      estimatedMinutes: 90,
    },
    {
      userId: testUser.id,
      title: 'Prepare for Database Exam',
      description: 'Review SQL queries and normalization',
      type: 'study',
      priority: 'high',
      status: 'pending',
      dueDate: new Date('2024-12-18'),
      estimatedMinutes: 240,
    },
  ];

  for (const task of tasks) {
    await prisma.task.create({ data: task });
  }
  console.log('    ✓ Created 4 tasks');

  // Create Finances
  console.log('  💰 Creating finances...');
  const finances = [
    {
      userId: testUser.id,
      category: 'Food',
      amount: 500,
      description: 'Weekly groceries',
      type: 'expense',
      paymentMethod: 'cash',
      date: new Date('2024-11-25'),
    },
    {
      userId: testUser.id,
      category: 'Transportation',
      amount: 200,
      description: 'Bus fare for the week',
      type: 'expense',
      paymentMethod: 'digital',
      date: new Date('2024-11-26'),
    },
    {
      userId: testUser.id,
      category: 'Education',
      amount: 1500,
      description: 'Course materials and books',
      type: 'expense',
      paymentMethod: 'card',
      date: new Date('2024-11-20'),
    },
    {
      userId: testUser.id,
      category: 'Salary',
      amount: 5000,
      description: 'Part-time job salary',
      type: 'income',
      paymentMethod: 'bank_transfer',
      date: new Date('2024-11-30'),
    },
    {
      userId: testUser.id,
      category: 'Entertainment',
      amount: 300,
      description: 'Movie tickets',
      type: 'expense',
      paymentMethod: 'card',
      date: new Date('2024-11-28'),
    },
  ];

  for (const finance of finances) {
    await prisma.finance.create({ data: finance });
  }
  console.log('    ✓ Created 5 finance records');

  // Create Savings Goals
  const savingsGoal = await prisma.savingsGoal.create({
    data: {
      userId: testUser.id,
      title: 'Laptop Upgrade',
      targetAmount: 50000,
      currentAmount: 25000,
      category: 'education',
      dueDate: new Date('2025-06-30'),
      progress: 50,
      priority: 'high',
      status: 'active',
      description: 'Save for a new laptop for development work',
    },
  });

  const savingsGoal2 = await prisma.savingsGoal.create({
    data: {
      userId: testUser.id,
      title: 'Emergency Fund',
      targetAmount: 100000,
      currentAmount: 30000,
      category: 'emergency',
      progress: 30,
      priority: 'high',
      status: 'active',
      description: 'Build emergency fund for unexpected expenses',
    },
  });

  console.log('    ✓ Created 2 savings goals');

  // Create Monthly Budgets
  const budgets = [
    {
      userId: testUser.id,
      title: 'Food Budget',
      targetAmount: 2000,
      currentAmount: 1500,
      category: 'food',
      month: 12,
      year: 2024,
      status: 'active',
    },
    {
      userId: testUser.id,
      title: 'Education Budget',
      targetAmount: 3000,
      currentAmount: 1500,
      category: 'education',
      month: 12,
      year: 2024,
      status: 'active',
    },
    {
      userId: testUser.id,
      title: 'Entertainment Budget',
      targetAmount: 1000,
      currentAmount: 300,
      category: 'entertainment',
      month: 12,
      year: 2024,
      status: 'active',
    },
  ];

  for (const budget of budgets) {
    await prisma.monthlyBudget.create({ data: budget });
  }
  console.log('    ✓ Created 3 monthly budgets');

  // Create Journals
  console.log('  📔 Creating journals...');
  const journals = [
    {
      userId: testUser.id,
      title: 'Great Progress Today!',
      content: 'Finished the BST assignment and made good progress on the database project. Feeling productive!',
      mood: 'happy',
      tags: ['productive', 'academics', 'achievement'],
      date: new Date('2024-11-30'),
    },
    {
      userId: testUser.id,
      title: 'Learning React Hooks',
      content: 'Spent 3 hours learning about useState and useEffect. Starting to understand the patterns better.',
      mood: 'focused',
      tags: ['learning', 'react', 'programming'],
      date: new Date('2024-11-28'),
    },
    {
      userId: testUser.id,
      title: 'Weekend Reflection',
      content: 'This week was challenging with multiple assignments due. Need to better manage time next week.',
      mood: 'reflective',
      tags: ['reflection', 'time-management'],
      date: new Date('2024-11-25'),
    },
  ];

  for (const journal of journals) {
    await prisma.journal.create({ data: journal });
  }
  console.log('    ✓ Created 3 journal entries');

  // Create Habits
  console.log('  🔄 Creating habits...');
  const habits = [
    {
      userId: testUser.id,
      name: 'Morning Exercise',
      target: '30 minutes daily',
      time: '7:00 AM',
      streak: 12,
      completed: true,
      color: 'from-blue-500 to-cyan-500',
      icon: '💪',
      completionHistory: [
        { date: '2024-11-30', completed: true },
        { date: '2024-11-29', completed: true },
        { date: '2024-11-28', completed: false },
      ],
    },
    {
      userId: testUser.id,
      name: 'Code Practice',
      target: '1 hour daily',
      time: '8:00 PM',
      streak: 8,
      completed: false,
      color: 'from-purple-500 to-pink-500',
      icon: '💻',
      completionHistory: [
        { date: '2024-11-30', completed: false },
        { date: '2024-11-29', completed: true },
        { date: '2024-11-28', completed: true },
      ],
    },
    {
      userId: testUser.id,
      name: 'Read Books',
      target: '30 minutes daily',
      time: '10:00 PM',
      streak: 5,
      completed: true,
      color: 'from-green-500 to-emerald-500',
      icon: '📚',
      completionHistory: [
        { date: '2024-11-30', completed: true },
        { date: '2024-11-29', completed: true },
        { date: '2024-11-28', completed: true },
      ],
    },
  ];

  for (const habit of habits) {
    await prisma.habit.create({ data: habit });
  }
  console.log('    ✓ Created 3 habits');

  // Create Lifestyle Data
  console.log('  🏃 Creating lifestyle data...');
  const lifestyleData = [
    {
      userId: testUser.id,
      date: new Date('2024-11-30'),
      sleepHours: 7.5,
      exerciseMinutes: 30,
      waterIntake: 2.5,
      mealQuality: 'good',
      stressLevel: 3,
      notes: 'Good day, felt energetic',
    },
    {
      userId: testUser.id,
      date: new Date('2024-11-29'),
      sleepHours: 6.5,
      exerciseMinutes: 0,
      waterIntake: 2.0,
      mealQuality: 'average',
      stressLevel: 5,
      notes: 'Busy day with assignments',
    },
    {
      userId: testUser.id,
      date: new Date('2024-11-28'),
      sleepHours: 8.0,
      exerciseMinutes: 45,
      waterIntake: 3.0,
      mealQuality: 'excellent',
      stressLevel: 2,
      notes: 'Great workout session',
    },
  ];

  for (const lifestyle of lifestyleData) {
    await prisma.lifestyle.create({ data: lifestyle });
  }
  console.log('    ✓ Created 3 lifestyle records');

  // Create Notifications
  console.log('  🔔 Creating notifications...');
  const notifications = [
    {
      userId: testUser.id,
      type: 'info',
      title: 'Assignment Due Soon',
      message: 'Binary Search Tree assignment is due in 5 days',
      source: 'Academics',
      action: 'assignment_reminder',
      read: false,
    },
    {
      userId: testUser.id,
      type: 'success',
      title: 'Milestone Completed',
      message: 'Congratulations! You completed "Python Fundamentals" milestone',
      source: 'Skills',
      action: 'milestone_completed',
      read: false,
    },
    {
      userId: testUser.id,
      type: 'warning',
      title: 'Budget Alert',
      message: 'You have used 75% of your Food budget for this month',
      source: 'Finance',
      action: 'budget_warning',
      read: true,
    },
  ];

  for (const notification of notifications) {
    await prisma.notification.create({ data: notification });
  }
  console.log('    ✓ Created 3 notifications');

  // Create MindMap Folders and MindMaps
  console.log('  🗺️  Creating mind maps...');
  const folder1 = await prisma.mindMapFolder.create({
    data: {
      userId: testUser.id,
      name: 'Computer Science',
      description: 'Mind maps for CS courses',
      color: 'hsl(210, 100%, 50%)',
    },
  });

  const folder2 = await prisma.mindMapFolder.create({
    data: {
      userId: testUser.id,
      name: 'Skills',
      description: 'Learning paths and skill development',
      color: 'hsl(280, 100%, 50%)',
    },
  });

  const mindMap1 = await prisma.mindMap.create({
    data: {
      userId: testUser.id,
      folderId: folder1.id,
      title: 'Data Structures Overview',
      description: 'Overview of different data structures',
      type: 'course',
      nodes: JSON.stringify([
        { id: '1', label: 'Data Structures', position: { x: 0, y: 0 } },
        { id: '2', label: 'Arrays', position: { x: -100, y: 100 } },
        { id: '3', label: 'Linked Lists', position: { x: 100, y: 100 } },
        { id: '4', label: 'Trees', position: { x: 0, y: 200 } },
      ]),
      edges: JSON.stringify([
        { id: 'e1', source: '1', target: '2' },
        { id: 'e2', source: '1', target: '3' },
        { id: 'e3', source: '1', target: '4' },
      ]),
    },
  });

  const mindMap2 = await prisma.mindMap.create({
    data: {
      userId: testUser.id,
      folderId: folder2.id,
      title: 'React Learning Path',
      description: 'Steps to master React',
      type: 'skill',
      nodes: JSON.stringify([
        { id: '1', label: 'React Basics', position: { x: 0, y: 0 } },
        { id: '2', label: 'Hooks', position: { x: -100, y: 100 } },
        { id: '3', label: 'State Management', position: { x: 100, y: 100 } },
      ]),
      edges: JSON.stringify([
        { id: 'e1', source: '1', target: '2' },
        { id: 'e2', source: '1', target: '3' },
      ]),
    },
  });

  console.log('    ✓ Created 2 folders and 2 mind maps');

  // Create AI Recommendations
  console.log('  🤖 Creating AI recommendations...');
  const aiRecommendations = [
    {
      userId: testUser.id,
      skillId: skill1.id,
      title: 'Learn React Context API',
      priority: 'medium',
      estimatedTime: '2 hours',
      reason: 'Will help with state management in larger applications',
      completed: false,
    },
    {
      userId: testUser.id,
      skillId: skill3.id,
      title: 'Complete ML Basics Course',
      priority: 'high',
      estimatedTime: '10 hours',
      reason: 'Foundation for advanced ML concepts',
      completed: false,
    },
  ];

  for (const rec of aiRecommendations) {
    await prisma.aIRecommendation.create({ data: rec });
  }
  console.log('    ✓ Created 2 AI recommendations');

  console.log('\n✅ Test user created successfully!');
  console.log('📧 Email: test@example.com');
  console.log('🔑 Password: test123');
  console.log('📊 Summary:');
  console.log('   - 4 courses (3 active, 1 archived)');
  console.log('   - 6 class schedules');
  console.log('   - 5 assignments');
  console.log('   - 5 exams');
  console.log('   - 3 skills with 8 milestones and 5 resources');
  console.log('   - 4 tasks');
  console.log('   - 5 finance records, 2 savings goals, 3 budgets');
  console.log('   - 3 journal entries');
  console.log('   - 3 habits');
  console.log('   - 3 lifestyle records');
  console.log('   - 3 notifications');
  console.log('   - 2 mind map folders with 2 mind maps');
  console.log('   - 2 AI recommendations');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

