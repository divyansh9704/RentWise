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
conn.autocommit = True
cur = conn.cursor()

# Set all users with Password123! hash: '$2a$10$KdbXeSXpfyRbhJjrPgOsT.HKsRIIqw1X.Z3XV3JgKXzElyE4axfWu'
known_hash = '$2a$10$KdbXeSXpfyRbhJjrPgOsT.HKsRIIqw1X.Z3XV3JgKXzElyE4axfWu'
cur.execute("UPDATE users SET password_hash = %s WHERE email IN ('admin@rentwise.in', 'agent@rentwise.in', 'supervisor@rentwise.in', 'shubhankar244001@gmail.com');", (known_hash,))
print("Updated rows:", cur.rowcount)

cur.close()
conn.close()
