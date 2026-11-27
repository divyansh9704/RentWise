import os
import psycopg2
from dotenv import load_dotenv

project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load_dotenv(os.path.join(project_root, '.env'))

db_name = os.environ.get('DB_NAME', 'homebase').split('?', 1)[0]
sslmode = 'require' if 'sslmode=require' in os.environ.get('DB_NAME', '') else os.environ.get('DB_SSLMODE', 'prefer')

conn = psycopg2.connect(
    host=os.environ.get('DB_HOST', 'localhost'),
    port=os.environ.get('DB_PORT', '5432'),
    dbname=db_name,
    user=os.environ.get('DB_USER', 'homebase'),
    password=os.environ.get('DB_PASSWORD', 'homebase'),
    sslmode=sslmode
)
cur = conn.cursor()

# Get all user IDs
cur.execute("SELECT id, email, name, role, is_active FROM users ORDER BY id ASC;")
all_users = cur.fetchall()
print(f"Total users in DB: {len(all_users)}")

# Batch aggregate dependencies
dep_map = {}
tables_with_user_fk = [
    ('saved_listings', 'user_id'),
    ('enquiries', 'renter_id'),
    ('visit_requests', 'renter_id'),
    ('support_tickets', 'renter_id'),
    ('support_tickets', 'assigned_agent_id'),
    ('ticket_notes', 'author_id'),
    ('partner_memberships', 'user_id'),
    ('partner_organizations', 'created_by_user_id'),
    ('chat_messages', 'sender_id'),
    ('conversations', 'renter_id'),
    ('audit_logs', 'actor_id'),
]

for tbl, col in tables_with_user_fk:
    try:
        cur.execute(f'SELECT "{col}", count(*) FROM "{tbl}" WHERE "{col}" IS NOT NULL GROUP BY "{col}";')
        for uid, count in cur.fetchall():
            dep_map.setdefault(uid, []).append(f"{tbl}.{col}={count}")
    except Exception as e:
        print(f"Error checking {tbl}.{col}: {e}")

print("\n--- Non-e2e (Genuine/System) Users ---")
for uid, email, name, role, is_active in all_users:
    if not email.startswith("e2e+"):
        deps = dep_map.get(uid, [])
        cur.execute("SELECT role_name FROM user_roles WHERE user_id = %s;", (uid,))
        roles = [r[0] for r in cur.fetchall()]
        print(f"User {uid:3d} | {email:32s} | {name:25s} | active={str(is_active):5s} | roles={roles} | deps={deps}")

e2e_with_deps = [u for u in all_users if u[1].startswith("e2e+") and u[0] in dep_map]
e2e_without_deps = [u for u in all_users if u[1].startswith("e2e+") and u[0] not in dep_map]

print(f"\nTotal e2e users: {len(e2e_with_deps) + len(e2e_without_deps)}")
print(f"  e2e users with dependencies: {len(e2e_with_deps)}")
for u in e2e_with_deps:
    print(f"    User {u[0]} ({u[1]}): {dep_map[u[0]]}")
print(f"  e2e users WITHOUT dependencies: {len(e2e_without_deps)}")

cur.close()
conn.close()
