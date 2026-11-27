import json

with open('backups/db/checkpoint_20261111.json', 'r', encoding='utf-8') as f:
    d = json.load(f)

print(f"Total Users: {len(d['users'])}")
for u in d['users']:
    if 'shubhankar' in u['email'].lower() or 'admin' in u['email'].lower() or 'partner' in u['email'].lower() or 'employee' in u['email'].lower() or 'agent' in u['email'].lower() or u['id'] <= 20 or u['role'] != 'USER':
        print(f"ID: {u['id']:3d} | Email: {u['email']:35s} | Role: {str(u['role']):15s} | Active: {str(u['is_active']):5s} | Name: {u['name']}")

print("\nUser Roles mapped:")
for ur in d.get('user_roles', [])[:30]:
    print(ur)
