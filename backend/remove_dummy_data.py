#!/usr/bin/env python3
"""
Database Cleanup Script: Remove Dummy Data
This script removes dummy/test data from the database.
"""

import sqlite3
import os
from datetime import datetime

def remove_dummy_data():
    """Remove dummy data from the database"""
    db_path = os.path.join(os.path.dirname(__file__), 'instance', 'database.db')
    
    # Check if database exists
    if not os.path.exists(db_path):
        print("Database not found. Please run the main application first to create the database.")
        return False
    
    try:
        # Connect to database
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Remove dummy tasks/bookings (keep only real user bookings)
        cursor.execute("""
            DELETE FROM task 
            WHERE description LIKE '%dummy%' 
            OR description LIKE '%test%' 
            OR description LIKE '%sample%'
            OR title LIKE '%dummy%'
            OR title LIKE '%test%'
            OR title LIKE '%sample%'
        """)
        
        # Remove dummy services (keep only real provider services)
        cursor.execute("""
            DELETE FROM service 
            WHERE name LIKE '%dummy%' 
            OR name LIKE '%test%' 
            OR name LIKE '%sample%'
            OR description LIKE '%dummy%'
            OR description LIKE '%test%'
            OR description LIKE '%sample%'
        """)
        
        # Remove dummy reviews
        cursor.execute("""
            DELETE FROM review 
            WHERE comment LIKE '%dummy%' 
            OR comment LIKE '%test%' 
            OR comment LIKE '%sample%'
        """)
        
        # Remove test users (but keep admin and real users)
        cursor.execute("""
            DELETE FROM user 
            WHERE email LIKE '%test%' 
            OR email LIKE '%dummy%' 
            OR email LIKE '%sample%'
            OR first_name LIKE '%test%'
            OR first_name LIKE '%dummy%'
            OR first_name LIKE '%sample%'
        """)
        
        # Remove orphaned service providers
        cursor.execute("""
            DELETE FROM service_provider 
            WHERE user_id NOT IN (SELECT id FROM user)
        """)
        
        # Remove orphaned approval requests
        cursor.execute("""
            DELETE FROM provider_approval_request 
            WHERE provider_id NOT IN (SELECT id FROM service_provider)
            OR user_id NOT IN (SELECT id FROM user)
        """)
        
        # Remove orphaned OTP verifications
        cursor.execute("""
            DELETE FROM otp_verification 
            WHERE user_id NOT IN (SELECT id FROM user)
        """)
        
        print("Dummy data removed successfully!")
        
        # Show remaining data counts
        cursor.execute("SELECT COUNT(*) FROM user")
        user_count = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM service_provider")
        provider_count = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM service")
        service_count = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM task")
        task_count = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM review")
        review_count = cursor.fetchone()[0]
        
        print(f"\nRemaining data:")
        print(f"Users: {user_count}")
        print(f"Service Providers: {provider_count}")
        print(f"Services: {service_count}")
        print(f"Tasks/Bookings: {task_count}")
        print(f"Reviews: {review_count}")
        
        # Commit changes
        conn.commit()
        conn.close()
        
        return True
        
    except Exception as e:
        print(f"Error removing dummy data: {str(e)}")
        return False

if __name__ == "__main__":
    print("Removing dummy data from database...")
    success = remove_dummy_data()
    
    if success:
        print("Cleanup completed successfully!")
    else:
        print("Cleanup failed!") 