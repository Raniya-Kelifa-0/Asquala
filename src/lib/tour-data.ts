
import type Shepherd from "shepherd.js";

interface TourStep {
  id: string;
  title: string;
  text: string;
  attachTo: {
    element: string; // CSS selector
    on: 'top' | 'bottom' | 'left' | 'right';
  };
  buttons?: any[];
  when?: any;
}

const defaultButtons: Shepherd.Step.StepOptionsButton[] = [
  {
    action(this: Shepherd.Tour.Step) {
      return this.back();
    },
    classes: 'shepherd-button-secondary',
    text: 'Back',
  },
  {
    action(this: Shepherd.Tour.Step) {
      return this.next();
    },
    text: 'Next',
  },
];

const finalButton: Shepherd.Step.StepOptionsButton[] = [
    {
        action(this: Shepherd.Tour.Step) {
          return this.back();
        },
        classes: 'shepherd-button-secondary',
        text: 'Back',
    },
    {
        action(this: Shepherd.Tour.Step) {
            return this.complete();
        },
        text: 'Finish'
    }
];

export const tourData: Record<string, TourStep[]> = {
  "/": [
    {
      id: 'welcome-step',
      title: 'Welcome to Asquala!',
      text: 'This is the main portal for your school. Let\'s quickly walk you through how to sign in.',
      attachTo: { element: '#role-selection-card', on: 'top' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Get Started' }],
    },
    {
      id: 'role-step',
      title: 'Select Your Role',
      text: 'First, choose your role to access the correct portal. Are you a Student, Teacher, or Admin?',
      attachTo: { element: '#role-selection-card .grid.gap-4', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'login-step',
      title: 'Sign In',
      text: 'After selecting your role, you will be taken to a login page where you can enter your credentials.',
      attachTo: { element: '#role-selection-card', on: 'bottom' },
      buttons: finalButton,
    }
  ],
  "/login/student": [
    {
      id: 'student-login-welcome',
      title: 'Student Portal Login',
      text: 'Welcome to the student portal! Enter your credentials here to access your dashboard. For this demo, they have been pre-filled for you.',
      attachTo: { element: '#login-card', on: 'top' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'student-login-fields',
      title: 'Credentials',
      text: 'Your username and password go here. These are provided by the school administration.',
      attachTo: { element: '#username-field', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'student-login-submit',
      title: 'Sign In',
      text: 'Click here to access your dashboard.',
      attachTo: { element: '#signin-button', on: 'bottom' },
      buttons: finalButton,
    }
  ],
  "/login/admin": [
    {
      id: 'admin-login-welcome',
      title: 'Administration Login',
      text: 'This is the secure login for the administration panel. For this demo, credentials have been pre-filled for you.',
      attachTo: { element: '#login-card', on: 'top' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'admin-login-submit',
      title: 'Sign In',
      text: 'Click here to sign in.',
      attachTo: { element: '#signin-button', on: 'bottom' },
      buttons: finalButton,
    }
  ],
   "/login/teacher": [
    {
      id: 'teacher-login-welcome',
      title: 'Teacher Portal Login',
      text: 'Welcome to the teacher portal! Enter your credentials here. For this demo, they have been pre-filled for you.',
      attachTo: { element: '#login-card', on: 'top' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
     {
      id: 'teacher-login-fields',
      title: 'Credentials',
      text: 'Your username and password go here.',
      attachTo: { element: '#username-field', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'teacher-login-submit',
      title: 'Sign In',
      text: 'Click here to access your dashboard.',
      attachTo: { element: '#signin-button', on: 'bottom' },
      buttons: finalButton,
    }
  ],
  "/teacher/quizzes/generate": [
    {
      id: 'quiz-gen-header',
      title: 'AI Quiz Generator',
      text: 'Welcome to the AI Quiz Generator! This tool helps you create quizzes from any text content in seconds.',
      attachTo: { element: 'h1', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Start Tour' }],
    },
    {
      id: 'quiz-gen-config',
      title: '1. Configure Your Quiz',
      text: 'This is the main configuration panel. You\'ll set up your quiz details here.',
      attachTo: { element: '#quiz-config-card', on: 'top' },
      buttons: defaultButtons,
    },
    {
      id: 'quiz-gen-settings',
      title: 'Quiz Settings',
      text: 'Start by giving your quiz a title, setting the number of questions, and choosing the question types you want (e.g., Multiple Choice, True/False).',
      attachTo: { element: '#quiz-settings-section', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'quiz-gen-content',
      title: '2. Provide Source Content',
      text: 'You can either paste your lesson content directly into this text box or upload a document.',
      attachTo: { element: '#quiz-content-section', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'quiz-gen-generate',
      title: '3. Generate the Quiz',
      text: 'Once you\'re ready, click this button. The AI will read your content and create the quiz based on your settings.',
      attachTo: { element: '#generate-quiz-button', on: 'top' },
      buttons: defaultButtons,
    },
    {
      id: 'quiz-gen-output',
      title: '4. Review and Assign',
      text: 'Your generated quiz will appear here. You can review the questions, edit them if needed, and then click "Assign Quiz" to give it to your students.',
      attachTo: { element: '#quiz-output-card', on: 'left' },
      buttons: finalButton,
    },
  ],
  // --- Admin Tours ---
  "/admin/settings": [
    {
      id: 'settings-header',
      title: 'School Settings',
      text: 'This page is where you manage your school\'s general settings and preferences.',
      attachTo: { element: 'h1', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'settings-tabs',
      title: 'Settings Categories',
      text: 'Settings are organized into different categories. You can switch between them using these tabs.',
      attachTo: { element: '[role="tablist"]', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'settings-profile-card',
      title: 'School Profile',
      text: 'In this section, you can update your school\'s public information like its name, address, and contact details.',
      attachTo: { element: '[data-state="active"] > .bg-card', on: 'top' },
      buttons: defaultButtons,
    },
    {
      id: 'settings-save',
      title: 'Save Changes',
      text: 'After making any changes to the form, be sure to click this button to save them.',
      attachTo: { element: '[data-state="active"] > .bg-card .p-6.pt-0', on: 'top' },
      buttons: finalButton,
    },
  ],
  "/admin/profile": [
    {
      id: 'profile-header',
      title: 'Your Profile',
      text: 'This page allows you to view and manage your personal information.',
      attachTo: { element: 'h1', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'profile-card',
      title: 'Personal Details',
      text: 'Here you can update your photo, name, email, and change your password.',
      attachTo: { element: 'form > .bg-card', on: 'top' },
      buttons: defaultButtons,
    },
    {
      id: 'profile-avatar',
      title: 'Avatar and Info',
      text: 'Your current profile picture and basic information are displayed here. You can change your photo by clicking the camera icon.',
      attachTo: { element: '.flex.items-center.gap-6', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'profile-fields',
      title: 'Editable Information',
      text: 'Update your full name and email address in these fields.',
      attachTo: { element: '.grid.grid-cols-1.md\\:grid-cols-2.gap-4', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'profile-password',
      title: 'Change Password',
      text: 'If you need to update your password, you can do so here.',
      attachTo: { element: '.space-y-2:has(input[type="password"])', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'profile-save',
      title: 'Save Your Changes',
      text: 'After making any changes, click this button to save them.',
      attachTo: { element: 'form .p-6.pt-0', on: 'top' },
      buttons: finalButton,
    },
  ],
  "/admin/announcements": [
    {
      id: 'announcements-header',
      title: 'Communication Hub',
      text: 'This page is where you can create and manage announcements for all students and teachers.',
      attachTo: { element: 'h1', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'announcements-new',
      title: 'Create an Announcement',
      text: 'Click this button to open a dialog and write a new announcement to be published to everyone.',
      attachTo: { element: '.flex.items-center.justify-between > button', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'announcements-list',
      title: 'Published Announcements',
      text: 'All current and past announcements are displayed here for your reference.',
      attachTo: { element: '.bg-card', on: 'top' },
      buttons: finalButton,
    },
  ],
   "/admin/reports/custom-report-builder": [
    {
      id: 'custom-report-header',
      title: 'Custom Report Builder',
      text: 'This tool allows you to generate and export specific datasets from your school data.',
      attachTo: { element: 'h1', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'custom-report-filters',
      title: 'Select Filters',
      text: 'Choose the data type, grade, section, and date range for the data you want to export.',
      attachTo: { element: '.grid.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-4.gap-6', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'custom-report-export',
      title: 'Export Data',
      text: 'Once you have set your filters, click this button to generate and download the data as a CSV file.',
      attachTo: { element: '.flex.justify-center > .inline-flex', on: 'top' },
      buttons: finalButton,
    },
  ],
  "/admin/reports/exam-analytics": [
    {
      id: 'exam-analytics-header',
      title: 'Exam Analytics Report',
      text: 'This report provides a detailed breakdown of exam performance.',
      attachTo: { element: 'h1', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'exam-analytics-filter',
      title: 'Filter Report',
      text: 'Select an exam from the dropdown and click "Generate" to view its specific analytics.',
      attachTo: { element: '.flex.flex-col.sm\\:flex-row.gap-4', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'exam-analytics-stats',
      title: 'Summary Statistics',
      text: 'These cards show a high-level summary of the selected exam, including average score and pass rate.',
      attachTo: { element: '.grid.gap-4.md\\:grid-cols-2.lg\\:grid-cols-3', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'exam-analytics-chart',
      title: 'Score Distribution',
      text: 'This chart visualizes the number of students in each score range.',
      attachTo: { element: '.lg\\:col-span-3', on: 'top' },
      buttons: defaultButtons,
    },
    {
      id: 'exam-analytics-top',
      title: 'Top Performers',
      text: 'This table highlights the students with the highest scores on this exam.',
      attachTo: { element: '.lg\\:col-span-2', on: 'top' },
      buttons: finalButton,
    },
  ],
  "/admin/reports/teacher-workload": [
    {
      id: 'workload-header',
      title: 'Teacher Workload Report',
      text: 'This report gives you an overview of teaching assignments and student distribution.',
      attachTo: { element: 'h1', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'workload-stats',
      title: 'Overall Statistics',
      text: 'These cards show school-wide averages for teacher workload.',
      attachTo: { element: '.grid.gap-4.md\\:grid-cols-2.lg\\:grid-cols-3', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'workload-table',
      title: 'Workload Distribution',
      text: 'This table provides a detailed breakdown of assignments for each teacher, including the number of classes, subjects, and total students.',
      attachTo: { element: '[role="table"]', on: 'top' },
      buttons: finalButton,
    },
  ],
  "/admin/reports/student-performance": [
    {
      id: 'performance-header',
      title: 'Student Performance Report',
      text: 'This page provides an overview of academic performance across the entire school.',
      attachTo: { element: 'h1', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'performance-stats',
      title: 'Key Metrics',
      text: 'These cards highlight important school-wide metrics like the overall average score and the top-performing student.',
      attachTo: { element: '.grid.gap-4.md\\:grid-cols-2.lg\\:grid-cols-3', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'performance-chart',
      title: 'Average Score by Grade',
      text: 'This bar chart allows you to visually compare the academic performance across different grade levels.',
      attachTo: { element: '.lg\\:col-span-3', on: 'top' },
      buttons: defaultButtons,
    },
    {
      id: 'performance-top-students',
      title: 'Top Students',
      text: 'This table lists the highest-achieving students across all grades for the current semester.',
      attachTo: { element: '.lg\\:col-span-2', on: 'top' },
      buttons: finalButton,
    },
  ],
  "/admin/reports": [
    {
      id: 'reports-header',
      title: 'Reports & Analytics',
      text: 'This page allows you to generate various reports to gain insights into your school\'s performance.',
      attachTo: { element: 'h1', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'reports-cards',
      title: 'Available Reports',
      text: 'Each card represents a different report you can generate, such as student performance or exam analytics. Click "Generate Report" to view the details.',
      attachTo: { element: '.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-3 > .flex:first-child', on: 'bottom' },
      buttons: finalButton,
    },
  ],
  "/admin/calendar": [
    {
      id: 'calendar-header',
      title: 'School Calendar Management',
      text: 'On this page, you can add, view, and manage school-wide events. This calendar is visible to all users.',
      attachTo: { element: 'h1', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'calendar-download',
      title: 'Download Calendar',
      text: 'Click here to download a beautifully formatted PDF of the entire school year\'s events and holidays.',
      attachTo: { element: '#calendar-download-button', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'calendar-view',
      title: 'The Calendar',
      text: 'This is the main calendar view. As an admin, you can click on any date to open a dialog and add a new event.',
      attachTo: { element: '#calendar-card', on: 'top' },
      buttons: defaultButtons,
    },
    {
      id: 'calendar-nav',
      title: 'Navigate Months',
      text: 'Use these buttons to move between months. The legend on the right explains what the colored dots mean.',
      attachTo: { element: '#calendar-navigation', on: 'bottom' },
      buttons: finalButton,
    },
  ],
  "/admin/courses": [
    {
      id: 'courses-header',
      title: 'Classes & Subjects',
      text: 'This page shows all courses and subjects in the school, organized by grade.',
      attachTo: { element: '#courses-page-header', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'courses-tabs',
      title: 'Grade Selection',
      text: 'Use these tabs to switch between different grade levels to see their assigned courses.',
      attachTo: { element: '#courses-grade-tabs', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'courses-table',
      title: 'Course List',
      text: 'The table displays all courses for the selected grade, including the assigned teacher.',
      attachTo: { element: '#courses-table-content', on: 'top' },
      buttons: finalButton,
    },
  ],
  "/admin/students": [
    {
      id: 'students-header',
      title: 'Student Management',
      text: 'This page lets you manage all student enrollment and view class performance.',
      attachTo: { element: '#students-page-header', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'students-actions',
      title: 'Search & Add',
      text: 'You can search for students, import a list using a CSV file, or add a single new student using these controls.',
      attachTo: { element: '#students-page-actions', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'students-roster',
      title: 'Class Roster',
      text: 'Students are grouped by grade. Each grade has an accordion you can open to see all the sections inside.',
      attachTo: { element: '#students-grade-accordion-0', on: 'top' },
      buttons: defaultButtons,
    },
    {
      id: 'students-section-card',
      title: 'Section Details',
      text: 'Each section is a card showing the homeroom teacher and average score. Click anywhere on this card to expand it and see the list of students.',
      attachTo: { element: '#students-grade-accordion-0 .grid-cols-1.md\\:grid-cols-2.gap-4 > .w-full:first-child', on: 'bottom' },
      buttons: finalButton,
    },
  ],
  "/admin/teachers": [
    {
      id: 'teachers-header',
      title: 'Teacher Management',
      text: 'Manage teacher profiles, subjects, and class assignments.',
      attachTo: { element: '#teachers-page-header', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'teachers-actions',
      title: 'Add & Import Teachers',
      text: 'Use these buttons to add a new teacher manually or import multiple teachers at once from a CSV file.',
      attachTo: { element: '#teachers-page-actions', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'teachers-table',
      title: 'Teacher List',
      text: 'This table displays all the teachers in the system with their contact info, homeroom assignments, and subjects.',
      attachTo: { element: '#teachers-list-table', on: 'top' },
      buttons: finalButton,
    },
  ],
   "/admin/exams": [
    {
      id: 'exams-header',
      title: 'Exams & Assessments',
      text: 'Schedule, manage, and track all school and national exams.',
      attachTo: { element: '.space-y-8 > .flex.items-center.justify-between', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'exams-actions',
      title: 'Schedule Exams',
      text: 'You can import a full schedule from a CSV or schedule a single exam manually.',
      attachTo: { element: '.space-y-8 > .flex.items-center.justify-between .flex.gap-2', on: 'bottom' },
      buttons: defaultButtons,
    },
     {
      id: 'exams-tabs',
      title: 'School & National Exams',
      text: 'Switch between viewing internal school exams and the countdowns for major national exams.',
      attachTo: { element: '[data-orientation="horizontal"] [role="tablist"]', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'exams-list',
      title: 'Exam Schedule',
      text: 'All scheduled exams are listed here, grouped by name and grade. You can edit or cancel an exam from the actions menu.',
      attachTo: { element: '[role="tabpanel"][data-state="active"] > .bg-card', on: 'top' },
      buttons: finalButton,
    },
  ],
  "/admin": [
    {
      id: 'admin-welcome',
      title: "Administrator's Dashboard",
      text: 'This is your command center. You can see a quick overview of your school here.',
      attachTo: { element: 'h1', on: 'bottom' },
      buttons: [
          {
            action(this: Shepherd.Tour.Step) { return this.next(); },
            text: 'Next',
          },
      ],
    },
    {
      id: 'admin-stats',
      title: 'Key Statistics',
      text: 'These cards show vital statistics like student and teacher counts, and upcoming exams.',
      attachTo: { element: '#stats-grid', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
        id: 'admin-activity',
        title: 'Recent Activity',
        text: 'This feed shows the newest students and teachers who have been registered in the system.',
        attachTo: { element: '#recent-activity-card', on: 'bottom' },
        buttons: defaultButtons,
    },
    {
        id: 'admin-announcements',
        title: 'Latest Announcements',
        text: 'Quickly review the most recent school-wide announcements here. You can manage all announcements from the sidebar.',
        attachTo: { element: '#announcements-card', on: 'left' },
        buttons: defaultButtons,
    },
    {
      id: 'admin-sidebar',
      title: 'Navigation Menu',
      text: 'Use the sidebar to navigate to different management sections like Students, Teachers, and Courses.',
      attachTo: { element: '[data-sidebar="sidebar"]', on: 'right' },
      buttons: finalButton,
    },
  ],
  // --- Student Tours ---
  "/dashboard/quizzes": [
    {
      id: 'quizzes-welcome',
      title: 'Quizzes & Practice Tests',
      text: 'Welcome! This page lists all your assigned quizzes and practice tests.',
      attachTo: { element: 'h1', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'quizzes-quarters',
      title: 'Grouped by Quarter',
      text: 'Your tests are organized by academic quarter. You can expand each quarter to see the tests inside.',
      attachTo: { element: '[data-radix-collection-item]:first-child', on: 'top' },
      buttons: defaultButtons,
    },
    {
      id: 'quizzes-subjects',
      title: 'Organized by Subject',
      text: 'Within each quarter, your quizzes are grouped by subject.',
      attachTo: { element: '[data-radix-collection-item]:first-child .grid-cols-1.md\\:grid-cols-2', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'quizzes-details',
      title: 'Test Details',
      text: 'For each test, you can see its type, the number of questions, and the due date.',
      attachTo: { element: '[data-radix-collection-item]:first-child .p-4.rounded-md:first-child', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'quizzes-start',
      title: 'Start the Test',
      text: 'When you are ready to begin, just click the "Start" button.',
      attachTo: { element: '[data-radix-collection-item]:first-child .p-4.rounded-md:first-child a', on: 'left' },
      buttons: finalButton,
    },
  ],
  "/dashboard/courses/[courseId]": [
    {
      id: 'course-detail-header',
      title: 'Course Details',
      text: "You've entered a course page. This page shows the course description and provides links to all available learning materials.",
      attachTo: { element: '#course-header', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'course-detail-content',
      title: 'Course Content',
      text: 'This card contains all the materials for the course.',
      attachTo: { element: '#course-content-card', on: 'top' },
      buttons: defaultButtons,
    },
    {
        id: 'course-detail-textbook',
        title: 'Official Textbook',
        text: 'Click here to open the full PDF textbook for this course.',
        attachTo: { element: '#course-textbook-link', on: 'bottom' },
        when: {
          show: () => document.querySelector('#course-textbook-link'),
        },
        buttons: defaultButtons,
    },
    {
        id: 'course-detail-exams',
        title: 'Model Exams',
        text: 'This section contains practice exams to help you prepare.',
        attachTo: { element: '#course-model-exams-section', on: 'top' },
        when: {
          show: () => document.querySelector('#course-model-exams-section'),
        },
        buttons: finalButton,
    }
  ],
  "/dashboard/courses": [
     {
      id: 'courses-welcome',
      title: 'Your Courses',
      text: "This is your course catalog. Let's explore how to find your subjects.",
      attachTo: { element: '.space-y-8 > div:first-child', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'courses-search',
      title: 'Search and Filter',
      text: 'You can search for a specific course by name or filter the list by category using these controls.',
      attachTo: { element: '.flex.flex-col.md\\:flex-row.gap-4', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'courses-card',
      title: 'Course Card',
      text: 'Each subject you are enrolled in is shown on a card like this. Click "Start Course" to view its content.',
      attachTo: { element: '.grid .flex.h-full:first-child', on: 'bottom' },
      buttons: finalButton,
    },
  ],
   "/dashboard/courses/[courseId]/textbook": [
     {
      id: 'lesson-view-welcome',
      title: 'Document Viewer',
      text: 'You are now viewing a document. This could be a textbook chapter or a model exam.',
      attachTo: { element: '#lesson-view-doc', on: 'top' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'lesson-view-nav',
      title: 'Page Navigation',
      text: 'Use these buttons to move between pages in the document.',
      attachTo: { element: '#lesson-view-nav', on: 'top' },
      buttons: defaultButtons,
    },
    {
      id: 'lesson-view-ai',
      title: 'AI Helper',
      text: 'Stuck on a concept? Ask the AI Helper! You can ask for summaries, definitions, or examples related to the content on the current page.',
      attachTo: { element: '#lesson-view-ai', on: 'left' },
      buttons: finalButton,
    },
  ],
   "/dashboard/courses/[courseId]/exams/[examId]": [ 
    {
      id: 'lesson-view-welcome',
      title: 'Document Viewer',
      text: 'You are now viewing a document. This could be a textbook chapter or a model exam.',
      attachTo: { element: '#lesson-view-doc', on: 'top' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'lesson-view-nav',
      title: 'Page Navigation',
      text: 'Use these buttons to move between pages in the document.',
      attachTo: { element: '#lesson-view-nav', on: 'top' },
      buttons: defaultButtons,
    },
    {
      id: 'lesson-view-ai',
      title: 'AI Helper',
      text: 'Stuck on a concept? Ask the AI Helper! You can ask for summaries, definitions, or examples related to the content on the current page.',
      attachTo: { element: '#lesson-view-ai', on: 'left' },
      buttons: finalButton,
    },
  ],
  "/dashboard/grades": [
     {
      id: 'grades-header',
      title: 'My Grades & Results',
      text: 'This page shows your academic performance. Let\'s take a look around.',
      attachTo: { element: '#grades-header', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
     {
      id: 'grades-quarters',
      title: 'Quarterly Performance',
      text: 'Your grades are organized by quarter. You can switch between quarters using the dropdown menu on the right.',
      attachTo: { element: '#grades-quarter-card', on: 'top' },
      buttons: defaultButtons,
    },
     {
      id: 'grades-report-card',
      title: 'Official Report Card',
      text: 'Once a quarter is finalized and approved by the school, this button will become active. Click it to view and download your official report card for the selected quarter.',
      attachTo: { element: '#grades-report-card-button', on: 'left' },
      buttons: finalButton,
    },
  ],
  "/dashboard": [
    {
      id: 'student-dashboard-welcome',
      title: 'Welcome to Your Dashboard!',
      text: "This is your personal dashboard. Here's a quick look at what's most important right now.",
      attachTo: { element: 'h1', on: 'bottom' },
      when: {
        show: () => document.querySelector('#dashboard-stats-grid'),
      },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'student-dashboard-national-exam',
      title: 'National Exam Countdown',
      text: 'Since you are in a national exam year, this special card shows you exactly how much time you have left to prepare. Keep an eye on it!',
      attachTo: { element: '#national-exam-card', on: 'bottom' },
      when: {
        show: () => document.querySelector('#national-exam-card'),
      },
      buttons: defaultButtons,
    },
    {
      id: 'student-dashboard-stats',
      title: 'Your Stats',
      text: 'These cards give you a quick summary of your upcoming exams and your current overall average score.',
      attachTo: { element: '#dashboard-stats-grid', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'student-dashboard-exams',
      title: 'Upcoming Exams & Deadlines',
      text: 'This section lists all your scheduled school exams and their dates so you can stay prepared.',
      attachTo: { element: '#upcoming-exams-section', on: 'top' },
      buttons: defaultButtons,
    },
    {
      id: 'student-dashboard-announcements',
      title: 'Recent Announcements',
      text: "Stay up-to-date with the latest news and updates from the school's administration.",
      attachTo: { element: '#announcements-section', on: 'left' },
      buttons: defaultButtons,
    },
    {
      id: 'student-dashboard-sidebar',
      title: 'Navigate Your Portal',
      text: 'Use the sidebar to explore your courses, check your detailed grades, send messages, and more.',
      attachTo: { element: '[data-sidebar="sidebar"]', on: 'right' },
      buttons: finalButton,
    },
  ],
  "/dashboard/calendar": [
    {
      id: 'calendar-header',
      title: 'School Calendar',
      text: 'This page shows you all important school events, holidays, and academic dates.',
      attachTo: { element: 'h1', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'calendar-download',
      title: 'Download Calendar',
      text: 'You can download a PDF version of the calendar for offline access.',
      attachTo: { element: '#calendar-download-button', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'calendar-view',
      title: 'Calendar',
      text: 'Events are displayed on the calendar. Hover over a day to see event details.',
      attachTo: { element: '#calendar-card', on: 'top' },
      buttons: defaultButtons,
    },
    {
      id: 'calendar-nav',
      title: 'Navigate Months',
      text: 'Use these buttons to move between months. The legend on the right explains what the colored dots mean.',
      attachTo: { element: '#calendar-navigation', on: 'bottom' },
      buttons: finalButton,
    },
  ],
  "/dashboard/messaging": [
    {
      id: 'messaging-header',
      title: 'Messaging Portal',
      text: 'Welcome to the messaging hub. Here you can communicate directly and securely with your teachers.',
      attachTo: { element: '#messaging-header', on: 'bottom' },
       when: {
        show: () => document.querySelector('#conversations-list'),
      },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'messaging-conversations',
      title: 'Conversation List',
      text: 'All your conversations with teachers are listed here. Click on a teacher\'s name to open the chat.',
      attachTo: { element: '#conversations-list', on: 'right' },
      buttons: defaultButtons,
    },
    {
      id: 'messaging-chat-window',
      title: 'Chat Window',
      text: 'The selected conversation appears here. You can see the message history.',
      attachTo: { element: '#chat-window', on: 'left' },
      buttons: defaultButtons,
    },
    {
      id: 'messaging-form',
      title: 'Send a Message',
      text: 'Type your message in this box and press the send button to communicate with the teacher.',
      attachTo: { element: '#message-form', on: 'top' },
      buttons: finalButton,
    },
  ],
  // --- Teacher Tours ---
  "/teacher/settings": [
    {
      id: 'teacher-settings-header',
      title: 'Settings',
      text: 'This page allows you to manage your account and dashboard preferences.',
      attachTo: { element: '#settings-header', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'teacher-settings-appearance',
      title: 'Appearance Settings',
      text: 'You can customize the look and feel of your dashboard here, including switching between light and dark themes.',
      attachTo: { element: '#settings-appearance-card', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'teacher-settings-notifications',
      title: 'Notification Preferences',
      text: 'Choose how you want to be notified about student activities, such as new submissions or messages.',
      attachTo: { element: '#settings-notifications-card', on: 'top' },
      buttons: finalButton,
    }
  ],
  "/teacher/profile": [
    {
      id: 'teacher-profile-welcome',
      title: 'Your Teacher Profile',
      text: 'This page is where you can view and update your personal information.',
      attachTo: { element: '#profile-header', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'teacher-profile-card',
      title: 'Personal Details',
      text: 'This card contains your profile picture, contact information, and password settings.',
      attachTo: { element: '#profile-card', on: 'top' },
      buttons: defaultButtons,
    },
    {
      id: 'teacher-profile-avatar',
      title: 'Your Information',
      text: 'At a glance, see your name, email, and role. You can update your profile picture by clicking the camera icon.',
      attachTo: { element: '#profile-avatar-section', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'teacher-profile-fields',
      title: 'Contact & ID',
      text: 'You can update your name, email, and phone number here. Your Teacher ID is not editable.',
      attachTo: { element: '#profile-info-fields', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'teacher-profile-password',
      title: 'Change Your Password',
      text: 'If you need to change your login password, you can do so here.',
      attachTo: { element: '#profile-password-section', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'teacher-profile-save',
      title: 'Save Changes',
      text: 'After making any edits, click this button to save your updated profile information.',
      attachTo: { element: '#profile-save-button', on: 'top' },
      buttons: finalButton,
    }
  ],
   "/teacher/calendar": [
    {
      id: 'calendar-header',
      title: 'School Calendar',
      text: 'This page displays the official school calendar, including important dates, holidays, and school-wide events.',
      attachTo: { element: 'h1', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'calendar-download',
      title: 'Download Calendar',
      text: 'You can download a PDF version of the academic year calendar for offline viewing or printing.',
      attachTo: { element: '#calendar-download-button', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'calendar-view',
      title: 'The Calendar',
      text: 'Events are displayed on the calendar. Hover over a day to see event details.',
      attachTo: { element: '#calendar-card', on: 'top' },
      buttons: defaultButtons,
    },
    {
      id: 'calendar-nav',
      title: 'Navigate Months',
      text: 'Use these buttons to move between months. The legend on the right explains what the colored dots mean.',
      attachTo: { element: '#calendar-navigation', on: 'bottom' },
      buttons: finalButton,
    },
  ],
  "/teacher/classes": [
    {
      id: 'teacher-classes-header',
      title: 'My Classes',
      text: 'This page lists all the classes and subjects you are assigned to teach.',
      attachTo: { element: 'h1', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'teacher-classes-grades',
      title: 'Classes by Grade',
      text: 'Your classes are grouped by grade level. Each card represents a grade you teach.',
      attachTo: { element: '.space-y-6 > .bg-card:first-child', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'teacher-classes-course',
      title: 'View Class Details',
      text: 'Click on any course to view the student roster, manage grades, and see other class details.',
      attachTo: { element: '.space-y-6 > .bg-card:first-child .space-y-4 > a:first-child', on: 'bottom' },
      buttons: finalButton,
    },
  ],
  "/teacher/grades": [
     {
      id: 'grades-header',
      title: 'Gradebook',
      text: 'This is your Gradebook. Manage all student grades from here.',
      attachTo: { element: 'h1', on: 'bottom' },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'grades-filters',
      title: 'Filter Your View',
      text: 'Use these dropdowns to select the specific Course, Section, and Quarter you want to work on.',
      attachTo: { element: '.flex-col.sm\\:flex-row.items-center.gap-2', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'grades-table',
      title: 'Student Grades',
      text: "After filtering, the list of students appears here. Click 'Manage' to enter or update detailed assessment scores for a specific student.",
      attachTo: { element: '.bg-card.text-card-foreground.shadow-sm', on: 'top' },
      buttons: finalButton,
    },
  ],
  "/teacher/messaging": [
    {
      id: 'messaging-header',
      title: 'Messaging Portal',
      text: 'Welcome to the messaging hub. Here you can communicate directly and securely with your students.',
      attachTo: { element: '#messaging-header', on: 'bottom' },
       when: {
        show: () => document.querySelector('#conversations-list'),
      },
      buttons: [{ action(this: Shepherd.Tour.Step) { return this.next(); }, text: 'Next' }],
    },
    {
      id: 'messaging-conversations',
      title: 'Conversation List',
      text: 'All your conversations are listed here. Click on a student\'s name to open the chat.',
      attachTo: { element: '#conversations-list', on: 'right' },
      buttons: defaultButtons,
    },
    {
      id: 'messaging-chat-window',
      title: 'Chat Window',
      text: 'The selected conversation appears here. You can see the message history.',
      attachTo: { element: '#chat-window', on: 'left' },
      buttons: defaultButtons,
    },
    {
      id: 'messaging-form',
      title: 'Send a Message',
      text: 'Type your message in this box and press the send button to communicate with the student.',
      attachTo: { element: '#message-form', on: 'top' },
      buttons: finalButton,
    },
  ],
   "/teacher": [
    {
      id: 'welcome-teacher',
      title: 'Teacher Dashboard',
      text: "Welcome, teacher! Your dashboard gives you a quick overview of your classes and student activities.",
      attachTo: { element: 'h1', on: 'bottom' },
       buttons: [
          {
            action(this: Shepherd.Tour.Step) { return this.next(); },
            text: 'Next',
          },
      ],
    },
    {
      id: 'teacher-stats',
      title: 'Your Stats',
      text: "These cards show your total assigned classes and students at a glance.",
      attachTo: { element: '.grid.gap-4.md\\:grid-cols-2.lg\\:grid-cols-3', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'teacher-classes',
      title: 'My Classes',
      text: 'This section displays the classes you are currently teaching. Click on one to see the details.',
      attachTo: { element: 'section.lg\\:col-span-2', on: 'top' },
      buttons: finalButton,
    }
  ]
};

    