export const profile = {
  name: "Jawad Raza",
  role: "AI/ML Developer",
  descriptor: "Python · Machine Learning · Generative & Agentic AI",
  location: "Pakistan · Open to remote opportunities",
  projects: [
    {id:"house-price",type:"ml",label:"Machine Learning",number:"01",status:"Working web prototype",name:"HousePricePrediction",subtitle:"Residential property price estimation for Sindh",description:"An end-to-end machine learning workflow that estimates residential property prices using structured inputs, with a web prediction interface, data collection API and analytics dashboard.",stack:["Python","scikit-learn","FastAPI","Flask","SQLite"],evidence:["1,200 simulated records across 8 Sindh cities","16 input features and a Gradient Boosting regressor","R² 0.9614 on a development holdout; not independently validated against real-market sales"],links:[{label:"Live prototype",url:"https://house-price-prediction-v2-lryl.vercel.app/"},{label:"Source code",url:"https://github.com/JawadRaza5292/HousePricePrediction_v2"}]},
    {id:"research-gap",type:"ai",label:"Agentic AI",number:"02",status:"In development",name:"Research Gap Detection Platform",subtitle:"Evidence-grounded scholarly literature discovery",description:"Developing a research workflow that organizes search plans, literature ingestion and evidence provenance. Initial implementation uses Crossref metadata ingestion, PostgreSQL and migration-backed data models.",stack:["Python","PostgreSQL","SQLAlchemy","Alembic","Crossref"],evidence:["Initial Crossref ingestion and persistence validated on 5 records","Four passing local tests recorded during development","Multi-agent synthesis and security evaluation are planned next steps"],links:[]},
    {id:"clearance",type:"web",label:"Full-stack Web",number:"03",status:"Team prototype",name:"University No-Dues Clearance",subtitle:"Digitizing student clearance workflows",description:"A role-based PHP and MySQL prototype for coordinating clearance requests between students, institutional focal persons and administrators.",stack:["PHP","MySQL","HTML","CSS","Apache"],evidence:["Role-based clearance workflow","Relational database and action logging","Local development and deployment using XAMPP"],links:[{label:"Source code",url:"https://github.com/JawadRaza5292/university-no-dues-clearance"}]}
  ],
  skills:[{name:"AI & machine learning",items:["Python","scikit-learn","pandas","NumPy","ML evaluation","Data preprocessing"]},{name:"Backend & data",items:["FastAPI","Flask","REST APIs","SQL","PostgreSQL","SQLite","MySQL","SQLAlchemy","PHP"]},{name:"Research & engineering",items:["Agentic AI","Generative AI","LLM security research","Evidence provenance","Git & GitHub","pytest","Alembic"]}],
  credentials:[
    {issuer:"Pak Angels · ASPIRE Pakistan",name:"Generative & Agentic AI — Top Performer",date:"Cohort 11 · 2026",kind:"Achievement",description:"Recognized as a Gen AI Top Performer; training focused on generative AI, agentic workflows, multi-agent systems and prompt engineering.",url:"https://www.linkedin.com/feed/update/urn:li:activity:7517112789417603072/"},
    {issuer:"APTIC · MetaPi",name:"AWS Solutions Architect – Associate training (SAA-C03)",date:"November 2026",kind:"Cloud training",description:"Six training days covering AWS architecture, compute, networking, storage, serverless, databases and monitoring. Training completion, not the AWS certification exam.",url:"https://www.linkedin.com/feed/update/urn:li:share:7539210284003909632/"},
    {issuer:"Multiomics",name:"Ultimate Research Bootcamp",date:"November 2026",kind:"Research training",description:"Research methods, evidence synthesis, study design, reporting and responsible AI-assisted research.",url:"https://www.linkedin.com/feed/update/urn:li:activity:7544071248956432384/"},
    {issuer:"University of London · Coursera",name:"Responsive Website Basics: Code with HTML, CSS, and JavaScript",date:"Course credential",kind:"Web development",description:"Training in responsive web fundamentals and browser-side programming.",url:"https://www.coursera.org/verify/BC8VVJ72RBTY"}
  ],
  links:{github:"https://github.com/JawadRaza5292",linkedin:"https://www.linkedin.com/in/jawadrazarajput/",certificates:"https://www.linkedin.com/in/jawadrazarajput/details/certifications/"}
};
export const categories = ["all","ml","ai","web"];
export function selectProjects(category="all") {
  if (!categories.includes(category)) return null;
  return category==="all" ? profile.projects : profile.projects.filter(p=>p.type===category);
}
