from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_mail import Mail
import os
from models import db, initialize_db

# Initialize Flask app
app = Flask(__name__)

# Configure SMTP
app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = 'prohub322@gmail.com'
app.config['MAIL_PASSWORD'] = 'xourivawywkdwfqe'
app.config['MAIL_DEFAULT_SENDER'] = 'prohub322@gmail.com'

mail = Mail(app)

# Configure CORS properly
CORS(app, 
     resources={r"/api/*": {
         "origins": ["http://localhost:8080", "http://127.0.0.1:8080"],
         "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
         "allow_headers": ["Content-Type", "Authorization", "X-Requested-With", "X-User-Data"],
         "supports_credentials": True
     }},
     supports_credentials=True
)

# Initialize database
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///prohub.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
initialize_db(app)

# Import and initialize routes
from routes import init_routes
from service_provider_routes import service_provider_bp
from service_routes import service_bp
from testimonial_routes import testimonial_bp
from service_category_routes import service_category_bp

# Register blueprints
app.register_blueprint(service_provider_bp)
app.register_blueprint(service_bp)
app.register_blueprint(testimonial_bp)
app.register_blueprint(service_category_bp)

# Initialize main routes
init_routes(app, mail)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=True, host='0.0.0.0', port=port) 