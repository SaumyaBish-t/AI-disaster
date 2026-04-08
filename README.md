# 🚀 AIDER.OS - Project Setup Guide

This guide will help you set up and run the AI Disaster Evacuation & Rescue Optimization System locally on your machine using VS Code.

## 📋 Prerequisites

Before starting, ensure you have the following installed:
- **Python 3.10+**
- **Node.js (v18 or higher)**
- **VS Code**

---

## 🛠️ Step 1: Backend Setup (FastAPI)

1. Open a new terminal in VS Code (**Ctrl + `**).
2. Navigate to the backend directory:
   ```bash
   cd backend
   ```
3. Create a virtual environment (recommended):
   ```bash
   python -m venv venv
   ```
4. Activate the virtual environment:
   - **Windows**: `.\venv\Scripts\activate`
   - **Mac/Linux**: `source venv/bin/activate`
5. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
6. Start the backend server:
   ```bash
   python -m uvicorn main:app --port 8005 --reload
   ```
   *The API will be available at http://localhost:8005*

---

## 💻 Step 2: Frontend Setup (React + Vite)

1. Open a **second** terminal split in VS Code.
2. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev -- --port 3000
   ```
   *The application will be available at http://localhost:3000*

---

## 📂 Project Structure

- `backend/`: Python source code, algorithms (A*, BFS, DFS), and FastAPI routes.
- `frontend/`: React components, Tailwind styling, and logic hooks.
- `frontend/src/components/`: Core UI panels (Control Center, Grid, Dashboard).
- `frontend/src/hooks/`: Core logic for animations and algorithm execution.

---

## 💡 Pro Tips for VS Code

- **Extensions**: Install the **Python** and **ESLint** extensions for the best coding experience.
- **Port Conflict**: If port 3000 or 8005 is occupied, you can change them in `api/client.js` and the launch commands.
- **Debugging**: Ensure both terminals are running simultaneously to allow the frontend to communicate with the AI engine.
