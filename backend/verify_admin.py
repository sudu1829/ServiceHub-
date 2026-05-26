import sqlite3

conn = sqlite3.connect('instance/database.db')
cursor = conn.cursor()

# Check for admin users
cursor.execute('SELECT email, user_type, first_name, last_name FROM user WHERE user_type = "admin"')
admin_users = cursor.fetchall()

print('Admin users in database:')
if admin_users:
    for user in admin_users:
        print(f'  Email: {user[0]}, Type: {user[1]}, Name: {user[2]} {user[3]}')
else:
    print('  No admin users found')

conn.close() 