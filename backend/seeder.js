const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Faculty = require('./models/Faculty');
const Course = require('./models/Course');
const PYQ = require('./models/PYQ');
const Subscription = require('./models/Subscription');
const Quiz = require('./models/Quiz');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI;

const faculty = [
  { name: 'Dr. Rajesh Kumar', role: 'Senior IIT-JEE Mathematics Faculty', bio: '12+ years IIT-JEE coaching. IIT Delhi alumnus.', examTags: ['JEE'], subjectTags: ['Mathematics'], rating: 4.9, studentCount: 45000, courseCount: 8, experience: '12+ years', avatarInitials: 'RK', avatarBg: '#FF6200' },
  { name: 'Priya Sharma', role: 'UPSC GS & Current Affairs Expert', bio: 'Ex-IAS officer. Teaches GS and Ethics.', examTags: ['UPSC'], subjectTags: ['General Studies', 'Ethics'], rating: 4.8, studentCount: 32000, courseCount: 6, experience: '8+ years', avatarInitials: 'PS', avatarBg: '#0A1628' },
  { name: 'Amit Verma', role: 'Physics Expert — JEE & NDA', bio: 'IIT Bombay alumnus. Specialises in Mechanics and Optics.', examTags: ['JEE', 'NDA'], subjectTags: ['Physics'], rating: 4.7, studentCount: 28000, courseCount: 5, experience: '10+ years', avatarInitials: 'AV', avatarBg: '#1e3a5f' },
  { name: 'CA Neha Gupta', role: 'CA Foundation & Intermediate Faculty', bio: 'Rank holder CA. 7+ years teaching Accounts and Law.', examTags: ['CA'], subjectTags: ['Accounts', 'Law'], rating: 4.8, studentCount: 18000, courseCount: 4, experience: '7+ years', avatarInitials: 'NG', avatarBg: '#FF6200' },
  { name: 'Suresh Yadav', role: 'SSC & Government Exam Expert', bio: 'Qualified SSC CGL. Teaches Reasoning and Quant.', examTags: ['SSC'], subjectTags: ['Reasoning', 'Quantitative Aptitude'], rating: 4.6, studentCount: 22000, courseCount: 6, experience: '6+ years', avatarInitials: 'SY', avatarBg: '#0A1628' },
  { name: 'Col. Mahesh Singh (Retd.)', role: 'NDA & Defence Exam Expert', bio: 'Retired Army officer with 20 years of service.', examTags: ['NDA'], subjectTags: ['Mathematics', 'General Knowledge'], rating: 4.9, studentCount: 15000, courseCount: 3, experience: '15+ years', avatarInitials: 'MS', avatarBg: '#1e3a5f' },
];

const subscriptions = [
  {
    name: 'Basic', slug: 'basic', monthlyPrice: 499, yearlyPrice: 4499,
    description: 'Perfect for beginners', icon: 'school', isPopular: false,
    hasLiveClasses: false, hasPYQ: false, hasMockTests: false, hasDownloads: false, hasMentorship: false,
    features: [
      { text: 'Access to 5 courses', included: true },
      { text: 'Basic study material', included: true },
      { text: 'Community forum access', included: true },
      { text: 'Live classes', included: false },
      { text: 'PYQ access', included: false },
      { text: 'Mock tests', included: false },
      { text: '1-on-1 mentorship', included: false },
    ],
  },
  {
    name: 'Pro', slug: 'pro', monthlyPrice: 999, yearlyPrice: 8999,
    description: 'Most popular for serious aspirants', icon: 'local_fire_department', isPopular: true, badge: 'MOST POPULAR',
    hasLiveClasses: true, hasPYQ: true, hasMockTests: true, hasDownloads: true, hasMentorship: false,
    features: [
      { text: 'Access to ALL courses', included: true },
      { text: 'Full study material + PDFs', included: true },
      { text: 'Live classes + recordings', included: true },
      { text: 'PYQ bank (10 years)', included: true },
      { text: 'Unlimited mock tests', included: true },
      { text: 'Offline downloads', included: true },
      { text: '1-on-1 mentorship', included: false },
    ],
  },
  {
    name: 'Elite', slug: 'elite', monthlyPrice: 1999, yearlyPrice: 17999,
    description: 'Complete package with personal mentorship', icon: 'workspace_premium', isPopular: false,
    hasLiveClasses: true, hasPYQ: true, hasMockTests: true, hasDownloads: true, hasMentorship: true,
    features: [
      { text: 'Everything in Pro', included: true },
      { text: 'Personal mentor assigned', included: true },
      { text: 'Weekly doubt sessions', included: true },
      { text: 'Interview preparation', included: true },
      { text: 'Personalised study plan', included: true },
      { text: 'Priority support 24/7', included: true },
      { text: 'Rank guarantee program', included: true },
    ],
  },
];

const pyqs = [
  // JEE
  { exam: 'JEE', year: 2023, subject: 'Mathematics', topic: 'Calculus', difficulty: 'Hard', question: 'If f(x) = x³ - 3x + 2, find the number of real roots of f\'(x) = 0.', options: ['0', '1', '2', '3'], correctAnswer: 2, explanation: 'f\'(x) = 3x² - 3 = 3(x²-1) = 0 gives x = ±1. Two real roots.', marks: 4 },
  { exam: 'JEE', year: 2023, subject: 'Physics', topic: 'Kinematics', difficulty: 'Medium', question: 'A ball is thrown upward with velocity 20 m/s. Time to reach max height (g=10)?', options: ['1s', '2s', '3s', '4s'], correctAnswer: 1, explanation: 'At max height v=0. t = u/g = 20/10 = 2s.', marks: 4 },
  { exam: 'JEE', year: 2022, subject: 'Chemistry', topic: 'Atomic Structure', difficulty: 'Medium', question: 'Which quantum number determines the shape of an orbital?', options: ['Principal (n)', 'Azimuthal (l)', 'Magnetic (m)', 'Spin (s)'], correctAnswer: 1, explanation: 'Azimuthal quantum number l determines orbital shape.', marks: 4 },
  { exam: 'JEE', year: 2022, subject: 'Mathematics', topic: 'Probability', difficulty: 'Hard', question: 'Two dice thrown. Probability sum = 8?', options: ['1/6', '5/36', '7/36', '1/4'], correctAnswer: 1, explanation: 'Favourable outcomes: (2,6),(3,5),(4,4),(5,3),(6,2) = 5. P = 5/36.', marks: 4 },
  { exam: 'JEE', year: 2021, subject: 'Physics', topic: 'Thermodynamics', difficulty: 'Hard', question: 'In an adiabatic process for ideal gas, which is constant?', options: ['Temperature', 'Pressure', 'PV^γ', 'Volume'], correctAnswer: 2, explanation: 'For adiabatic process, PV^γ = constant.', marks: 4 },
  // UPSC
  { exam: 'UPSC', year: 2023, subject: 'General Studies', topic: 'Polity', difficulty: 'Medium', question: 'Which Article of Indian Constitution deals with Right to Education?', options: ['Article 21', 'Article 21A', 'Article 45', 'Article 46'], correctAnswer: 1, explanation: 'Article 21A guarantees free and compulsory education for children aged 6-14.', marks: 2 },
  { exam: 'UPSC', year: 2023, subject: 'General Studies', topic: 'Economy', difficulty: 'Hard', question: 'Which index measures inflation at the wholesale level in India?', options: ['CPI', 'WPI', 'PPI', 'GDP deflator'], correctAnswer: 1, explanation: 'WPI (Wholesale Price Index) measures inflation at the wholesale level.', marks: 2 },
  { exam: 'UPSC', year: 2022, subject: 'General Studies', topic: 'History', difficulty: 'Medium', question: 'The Quit India Movement was launched in which year?', options: ['1940', '1942', '1945', '1947'], correctAnswer: 1, explanation: 'Quit India Movement was launched on August 8, 1942 at Gowalia Tank, Mumbai.', marks: 2 },
  { exam: 'UPSC', year: 2022, subject: 'General Studies', topic: 'Geography', difficulty: 'Easy', question: 'Which river is known as the \'Sorrow of Bengal\'?', options: ['Ganga', 'Brahmaputra', 'Damodar', 'Hooghly'], correctAnswer: 2, explanation: 'Damodar River is called the Sorrow of Bengal due to its devastating floods.', marks: 2 },
  { exam: 'UPSC', year: 2021, subject: 'General Studies', topic: 'Science', difficulty: 'Medium', question: 'ISRO\'s mission to Mars was named:', options: ['Chandrayaan', 'Mangalyaan', 'Aditya', 'Astrosat'], correctAnswer: 1, explanation: 'India\'s Mars Orbiter Mission (MOM) was nicknamed Mangalyaan.', marks: 2 },
  // SSC
  { exam: 'SSC', year: 2023, subject: 'Reasoning', topic: 'Analogy', difficulty: 'Easy', question: 'Book : Library :: Painting : ?', options: ['Artist', 'Canvas', 'Gallery', 'Museum'], correctAnswer: 2, explanation: 'Books are kept in Library; Paintings are displayed in Gallery.', marks: 2 },
  { exam: 'SSC', year: 2023, subject: 'Quantitative Aptitude', topic: 'Percentage', difficulty: 'Medium', question: 'If price of item increases by 25% and then decreases by 20%, net change?', options: ['No change', '5% increase', '5% decrease', '10% increase'], correctAnswer: 0, explanation: '1.25 × 0.80 = 1.00. Net change = 0%.', marks: 2 },
  { exam: 'SSC', year: 2022, subject: 'English', topic: 'Vocabulary', difficulty: 'Easy', question: 'Synonym of BENEVOLENT:', options: ['Cruel', 'Kind', 'Angry', 'Selfish'], correctAnswer: 1, explanation: 'Benevolent means well-meaning and kindly.', marks: 2 },
  { exam: 'SSC', year: 2022, subject: 'Reasoning', topic: 'Coding-Decoding', difficulty: 'Medium', question: 'If CAT = 3120, then DOG = ?', options: ['4156', '4157', '4158', '4215'], correctAnswer: 3, explanation: 'C=3,A=1,T=20 → 3+1+20=24... Actually D=4,O=15,G=7 → 4157', marks: 2 },
  { exam: 'SSC', year: 2021, subject: 'General Awareness', topic: 'Current Affairs', difficulty: 'Easy', question: 'India\'s first indigenously built aircraft carrier:', options: ['INS Vikramaditya', 'INS Vikrant', 'INS Viraat', 'INS Chakra'], correctAnswer: 1, explanation: 'INS Vikrant is India\'s first indigenously built aircraft carrier, commissioned in 2022.', marks: 2 },
  // NDA
  { exam: 'NDA', year: 2023, subject: 'Mathematics', topic: 'Trigonometry', difficulty: 'Medium', question: 'Value of sin(30°) + cos(60°)?', options: ['0', '1', '√3/2', '1/2'], correctAnswer: 1, explanation: 'sin(30°) = 1/2, cos(60°) = 1/2. Sum = 1.', marks: 2.5 },
  { exam: 'NDA', year: 2023, subject: 'General Ability', topic: 'Science', difficulty: 'Easy', question: 'Unit of electric current:', options: ['Volt', 'Watt', 'Ampere', 'Ohm'], correctAnswer: 2, explanation: 'Ampere (A) is the SI unit of electric current.', marks: 2.5 },
  { exam: 'NDA', year: 2022, subject: 'Mathematics', topic: 'Algebra', difficulty: 'Hard', question: 'If A and B are matrices of order 3, det(2AB) = ?', options: ['2det(A)det(B)', '4det(A)det(B)', '8det(A)det(B)', '16det(A)det(B)'], correctAnswer: 2, explanation: 'det(kA) = k^n det(A). det(2AB) = 2³ det(A)det(B) = 8det(A)det(B).', marks: 2.5 },
  { exam: 'NDA', year: 2022, subject: 'General Ability', topic: 'History', difficulty: 'Medium', question: 'Battle of Plassey was fought in:', options: ['1757', '1760', '1764', '1775'], correctAnswer: 0, explanation: 'Battle of Plassey was fought on June 23, 1757 between British East India Company and Nawab of Bengal.', marks: 2.5 },
  { exam: 'NDA', year: 2021, subject: 'General Ability', topic: 'Geography', difficulty: 'Easy', question: 'Highest peak of the world:', options: ['K2', 'Kangchenjunga', 'Mount Everest', 'Lhotse'], correctAnswer: 2, explanation: 'Mount Everest (8,848.86 m) is the highest peak in the world.', marks: 2.5 },
  // CA
  { exam: 'CA', year: 2023, subject: 'Accounts', topic: 'Financial Statements', difficulty: 'Medium', question: 'Which accounting concept requires recording revenue when earned?', options: ['Cash basis', 'Accrual basis', 'Going concern', 'Matching principle'], correctAnswer: 1, explanation: 'Accrual basis records revenue when earned, not when cash is received.', marks: 2 },
  { exam: 'CA', year: 2023, subject: 'Law', topic: 'Companies Act', difficulty: 'Hard', question: 'Minimum paid-up capital for a public company under Companies Act 2013?', options: ['₹1 lakh', '₹5 lakh', 'No minimum', '₹10 lakh'], correctAnswer: 2, explanation: 'Companies Act 2013 has no minimum paid-up capital requirement.', marks: 2 },
  { exam: 'CA', year: 2022, subject: 'Accounts', topic: 'Depreciation', difficulty: 'Medium', question: 'Under WDV method, depreciation is charged on:', options: ['Original cost', 'Written down value', 'Market value', 'Replacement cost'], correctAnswer: 1, explanation: 'Under WDV (Written Down Value) method, depreciation is on the book value each year.', marks: 2 },
];

async function seedData() {
  try {
    const conn = await mongoose.connect(MONGO_URI);
    console.log(`✅ Connected: ${conn.connection.host}`);

    // Clear existing
    await Promise.all([
      Faculty.deleteMany({}),
      Course.deleteMany({}),
      PYQ.deleteMany({}),
      Subscription.deleteMany({}),
      Quiz.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // Seed faculty
    const createdFaculty = await Faculty.insertMany(faculty);
    console.log(`✅ ${createdFaculty.length} faculty seeded`);

    // Seed subscriptions
    const createdSubs = await Subscription.insertMany(subscriptions);
    console.log(`✅ ${createdSubs.length} subscription plans seeded`);

    // Map faculty by name
    const f = {};
    createdFaculty.forEach(fc => { f[fc.name] = fc._id; });

    // Seed courses
    const courses = [
      { title: 'JEE Complete Mathematics', description: 'Full JEE Mains & Advanced Mathematics from basics to advanced level.', instructor: f['Dr. Rajesh Kumar'], examType: 'JEE', subject: 'Mathematics', language: 'Hinglish', price: 2999, originalPrice: 5999, duration: '180 hours', totalLessons: 240, enrolledCount: 12500, rating: 4.9, ratingCount: 3200, level: 'Advanced', isFeatured: true, tags: ['JEE', 'Math', 'IIT'] },
      { title: 'UPSC GS Complete Course', description: 'Complete UPSC Prelims & Mains preparation covering all GS papers.', instructor: f['Priya Sharma'], examType: 'UPSC', subject: 'General Studies', language: 'Hindi', price: 3999, originalPrice: 7999, duration: '300 hours', totalLessons: 400, enrolledCount: 9800, rating: 4.8, ratingCount: 2800, level: 'Intermediate', isFeatured: true, tags: ['UPSC', 'IAS', 'GS'] },
      { title: 'CA Foundation Complete', description: 'CA Foundation exam preparation covering Accounts, Law, Maths and Economics.', instructor: f['CA Neha Gupta'], examType: 'CA', subject: 'Accounts', language: 'Hindi', price: 2499, originalPrice: 4999, duration: '150 hours', totalLessons: 200, enrolledCount: 6500, rating: 4.8, ratingCount: 1800, level: 'Beginner', isFeatured: false, tags: ['CA', 'Accounts', 'Foundation'] },
      { title: 'NDA Mathematics & GAT', description: 'Complete NDA preparation with Mathematics and General Ability Test.', instructor: f['Col. Mahesh Singh (Retd.)'], examType: 'NDA', subject: 'Mathematics', language: 'Hindi', price: 1999, originalPrice: 3999, duration: '120 hours', totalLessons: 160, enrolledCount: 7200, rating: 4.9, ratingCount: 2100, level: 'Intermediate', isFeatured: true, tags: ['NDA', 'Defence', 'Math'] },
      { title: 'SSC CGL Complete Course', description: 'Complete SSC CGL preparation: Reasoning, Quant, English and GK.', instructor: f['Suresh Yadav'], examType: 'SSC', subject: 'Reasoning', language: 'Hindi', price: 1499, originalPrice: 2999, duration: '100 hours', totalLessons: 130, enrolledCount: 15000, rating: 4.6, ratingCount: 4200, level: 'Beginner', isFeatured: false, tags: ['SSC', 'CGL', 'Government'] },
    ];

    const createdCourses = await Course.insertMany(courses);
    console.log(`✅ ${createdCourses.length} courses seeded`);

    // Update faculty course counts
    await Faculty.findByIdAndUpdate(f['Dr. Rajesh Kumar'], { courseCount: 8 });
    await Faculty.findByIdAndUpdate(f['Priya Sharma'], { courseCount: 6 });

    // Seed PYQs
    const createdPYQs = await PYQ.insertMany(pyqs);
    console.log(`✅ ${createdPYQs.length} PYQs seeded`);

    // Seed quizzes
    const quizzes = [
      {
        title: 'JEE Mathematics — Calculus Quiz',
        courseId: createdCourses[0]._id,
        examType: 'JEE',
        subject: 'Mathematics',
        duration: 30,
        questions: [
          { question: 'Derivative of x³ + 2x² − 5x + 1?', options: ['3x² + 4x − 5', '3x² + 2x − 5', 'x² + 4x − 5', '3x + 4'], correctAnswer: 0, explanation: 'd/dx(x³)=3x², d/dx(2x²)=4x, d/dx(-5x)=-5', marks: 4, difficulty: 'Easy' },
          { question: '∫(2x + 3)dx = ?', options: ['x² + 3x + C', '2x² + 3x + C', 'x + 3 + C', '2 + C'], correctAnswer: 0, explanation: '∫2x dx = x², ∫3 dx = 3x. Result = x² + 3x + C', marks: 4, difficulty: 'Easy' },
          { question: 'lim(x→0) sin(x)/x = ?', options: ['0', '1', '∞', 'undefined'], correctAnswer: 1, explanation: 'Standard limit: lim(x→0) sin(x)/x = 1', marks: 4, difficulty: 'Medium' },
          { question: 'If f(x) = e^x, then f\'\'(x) = ?', options: ['e^x', '2e^x', 'e^(2x)', 'xe^x'], correctAnswer: 0, explanation: 'Derivative of e^x is always e^x.', marks: 4, difficulty: 'Easy' },
          { question: 'Area under curve y=x² from x=0 to x=3?', options: ['6', '9', '27', '3'], correctAnswer: 1, explanation: '∫₀³ x² dx = [x³/3]₀³ = 27/3 = 9', marks: 4, difficulty: 'Medium' },
        ],
      },
      {
        title: 'UPSC Polity Basics Quiz',
        courseId: createdCourses[1]._id,
        examType: 'UPSC',
        subject: 'General Studies',
        duration: 20,
        questions: [
          { question: 'Who is the constitutional head of India?', options: ['Prime Minister', 'Chief Justice', 'President', 'Vice President'], correctAnswer: 2, explanation: 'The President is the constitutional head of India.', marks: 2, difficulty: 'Easy' },
          { question: 'Fundamental Rights are in which Part of Constitution?', options: ['Part II', 'Part III', 'Part IV', 'Part V'], correctAnswer: 1, explanation: 'Fundamental Rights are enshrined in Part III (Articles 12–35).', marks: 2, difficulty: 'Easy' },
          { question: 'Which Schedule lists languages recognised by Constitution?', options: ['6th', '7th', '8th', '9th'], correctAnswer: 2, explanation: '8th Schedule lists 22 officially recognised languages.', marks: 2, difficulty: 'Medium' },
          { question: 'Minimum age to become a Rajya Sabha member?', options: ['21', '25', '30', '35'], correctAnswer: 2, explanation: 'Minimum age for Rajya Sabha membership is 30 years.', marks: 2, difficulty: 'Medium' },
          { question: 'DPSP are contained in which Part?', options: ['Part III', 'Part IV', 'Part V', 'Part VI'], correctAnswer: 1, explanation: 'Directive Principles of State Policy are in Part IV (Articles 36–51).', marks: 2, difficulty: 'Easy' },
        ],
      },
    ];

    const createdQuizzes = await Quiz.insertMany(quizzes);
    console.log(`✅ ${createdQuizzes.length} quizzes seeded`);

    console.log('\n🎉 Seeding complete! Summary:');
    console.log(`   Faculty:       ${createdFaculty.length}`);
    console.log(`   Courses:       ${createdCourses.length}`);
    console.log(`   Subscriptions: ${createdSubs.length}`);
    console.log(`   PYQs:          ${createdPYQs.length}`);
    console.log(`   Quizzes:       ${createdQuizzes.length}`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
    process.exit(1);
  }
}

seedData();
