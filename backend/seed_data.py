from app import app
from models import db, Testimonial

def seed_testimonials():
    """Seed the database with initial testimonials"""
    testimonials = [
        {
            'quote': "ProHub helped me find a reliable plumber within minutes when I had a burst pipe emergency. The service was excellent and reasonably priced!",
            'author': "Sarah Johnson",
            'role': "Homeowner",
            'image': "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
            'rating': 5,
            'is_approved': True
        },
        {
            'quote': "As a service provider, ProHub has been amazing for growing my business. I've connected with many new clients in my neighborhood through the platform.",
            'author': "Michael Rodriguez",
            'role': "Electrician",
            'image': "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d",
            'rating': 5,
            'is_approved': True
        },
        {
            'quote': "I needed a last-minute house cleaning before guests arrived, and ProHub delivered! Found a great cleaner who came the same day. Highly recommend!",
            'author': "Emily Thompson",
            'role': "Busy Professional",
            'image': "https://images.unsplash.com/photo-1580489944761-15a19d654956",
            'rating': 4,
            'is_approved': True
        },
        {
            'quote': "The doctor I found through ProHub was so much better than waiting hours at an urgent care. He came to my home and provided excellent care for my child.",
            'author': "David Wilson",
            'role': "Parent",
            'image': "https://images.unsplash.com/photo-1500648767791-00dcc994a43e",
            'rating': 5,
            'is_approved': True
        }
    ]
    
    try:
        # Clear existing testimonials
        Testimonial.query.delete()
        
        # Add new testimonials
        for testimonial_data in testimonials:
            testimonial = Testimonial(**testimonial_data)
            db.session.add(testimonial)
        
        db.session.commit()
        print("Successfully seeded testimonials")
        
    except Exception as e:
        print(f"Error seeding testimonials: {str(e)}")
        db.session.rollback()

if __name__ == '__main__':
    with app.app_context():
        seed_testimonials() 