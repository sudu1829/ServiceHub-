from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, timedelta
import random
import string

# Initialize SQLAlchemy
db = SQLAlchemy()

def initialize_db(app):
    """Initialize the database with the Flask app"""
    db.init_app(app)
    with app.app_context():
        db.create_all()

# Define models
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    first_name = db.Column(db.String(50), nullable=False)
    last_name = db.Column(db.String(50), nullable=False)
    username = db.Column(db.String(50), unique=True, nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    phone = db.Column(db.String(20), unique=True, nullable=False)
    password = db.Column(db.String(100), nullable=False)
    is_verified = db.Column(db.Boolean, default=False)
    profile_image_url = db.Column(db.String(500), nullable=True)  # Store profile image URL
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    user_type = db.Column(db.String(20), default='customer')  # 'customer' or 'provider'
    
    def to_dict(self):
        return {
            'id': self.id,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'username': self.username,
            'email': self.email,
            'phone': self.phone,
            'is_verified': self.is_verified,
            'profile_image_url': self.profile_image_url,
            'user_type': self.user_type,
            'created_at': self.created_at.isoformat()
        }

class ServiceProvider(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    
    # Profile Information
    provider_name = db.Column(db.String(100), nullable=True)  # Provider's business name
    work_types = db.Column(db.Text, nullable=True)  # JSON string of selected work types
    city = db.Column(db.String(100), nullable=True)
    service_radius = db.Column(db.Integer, nullable=True)  # in kilometers
    
    # Optional fields
    profession = db.Column(db.String(100), nullable=True)
    company_name = db.Column(db.String(100), nullable=True)
    description = db.Column(db.Text, nullable=True)
    experience_years = db.Column(db.Float, nullable=True)
    street_address = db.Column(db.String(200), nullable=True)
    state = db.Column(db.String(100), nullable=True)
    postal_code = db.Column(db.String(20), nullable=True)
    country = db.Column(db.String(100), nullable=True)
    website = db.Column(db.String(200), nullable=True)
    hourly_rate = db.Column(db.Float, nullable=True)
    available_hours = db.Column(db.String(200), nullable=True)  # Store as JSON string
    skills = db.Column(db.Text, nullable=True)  # Store as comma-separated values
    
    # Profile and approval status
    profile_completed = db.Column(db.Boolean, default=False)
    is_approved = db.Column(db.Boolean, default=False)
    approval_requested = db.Column(db.Boolean, default=False)
    approval_requested_at = db.Column(db.DateTime, nullable=True)
    approved_at = db.Column(db.DateTime, nullable=True)
    approved_by = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)  # Admin who approved
    
    # Suspension status
    is_suspended = db.Column(db.Boolean, default=False)
    suspension_start = db.Column(db.DateTime, nullable=True)
    suspension_end = db.Column(db.DateTime, nullable=True)
    suspension_reason = db.Column(db.Text, nullable=True)
    suspended_by = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)  # Admin who suspended
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'provider_name': self.provider_name,
            'work_types': self.work_types,
            'city': self.city,
            'service_radius': self.service_radius,
            'profession': self.profession,
            'company_name': self.company_name,
            'description': self.description,
            'experience_years': self.experience_years,
            'street_address': self.street_address,
            'state': self.state,
            'postal_code': self.postal_code,
            'country': self.country,
            'website': self.website,
            'hourly_rate': self.hourly_rate,
            'available_hours': self.available_hours,
            'skills': self.skills,
            'profile_completed': self.profile_completed,
            'is_approved': self.is_approved,
            'approval_requested': self.approval_requested,
            'approval_requested_at': self.approval_requested_at.isoformat() if self.approval_requested_at else None,
            'approved_at': self.approved_at.isoformat() if self.approved_at else None,
            'approved_by': self.approved_by,
            'is_suspended': self.is_suspended,
            'suspension_start': self.suspension_start.isoformat() if self.suspension_start else None,
            'suspension_end': self.suspension_end.isoformat() if self.suspension_end else None,
            'suspension_reason': self.suspension_reason,
            'suspended_by': self.suspended_by,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

class ServiceCategory(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    description = db.Column(db.Text)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description
        }

class OTPVerification(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    otp = db.Column(db.String(6), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    expires_at = db.Column(db.DateTime)
    
    def __init__(self, user_id, expiration_minutes=10):
        self.user_id = user_id
        self.otp = self.generate_otp()
        self.expires_at = datetime.utcnow() + timedelta(minutes=expiration_minutes)
    
    @staticmethod
    def generate_otp(length=6):
        """Generate a random OTP of specified length"""
        return ''.join(random.choices(string.digits, k=length))
    
    def is_valid(self):
        """Check if OTP is still valid (not expired)"""
        return datetime.utcnow() <= self.expires_at
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'created_at': self.created_at.isoformat(),
            'expires_at': self.expires_at.isoformat()
        }

class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    completed = db.Column(db.Boolean, default=False)
    due_date = db.Column(db.DateTime)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    service_id = db.Column(db.Integer, db.ForeignKey('service.id'), nullable=True)
    status = db.Column(db.String(50), default='pending')  # pending, confirmed, completed, cancelled
    decline_reason = db.Column(db.Text, nullable=True)  # Reason when provider declines appointment
    payment_status = db.Column(db.String(20), default='pending')  # 'pending', 'paid', 'not_required'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'completed': self.completed,
            'status': self.status,
            'decline_reason': self.decline_reason,
            'payment_status': self.payment_status,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'user_id': self.user_id,
            'service_id': self.service_id,
            'created_at': self.created_at.isoformat()
        }

class Service(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    provider_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    price = db.Column(db.Float, nullable=False)
    duration = db.Column(db.Integer)  # in minutes
    location = db.Column(db.String(200))
    availability = db.Column(db.Text)  # Store as JSON string
    image_url = db.Column(db.String(500))
    additional_info = db.Column(db.Text)  # Store as JSON string for extra fields
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'provider_id': self.provider_id,
            'name': self.name,
            'category': self.category,
            'description': self.description,
            'price': self.price,
            'duration': self.duration,
            'location': self.location,
            'availability': self.availability,
            'image_url': self.image_url,
            'additional_info': self.additional_info,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

class ProviderApprovalRequest(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    provider_id = db.Column(db.Integer, db.ForeignKey('service_provider.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    status = db.Column(db.String(20), default='pending')  # pending, approved, rejected
    requested_at = db.Column(db.DateTime, default=datetime.utcnow)
    processed_at = db.Column(db.DateTime, nullable=True)
    processed_by = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)  # Admin who processed
    rejection_reason = db.Column(db.Text, nullable=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'provider_id': self.provider_id,
            'user_id': self.user_id,
            'status': self.status,
            'requested_at': self.requested_at.isoformat(),
            'processed_at': self.processed_at.isoformat() if self.processed_at else None,
            'processed_by': self.processed_by,
            'rejection_reason': self.rejection_reason
        }

class Review(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    booking_id = db.Column(db.Integer, db.ForeignKey('task.id'), nullable=False)
    provider_id = db.Column(db.Integer, db.ForeignKey('service_provider.id'), nullable=False)
    customer_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    service_id = db.Column(db.Integer, db.ForeignKey('service.id'), nullable=True)
    rating = db.Column(db.Integer, nullable=False)  # 1-5 stars
    comment = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'booking_id': self.booking_id,
            'provider_id': self.provider_id,
            'customer_id': self.customer_id,
            'service_id': self.service_id,
            'rating': self.rating,
            'comment': self.comment,
            'created_at': self.created_at.isoformat()
        }

class Payment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    booking_id = db.Column(db.Integer, db.ForeignKey('task.id'), nullable=False, unique=True)
    provider_id = db.Column(db.Integer, db.ForeignKey('service_provider.id'), nullable=False)
    customer_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    service_id = db.Column(db.Integer, db.ForeignKey('service.id'), nullable=False)
    
    # Payment Details
    amount = db.Column(db.Float, nullable=False)
    payment_method = db.Column(db.String(50), nullable=False)  # 'credit_card', 'upi', 'cash_on_delivery'
    payment_status = db.Column(db.String(20), default='pending')  # 'pending', 'successful', 'failed', 'on_hold', 'approved', 'rejected'
    
    # Admin approval workflow
    admin_status = db.Column(db.String(20), default='pending')  # 'pending', 'approved', 'rejected', 'on_hold'
    admin_reason = db.Column(db.Text, nullable=True)  # Admin reason for approval/rejection
    admin_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=True)  # Admin who processed
    admin_processed_at = db.Column(db.DateTime, nullable=True)
    funds_released = db.Column(db.Boolean, default=False)  # Whether funds are released to provider
    
    # Service location (added for booking requirements)
    service_location = db.Column(db.String(500), nullable=True)
    booking_instructions = db.Column(db.Text, nullable=True)
    
    # Transaction Details
    transaction_id = db.Column(db.String(100), nullable=True)  # Generated transaction ID
    payment_gateway_response = db.Column(db.Text, nullable=True)  # Store response from payment gateway
    
    # Credit Card Details (if applicable)
    card_holder_name = db.Column(db.String(100), nullable=True)
    card_last_four = db.Column(db.String(4), nullable=True)  # Last 4 digits for reference
    
    # UPI Details (if applicable)
    upi_id = db.Column(db.String(100), nullable=True)
    
    # COD Details (if applicable)
    cod_notes = db.Column(db.Text, nullable=True)
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    paid_at = db.Column(db.DateTime, nullable=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'booking_id': self.booking_id,
            'provider_id': self.provider_id,
            'customer_id': self.customer_id,
            'service_id': self.service_id,
            'amount': self.amount,
            'payment_method': self.payment_method,
            'payment_status': self.payment_status,
            'admin_status': self.admin_status,
            'admin_reason': self.admin_reason,
            'admin_id': self.admin_id,
            'admin_processed_at': self.admin_processed_at.isoformat() if self.admin_processed_at else None,
            'funds_released': self.funds_released,
            'service_location': self.service_location,
            'booking_instructions': self.booking_instructions,
            'transaction_id': self.transaction_id,
            'payment_gateway_response': self.payment_gateway_response,
            'card_holder_name': self.card_holder_name,
            'card_last_four': self.card_last_four,
            'upi_id': self.upi_id,
            'cod_notes': self.cod_notes,
            'created_at': self.created_at.isoformat(),
            'paid_at': self.paid_at.isoformat() if self.paid_at else None
        }

class Testimonial(db.Model):
    __tablename__ = 'testimonials'
    
    id = db.Column(db.Integer, primary_key=True)
    quote = db.Column(db.Text, nullable=False)
    author = db.Column(db.String(100), nullable=False)
    role = db.Column(db.String(100), nullable=False)
    image = db.Column(db.String(255), nullable=False)
    rating = db.Column(db.Integer, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    is_approved = db.Column(db.Boolean, default=False)
    
    def to_dict(self):
        return {
            'id': self.id,
            'quote': self.quote,
            'author': self.author,
            'role': self.role,
            'image': self.image,
            'rating': self.rating,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }