# Ai-Career-Advisor
🔹 Overview

The AI Career Advisor is a web application designed to help students and professionals identify the most suitable career paths based on their skills. It not only suggests the right career but also provides learning resources, skill gaps, demand statistics, and salary insights, making it a 360° career guidance tool.

Built with Flask (Python) + Bootstrap (Frontend), the project integrates data-driven career recommendations and an AI-powered assistant (via Amazon Q) for personalized guidance.

🔹 Problem Statement

Today, students and freshers often struggle with questions like:

Which career path should I choose based on my current skills?

What resources should I follow to upskill?

What is the market demand and expected salary for this career?

Existing career guidance tools are either too generic or paid, leaving many students without personalized guidance.

🔹 Proposed Solution

The AI Career Advisor provides:

Skill-based Career Recommendation – Enter your skills and get matched to the most relevant career.

Learning Resources – Curated, high-quality resources (Kaggle, Coursera, freeCodeCamp, MDN, etc.).

Market Insights – Demand percentage and average salary data for each career path.

AI Assistant (Amazon Q) – A built-in assistant that answers career-related queries in real time.

Interactive Charts – Visual representation of demand using Matplotlib bar charts.

Responsive UI – A clean, mobile-friendly interface with a professional design.

🔹 Features
🌐 Frontend (UI/UX)

Homepage with hero section (gradient background, title, subtitle, input field).

Navbar → Home, About, Assistant.

Assistant Popup → Floating “Need Help?” button opens a modal with FAQs or AI chat.

Results Page →

Career recommendation card with skills, resources, and salary.

Demand chart embedded for better understanding.

Back-to-home button for seamless navigation.

⚙️ Backend (Flask + Pandas)

Reads structured dataset (careers.csv) with fields:

career, required_skills, recommended_resources, demand_percentage, average_salary.

Matches user-input skills with dataset careers (highest overlap logic).

Generates and saves demand charts dynamically.

🤖 AI Integration (Amazon Q via AWS Bedrock)

/assist endpoint added in Flask.

Sends user’s career questions to Amazon Q using boto3.

Returns the AI’s response → displayed dynamically in the popup.

Fallback message: “Assistant is offline, please try again later.”

🔹 Dataset Example (careers.csv)
Career	Required Skills	Resources	Demand (%)	Salary (₹ LPA)
Data Analyst	Python, SQL, Excel	Kaggle, SQLBolt, Python for Data Analysis	85	6–8
Web Developer	HTML, CSS, JS	freeCodeCamp, MDN, Odin Project	90	5–7
AI Engineer	Python, ML, DL	DeepLearning.AI, Kaggle, TensorFlow Docs	70	8–12
Cybersecurity Analyst	Networking, Linux, Security	TryHackMe, HackTheBox	65	7–9
Cloud Engineer	AWS, Azure, Docker	AWS Docs, Microsoft Learn, K8s Docs	80	9–12
(Dataset extended to 10+ career paths)				
🔹 Tech Stack

Frontend: HTML, CSS (Bootstrap 5), JavaScript

Backend: Python Flask, Pandas, Matplotlib

AI Assistant: AWS Bedrock (Amazon Q) via boto3

Database/Dataset: careers.csv (custom dataset)

Styling: Google Fonts (Poppins), responsive Bootstrap cards, modals, gradients

🔹 Future Scope

Live API Integration – Fetch real-time job demand & salary data from LinkedIn/Indeed APIs.

User Dashboard – Track saved careers, progress, and recommended learning roadmap.

Gamification – Add skill badges & career readiness scores.

Mobile App Version – Build a Flutter-based mobile app for wider accessibility.

Personalized Learning Path – AI suggests a structured roadmap (beginner → intermediate → advanced).

🔹 Impact

The AI Career Advisor empowers students and early professionals by:

Giving clarity on career direction.

Offering actionable learning resources instead of generic advice.

Showing market trends (demand/salary) for informed decisions.

Enabling real-time Q&A via AI, bridging the gap between doubt and solution.

🔹 Why This Project Stands Out (Hackathon/Portfolio Value)

✅ Combines data science + AI + web development.
✅ Practical use case with high relevance to students.
✅ AI assistant integration → adds innovation factor.
✅ Professional UI/UX design → ready-to-demo product.
✅ Scalable for real-world deployment.

🔥 With this project, I demonstrated my skills in full-stack development, AI integration, and data-driven design while solving a real-world problem that impacts millions of students worldwide.
