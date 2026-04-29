// Default syllabus templates for each exam type
// Used to auto-create a syllabus when a student first accesses it

const syllabusTemplates = {
  JEE: [
    {
      title: 'Physics',
      topics: [
        { name: 'Kinematics', importance: 'High' },
        { name: 'Laws of Motion', importance: 'High' },
        { name: 'Work, Energy & Power', importance: 'High' },
        { name: 'Rotational Motion', importance: 'Medium' },
        { name: 'Gravitation', importance: 'Medium' },
        { name: 'Thermodynamics', importance: 'High' },
        { name: 'Waves & Oscillations', importance: 'Medium' },
        { name: 'Electrostatics', importance: 'High' },
        { name: 'Current Electricity', importance: 'High' },
        { name: 'Magnetic Effects', importance: 'High' },
        { name: 'Electromagnetic Induction', importance: 'High' },
        { name: 'Optics', importance: 'Medium' },
        { name: 'Modern Physics', importance: 'High' },
      ],
    },
    {
      title: 'Chemistry',
      topics: [
        { name: 'Atomic Structure', importance: 'High' },
        { name: 'Chemical Bonding', importance: 'High' },
        { name: 'Thermodynamics', importance: 'High' },
        { name: 'Equilibrium', importance: 'High' },
        { name: 'Electrochemistry', importance: 'Medium' },
        { name: 'Organic Chemistry Basics', importance: 'High' },
        { name: 'Hydrocarbons', importance: 'Medium' },
        { name: 'Carbonyl Compounds', importance: 'High' },
        { name: 'Coordination Compounds', importance: 'Medium' },
        { name: 'p-Block Elements', importance: 'Medium' },
      ],
    },
    {
      title: 'Mathematics',
      topics: [
        { name: 'Sets, Relations & Functions', importance: 'Medium' },
        { name: 'Complex Numbers', importance: 'High' },
        { name: 'Quadratic Equations', importance: 'High' },
        { name: 'Sequences & Series', importance: 'Medium' },
        { name: 'Permutations & Combinations', importance: 'High' },
        { name: 'Binomial Theorem', importance: 'Medium' },
        { name: 'Matrices & Determinants', importance: 'High' },
        { name: 'Limits, Continuity & Differentiability', importance: 'High' },
        { name: 'Integral Calculus', importance: 'High' },
        { name: 'Differential Equations', importance: 'Medium' },
        { name: 'Coordinate Geometry', importance: 'High' },
        { name: 'Vector Algebra', importance: 'Medium' },
        { name: 'Probability', importance: 'High' },
      ],
    },
  ],

  UPSC: [
    {
      title: 'General Studies I — History & Geography',
      topics: [
        { name: 'Indian History — Ancient', importance: 'Medium' },
        { name: 'Indian History — Medieval', importance: 'Medium' },
        { name: 'Indian National Movement', importance: 'High' },
        { name: 'World History', importance: 'Medium' },
        { name: 'Physical Geography', importance: 'High' },
        { name: 'Indian Geography', importance: 'High' },
        { name: 'World Geography', importance: 'Medium' },
        { name: 'Social Issues', importance: 'High' },
      ],
    },
    {
      title: 'General Studies II — Polity & Governance',
      topics: [
        { name: 'Indian Constitution', importance: 'High' },
        { name: 'Functions of Government', importance: 'High' },
        { name: 'Parliament & State Legislature', importance: 'High' },
        { name: 'Panchayati Raj & Local Bodies', importance: 'Medium' },
        { name: 'Government Schemes', importance: 'High' },
        { name: 'International Relations', importance: 'High' },
        { name: 'Social Justice', importance: 'Medium' },
      ],
    },
    {
      title: 'General Studies III — Economy & Environment',
      topics: [
        { name: 'Indian Economy & Planning', importance: 'High' },
        { name: 'Agriculture', importance: 'High' },
        { name: 'Infrastructure', importance: 'Medium' },
        { name: 'Science & Technology', importance: 'High' },
        { name: 'Environment & Ecology', importance: 'High' },
        { name: 'Disaster Management', importance: 'Medium' },
        { name: 'Security Issues', importance: 'Medium' },
      ],
    },
    {
      title: 'General Studies IV — Ethics',
      topics: [
        { name: 'Ethics & Human Interface', importance: 'High' },
        { name: 'Attitude & Aptitude', importance: 'High' },
        { name: 'Emotional Intelligence', importance: 'Medium' },
        { name: 'Public Service Values', importance: 'High' },
        { name: 'Case Studies', importance: 'High' },
      ],
    },
  ],

  SSC: [
    {
      title: 'General Intelligence & Reasoning',
      topics: [
        { name: 'Analogy', importance: 'High' },
        { name: 'Coding-Decoding', importance: 'High' },
        { name: 'Series', importance: 'High' },
        { name: 'Blood Relations', importance: 'Medium' },
        { name: 'Direction & Distance', importance: 'Medium' },
        { name: 'Matrix & Ranking', importance: 'Medium' },
      ],
    },
    {
      title: 'Quantitative Aptitude',
      topics: [
        { name: 'Number System', importance: 'High' },
        { name: 'Percentage & Profit-Loss', importance: 'High' },
        { name: 'Time, Speed & Distance', importance: 'High' },
        { name: 'Algebra', importance: 'High' },
        { name: 'Geometry & Mensuration', importance: 'High' },
        { name: 'Trigonometry', importance: 'Medium' },
        { name: 'Data Interpretation', importance: 'High' },
      ],
    },
    {
      title: 'English Language',
      topics: [
        { name: 'Reading Comprehension', importance: 'High' },
        { name: 'Fill in the Blanks', importance: 'Medium' },
        { name: 'Error Detection', importance: 'High' },
        { name: 'Cloze Test', importance: 'High' },
        { name: 'Para Jumbles', importance: 'Medium' },
        { name: 'Vocabulary', importance: 'High' },
      ],
    },
    {
      title: 'General Awareness',
      topics: [
        { name: 'Current Affairs', importance: 'High' },
        { name: 'History', importance: 'Medium' },
        { name: 'Geography', importance: 'Medium' },
        { name: 'Polity', importance: 'High' },
        { name: 'Economy', importance: 'Medium' },
        { name: 'Science & Technology', importance: 'Medium' },
      ],
    },
  ],

  NDA: [
    {
      title: 'Mathematics',
      topics: [
        { name: 'Algebra', importance: 'High' },
        { name: 'Matrices & Determinants', importance: 'High' },
        { name: 'Trigonometry', importance: 'High' },
        { name: 'Differential Calculus', importance: 'High' },
        { name: 'Integral Calculus', importance: 'High' },
        { name: 'Differential Equations', importance: 'Medium' },
        { name: 'Vector Algebra', importance: 'Medium' },
        { name: 'Statistics & Probability', importance: 'High' },
      ],
    },
    {
      title: 'General Ability',
      topics: [
        { name: 'English Grammar & Usage', importance: 'High' },
        { name: 'Comprehension', importance: 'High' },
        { name: 'General Science', importance: 'High' },
        { name: 'History', importance: 'Medium' },
        { name: 'Geography', importance: 'Medium' },
        { name: 'Current Events', importance: 'High' },
      ],
    },
  ],
};

module.exports = syllabusTemplates;
