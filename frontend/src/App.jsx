import React, { useState } from 'react';
import axios from 'axios';

const App = () => {
  // State management
  const [inputText, setInputText] = useState('');
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Emotion colors mapping
  const emotionColors = {
    'joy': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'love': 'bg-pink-100 text-pink-800 border-pink-200',
    'admiration': 'bg-purple-100 text-purple-800 border-purple-200',
    'gratitude': 'bg-green-100 text-green-800 border-green-200',
    'optimism': 'bg-blue-100 text-blue-800 border-blue-200',
    'anger': 'bg-red-100 text-red-800 border-red-200',
    'sadness': 'bg-gray-100 text-gray-800 border-gray-200',
    'confusion': 'bg-orange-100 text-orange-800 border-orange-200',
    'neutral': 'bg-slate-100 text-slate-800 border-slate-200',
    'annoyance': 'bg-amber-100 text-amber-800 border-amber-200',
    'disappointment': 'bg-indigo-100 text-indigo-800 border-indigo-200',
    'disapproval': 'bg-rose-100 text-rose-800 border-rose-200',
    'amusement': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'curiosity': 'bg-cyan-100 text-cyan-800 border-cyan-200',
    'realization': 'bg-violet-100 text-violet-800 border-violet-200'
  };

  // Sample texts for quick testing
  const sampleTexts = [
    "I am so happy today! Everything is going perfectly!",
    "This is terrible and disappointing. I can't believe this happened.",
    "I love this amazing product. It's absolutely wonderful!",
    "I'm feeling confused about everything. Nothing makes sense right now.",
    "Such a beautiful day, I'm grateful for all the good things in life.",
    "I'm so angry about this situation. It's completely unacceptable!",
    "I feel sad and disappointed about how things turned out.",
    "This is fascinating! I'm really curious to learn more."
  ];

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    const trimmedText = inputText.trim();
    if (!trimmedText) {
      setError('Please enter some text to analyze');
      return;
    }
    
    // Minimum length validation
    if (trimmedText.length < 3) {
      setError('Text must be at least 3 characters long');
      return;
    }
    
    // Maximum length validation
    if (trimmedText.length > 500) {
      setError('Text is too long. Please limit to 500 characters');
      return;
    }

    // Clear previous state
    setError('');
    setPrediction(null);
    setLoading(true);

    try {
      // Make API call to Flask backend
      const response = await axios.post('http://localhost:5000/predict', {
        text: trimmedText
      });

      if (response.data.success) {
        setPrediction(response.data.data);
      } else {
        setError(response.data.error || 'Prediction failed');
      }
    } catch (err) {
      console.error('API Error:', err);
      if (err.response) {
        setError(err.response.data.error || 'Server error occurred');
      } else if (err.request) {
        setError('Cannot connect to server. Make sure the backend is running on port 5000.');
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const handleReset = () => {
    setInputText('');
    setPrediction(null);
    setError('');
  };

  const loadSampleText = (text) => {
    setInputText(text);
    setPrediction(null);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header with Gradient and Shadow */}
        <div className="text-center mb-12 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-2xl transform rotate-1 opacity-20"></div>
          <div className="relative bg-white p-8 rounded-2xl shadow-2xl border border-gray-100">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-3xl shadow-lg">
                🧠
              </div>
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-gray-900 to-blue-800 bg-clip-text text-transparent mb-3">
              Emotion Detection AI
            </h1>
            <p className="text-xl text-gray-600 font-medium">
              Analyze text and discover the emotions behind the words
            </p>
            <div className="mt-4 flex justify-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse delay-75"></div>
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse delay-150"></div>
            </div>
          </div>
        </div>

        {/* Main Card with Enhanced Design */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200">
          {/* Input Section */}
          <div className="p-8 bg-gradient-to-br from-gray-50 to-blue-50">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <div className="flex justify-between items-center mb-3">
                  <label htmlFor="text-input" className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
                    Enter your text:
                  </label>
                  <span className={`text-sm font-medium ${inputText.length > 500 ? 'text-red-600' : inputText.length > 400 ? 'text-orange-600' : 'text-gray-600'}`}>
                    {inputText.length}/500
                  </span>
                </div>
                <div className="relative">
                  <textarea
                    id="text-input"
                    rows={5}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type your text here... (e.g., 'I am so happy today!' or 'This is terrible and disappointing')"
                    className={`w-full px-5 py-4 bg-white border-2 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 resize-none shadow-sm ${inputText.length > 500 ? 'border-red-300 bg-red-50 ring-red-100' : inputText.length > 400 ? 'border-orange-300 bg-orange-50' : 'border-gray-300'} ${loading ? 'opacity-75' : ''}`}
                    disabled={loading}
                  />
                  <div className="absolute bottom-3 right-3 text-xs text-gray-400">
                    {inputText.length > 0 && inputText.length <= 500 && (
                      <span>{500 - inputText.length} left</span>
                    )}
                  </div>
                </div>
                {inputText.length > 500 && (
                  <p className="text-red-600 text-sm mt-2 font-medium flex items-center gap-1">
                    <span>⚠️</span> Text is too long. Please limit to 500 characters.
                  </p>
                )}
              </div>

              {/* Sample texts for quick testing */}
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Quick Examples:</h3>
                <div className="flex flex-wrap gap-2">
                  {sampleTexts.slice(0, 4).map((text, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => loadSampleText(text)}
                      disabled={loading}
                      className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-800 px-3 py-1.5 rounded-full transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Example {index + 1}
                    </button>
                  ))}
                </div>
              </div>

              {/* Buttons with Enhanced Design */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  type="submit"
                  disabled={loading || !inputText.trim()}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-3 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none"
                >
                  {loading ? (
                    <>
                      <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-lg">Analyzing Emotions...</span>
                    </>
                  ) : (
                    <>
                      <span className="text-xl">🧠</span>
                      <span className="text-lg font-bold">Detect Emotions</span>
                      <span className="text-xl">⚡</span>
                    </>
                  )}
                </button>
                                
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={loading}
                  className="px-8 py-4 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:border-gray-400 shadow-md hover:shadow-lg"
                >
                  <span className="flex items-center gap-2">
                    <span>🔄</span>
                    <span>Reset</span>
                  </span>
                </button>
              </div>
            </form>

            {/* Error Message */}
            {error && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center">
                  <span className="text-red-500 mr-2">⚠️</span>
                  <span className="text-red-700">{error}</span>
                </div>
              </div>
            )}
          </div>

          {/* Results Section with Enhanced Design */}
          {prediction && (
            <div className="border-t-2 border-gray-200 bg-gradient-to-br from-blue-50 to-purple-50 p-8 fade-in relative overflow-hidden">
              {/* Decorative Elements */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-100 to-purple-100 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-indigo-100 to-blue-100 rounded-full translate-y-12 -translate-x-12 opacity-30"></div>
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-blue-800 bg-clip-text text-transparent">
                    📊 Analysis Results
                  </h2>
                  <div className="text-sm text-gray-500 bg-white px-4 py-2 rounded-full shadow-sm">
                    <span className="font-medium">{prediction.predicted_emotions.length}</span> emotions detected
                  </div>
                </div>
              </div>

              {/* Top Emotion with Animation */}
              <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100 animate-fade-in">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">🏆</span>
                  Primary Emotion:
                </h3>
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="relative">
                    <span className={`emotion-badge text-lg px-6 py-3 font-bold ${emotionColors[prediction.top_emotion] || 'bg-gray-100 text-gray-800'} animate-pulse-slow`}>                      {prediction.top_emotion}
                    </span>
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-ping"></div>
                  </div>
                  <div className="flex-1 min-w-[200px]">
                    <div className="w-full bg-gray-200 rounded-full h-4 mb-2 overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-purple-600 h-4 rounded-full transition-all duration-1000 ease-out relative"
                        style={{ width: `${prediction.top_confidence * 100}%` }}
                      >
                        <div className="absolute inset-0 bg-white opacity-30 animate-pulse"></div>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-gray-600">
                        Confidence Level
                      </p>
                      <span className="text-lg font-bold text-blue-600">
                        {(prediction.top_confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* All Predicted Emotions with Enhanced Styling */}
              {prediction.predicted_emotions.length > 0 && (
                <div className="mb-8 p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100 animate-fade-in">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="text-2xl">🏷️</span>
                    Detected Emotions ({prediction.predicted_emotions.length}):
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {prediction.predicted_emotions.map((emotion, index) => {
                      const emotionData = prediction.all_predictions.find(e => e.emotion === emotion);
                      const confidence = emotionData ? emotionData.probability : 0;
                      
                      return (
                        <div 
                          key={index}
                          className={`group relative emotion-badge px-4 py-2 text-base font-semibold ${emotionColors[emotion] || 'bg-gray-100 text-gray-800'} transform transition-all duration-300 hover:scale-105 hover:shadow-lg`}
                          style={{ 
                            animationDelay: `${index * 0.1}s`,
                            animation: 'fadeIn 0.5s ease-out forwards'
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <span>{emotion}</span>
                            <span className="text-xs bg-white bg-opacity-50 px-1.5 py-0.5 rounded-full">
                              {(confidence * 100).toFixed(0)}%
                            </span>
                          </div>
                          
                          {/* Confidence tooltip on hover */}
                          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-10">
                            Confidence: {(confidence * 100).toFixed(1)}%
                            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-gray-900"></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Detailed Results */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">
                  Detailed Analysis:
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {prediction.all_predictions.slice(0, 12).map((pred, index) => (
                    <div 
                      key={index}
                      className={`p-3 rounded-lg border transition-all duration-200 ${
                        pred.predicted 
                          ? `${emotionColors[pred.emotion] || 'bg-gray-100 border-gray-200'}`
                          : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className={`font-medium ${
                          pred.predicted ? 'text-gray-900' : 'text-gray-600'
                        }`}>
                          {pred.emotion}
                        </span>
                        <span className={`text-sm font-mono ${
                          pred.predicted ? 'text-gray-700' : 'text-gray-500'
                        }`}>
                          {(pred.probability * 100).toFixed(1)}%
                        </span>
                      </div>
                      {pred.predicted && (
                        <div className="w-full bg-white bg-opacity-30 rounded-full h-1.5 mt-2">
                          <div 
                            className="bg-white h-1.5 rounded-full"
                            style={{ width: `${pred.probability * 100}%` }}
                          ></div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Input Text Display */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Analyzed Text:
                </h3>
                <p className="text-gray-700 bg-white p-4 rounded-lg border">
                  "{prediction.input_text}"
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-gray-500 text-sm">
          <p>Built with React, Flask, and TensorFlow</p>
        </div>
      </div>
    </div>
  );
};

export default App;