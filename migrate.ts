
import pool from './src/lib/db';
import { users, courses, userProgress, grades, quizzes, exams, announcements, messages } from './src/lib/data';

async function migrate() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    console.log('Inserting users...');
    for (const user of users) {
      await client.query(
        `INSERT INTO users (id, name, email, avatarUrl, role, studentId, grade, section, attendancePercentage, averageScore, feeStatus, homeroomTeacher, teacherId, subjects, classesTaught)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
         ON CONFLICT (id) DO NOTHING`,
        [
          user.id,
          user.name,
          user.email,
          user.avatarUrl,
          user.role,
          user.studentId,
          user.grade,
          user.section,
          user.attendancePercentage,
          user.averageScore,
          user.feeStatus,
          user.homeroomTeacher,
          user.teacherId,
          user.subjects,
          user.classesTaught
        ]
      );
    }

    console.log('Inserting courses and lessons...');
    for (const course of courses) {
      const { lessons, ...courseData } = course;
      await client.query(
        `INSERT INTO courses (id, title, description, category, image)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO NOTHING`,
        [courseData.id, courseData.title, courseData.description, courseData.category, courseData.image]
      );
      for (const lesson of lessons) {
        await client.query(
          `INSERT INTO lessons (id, title, content, courseId)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (id) DO NOTHING`,
          [lesson.id, lesson.title, lesson.content, course.id]
        );
      }
    }

    console.log('Inserting user progress...');
    const { enrolledCourseIds, completedLessonIds } = userProgress;
    for (const courseId of enrolledCourseIds) {
      await client.query(
        `INSERT INTO user_progress (userId, courseId, completedLessonIds)
         VALUES ($1, $2, $3)
         ON CONFLICT (userId, courseId) DO NOTHING`,
        [
          'user-1',
          courseId,
          completedLessonIds[courseId] || []
        ]
      );
    }

    console.log('Inserting grades...');
    for (const grade of grades) {
        await client.query(
            `INSERT INTO grades (userId, courseId, grade, quarter)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (userId, courseId, quarter) DO NOTHING`,
            ['user-1', grade.courseId, grade.grade, grade.quarter]
        );
    }

    console.log('Inserting quizzes...');
    for (const quiz of quizzes) {
      await client.query(
        `INSERT INTO quizzes (id, title, courseTitle, dueDate, questions, quarter, type)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (id) DO NOTHING`,
        [quiz.id, quiz.title, quiz.courseTitle, quiz.dueDate, quiz.questions, quiz.quarter, quiz.type]
      );
    }

    console.log('Inserting exams...');
    for (const exam of exams) {
      await client.query(
        `INSERT INTO exams (id, name, grade, section, subject, startDate, endDate, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (id) DO NOTHING`,
        [exam.id, exam.name, exam.grade, exam.section, exam.subject, exam.startDate, exam.endDate, exam.status]
      );
    }

    console.log('Inserting announcements...');
    for (const announcement of announcements) {
      await client.query(
        `INSERT INTO announcements (id, title, content, date)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (id) DO NOTHING`,
        [announcement.id, announcement.title, announcement.content, announcement.date]
      );
    }

    console.log('Inserting messages...');
    for (const message of messages) {
      await client.query(
        `INSERT INTO messages (id, senderId, recipientId, text, "timestamp")
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO NOTHING`,
        [message.id, message.senderId, message.recipientId, message.text, message.timestamp]
      );
    }

    await client.query('COMMIT');
    console.log('Migration completed successfully!');

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    client.release();
    pool.end();
  }
}

migrate().catch(error => {
    console.error('Unhandled error during migration:', error);
    process.exit(1);
});
