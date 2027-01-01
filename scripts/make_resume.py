from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'public'/'resume.pdf'
doc=SimpleDocTemplate(str(out),pagesize=A4,rightMargin=42,leftMargin=42,topMargin=32,bottomMargin=32)
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='Name',fontName='Helvetica-Bold',fontSize=24,leading=28,textColor=colors.HexColor('#16304b'),spaceAfter=3))
styles.add(ParagraphStyle(name='Role',fontName='Helvetica-Bold',fontSize=11,leading=14,textColor=colors.HexColor('#087b70'),spaceAfter=5))
styles.add(ParagraphStyle(name='SectionCustom',fontName='Helvetica-Bold',fontSize=11,leading=14,textColor=colors.HexColor('#16304b'),spaceBefore=10,spaceAfter=4))
styles.add(ParagraphStyle(name='TextCustom',fontName='Helvetica',fontSize=9.4,leading=12.8,textColor=colors.HexColor('#203247'),spaceAfter=4))
styles.add(ParagraphStyle(name='SmallCustom',fontName='Helvetica',fontSize=8.6,leading=11.5,textColor=colors.HexColor('#203247'),spaceAfter=4))
s=[]
def p(t,k='TextCustom'):s.append(Paragraph(t,styles[k]))
def section(t):p(t,'SectionCustom')
p('JAWAD RAZA','Name')
p('AI/ML Developer | Python Backend Development | MSIT Researcher','Role')
p('Pakistan | Open to worldwide remote opportunities<br/><link href="https://www.linkedin.com/in/jawadrazarajput/" color="#087b70">LinkedIn: linkedin.com/in/jawadrazarajput</link> &nbsp; | &nbsp; <link href="https://github.com/JawadRaza5292" color="#087b70">GitHub: JawadRaza5292</link>','SmallCustom')
section('PROFESSIONAL SUMMARY')
p('IT professional and graduate researcher with applied experience in Python, machine learning, API development, relational databases, academic computer labs and technical support. Interested in reliable AI systems and evidence-grounded research workflows.')
section('TECHNICAL SKILLS')
p('<b>Languages &amp; tools:</b> Python, PHP, SQL, HTML/CSS, Git, GitHub, pytest<br/><b>Machine learning:</b> scikit-learn, pandas, NumPy, data cleaning, model evaluation<br/><b>Backend &amp; databases:</b> FastAPI, Flask, REST APIs, SQLite, PostgreSQL, MySQL, SQLAlchemy, Alembic')
section('SELECTED PROJECTS')
p('<b>HousePricePrediction</b> | Python, scikit-learn, FastAPI, Flask, SQLite<br/>Built a property estimation prototype and data collection API for eight Sindh cities using 1,200 simulated records and 16 features. Development holdout R² = 0.9614; not independent market validation. <link href="https://github.com/JawadRaza5292/HousePricePrediction_v2" color="#087b70">Repository</link> | <link href="https://house-price-prediction-v2-lryl.vercel.app/" color="#087b70">Prototype</link>')
p('<b>Research Gap Detection Platform</b> | Python, PostgreSQL, SQLAlchemy, Alembic<br/>Developing a literature discovery and research evidence workflow; implemented initial Crossref ingestion, persistence and migration-backed data models. In development.')
p('<b>University No-Dues Clearance</b> | PHP, MySQL, Apache<br/>Contributed to a role-based team prototype for digitizing university clearance workflows. <link href="https://github.com/JawadRaza5292/university-no-dues-clearance" color="#087b70">Repository</link>')
section('EXPERIENCE')
p('<b>Lab Assistant (Lab Administration)</b> | SBBU Shaheed Benazirabad | Jan 2025 - Present<br/>Support computer labs, troubleshoot hardware/software issues, assist students with technical work and maintain documentation.')
p('<b>Computer Lab Admin</b> | SZABIST ZABTech (iTVE), Nawabshah | Jul 2024 - Jan 2025<br/>Supported lab operations, practical IT instruction and computer system administration.')
p('<b>Technical Content Writing Intern</b> | Cyber Netch, Remote | May - Aug 2024')
section('EDUCATION')
p('<b>MS Information Technology</b> | QUEST, Nawabshah | 2025 - Present<br/>First-semester GPA: 3.75. Research interests: trustworthy AI, agentic AI and security.')
p('<b>BS Information Technology</b> | SBBU, Sanghar Campus | Completed 2024')
section('SELECTED TRAINING &amp; CERTIFICATES')
p('AWS Solutions Architect - Associate (SAA-C03) training, APTIC/MetaPi, Nov 2026 (training only); Multiomics Ultimate Research Bootcamp, Nov 2026; University of London Responsive Website Basics, Coursera.')
doc.build(s)
print(out)
