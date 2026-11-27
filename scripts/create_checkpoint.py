import os
import sys
import json
import zipfile
import psycopg2
from dotenv import load_dotenv

project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load_dotenv(os.path.join(project_root, '.env'))

os.makedirs(os.path.join(project_root, 'backups', 'db'), exist_ok=True)

db_name = os.environ.get('DB_NAME', 'homebase')
sslmode = 'require' if 'sslmode=require' in db_name else os.environ.get('DB_SSLMODE', 'prefer')
db_name = db_name.split('?', 1)[0]

print(f"Connecting to database {db_name} at {os.environ.get('DB_HOST')}...")
conn = psycopg2.connect(
    host=os.environ.get('DB_HOST', 'localhost'),
    port=os.environ.get('DB_PORT', '5432'),
    dbname=db_name,
    user=os.environ.get('DB_USER', 'homebase'),
    password=os.environ.get('DB_PASSWORD', 'homebase'),
    sslmode=sslmode
)
cur = conn.cursor()

# Get all tables
cur.execute("""
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
    ORDER BY table_name;
""")
tables = [row[0] for row in cur.fetchall()]
print(f"Discovered {len(tables)} tables: {tables}")

snapshot = {
    "timestamp": "2026-11-11T21:38:00Z",
    "tables": {}
}

for t in tables:
    try:
        cur.execute(f'SELECT count(*) FROM "{t}";')
        count = cur.fetchone()[0]
        snapshot["tables"][t] = {"count": count}
        print(f"  Table '{t}': {count} rows")
    except Exception as e:
        snapshot["tables"][t] = {"error": str(e)}

# Detailed user dump
cur.execute("""
    SELECT id, name, email, role, is_active, created_at 
    FROM users 
    ORDER BY id ASC;
""")
user_rows = cur.fetchall()
snapshot["users"] = [
    {
        "id": r[0],
        "name": r[1],
        "email": r[2],
        "role": r[3],
        "is_active": r[4],
        "created_at": str(r[5])
    }
    for r in user_rows
]

# Check user_roles
if "user_roles" in tables:
    cur.execute("SELECT column_name FROM information_schema.columns WHERE table_name = 'user_roles';")
    ur_cols = [c[0] for c in cur.fetchall()]
    cur.execute(f"SELECT {', '.join(ur_cols)} FROM user_roles;")
    ur_rows = cur.fetchall()
    snapshot["user_roles"] = [
        dict(zip(ur_cols, [str(v) if v is not None else None for v in row]))
        for row in ur_rows
    ]

# Listings summary
cur.execute("SELECT count(*), count(DISTINCT neighbourhood) FROM listings;")
l_count, n_count = cur.fetchone()
print(f"\nTotal Listings: {l_count} across {n_count} neighbourhoods.")
snapshot["listings_summary"] = {"total": l_count, "neighbourhoods": n_count}

snapshot_path = os.path.join(project_root, 'backups', 'db', 'checkpoint_20261111.json')
with open(snapshot_path, 'w', encoding='utf-8') as f:
    json.dump(snapshot, f, indent=2)
print(f"Database snapshot written to {snapshot_path}")

cur.close()
conn.close()

# Now create zip checkpoint of codebase
zip_path = os.path.join(project_root, 'backups', 'codebase_checkpoint_20261111.zip')
print(f"\nCreating codebase checkpoint archive at {zip_path}...")
exclude_dirs = {'node_modules', 'target', 'venv', '.git', '.idea', 'build', 'dist', '__pycache__', '.pytest_cache'}

file_count = 0
with zipfile.ZipFile(zip_path, 'w', compression=zipfile.ZIP_DEFLATED) as zf:
    for root, dirs, files in os.walk(project_root):
        dirs[:] = [d for d in dirs if d not in exclude_dirs and not d.startswith('.')]
        # Don't re-archive backups zip
        if 'backups' in root and ('checkpoint' in root or any(f.endswith('.zip') for f in files)):
            pass
        for file in files:
            if file.endswith('.zip') or file.endswith('.pyc'):
                continue
            abs_file = os.path.join(root, file)
            rel_file = os.path.relpath(abs_file, project_root)
            zf.write(abs_file, rel_file)
            file_count += 1

print(f"Archived {file_count} files into {zip_path} successfully!")
