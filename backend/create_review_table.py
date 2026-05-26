#!/usr/bin/env python3
"""
Database Migration Script: Add Review Table
This script adds the Review table to the existing database.
"""

import sqlite3
import os
from datetime import datetime

def create_review_table():
    """Create the Review table in the database"""
    db_path = os.path.join(os.path.dirname(__file__), 'instance', 'database.db')
    
    # Check if database exists
    if not os.path.exists(db_path):
        print("Database not found. Please run the main application first to create the database.")
        return False
    
    try:
        # Connect to database
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Check if review table already exists
        cursor.execute("""
            SELECT name FROM sqlite_master 
            WHERE type='table' AND name='review'
        """)
        
        if cursor.fetchone():
            print("Review table already exists.")
            conn.close()
            return True
        
        # Create review table
        cursor.execute("""
            CREATE TABLE review (
                id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
                booking_id INTEGER NOT NULL,
                provider_id INTEGER NOT NULL,
                customer_id INTEGER NOT NULL,
                service_id INTEGER,
                rating INTEGER NOT NULL,
                comment TEXT,
                created_at DATETIME,
                FOREIGN KEY(booking_id) REFERENCES task (id),
                FOREIGN KEY(provider_id) REFERENCES service_provider (id),
                FOREIGN KEY(customer_id) REFERENCES user (id),
                FOREIGN KEY(service_id) REFERENCES service (id)
            )
        """)
        
        print("Review table created successfully!")
        
        # Commit changes
        conn.commit()
        conn.close()
        
        return True
        
    except Exception as e:
        print(f"Error creating review table: {str(e)}")
        return False

if __name__ == "__main__":
    print("Adding Review table to database...")
    success = create_review_table()
    
    if success:
        print("Migration completed successfully!")
    else:
        print("Migration failed!") 