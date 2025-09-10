
import pool from './db';
import { users, courses, userProgress, grades, quizzes, exams, announcements, messages } from './data';

async function migrate() {
  try {
    const connection = await pool.getConnection();

    // Insert users
    for (const user of users) {
      await connection.query('INSERT INTO users SET ?', user);
    }

    // Insert courses and lessons
    for (const course of courses) {
      const { lessons, ...courseData } = course;
      await connection.query('INSERT INTO courses SET ?', courseData);
      for (const lesson of lessons) {
        await connection.query('INSERT INTO lessons SET ?', { ...lesson, courseId: course.id });
      }
    }

    // Insert user progress
    const { enrolledCourseIds, completedLessonIds } = userProgress;
    for (const courseId of enrolledCourseIds) {
      await connection.query('INSERT INTO user_progress SET ?', {
        userId: 'user-1',
        courseId,
        completedLessonIds: JSON.stringify(completedLessonIds[courseId] || [])
      });
    }

    // Insert grades
    for (const grade of grades) {
      await connection.query('INSERT INTO grades SET ?', { userId: 'user-1', ...grade });
    }

    // Insert quizzes
    for (const quiz of quizzes) {
      await connection.query('INSERT INTO quizzes SET ?', quiz);
    }

    // Insert exams
    for (const exam of exams) {
      await connection.query('INSERT INTO exams SET ?', exam);
    }

    // Insert announcements
    for (const announcement of announcements) {
      await connection.query('INSERT INTO announcements SET ?', announcement);
    }

    // Insert messages
    for (const message of messages) {
      await connection.query('INSERT INTO messages SET ?', message);
    }

    connection.release();
    console.log('Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
