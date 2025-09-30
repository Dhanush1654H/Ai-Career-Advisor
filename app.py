import os
import logging
import pandas as pd
import matplotlib
matplotlib.use('Agg')  # Use non-interactive backend
import matplotlib.pyplot as plt
import io
import base64
import json
import re
from urllib.parse import urlparse
from flask import Flask, render_template, request, redirect, url_for, flash, jsonify
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from openai import OpenAI
from openai import OpenAIError
from dotenv import load_dotenv

load_dotenv()

# Configure logging
logging.basicConfig(level=logging.DEBUG)

app = Flask(__name__)
app.secret_key = os.environ.get("SESSION_SECRET", "dev-secret-key")

# Initialize rate limiter
limiter = Limiter(
    app=app,
    key_func=get_remote_address,
    default_limits=["100 per hour"]
)

# Initialize OpenAI client
# Initialize OpenAI client with validation
api_key = os.environ.get("OPENAI_API_KEY")
if not api_key:
    logging.error("OPENAI_API_KEY environment variable is required")
    exit(1)
openai_client = OpenAI(api_key=api_key)

def validate_url(url):
    """Validate that URL is safe for external linking"""
    try:
        parsed = urlparse(url)
        return parsed.scheme in ['http', 'https'] and parsed.netloc
    except:
        return False

def load_career_data():
    """Load career data from CSV file"""
    try:
        df = pd.read_csv('data/careers.csv')
        return df
    except Exception as e:
        logging.error(f"Error loading career data: {e}")
        return pd.DataFrame()

def find_best_career_match(user_skills, career_df):
    """Find the best career match based on user skills"""
    if career_df.empty:
        return None, 0
    
    user_skills_set = set([skill.strip().lower() for skill in user_skills])
    best_match = None
    best_score = 0
    
    for index, row in career_df.iterrows():
        required_skills = [skill.strip().lower() for skill in row['required_skills'].split(',')]
        required_skills_set = set(required_skills)
        
        # Calculate overlap score
        overlap = len(user_skills_set.intersection(required_skills_set))
        total_required = len(required_skills_set)
        
        if total_required > 0:
            score = overlap / total_required
            if score > best_score:
                best_score = score
                best_match = row
    
    return best_match, best_score

def create_demand_chart(career_df):
    """Create a bar chart showing career demand percentages and save to static folder"""
    if career_df.empty:
        return None
    
    plt.figure(figsize=(12, 6))
    colors = ['#0d6efd', '#198754', '#dc3545', '#ffc107', '#6f42c1', '#fd7e14', '#20c997', '#6610f2', '#e83e8c', '#6c757d']
    plt.bar(career_df['career'], career_df['demand_percentage'], 
            color=colors[:len(career_df)])
    plt.title('Career Demand Percentage', fontsize=16, fontweight='bold')
    plt.xlabel('Career', fontsize=12)
    plt.ylabel('Demand Percentage', fontsize=12)
    plt.xticks(rotation=45, ha='right')
    plt.tight_layout()
    
    # Save chart to static folder
    chart_path = 'static/demand.png'
    plt.savefig(chart_path, format='png', bbox_inches='tight', dpi=300)
    plt.close()
    
    return chart_path

@app.route('/')
def index():
    """Homepage with skills input form"""
    return render_template('index.html')

@app.route('/analyze', methods=['POST'])
def analyze_skills():
    """Analyze user skills and find career match"""
    skills_input = request.form.get('skills', '').strip()
    
    if not skills_input:
        flash('Please enter your skills to get recommendations.', 'warning')
        return redirect(url_for('index'))
    
    # Parse skills from comma-separated input
    user_skills = [skill.strip() for skill in skills_input.split(',') if skill.strip()]
    
    if not user_skills:
        flash('Please enter valid skills separated by commas.', 'warning')
        return redirect(url_for('index'))
    
    # Load career data and find best match
    career_df = load_career_data()
    
    if career_df.empty:
        flash('Career data is currently unavailable. Please try again later.', 'error')
        return redirect(url_for('index'))
    
    best_match, match_score = find_best_career_match(user_skills, career_df)
    
    if best_match is None or match_score == 0:
        flash('No career matches found for your skills. Try adding more relevant skills.', 'info')
        return redirect(url_for('index'))
    
    # Parse and validate resources
    parsed_resources = []
    try:
        resources_str = best_match.get('recommended_resources', '') if hasattr(best_match, 'get') else str(best_match['recommended_resources'])
        if resources_str:
            for resource in resources_str.split(','):
                resource = resource.strip()
                if '(' in resource and ')' in resource:
                    name = resource.split('(')[0].strip()
                    url = resource.split('(')[1].split(')')[0].strip()
                    if validate_url(url):
                        parsed_resources.append({'name': name, 'url': url, 'has_url': True})
                    else:
                        parsed_resources.append({'name': name, 'url': '', 'has_url': False})
                else:
                    parsed_resources.append({'name': resource, 'url': '', 'has_url': False})
    except Exception as e:
        logging.error(f"Error parsing resources: {e}")
        parsed_resources = [{'name': 'Error loading resources', 'url': '', 'has_url': False}]
    
    # Create demand chart
    chart_url = create_demand_chart(career_df)
    
    return render_template('results.html', 
                         career=best_match, 
                         user_skills=user_skills,
                         match_score=match_score,
                         chart_url=chart_url,
                         parsed_resources=parsed_resources)

@app.route('/about')
def about():
    """About page"""
    return render_template('index.html', show_about=True)

@app.route('/chat', methods=['POST'])
@limiter.limit("10 per minute")
def chat():
    """Handle chatbot conversations with enhanced security and error handling"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Invalid JSON data'}), 400
            
        user_message = data.get('message', '').strip()
        
        # Validate message
        if not user_message:
            return jsonify({'error': 'Message is required'}), 400
        
        if len(user_message) > 300:
            return jsonify({'error': 'Message too long. Please limit to 300 characters.'}), 400
        
        # Basic content filtering
        if re.search(r'\b(hack|exploit|malware|virus)\b', user_message, re.IGNORECASE):
            return jsonify({'error': 'Please keep questions focused on career advice.'}), 400
        
        # Create a career-focused system prompt
        system_prompt = """You are an AI Career Advisor assistant. Your role is to help users with career guidance, skill development, and job market insights. You should:

1. Provide helpful career advice based on current market trends
2. Suggest relevant skills for different career paths
3. Recommend learning resources and courses
4. Give insights about salary expectations and job demand
5. Help users understand different career options
6. Be encouraging and supportive in your responses
7. Keep responses concise but informative (2-3 sentences)

Available careers in our database: Data Analyst, Web Developer, AI Engineer, Cybersecurity Analyst, Cloud Engineer, UI/UX Designer, Game Developer, Blockchain Developer, DevOps Engineer, Mobile Developer.

Be friendly, professional, and focus on actionable career advice."""
        
        # the newest OpenAI model is "gpt-5" which was released August 7, 2025.
        # do not change this unless explicitly requested by the user
        response = openai_client.chat.completions.create(
            model="gpt-5",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message}
            ],
            max_tokens=150,
            temperature=0.7,
            timeout=10
        )
        
        bot_response = response.choices[0].message.content
        logging.info(f"Chat response generated. Tokens used: {response.usage.total_tokens if response.usage else 'unknown'}")
        
        return jsonify({
            'response': bot_response,
            'success': True
        })
        
    except OpenAIError as e:
        logging.error(f"OpenAI API error: {e}")
        return jsonify({
            'error': 'Sorry, the AI assistant is temporarily unavailable. Please try again later.',
            'success': False
        }), 503
    except Exception as e:
        logging.error(f"Chat error: {e}")
        return jsonify({
            'error': 'Sorry, I encountered an error. Please try again.',
            'success': False
        }), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
