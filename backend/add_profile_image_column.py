#!/usr/bin/env python3
"""
Migration script to add profile_image_url column to User table
"""

import sqlite3
import os
from datetime import datetime

def add_profile_image_column():
    """Add profile_image_url column to User table"""
    
    # Database path
    db_path = os.path.join(os.path.dirname(__file__), 'instance', 'database.db')
    
    print(f"Database path: {db_path}")
    
    if not os.path.exists(db_path):
        print("Database file not found. Creating tables with new schema...")
        return
    
    try:
        # Connect to database
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Check if column already exists
        cursor.execute("PRAGMA table_info(user)")
        columns = [column[1] for column in cursor.fetchall()]
        
        if 'profile_image_url' in columns:
            print("Column 'profile_image_url' already exists in user table")
            return
        
        print("Adding profile_image_url column to user table...")
        
        # Add the new column
        cursor.execute("""
            ALTER TABLE user 
            ADD COLUMN profile_image_url VARCHAR(500)
        """)
        
        conn.commit()
        print("Successfully added profile_image_url column to user table")
        
        # Verify the column was added
        cursor.execute("PRAGMA table_info(user)")
        columns = cursor.fetchall()
        print("Current user table columns:")
        for col in columns:
            print(f"  - {col[1]} ({col[2]})")
        
    except sqlite3.Error as e:
        print(f"Database error: {e}")
        conn.rollback()
    except Exception as e:
        print(f"Error: {e}")
    finally:
        if conn:
            conn.close()

if __name__ == "__main__":
    print("=== Adding profile_image_url column to User table ===")
    add_profile_image_column()
    print("Migration completed!") 