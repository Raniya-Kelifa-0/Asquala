
CREATE TABLE users (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255),
  avatarUrl VARCHAR(255),
  role VARCHAR(255),
  studentId VARCHAR(255),
  grade VARCHAR(255),
  section VARCHAR(255),
  attendancePercentage INT,
  averageScore INT,
  feeStatus VARCHAR(255),
  homeroomTeacher VARCHAR(255),
  teacherId VARCHAR(255),
  subjects JSON,
  classesTaught JSON
);

CREATE TABLE courses (
  id VARCHAR(255) PRIMARY KEY,
  title VARCHAR(255),
  description TEXT,
  category VARCHAR(255),
  image VARCHAR(255)
);

CREATE TABLE lessons (
  id VARCHAR(255) PRIMARY KEY,
  title VARCHAR(255),
  content TEXT,
  courseId VARCHAR(255),
  FOREIGN KEY (courseId) REFERENCES courses(id)
);

CREATE TABLE user_progress (
  userId VARCHAR(255),
  courseId VARCHAR(255),
  completedLessonIds JSON,
  PRIMARY KEY (userId, courseId),
  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (courseId) REFERENCES courses(id)
);

CREATE TABLE grades (
  userId VARCHAR(255),
  courseId VARCHAR(255),
  grade INT,
  quarter VARCHAR(255),
  PRIMARY KEY (userId, courseId, quarter),
  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (courseId) REFERENCES courses(id)
);

CREATE TABLE quizzes (
  id VARCHAR(255) PRIMARY KEY,
  title VARCHAR(255),
  courseTitle VARCHAR(255),
  dueDate TIMESTAMP,
  questions INT,
  quarter VARCHAR(255),
  type VARCHAR(255)
);

CREATE TABLE exams (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255),
  grade VARCHAR(255),
  section VARCHAR(255),
  subject VARCHAR(255),
  startDate TIMESTAMP,
  endDate TIMESTAMP,
  status VARCHAR(255)
);

CREATE TABLE announcements (
  id VARCHAR(255) PRIMARY KEY,
  title VARCHAR(255),
  content TEXT,
  date TIMESTAMP
);

CREATE TABLE messages (
  id VARCHAR(255) PRIMARY KEY,
  senderId VARCHAR(255),
  recipientId VARCHAR(255),
  text TEXT,
  timestamp TIMESTAMP,
  FOREIGN KEY (senderId) REFERENCES users(id),
  FOREIGN KEY (recipientId) REFERENCES users(id)
);
