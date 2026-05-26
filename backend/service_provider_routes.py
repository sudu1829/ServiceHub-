from flask import Blueprint, request, jsonify
from models import db, User, ServiceProvider

service_provider_bp = Blueprint('service_provider', __name__)

@service_provider_bp.route('/api/service-providers', methods=['POST'])
def register_service_provider():
    """Register a new service provider"""
    try:
        data = request.get_json()
        
        # Check for required fields
        required_fields = ['user_id', 'profession', 'street_address', 'city', 'state', 'postal_code', 'country']
        missing_fields = [field for field in required_fields if field not in data or not data[field]]
        
        if missing_fields:
            return jsonify({'error': f'Missing required fields: {", ".join(missing_fields)}'}), 400
        
        # Check if user exists
        user = User.query.get(data['user_id'])
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Check if provider already exists for this user
        existing_provider = ServiceProvider.query.filter_by(user_id=data['user_id']).first()
        if existing_provider:
            return jsonify({'error': 'Service provider profile already exists for this user'}), 400
        
        # Create new service provider
        new_provider = ServiceProvider(
            user_id=data['user_id'],
            profession=data['profession'],
            company_name=data.get('company_name'),
            description=data.get('description'),
            experience_years=data.get('experience_years'),
            street_address=data['street_address'],
            city=data['city'],
            state=data['state'],
            postal_code=data['postal_code'],
            country=data['country'],
            service_radius=data.get('service_radius'),
            website=data.get('website'),
            hourly_rate=data.get('hourly_rate'),
            skills=data.get('skills')
        )
        
        # Update user type to provider
        user.user_type = 'provider'
        
        db.session.add(new_provider)
        db.session.commit()
        
        # Return provider and updated user data
        return jsonify({
            'provider': new_provider.to_dict(),
            'user': user.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        print(f"Error registering service provider: {str(e)}")
        return jsonify({'error': str(e)}), 500

@service_provider_bp.route('/api/service-providers', methods=['GET'])
def get_service_providers():
    """Get all service providers"""
    try:
        providers = ServiceProvider.query.all()
        return jsonify([p.to_dict() for p in providers]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@service_provider_bp.route('/api/service-providers/<int:provider_id>', methods=['GET'])
def get_service_provider(provider_id):
    """Get a specific service provider by ID"""
    try:
        provider = ServiceProvider.query.get(provider_id)
        if not provider:
            return jsonify({'error': 'Service provider not found'}), 404
        return jsonify(provider.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@service_provider_bp.route('/api/users/<int:user_id>/provider', methods=['GET'])
def get_provider_by_user_id(user_id):
    """Get a service provider by user ID"""
    try:
        provider = ServiceProvider.query.filter_by(user_id=user_id).first()
        if not provider:
            return jsonify({'error': 'Service provider not found for this user'}), 404
        return jsonify(provider.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
