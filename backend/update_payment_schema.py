#!/usr/bin/env python3

"""
Enhanced Payment System Migration
Adds admin approval workflow and booking fields to Payment table
"""

import sqlite3
import os
import sys
from datetime import datetime

def migrate_payment_table():
    """Add new columns to Payment table for enhanced payment system"""
    
    # Database path
    db_path = os.path.join(os.path.dirname(__file__), 'instance', 'database.db')
    
    if not os.path.exists(db_path):
        print("Database file not found. Please ensure the Flask app has been run at least once.")
        return False
    
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        print("Starting payment table migration...")
        
        # Check if new columns already exist
        cursor.execute("PRAGMA table_info(payment)")
        columns = [column[1] for column in cursor.fetchall()]
        
        # List of new columns to add
        new_columns = [
            ('admin_status', 'VARCHAR(20) DEFAULT "pending"'),
            ('admin_reason', 'TEXT'),
            ('admin_id', 'INTEGER'),
            ('admin_processed_at', 'DATETIME'),
            ('funds_released', 'BOOLEAN DEFAULT 0'),
            ('service_location', 'VARCHAR(500)'),
            ('booking_instructions', 'TEXT'),
            ('payment_gateway_response', 'TEXT')
        ]
        
        for column_name, column_type in new_columns:
            if column_name not in columns:
                try:
                    cursor.execute(f'ALTER TABLE payment ADD COLUMN {column_name} {column_type}')
                    print(f"✓ Added column: {column_name}")
                except sqlite3.OperationalError as e:
                    if "duplicate column name" not in str(e):
                        print(f"✗ Error adding column {column_name}: {e}")
                        return False
                    else:
                        print(f"- Column {column_name} already exists")
            else:
                print(f"- Column {column_name} already exists")
        
        # Add foreign key constraint for admin_id (SQLite doesn't support adding FK constraints after table creation)
        # So we'll skip this for SQLite
        
        # Update payment_status column to allow new values (SQLite doesn't support ALTER COLUMN)
        # The existing enum values should still work
        
        # Update existing records to have default admin_status = 'pending'
        cursor.execute("""
            UPDATE payment 
            SET admin_status = 'pending' 
            WHERE admin_status IS NULL
        """)
        
        # Update existing successful payments to have funds_released = 1 for backward compatibility
        cursor.execute("""
            UPDATE payment 
            SET funds_released = 1 
            WHERE payment_status = 'successful' AND funds_released IS NULL
        """)
        
        conn.commit()
        
        print("\n✓ Payment table migration completed successfully!")
        print("Enhanced payment system is now ready with:")
        print("  - Admin approval workflow")
        print("  - Service location tracking")
        print("  - Booking instructions")
        print("  - Fund release management")
        
        return True
        
    except Exception as e:
        print(f"✗ Migration failed: {e}")
        if conn:
            conn.rollback()
        return False
    finally:
        if conn:
            conn.close()

def verify_migration():
    """Verify that the migration was successful"""
    db_path = os.path.join(os.path.dirname(__file__), 'instance', 'database.db')
    
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Check table structure
        cursor.execute("PRAGMA table_info(payment)")
        columns = cursor.fetchall()
        
        expected_columns = [
            'admin_status', 'admin_reason', 'admin_id', 'admin_processed_at',
            'funds_released', 'service_location', 'booking_instructions',
            'payment_gateway_response'
        ]
        
        existing_columns = [col[1] for col in columns]
        
        print("\nVerification Results:")
        for col in expected_columns:
            if col in existing_columns:
                print(f"✓ {col}")
            else:
                print(f"✗ {col} - MISSING")
                return False
        
        print("\n✓ All new columns are present!")
        return True
        
    except Exception as e:
        print(f"✗ Verification failed: {e}")
        return False
    finally:
        if conn:
            conn.close()

if __name__ == "__main__":
    print("Enhanced Payment System Migration")
    print("=" * 40)
    
    success = migrate_payment_table()
    
    if success:
        verify_migration()
        print("\nMigration completed! You can now:")
        print("1. Restart your Flask application")
        print("2. Test the enhanced payment system")
        print("3. Use the new admin payment management features")
    else:
        print("\nMigration failed. Please check the error messages above.")
        sys.exit(1) 