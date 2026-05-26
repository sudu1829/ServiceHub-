from app import app
from models import db, ServiceCategory

def seed_categories():
    """Seed the database with initial service categories"""
    categories = [
        {
            'name': 'Plumbing',
            'description': 'Professional plumbing services for all your home and business needs.'
        },
        {
            'name': 'Medical Care',
            'description': 'Connect with qualified healthcare professionals for consultations and medical advice.'
        },
        {
            'name': 'Home Cleaning',
            'description': 'Professional house cleaning services to keep your space spotless.'
        },
        {
            'name': 'Automotive',
            'description': 'Car repair, maintenance, and roadside assistance when you need it.'
        },
        {
            'name': 'Painting',
            'description': 'Interior and exterior painting services by skilled professionals.'
        },
        {
            'name': 'Home Repair',
            'description': 'General handyman services for all your home maintenance needs.'
        },
        {
            'name': 'Beauty & Salon',
            'description': 'Haircuts, styling, and beauty treatments in the comfort of your home.'
        },
        {
            'name': 'Tech Support',
            'description': 'Computer repair, setup, and technical troubleshooting assistance.'
        }
    ]
    
    try:
        # Clear existing categories
        ServiceCategory.query.delete()
        
        # Add new categories
        for category_data in categories:
            category = ServiceCategory(**category_data)
            db.session.add(category)
        
        db.session.commit()
        print("Successfully seeded service categories")
        
    except Exception as e:
        print(f"Error seeding service categories: {str(e)}")
        db.session.rollback()

if __name__ == '__main__':
    with app.app_context():
        seed_categories() 