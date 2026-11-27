import json

d = json.load(open('backups/db/checkpoint_support_repair_20261113_180558.json', 'r', encoding='utf-8'))
for u in d['users']:
    if isinstance(u, dict):
        print(u.get('id'), u.get('email'), u.get('password_hash'))
    elif isinstance(u, (list, tuple)):
        print(u[0], u[2], u[3])
