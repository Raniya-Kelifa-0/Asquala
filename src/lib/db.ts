
import { Pool } from 'pg';

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'asquala',
  password: 'My123!',
  port: 5432,
});

export default pool;
