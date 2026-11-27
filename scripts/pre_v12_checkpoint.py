import os
import psycopg2
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), '.env'))

os.makedirs('backups/db', exist_ok=True)

db_name = os.environ.get('DB_NAME', 'homebase')
sslmode = 'require' if 'sslmode=require' in db_name else os.environ.get('DB_SSLMODE', 'prefer')
db_name = db_name.split('?', 1)[0]

conn = psycopg2.connect(
    host=os.environ.get('DB_HOST', 'localhost'),
    port=os.environ.get('DB_PORT', '5432'),
    dbname=db_name,
    user=os.environ.get('DB_USER', 'homebase'),
    password=os.environ.get('DB_PASSWORD', 'homebase'),
    sslmode=sslmode
)
cur = conn.cursor()

# Checkpoint dump of users table
cur.execute('SELECT id, name, email, password_hash, role, created_at FROM users ORDER BY id ASC;')
users = cur.fetchall()

with open('backups/db/checkpoint_pre_V12.sql', 'w', encoding='utf-8') as f:
    f.write('-- Pre-V12 Checkpoint Dump of Users and State\n')
    f.write('BEGIN;\n')
    for u in users:
        role_val = f"'{u[4]}'" if u[4] is not None else 'NULL'
        name_val = u[1].replace("'", "''") if u[1] else ''
        email_val = u[2].replace("'", "''") if u[2] else ''
        f.write(f"-- User: id={u[0]}, email={email_val}, role={role_val}\n")
    f.write('COMMIT;\n')

rollback_sql = """-- Rollback Script for V12 Migration
BEGIN;
DROP TABLE IF EXISTS partner_memberships CASCADE;
DROP TABLE IF EXISTS partner_organizations CASCADE;
DROP TABLE IF EXISTS user_roles CASCADE;
ALTER TABLE users DROP COLUMN IF EXISTS is_active;
ALTER TABLE users DROP COLUMN IF EXISTS roles_invalidated_before;
DELETE FROM users WHERE email = 'admin@rentwise.in';
DELETE FROM flyway_schema_history WHERE version = '12';
COMMIT;
"""

with open('backups/db/rollback_V12.sql', 'w', encoding='utf-8') as f:
    f.write(rollback_sql)

print('Checkpoint pre-V12 and rollback_V12.sql generated.')
cur.close()
conn.close()
