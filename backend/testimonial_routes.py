from flask import Blueprint, request, jsonify
from models import db, Testimonial

testimonial_bp = Blueprint('testimonial', __name__)

@testimonial_bp.route('/api/testimonials', methods=['GET'])
def get_testimonials():
    """Get all approved testimonials"""
    try:
        testimonials = Testimonial.query.filter_by(is_approved=True).order_by(Testimonial.created_at.desc()).all()
        return jsonify([testimonial.to_dict() for testimonial in testimonials]), 200
    except Exception as e:
        print(f"Error fetching testimonials: {str(e)}")
        return jsonify({'error': 'Failed to fetch testimonials'}), 500

@testimonial_bp.route('/api/testimonials', methods=['POST'])
def submit_testimonial():
    """Submit a new testimonial"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['quote', 'author', 'role', 'image', 'rating']
        missing_fields = [field for field in required_fields if field not in data]
        
        if missing_fields:
            return jsonify({'error': f'Missing required fields: {", ".join(missing_fields)}'}), 400
            
        # Validate rating
        if not isinstance(data['rating'], int) or not (1 <= data['rating'] <= 5):
            return jsonify({'error': 'Rating must be an integer between 1 and 5'}), 400
            
        # Create new testimonial
        testimonial = Testimonial(
            quote=data['quote'],
            author=data['author'],
            role=data['role'],
            image=data['image'],
            rating=data['rating'],
            is_approved=False  # New testimonials need admin approval
        )
        
        db.session.add(testimonial)
        db.session.commit()
        
        return jsonify({
            'message': 'Testimonial submitted successfully. Pending approval.',
            'testimonial': testimonial.to_dict()
        }), 201
        
    except Exception as e:
        print(f"Error submitting testimonial: {str(e)}")
        db.session.rollback()
        return jsonify({'error': 'Failed to submit testimonial'}), 500

@testimonial_bp.route('/api/testimonials/<int:testimonial_id>', methods=['PUT'])
def update_testimonial_status(testimonial_id):
    """Update testimonial approval status (admin only)"""
    try:
        data = request.get_json()
        action = data.get('action')
        
        if action not in ['approve', 'reject']:
            return jsonify({'error': 'Invalid action. Must be approve or reject'}), 400
            
        testimonial = Testimonial.query.get(testimonial_id)
        if not testimonial:
            return jsonify({'error': 'Testimonial not found'}), 404
            
        testimonial.is_approved = (action == 'approve')
        db.session.commit()
        
        return jsonify({
            'message': f'Testimonial {action}d successfully',
            'testimonial': testimonial.to_dict()
        }), 200
        
    except Exception as e:
        print(f"Error updating testimonial status: {str(e)}")
        db.session.rollback()
        return jsonify({'error': 'Failed to update testimonial status'}), 500 