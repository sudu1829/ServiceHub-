from flask import Flask
from models import db, initialize_db, Service

def update_placeholder_images():
    """Update any placeholder.com image URLs to a more reliable source"""
    app = Flask(__name__)
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///prohub.db'
    initialize_db(app)
    
    with app.app_context():
        # Find services with placeholder.com URLs
        services = Service.query.filter(Service.image_url.like('%placeholder.com%')).all()
        print(f"Found {len(services)} services with placeholder.com URLs")
        
        # Update to a reliable image URL
        for service in services:
            print(f"Updating service: {service.name} (ID: {service.id})")
            print(f"  Old URL: {service.image_url}")
            service.image_url = "https://images.unsplash.com/photo-1606787620819-8bdf0c44c293?q=80&w=2070&auto=format&fit=crop"
            print(f"  New URL: {service.image_url}")
        
        # Commit changes
        db.session.commit()
        print("Database updated successfully")
        
        # Show all services
        all_services = Service.query.all()
        print("\nAll services in database:")
        for s in all_services:
            print(f"ID: {s.id}, Name: {s.name}, Image URL: {s.image_url}")

if __name__ == "__main__":
    update_placeholder_images()
