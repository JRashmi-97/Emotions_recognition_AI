"""
DistilBERT Model Inference for Emotion Detection
Production-ready code to use the trained DistilBERT model
"""

import re
import json
import pickle
import numpy as np
import torch
from transformers import DistilBertForSequenceClassification, DistilBertTokenizer


class DistilBertEmotionPredictor:
    """
    DistilBERT-based emotion detection predictor
    Uses transformer architecture for high accuracy (75-85%)
    """
    
    def __init__(self, model_dir="./distilbert_emotion_model", metadata_path="distilbert_metadata.json"):
        """
        Initialize DistilBERT predictor
        
        Args:
            model_dir (str): Path to saved DistilBERT model directory
            metadata_path (str): Path to model metadata JSON file
        """
        try:
            print("⏳ Loading DistilBERT model...")
            
            # Load metadata
            with open(metadata_path, 'r') as f:
                self.metadata = json.load(f)
            
            # Load tokenizer
            self.tokenizer = DistilBertTokenizer.from_pretrained(model_dir)
            print("✅ Tokenizer loaded")
            
            # Load model
            self.model = DistilBertForSequenceClassification.from_pretrained(
                model_dir,
                num_labels=28,
                ignore_mismatched_sizes=False
            )
            self.model.eval()  # Set to evaluation mode
            print("✅ DistilBERT model loaded")
            
            # Configuration
            self.emotion_labels = self.metadata['emotion_columns']
            self.max_length = self.metadata['max_length']
            self.threshold = self.metadata['optimal_threshold']
            
            print(f"✅ Model configuration loaded:")
            print(f"   - Emotions: {len(self.emotion_labels)}")
            print(f"   - Max length: {self.max_length}")
            print(f"   - Threshold: {self.threshold}")
            print(f"   - Accuracy: {self.metadata['accuracy']*100:.2f}%")
            
        except Exception as e:
            raise Exception(f"Error loading DistilBERT model: {e}")
    
    def preprocess_text(self, text):
        """
        Clean input text
        
        Args:
            text (str): Raw input text
            
        Returns:
            str: Cleaned text
        """
        if not isinstance(text, str):
            raise ValueError("Input must be a string")
        
        if not text.strip():
            raise ValueError("Input text cannot be empty")
        
        # Basic cleaning
        text = text.lower()
        text = re.sub(r'\s+', ' ', text).strip()
        
        return text
    
    def predict_emotions(self, text):
        """
        Predict emotions using DistilBERT
        
        Args:
            text (str): Input text to analyze
            
        Returns:
            dict: Prediction results with probabilities and confidence scores
        """
        try:
            # Step 1: Preprocess
            cleaned_text = self.preprocess_text(text)
            
            # Step 2: Tokenize
            encoding = self.tokenizer(
                cleaned_text,
                return_tensors='pt',
                truncation=True,
                padding=True,
                max_length=self.max_length
            )
            
            # Step 3: Predict
            with torch.no_grad():
                outputs = self.model(**encoding)
                probabilities = torch.sigmoid(outputs.logits).numpy()[0]
            
            # Step 4: Apply threshold
            predictions = (probabilities > self.threshold).astype(int)
            
            # Step 5: Format results
            results = []
            for i, (label, prob, pred) in enumerate(zip(self.emotion_labels, probabilities, predictions)):
                results.append({
                    'emotion': label,
                    'probability': float(prob),
                    'predicted': bool(pred),
                    'confidence': float(prob) if pred else float(1 - prob)
                })
            
            # Sort by probability
            results.sort(key=lambda x: x['probability'], reverse=True)
            
            # Get predicted emotions
            predicted_emotions = [r['emotion'] for r in results if r['predicted']]
            
            return {
                'input_text': text,
                'cleaned_text': cleaned_text,
                'predicted_emotions': predicted_emotions,
                'all_predictions': results,
                'top_emotion': results[0]['emotion'] if results else None,
                'top_confidence': results[0]['confidence'] if results else 0.0,
                'model_version': 'distilbert',
                'threshold_used': self.threshold,
                'model_accuracy': self.metadata['accuracy']
            }
            
        except Exception as e:
            raise Exception(f"Prediction failed: {str(e)}")


# Global predictor instance
predictor = None


def initialize_predictor():
    """
    Initialize the global DistilBERT predictor
    """
    global predictor
    if predictor is None:
        try:
            predictor = DistilBertEmotionPredictor(
                model_dir="./distilbert_emotion_model",
                metadata_path="distilbert_metadata.json"
            )
            print("🚀 DistilBERT predictor initialized!")
        except Exception as e:
            raise Exception(f"Failed to initialize DistilBERT: {e}")
    
    return predictor


def predict_emotion(text):
    """
    Main prediction function for API use
    
    Args:
        text (str): Input text to analyze
        
    Returns:
        dict: Prediction results
        
    Example:
        >>> result = predict_emotion("I love this product!")
        >>> print(result['predicted_emotions'])
        ['love', 'joy']
    """
    predictor_instance = initialize_predictor()
    return predictor_instance.predict_emotions(text)


# Test the model
if __name__ == "__main__":
    print("🧪 Testing DistilBERT Emotion Predictor\n")
    
    test_texts = [
        "I am so happy today!",
        "This is terrible and disappointing",
        "I love this amazing product",
        "I'm feeling confused about everything",
        "Such a beautiful day, I'm grateful"
    ]
    
    for text in test_texts:
        try:
            result = predict_emotion(text)
            print(f"Text: '{text}'")
            print(f"  Top Emotion: {result['top_emotion']} ({result['top_confidence']:.2%})")
            print(f"  Predicted: {result['predicted_emotions']}")
            print(f"  Model: {result['model_version']} (Accuracy: {result['model_accuracy']*100:.2f}%)")
            print("-" * 60)
        except Exception as e:
            print(f"Error: {e}")
            print("\n💡 Make sure you've trained the DistilBERT model first!")
            print("   Run: python train_distilbert.py")
            break