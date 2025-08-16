import type { Course, User, UserProgress } from './types';

export const user: User = {
  name: 'Alex Johnson',
  email: 'learner@example.com',
  avatarUrl: 'https://placehold.co/100x100.png',
};

export const userProgress: UserProgress = {
    enrolledCourseIds: ['cs101', 'phy101'],
    completedLessonIds: {
        'cs101': ['cs101-1', 'cs101-2'],
        'phy101': ['phy101-1'],
    },
};

export const courses: Course[] = [
  {
    id: 'cs101',
    title: 'Introduction to Computer Science',
    description: 'Learn the fundamentals of programming and computer science. This course covers algorithms, data structures, and more.',
    category: 'Computer Science',
    image: 'https://placehold.co/600x400.png',
    lessons: [
      { id: 'cs101-1', title: 'Welcome to CS101', content: 'This is the introductory lesson...' },
      { id: 'cs101-2', title: 'Variables and Data Types', content: 'Learn about different data types like integers, strings, and booleans...' },
      { id: 'cs101-3', title: 'Control Structures', content: 'Understand if-statements, loops, and functions...' },
      { id: 'cs101-4', title: 'Basic Algorithms', content: 'Explore fundamental algorithms like sorting and searching...' },
    ],
  },
  {
    id: 'phy101',
    title: 'Fundamentals of Physics',
    description: 'Explore the basic principles of classical mechanics, thermodynamics, and electromagnetism.',
    category: 'Science',
    image: 'https://placehold.co/600x400.png',
    lessons: [
      { id: 'phy101-1', title: 'Introduction to Mechanics', content: 'Learn about Newton\'s laws of motion...' },
      { id: 'phy101-2', title: 'Work and Energy', content: 'Understand the concepts of kinetic and potential energy...' },
      { id: 'phy101-3', title: 'Thermodynamics', content: 'Explore the laws of thermodynamics...' },
    ],
  },
  {
    id: 'art101',
    title: 'History of Modern Art',
    description: 'A journey through the major art movements of the 20th century, from Cubism to Pop Art.',
    category: 'Arts & Humanities',
    image: 'https://placehold.co/600x400.png',
    lessons: [
        { id: 'art101-1', title: 'The Rise of Modernism', content: 'An overview of the cultural shifts that led to modern art...' },
        { id: 'art101-2', title: 'Cubism and Picasso', content: 'Explore the revolutionary style of Cubism...' },
        { id: 'art101-3', title: 'Surrealism and Dreams', content: 'Dive into the subconscious with Surrealist artists...' },
        { id: 'art101-4', title: 'Abstract Expressionism', content: 'Discover the bold and emotional works of the New York School...' },
    ],
  },
  {
    id: 'math202',
    title: 'Linear Algebra',
    description: 'Learn about vector spaces, matrices, and linear transformations. Essential for many fields in science and engineering.',
    category: 'Mathematics',
    image: 'https://placehold.co/600x400.png',
    lessons: [
        { id: 'math202-1', title: 'Vectors and Spaces', content: 'Introduction to vector spaces and linear combinations...' },
        { id: 'math202-2', title: 'Matrix Operations', content: 'Learn how to add, subtract, and multiply matrices...' },
        { id: 'math202-3', title: 'Determinants', content: 'Calculate determinants and understand their properties...' },
    ],
  },
];

export const getCourseById = (id: string) => courses.find(course => course.id === id);
export const getLessonById = (course: Course, lessonId: string) => course.lessons.find(lesson => lesson.id === lessonId);
