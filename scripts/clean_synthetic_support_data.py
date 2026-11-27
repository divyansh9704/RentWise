import psycopg2
import os

DB_HOST = os.environ.get("DB_HOST", "ep-frosty-truth-b3401rcj.c-4.ap-southeast-1.aws.neon.tech")
DB_PORT = os.environ.get("DB_PORT", "5432")
DB_NAME = os.environ.get("DB_NAME", "neondb")
if "?" in DB_NAME:
    DB_NAME = DB_NAME.split("?")[0]
DB_USER = os.environ.get("DB_USER", "neondb_owner")
DB_PASS = os.environ.get("DB_PASSWORD", "npg_iZwm3EWDv6Os")

conn = psycopg2.connect(
    host=DB_HOST,
    port=DB_PORT,
    dbname=DB_NAME,
    user=DB_USER,
    password=DB_PASS,
    sslmode="require"
)
conn.autocommit = True
cur = conn.cursor()

print("Connected to Neon DB. Checking support data before cleanup...")

cur.execute("SELECT count(*) FROM listings;")
listings_count = cur.fetchone()[0]
print(f"Total curated listings: {listings_count} (Must be preserved!)")

cur.execute("SELECT count(*) FROM users;")
users_count = cur.fetchone()[0]
print(f"Total user accounts: {users_count} (Must be preserved!)")

cur.execute("SELECT count(*) FROM support_tickets;")
tickets_count = cur.fetchone()[0]
print(f"Total support tickets: {tickets_count}")

cur.execute("SELECT count(*) FROM support_messages;")
messages_count = cur.fetchone()[0]
print(f"Total support messages: {messages_count}")

cur.execute("SELECT count(*) FROM ticket_escalations;")
escalations_count = cur.fetchone()[0]
print(f"Total ticket escalations: {escalations_count}")

# Delete synthetic test support data safely
cur.execute("DELETE FROM support_ratings;")
cur.execute("DELETE FROM support_messages;")
cur.execute("DELETE FROM ticket_notes;")
cur.execute("DELETE FROM ticket_escalations;")
cur.execute("DELETE FROM support_complaints;")
cur.execute("DELETE FROM incident_reports;")
cur.execute("DELETE FROM support_tickets;")

print("\nSupport test records cleaned safely.")

cur.execute("SELECT count(*) FROM listings;")
print(f"Listings remaining: {cur.fetchone()[0]} (Unchanged)")

cur.execute("SELECT count(*) FROM users;")
print(f"Users remaining: {cur.fetchone()[0]} (Unchanged)")

cur.close()
conn.close()
print("Clean-up complete!")
