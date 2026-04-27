"""
Flask REST API for Emotion Detection
This creates a web service that exposes emotion prediction via HTTP endpoints
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from model_distilbert import predict_emotion
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create Flask app
app = Flask(__name__)

# Enable CORS for all routes (important for frontend communication)
CORS(app)

# Health check endpoint
@app.route('/', methods=['GET'])
def health_check():
    """
    Health check endpoint to verify API is running
    """
    return jsonify({
        'status': 'healthy',
        'message': 'Emotion Detection API is running',
        'endpoints': {
            '/predict': 'POST - Send text to get emotion predictions',
            '/': 'GET - Health check'
        }
    })

@app.route('/predict', methods=['POST'])
def predict():
    """
    Main prediction endpoint
    Accepts JSON with 'text' field and returns emotion predictions
    
    Expected JSON format:
    {
        "text": "Your text here"
    }
    
    Returns:
    {
        "success": true,
        "data": {
            "input_text": "original text",
            "predicted_emotions": ["emotion1", "emotion2"],
            "top_emotion": "emotion1",
            "top_confidence": 0.85,
            "all_predictions": [...]
        }
    }
    """
    try:
        # Step 1: Get JSON data from request
        data = request.get_json()
        
        # Step 2: Validate input
        if not data:
            return jsonify({
                'success': False,
                'error': 'No JSON data provided'
            }), 400
            
        if 'text' not in data:
            return jsonify({
                'success': False,
                'error': 'Missing "text" field in request'
            }), 400
            
        text = data['text']
        
        if not isinstance(text, str):
            return jsonify({
                'success': False,
                'error': '"text" must be a string'
            }), 400
            
        if not text.strip():
            return jsonify({
                'success': False,
                'error': 'Text cannot be empty'
            }), 400
        
        # Step 3: Make prediction using our model
        logger.info(f"Processing prediction for text: {text[:50]}...")
        result = predict_emotion(text)
        
        # Step 4: Return successful response
        return jsonify({
            'success': True,
            'data': result
        }), 200
        
    except Exception as e:
        # Step 5: Handle errors gracefully
        logger.error(f"Prediction error: {str(e)}")
        return jsonify({
            'success': False,
            'error': f'Prediction failed: {str(e)}'
        }), 500

# Additional endpoints for demonstration
@app.route('/emotions', methods=['GET'])
def get_emotions():
    """
    Return list of supported emotions
    """
    emotions = [
        'admiration', 'amusement', 'anger', 'annoyance',
        'approval', 'caring', 'confusion', 'curiosity',
        'desire', 'disappointment', 'disapproval', 'disgust',
        'embarrassment', 'excitement', 'fear', 'gratitude',
        'grief', 'joy', 'love', 'nervousness',
        'optimism', 'pride', 'realization', 'relief',
        'remorse', 'sadness', 'surprise', 'neutral'
    ]
    
    return jsonify({
        'success': True,
        'emotions': emotions,
        'count': len(emotions)
    })

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'success': False,
        'error': 'Endpoint not found'
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        'success': False,
        'error': 'Internal server error'
    }), 500

if __name__ == '__main__':
    print("🚀 Starting Emotion Detection API...")
    print("📝 Endpoints available:")
    print("   GET  /          - Health check")
    print("   POST /predict   - Emotion prediction")
    print("   GET  /emotions  - List supported emotions")
    print("   Host: http://localhost:5000")
    print("=" * 50)
    
    # Run the Flask app
    app.run(
        host='0.0.0.0',  # Listen on all interfaces
        port=5000,       # Port 5000
        debug=True       # Enable debug mode (disable in production)
    )