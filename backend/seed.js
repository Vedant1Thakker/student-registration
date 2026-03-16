const mongoose = require('mongoose');
const Student = require('./models/Student');
const Course = require('./models/Course');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/student_registration';

const courses = [
  {
    courseCode: 'CS101',
    title: 'Introduction to Computer Science',
    description: 'Fundamental concepts of programming and computer science. Learn about algorithms, data structures, and problem-solving using Python.',
    instructor: { name: 'Dr. Alan Turing', email: 'a.turing@college.edu', department: 'Computer Science' },
    credits: 3, department: 'Computer Science', level: '100',
    schedule: { days: ['Mon', 'Wed', 'Fri'], startTime: '09:00', endTime: '10:00', room: 'CS-101' },
    semester: 'Fall 2025', capacity: 40, category: 'Core',
    tags: ['programming', 'python', 'algorithms']
  },
  {
    courseCode: 'CS201',
    title: 'Data Structures & Algorithms',
    description: 'Advanced study of data structures including trees, graphs, heaps, and algorithm design techniques.',
    instructor: { name: 'Dr. Grace Hopper', email: 'g.hopper@college.edu', department: 'Computer Science' },
    credits: 4, department: 'Computer Science', level: '200',
    schedule: { days: ['Tue', 'Thu'], startTime: '11:00', endTime: '13:00', room: 'CS-205' },
    semester: 'Fall 2025', capacity: 35, category: 'Core', prerequisites: ['CS101'],
    tags: ['data structures', 'algorithms', 'java']
  },
  {
    courseCode: 'CS301',
    title: 'Web Development',
    description: 'Full-stack web development using HTML5, CSS3, JavaScript, Node.js, and modern frameworks.',
    instructor: { name: 'Prof. Tim Berners-Lee', email: 't.berners@college.edu', department: 'Computer Science' },
    credits: 3, department: 'Computer Science', level: '300',
    schedule: { days: ['Mon', 'Wed'], startTime: '14:00', endTime: '15:30', room: 'CS-Lab1' },
    semester: 'Fall 2025', capacity: 30, category: 'Elective', prerequisites: ['CS101'],
    tags: ['html', 'css', 'javascript', 'nodejs']
  },
  {
    courseCode: 'CS401',
    title: 'Machine Learning',
    description: 'Introduction to machine learning algorithms, neural networks, and their applications in real-world problems.',
    instructor: { name: 'Dr. Andrew Ng', email: 'a.ng@college.edu', department: 'Computer Science' },
    credits: 4, department: 'Computer Science', level: '400',
    schedule: { days: ['Tue', 'Thu'], startTime: '14:00', endTime: '16:00', room: 'CS-301' },
    semester: 'Fall 2025', capacity: 25, category: 'Elective', prerequisites: ['CS201', 'MATH201'],
    tags: ['AI', 'neural networks', 'python']
  },
  {
    courseCode: 'MATH101',
    title: 'Calculus I',
    description: 'Limits, derivatives, and integrals of single-variable functions with applications.',
    instructor: { name: 'Prof. Carl Gauss', email: 'c.gauss@college.edu', department: 'Mathematics' },
    credits: 4, department: 'Mathematics', level: '100',
    schedule: { days: ['Mon', 'Tue', 'Wed', 'Thu'], startTime: '08:00', endTime: '09:00', room: 'MATH-101' },
    semester: 'Fall 2025', capacity: 50, category: 'Core',
    tags: ['calculus', 'mathematics', 'derivatives']
  },
  {
    courseCode: 'MATH201',
    title: 'Linear Algebra',
    description: 'Vectors, matrices, linear transformations, eigenvalues, and applications in science and engineering.',
    instructor: { name: 'Dr. Emmy Noether', email: 'e.noether@college.edu', department: 'Mathematics' },
    credits: 3, department: 'Mathematics', level: '200',
    schedule: { days: ['Mon', 'Wed', 'Fri'], startTime: '10:00', endTime: '11:00', room: 'MATH-202' },
    semester: 'Fall 2025', capacity: 40, category: 'Core', prerequisites: ['MATH101'],
    tags: ['linear algebra', 'matrices', 'vectors']
  },
  {
    courseCode: 'PHY101',
    title: 'Physics I: Mechanics',
    description: 'Classical mechanics, kinematics, dynamics, energy, and momentum.',
    instructor: { name: 'Prof. Isaac Newton', email: 'i.newton@college.edu', department: 'Physics' },
    credits: 4, department: 'Physics', level: '100',
    schedule: { days: ['Tue', 'Thu'], startTime: '09:00', endTime: '11:00', room: 'PHY-101' },
    semester: 'Fall 2025', capacity: 45, category: 'Core',
    tags: ['physics', 'mechanics', 'kinematics']
  },
  {
    courseCode: 'BUS101',
    title: 'Introduction to Business',
    description: 'Overview of business principles including management, marketing, finance, and entrepreneurship.',
    instructor: { name: 'Prof. Peter Drucker', email: 'p.drucker@college.edu', department: 'Business' },
    credits: 3, department: 'Business', level: '100',
    schedule: { days: ['Mon', 'Wed', 'Fri'], startTime: '13:00', endTime: '14:00', room: 'BUS-101' },
    semester: 'Fall 2025', capacity: 60, category: 'Core',
    tags: ['business', 'management', 'entrepreneurship']
  },
  {
    courseCode: 'CS102L',
    title: 'Programming Lab',
    description: 'Hands-on programming lab complementing CS101. Practice coding problems and projects.',
    instructor: { name: 'Dr. Ada Lovelace', email: 'a.lovelace@college.edu', department: 'Computer Science' },
    credits: 1, department: 'Computer Science', level: '100',
    schedule: { days: ['Fri'], startTime: '14:00', endTime: '17:00', room: 'CS-Lab2' },
    semester: 'Fall 2025', capacity: 20, category: 'Lab', prerequisites: ['CS101'],
    tags: ['lab', 'programming', 'python']
  },
  {
    courseCode: 'ENG101',
    title: 'Technical Writing',
    description: 'Effective communication skills for STEM professionals including reports, proposals, and presentations.',
    instructor: { name: 'Prof. George Orwell', email: 'g.orwell@college.edu', department: 'Arts & Humanities' },
    credits: 2, department: 'Arts & Humanities', level: '100',
    schedule: { days: ['Tue', 'Thu'], startTime: '13:00', endTime: '14:00', room: 'ENG-101' },
    semester: 'Fall 2025', capacity: 35, category: 'Core',
    tags: ['writing', 'communication', 'technical']
  },
  {
    courseCode: 'ECON101',
    title: 'Microeconomics',
    description: 'Principles of microeconomics: supply and demand, market structures, and consumer behavior.',
    instructor: { name: 'Prof. Adam Smith', email: 'a.smith@college.edu', department: 'Economics' },
    credits: 3, department: 'Economics', level: '100',
    schedule: { days: ['Mon', 'Wed'], startTime: '11:00', endTime: '12:30', room: 'ECON-201' },
    semester: 'Fall 2025', capacity: 55, category: 'Core',
    tags: ['economics', 'microeconomics', 'markets']
  },
  {
    courseCode: 'CS501',
    title: 'Cloud Computing & DevOps',
    description: 'Modern cloud infrastructure, containerization with Docker/Kubernetes, CI/CD pipelines.',
    instructor: { name: 'Dr. Werner Vogels', email: 'w.vogels@college.edu', department: 'Computer Science' },
    credits: 3, department: 'Computer Science', level: '500',
    schedule: { days: ['Wed', 'Fri'], startTime: '15:00', endTime: '16:30', room: 'CS-401' },
    semester: 'Fall 2025', capacity: 20, category: 'Elective', prerequisites: ['CS301'],
    tags: ['cloud', 'docker', 'kubernetes', 'devops']
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    await Course.deleteMany({});
    await Student.deleteMany({});
    console.log('Cleared existing data');

    await Course.insertMany(courses);
    console.log(`✅ Seeded ${courses.length} courses`);

    // Create admin user
    await Student.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@college.edu',
      password: 'admin123',
      department: 'Computer Science',
      year: 1,
      role: 'admin',
      phone: '1234567890'
    });
    console.log('✅ Created admin user: admin@college.edu / admin123');

    // Create sample student
    await Student.create({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@student.edu',
      password: 'student123',
      department: 'Computer Science',
      year: 2,
      phone: '9876543210'
    });
    console.log('✅ Created sample student: john.doe@student.edu / student123');

    console.log('\n🎉 Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
};

seedDB();
