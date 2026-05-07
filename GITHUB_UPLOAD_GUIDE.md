# GitHub Upload Guide

This document outlines what files and folders to include/exclude when uploading this project to a GitHub repository.

## ✅ Files to Include (Upload These)

### Backend
- `backend/main.py` - FastAPI application with ML model inference
- `backend/requirements.txt` - Python dependencies with pinned versions
- `backend/dropout_model.pth` - Trained PyTorch model weights
- `backend/scaler.pkl` - Fitted StandardScaler for feature normalization
- `backend/test_predictions.py` - Test suite for API validation

### Frontend
- `frontend/package.json` - npm dependencies and proxy configuration
- `frontend/src/App.js` - Main React component
- `frontend/src/App.css` - Complete styling with theme system
- `frontend/src/index.js` - React app entry point
- `frontend/public/index.html` - HTML template

### Project Root
- `README.md` - Project overview and usage instructions
- `NLP_project_model.ipynb` - Jupyter notebook with model training code
- `.gitignore` - Git ignore patterns (see section below)

### Data (Optional)
- `data/` - CSV datasets (include if dataset is small/public)
  - `assessments.csv`
  - `courses.csv`
  - `studentAssessment.csv`
  - `studentInfo.csv`
  - `studentRegistration.csv`
  - `studentVle.csv`
  - `vle.csv`

## ❌ Files to Exclude (Don't Upload These)

### Virtual Environments & Dependencies
- `backend/venv/` - Virtual environment (users will create their own)
- `frontend/node_modules/` - npm packages (users will run `npm install`)
- `venv64/` or any other venv folder (if exists)

### Cache & Build Files
- `**/__pycache__/` - Python bytecode cache
- `*.pyc` - Compiled Python files
- `.pytest_cache/` - pytest cache
- `build/` - Build output (if any)
- `dist/` - Distribution files (if any)

### Environment & Secrets
- `.env` - Environment variables with API keys
- `.env.local` - Local environment overrides
- `*.pem` - SSL/SSH keys
- `credentials.json` - Any credential files

### IDE & OS Files
- `.vscode/` - VS Code workspace settings (optional)
- `.idea/` - JetBrains IDE files
- `.DS_Store` - macOS folder metadata
- `Thumbs.db` - Windows thumbnail cache
- `*.swp` - Vim swap files

### Large Files
- `venv/lib64/` - Large venv dependencies
- `node_modules/.bin/` - Large npm binaries

## 📝 Recommended .gitignore Content

Create a `.gitignore` file in the project root:

```
# Virtual Environments
venv/
venv64/
ENV/
env/
.venv

# Node.js
node_modules/
npm-debug.log
yarn-error.log

# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
*.egg-info/
dist/
build/
.pytest_cache/

# Environment variables
.env
.env.local
.env.*.local

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Credentials & Secrets
*.pem
credentials.json
secrets.json
```

## 📁 Directory Structure (What Users Will See)

```
NLP_ML_Project/
├── README.md
├── GITHUB_UPLOAD_GUIDE.md
├── .gitignore
├── NLP_project_model.ipynb
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── dropout_model.pth
│   ├── scaler.pkl
│   ├── test_predictions.py
│   └── (venv/ will be created locally)
│
├── frontend/
│   ├── package.json
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   └── (node_modules/ will be created locally)
│
└── data/
    ├── assessments.csv
    ├── courses.csv
    ├── studentAssessment.csv
    ├── studentInfo.csv
    ├── studentRegistration.csv
    ├── studentVle.csv
    └── vle.csv
```

## 🚀 Setup Instructions for Cloners

Add this section to your README.md to help users set up the project:

```markdown
## Installation & Setup

### Backend Setup
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Run the FastAPI server:
   ```bash
   uvicorn main:app --reload
   ```
   Server will run at `http://localhost:8000`

### Frontend Setup
1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Install npm dependencies:
   ```bash
   npm install
   ```

3. Start the React development server:
   ```bash
   npm start
   ```
   Frontend will open at `http://localhost:3000`

### Running Tests
From the backend folder:
```bash
python test_predictions.py
```
```

## 🔑 Key Files Summary

| File | Purpose | Required |
|------|---------|----------|
| `main.py` | FastAPI app with ML inference | ✅ Yes |
| `requirements.txt` | Backend dependencies | ✅ Yes |
| `dropout_model.pth` | Trained model weights | ✅ Yes |
| `scaler.pkl` | Feature scaler | ✅ Yes |
| `App.js` | React UI component | ✅ Yes |
| `App.css` | Styling | ✅ Yes |
| `package.json` | Frontend dependencies | ✅ Yes |
| `NLP_project_model.ipynb` | Model training notebook | ✅ Yes |
| `data/` | CSV datasets | ⚠️ Optional |
| `venv/` | Virtual environment | ❌ No (recreate locally) |
| `node_modules/` | npm packages | ❌ No (recreate locally) |

## 📋 Pre-Upload Checklist

Before uploading to GitHub:

- [ ] Create `.gitignore` file
- [ ] Remove `venv/` folder locally or add to gitignore
- [ ] Remove `node_modules/` folder or add to gitignore
- [ ] Verify all Python files exist and have no errors
- [ ] Verify all React files exist and have no errors
- [ ] Check that `dropout_model.pth` and `scaler.pkl` exist
- [ ] Ensure `requirements.txt` has all dependencies
- [ ] Ensure `package.json` has all dependencies
- [ ] Create comprehensive README.md with setup instructions
- [ ] Test that a fresh clone can install and run properly

## 🔐 Security Notes

- **Never commit** `.env`, API keys, or credentials to GitHub
- Keep sensitive information in environment variables only
- Use `.env` for local development (added to `.gitignore`)
- Document required environment variables in README without showing values
- If model weights are sensitive, consider using Git LFS (Large File Storage)

## 📦 File Size Considerations

Check file sizes before uploading:
- `dropout_model.pth` - Should be ~few MB (model weights)
- `scaler.pkl` - Should be ~few KB (serialized scaler)
- CSV files in `data/` - Varies (consider compressing if large)

If files exceed GitHub's limits, consider:
- Using Git LFS for large model files
- Hosting data separately
- Creating data download scripts

---

**Last Updated:** May 2026
