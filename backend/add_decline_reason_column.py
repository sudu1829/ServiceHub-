#!/usr/bin/env python3
"""
Database migration script to add decline_reason column to Task table
This allows providers to specify reasons when declining appointments
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import create_app
from models import db
from sqlalchemy import text

def add_decline_reason_column():
    """Add decline_reason column to Task table"""
    app = create_app()
    
    with app.app_context():
        try:
            # Check if column already exists
            inspector = db.inspect(db.engine)
            columns = [col['name'] for col in inspector.get_columns('task')]
            
            if 'decline_reason' not in columns:
                print("Adding decline_reason column to Task table...")
                
                # Add the column
                db.engine.execute(text('ALTER TABLE task ADD COLUMN decline_reason TEXT'))
                
                print("✅ Successfully added decline_reason column to Task table")
            else:
                print("ℹ️ decline_reason column already exists in Task table")
                
        except Exception as e:
            print(f"❌ Error adding decline_reason column: {str(e)}")
            return False
            
    return True

if __name__ == '__main__':
    print("Starting database migration for decline_reason column...")
    success = add_decline_reason_column()
    
    if success:
        print("✅ Migration completed successfully!")
    else:
        print("❌ Migration failed!")
        sys.exit(1) 