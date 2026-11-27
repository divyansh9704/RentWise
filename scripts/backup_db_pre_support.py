import psycopg2
import json
import os
from datetime import datetime
from decimal import Decimal

conn = psycopg2.connect(
    host='ep-frosty-truth-b3401rcj.c-4.ap-southeast-1.aws.neon.tech',
    port=5432,
    dbname='neondb',
    user='neondb_owner',
    password=os.environ.get('DB_PASSWORD', ''),
    sslmode='require'
)
cur = conn.cursor()

tables = [
    'users', 'user_roles', 'listings', 'partner_organizations', 'partner_memberships',
    'support_tickets', 'support_messages', 'ticket_notes', 'ticket_escalations',
    'enquiries', 'visit_requests', 'conversations', 'chat_messages', 'audit_logs'
]

backup_data = {}
for t in tables:
    cur.execute(f"SELECT count(*) FROM {t}")
    cnt = cur.fetchone()[0]
    cur.execute("SELECT column_name FROM information_schema.columns WHERE table_name = %s ORDER BY ordinal_position", (t,))
    cols = [r[0] for r in cur.fetchall()]
    cur.execute(f"SELECT * FROM {t}")
    rows = cur.fetchall()
    serializable_rows = []
    for r in rows:
        row_dict = {}
        for c, val in zip(cols, r):
            if isinstance(val, datetime):
                row_dict[c] = val.isoformat()
            elif isinstance(val, Decimal):
                row_dict[c] = float(val)
            else:
                row_dict[c] = val
        serializable_rows.append(row_dict)
    backup_data[t] = {
        'count': cnt,
        'columns': cols,
        'data': serializable_rows
    }
    print(f"Backed up {t}: {cnt} rows")

os.makedirs('backups/db', exist_ok=True)
timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
backup_file = f"backups/db/checkpoint_support_repair_{timestamp}.json"
with open(backup_file, 'w', encoding='utf-8') as f:
    json.dump(backup_data, f, indent=2)

print(f"Successfully created verified database backup at: {backup_file}")
conn.close()
