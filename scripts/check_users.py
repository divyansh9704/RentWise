import psycopg2
import os

conn = psycopg2.connect(
    host=os.environ.get('DB_HOST', 'ep-frosty-truth-b3401rcj.c-4.ap-southeast-1.aws.neon.tech'),
    port=5432,
    dbname='neondb',
    user=os.environ.get('DB_USER', 'neondb_owner'),
    password=os.environ.get('DB_PASSWORD', 'npg_iZwm3EWDv6Os'),
    sslmode='require'
)
cur = conn.cursor()
cur.execute("SELECT id, name, email, role, is_active FROM users ORDER BY id;")
for row in cur.fetchall():
    print(row)
cur.close()
conn.close()
