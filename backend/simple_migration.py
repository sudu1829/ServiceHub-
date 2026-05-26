#!/usr/bin/env python3
"""
Simple database migration to add decline_reason column
"""

import sqlite3
import os

def add_decline_reason_column():
    """Add decline_reason column to Task table"""
    db_path = os.path.join(os.path.dirname(__file__), 'instance', 'database.db')
    
    # Check if database file exists
    if not os.path.exists(db_path):
        print(f"❌ Database file not found at: {db_path}")
        return False
    
    try:
        # Connect to the database
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Check if column already exists
        cursor.execute("PRAGMA table_info(task)")
        columns = [column[1] for column in cursor.fetchall()]
        
        if 'decline_reason' not in columns:
            print("Adding decline_reason column to Task table...")
            
            # Add the column
            cursor.execute('ALTER TABLE task ADD COLUMN decline_reason TEXT')
            conn.commit()
            
            print("✅ Successfully added decline_reason column to Task table")
        else:
            print("ℹ️ decline_reason column already exists in Task table")
        
        conn.close()
        return True
        
    except Exception as e:
        print(f"❌ Error adding decline_reason column: {str(e)}")
        return False

if __name__ == '__main__':
    print("Starting database migration for decline_reason column...")
    success = add_decline_reason_column()
    
    if success:
        print("✅ Migration completed successfully!")
    else:
        print("❌ Migration failed!") 