
interface TourStep {
  id: string;
  title: string;
  text: string;
  attachTo: {
    element: string; // CSS selector
    on: 'top' | 'bottom' | 'left' | 'right';
  };
  buttons: any[];
}

const defaultButtons = (tour: any) => [
  {
    action() {
      return this.back();
    },
    classes: 'shepherd-button-secondary',
    text: 'Back',
  },
  {
    action() {
      return this.next();
    },
    text: 'Next',
  },
];

const finalButton = (tour: any) => [
    {
        action() {
          return this.back();
        },
        classes: 'shepherd-button-secondary',
        text: 'Back',
    },
    {
        action() {
            return this.complete();
        },
        text: 'Finish'
    }
];

export const tourData: Record<string, any[]> = {
  "/admin": [
    {
      id: 'step1',
      title: 'Welcome to the Admin Dashboard!',
      text: 'This is your command center. You can see a quick overview of your school here.',
      attachTo: { element: 'h1', on: 'bottom' },
      buttons: [
          {
            action() { return this.next(); },
            text: 'Next',
          },
      ],
    },
    {
      id: 'step2',
      title: 'Key Statistics',
      text: 'These cards show vital statistics like student and teacher counts.',
      attachTo: { element: '.grid.gap-4.md\\:grid-cols-2.lg\\:grid-cols-4', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'step3',
      title: 'Navigation Menu',
      text: 'Use the sidebar to navigate to different management sections like Students, Teachers, and Courses.',
      attachTo: { element: '[data-sidebar="sidebar"]', on: 'right' },
      buttons: finalButton,
    },
  ],
  "/dashboard": [
    {
      id: 'welcome',
      title: 'Student Dashboard',
      text: "Welcome to your personal dashboard! This is where you'll find everything you need for your classes.",
      attachTo: { element: 'h1', on: 'bottom' },
       buttons: [
          {
            action() { return this.next(); },
            text: 'Next',
          },
      ],
    },
    {
      id: 'courses',
      title: 'Your Courses',
      text: "Here are the courses you're currently enrolled in. Click on any card to view lessons and your progress.",
      attachTo: { element: 'section.lg\\:col-span-2', on: 'bottom' },
      buttons: defaultButtons,
    },
    {
      id: 'announcements',
      title: 'Announcements',
      text: 'Check here for important updates and news from the school administration.',
      attachTo: { element: 'aside', on: 'left' },
      buttons: finalButton,
    }
  ],
   "/teacher": [
    {
      id: 'welcome-teacher',
      title: 'Teacher Dashboard',
      text: "Welcome, teacher! Your dashboard gives you a quick overview of your classes and student activities.",
      attachTo: { element: 'h1', on: 'bottom' },
       buttons: [
          {
            action() { return this.next(); },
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
