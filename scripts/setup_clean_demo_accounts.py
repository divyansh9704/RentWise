import os
import psycopg2
from dotenv import load_dotenv
import bcrypt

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

def hash_pw(pw: str) -> str:
    return bcrypt.hashpw(pw.encode('utf-8'), bcrypt.gensalt(10)).decode('utf-8')

# Ensure users.role can hold longer role names
cur.execute("ALTER TABLE users ALTER COLUMN role TYPE VARCHAR(50);")
conn.commit()

# 1. Clean synthetic e2e users
print("Cleaning synthetic test accounts...")
cur.execute("SELECT id FROM users WHERE email LIKE 'e2e+%' OR email LIKE 'lemon_card_%' OR email LIKE 'e2e_buyer_%';")
synthetic_ids = [r[0] for r in cur.fetchall()]
print(f"Found {len(synthetic_ids)} synthetic test IDs.")

if synthetic_ids:
    cur.execute("DELETE FROM user_roles WHERE user_id = ANY(%s);", (synthetic_ids,))
    cur.execute("DELETE FROM users WHERE id = ANY(%s);", (synthetic_ids,))
    print(f"Removed {len(synthetic_ids)} synthetic test users cleanly without FK damage.")

# 2. Configure Demo Accounts
demo_accounts = [
    {
        "name": "RentWise Administrator",
        "email": "admin@rentwise.in",
        "password": "Admin@RentWise2026!",
        "roles": ["ROLE_ADMIN", "ROLE_SUPER_ADMIN"],
        "primary_role": "ROLE_ADMIN"
    },
    {
        "name": "Shubhankar Kumar",
        "email": "shubhankar244001@gmail.com",
        "password": "Renter@Shubhankar2026!",
        "roles": ["ROLE_RENTER"],
        "primary_role": "ROLE_RENTER"
    },
    {
        "name": "Pooja Sharma (Support Specialist)",
        "email": "agent@rentwise.in",
        "password": "Agent@RentWise2026!",
        "roles": ["ROLE_SUPPORT_AGENT"],
        "primary_role": "ROLE_SUPPORT_AGENT"
    },
    {
        "name": "Vikram Rao (Support Supervisor)",
        "email": "supervisor@rentwise.in",
        "password": "Supervisor@RentWise2026!",
        "roles": ["ROLE_SUPPORT_SUPERVISOR", "ROLE_OPERATIONS"],
        "primary_role": "ROLE_SUPPORT_SUPERVISOR"
    },
    {
        "name": "Ananya Sen (Property Verifier)",
        "email": "verifier@rentwise.in",
        "password": "Verifier@RentWise2026!",
        "roles": ["ROLE_PROPERTY_VERIFIER"],
        "primary_role": "ROLE_PROPERTY_VERIFIER"
    },
    {
        "name": "Acme Realty (Property Partner)",
        "email": "partner_p1_test@rentwise.in",
        "password": "Partner@RentWise2026!",
        "roles": ["ROLE_PROPERTY_PARTNER", "ROLE_RENTER"],
        "primary_role": "ROLE_PROPERTY_PARTNER"
    }
]

for acc in demo_accounts:
    email = acc["email"]
    cur.execute("SELECT id FROM users WHERE email = %s;", (email,))
    row = cur.fetchone()
    pw_hash = hash_pw(acc["password"])
    
    if row:
        uid = row[0]
        cur.execute("""
            UPDATE users 
            SET name = %s, password_hash = %s, role = %s, is_active = true 
            WHERE id = %s;
        """, (acc["name"], pw_hash, acc["primary_role"], uid))
        # Clear and update roles
        cur.execute("DELETE FROM user_roles WHERE user_id = %s;", (uid,))
        for r in acc["roles"]:
            cur.execute("INSERT INTO user_roles (user_id, role_name) VALUES (%s, %s);", (uid, r))
        print(f"Updated demo account: {email} (ID: {uid})")
    else:
        cur.execute("""
            INSERT INTO users (name, email, password_hash, role, is_active, created_at) 
            VALUES (%s, %s, %s, %s, true, NOW()) 
            RETURNING id;
        """, (acc["name"], email, pw_hash, acc["primary_role"]))
        uid = cur.fetchone()[0]
        for r in acc["roles"]:
            cur.execute("INSERT INTO user_roles (user_id, role_name) VALUES (%s, %s);", (uid, r))
        print(f"Created demo account: {email} (ID: {uid})")

conn.commit()

# Print current users list
cur.execute("SELECT id, email, name, role, is_active FROM users ORDER BY id ASC;")
users_now = cur.fetchall()
print(f"\nRemaining clean users in database ({len(users_now)}):")
for u in users_now:
    cur.execute("SELECT role_name FROM user_roles WHERE user_id = %s;", (u[0],))
    roles = [r[0] for r in cur.fetchall()]
    print(f"  ID {u[0]:3d} | {u[1]:32s} | {u[2]:30s} | {roles}")

cur.close()
conn.close()
