from flask import Flask
from models import db, initialize_db, Service
import sqlite3

def fix_database():
    """Fix placeholder image URLs directly in the SQLite database"""
    try:
        # Connect to the SQLite database directly
        conn = sqlite3.connect('prohub.db')
        cursor = conn.cursor()
        
        # Check if the service table exists
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='service'")
        if not cursor.fetchone():
            print("Service table does not exist in the database")
            return
        
        # Get all services with placeholder URLs
        cursor.execute("SELECT id, name, image_url FROM service WHERE image_url LIKE '%placeholder.com%'")
        services = cursor.fetchall()
        
        print(f"Found {len(services)} services with placeholder.com URLs")
        
        # Update image URLs
        if services:
            for service_id, name, old_url in services:
                print(f"Updating service: {name} (ID: {service_id})")
                print(f"  Old URL: {old_url}")
                
                # Update to a reliable image URL
                new_url = "https://images.unsplash.com/photo-1606787620819-8bdf0c44c293?q=80&w=2070&auto=format&fit=crop"
                cursor.execute("UPDATE service SET image_url = ? WHERE id = ?", (new_url, service_id))
                print(f"  New URL: {new_url}")
        
        # Commit changes
        conn.commit()
        print("Database updated successfully")
        
        # Show all services
        cursor.execute("SELECT id, name, image_url FROM service")
        all_services = cursor.fetchall()
        
        print("\nAll services in database:")
        for s_id, s_name, s_url in all_services:
            print(f"ID: {s_id}, Name: {s_name}, Image URL: {s_url}")
        
        conn.close()
        
    except Exception as e:
        print(f"Error: {str(e)}")

if __name__ == "__main__":
    fix_database()
