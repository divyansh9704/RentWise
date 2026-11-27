import psycopg2
import os

conn = psycopg2.connect(
    host=os.environ.get('DB_HOST', 'localhost'),
    port=int(os.environ.get('DB_PORT', 5432)),
    dbname=os.environ.get('DB_NAME', 'neondb'),
    user=os.environ.get('DB_USER', 'postgres'),
    password=os.environ.get('DB_PASSWORD', ''),
    sslmode=os.environ.get('DB_SSLMODE', 'prefer')
)
conn.autocommit = True
cur = conn.cursor()

# Set all users with Password123! hash
known_hash = '$2a$10$KdbXeSXpfyRbhJjrPgOsT.HKsRIIqw1X.Z3XV3JgKXzElyE4axfWu'
cur.execute("UPDATE users SET password_hash = %s WHERE email IN ('admin@rentwise.in', 'agent@rentwise.in', 'supervisor@rentwise.in', 'renter@rentwise.in');", (known_hash,))
print("Updated rows:", cur.rowcount)

cur.close()
conn.close()
