from fpdf import FPDF
from fpdf.enums import XPos, YPos

pdf = FPDF(format="A4")
pdf.set_auto_page_break(auto=True, margin=15)
pdf.add_page()

# ---- Title ----
pdf.set_font("Helvetica", "B", 20)
pdf.set_text_color(33, 37, 41)
pdf.cell(0, 12, "Customer Lead CRM - Project Summary",
         new_x=XPos.LMARGIN, new_y=YPos.NEXT, align="C")
pdf.ln(2)

pdf.ln(6)

def h2(txt):
    pdf.ln(2)
    pdf.set_font("Helvetica", "B", 14)
    pdf.set_text_color(25, 118, 210)
    pdf.cell(0, 8, txt, new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.set_text_color(33, 37, 41)

def body(txt):
    pdf.set_font("Helvetica", "", 11)
    pdf.set_x(pdf.l_margin)
    pdf.multi_cell(0, 6, txt, new_x=XPos.LMARGIN, new_y=YPos.NEXT)

def bullet(txt):
    pdf.set_font("Helvetica", "", 11)
    pdf.set_x(pdf.l_margin + 6)
    pdf.multi_cell(pdf.epw - 6, 6, "- " + txt,
                   new_x=XPos.LMARGIN, new_y=YPos.NEXT)

# ---- Intro ----
pdf.set_font("Helvetica", "", 11)
pdf.set_x(pdf.l_margin)
pdf.multi_cell(0, 6,
    "Hi Sir! Wanted to give you a quick rundown of what I've built for the "
    "Customer Lead CRM. It's a full-stack lead management app, and it's live "
    "and working end-to-end.")
pdf.ln(2)

# ---- Live Links ----
h2("Live Links")
bullet("Frontend (what you'll use): https://customer-lead-crm-ui.netlify.app")
bullet("Backend API: https://customer-lead-crm-api.onrender.com/")

# ---- Login ----
h2("Login Credentials")
bullet("Admin -> username: admin | password: admin123")
bullet("Executive -> username: executive | password: executive123")

# ---- Architecture ----
h2("What's Under the Hood (Architecture)")
body("Frontend: Angular 15, hosted on Netlify (auto-deploys from GitHub).")
body("Backend: Spring Boot REST API, deployed on Render.")
body("Database: MySQL, hosted on Railway.")
body("So it's a proper cloud setup - frontend, backend, and DB are all live "
     "and talking to each other. No localhost stuff.")

# ---- Features ----
h2("Features You'll See")
bullet("Dashboard with live summary cards pulled straight from the database.")
bullet("Customer Leads - full CRUD (create, edit, delete, view details) with "
       "name, email, mobile, lead type, city, source, status, priority, "
       "requirements, visit & follow-up dates, etc.")
bullet("WhatsApp integration - from a customer lead you can fire off a "
       "pre-filled chat directly to the lead's WhatsApp number. Handy for "
       "quick follow-ups.")
bullet("Lead Types - manageable categories used across leads and reports.")
bullet("Follow-ups & Notes - attached to leads, with full edit/delete.")
bullet("Reminders - auto-grouped into Overdue / Today / Upcoming, with a "
       "one-click 'mark complete'.")
bullet("Notifications - in-app snackbar/loader feedback on every action so you "
       "always know what happened.")
bullet("Reports - summary stats (total leads, converted, conversion rate) plus "
       "bar charts by status, source, and type, with Export to Excel and PDF.")
bullet("Pagination on the data tables so big lists stay clean and fast.")
bullet("Search filtering across the lead/list pages.")
bullet("Form validation everywhere (required fields, email format, mobile, "
       "etc.) with clear error messages.")
bullet("Dark Mode toggle that saves your preference.")
bullet("PWA / Mobile version - it's a Progressive Web App, so it works great "
       "on mobile and can be 'installed' to the home screen like a native app.")
bullet("Beautiful UI - soft UI / Neumorphism 2.0 style (soft shadows and "
       "rounded cards) and a clean overall layout, so it looks modern, not "
       "like a typical admin panel.")

# ---- How to try ----
h2("How to Try It")
body("1. Open the frontend link.")
body("2. Log in with one of the accounts above.")
body("3. Add a lead type, then a lead, attach a follow-up + note, check "
     "reminders, peek at reports, toggle dark mode, and try the WhatsApp send.")
body("4. Everything persists in the MySQL DB, so refresh and it's all still "
     "there.")

pdf.ln(4)
pdf.set_font("Helvetica", "I", 10)
pdf.set_text_color(120, 120, 120)
pdf.set_x(pdf.l_margin)
pdf.multi_cell(0, 5,
    "Sir, this is pretty much everything you taught us put into practice - "
    "Angular on the frontend, Spring Boot on the backend, and MySQL tying it "
    "all together. Let me know if you'd like any tweaks to the look or any "
    "extra fields/features. Happy to add them.")

out = "Customer_Lead_CRM_Summary.pdf"
pdf.output(out)
print("Saved:", out)