# 🚀 GitHub Repository Setup Guide

This guide will walk you through setting up your Licensio project on GitHub step by step.

## 📋 Prerequisites

- ✅ Git repository initialized (DONE)
- ✅ Initial commit made (DONE)
- ✅ GitHub account
- ✅ GitHub CLI (optional, but recommended)

## 🔧 Step-by-Step Setup

### 1. Create GitHub Repository

#### **Option A: Using GitHub Web Interface (Recommended)**

1. **Go to GitHub.com** and sign in to your account
2. **Click the "+" icon** in the top right corner
3. **Select "New repository"**
4. **Fill in repository details:**
   - **Repository name**: `licensio`
   - **Description**: `IP Licensing Platform built on Stacks blockchain with Clarity smart contracts`
   - **Visibility**: Choose Public or Private
   - **Initialize with**: 
     - ✅ Add a README file
     - ✅ Add .gitignore (choose Node.js)
     - ✅ Choose a license (MIT License)
5. **Click "Create repository"**

#### **Option B: Using GitHub CLI**

```bash
# Install GitHub CLI if you haven't already
# macOS: brew install gh
# Then authenticate:
gh auth login

# Create repository
gh repo create licensio --public --description "IP Licensing Platform built on Stacks blockchain with Clarity smart contracts" --add-remote
```

### 2. Connect Local Repository to GitHub

After creating the repository, GitHub will show you the commands. They'll look like this:

```bash
# Add the remote origin (replace YOUR_USERNAME with your actual GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/licensio.git

# Verify the remote was added
git remote -v

# Push your code to GitHub
git branch -M main
git push -u origin main
```

### 3. Set Up Repository Settings

Once your code is pushed, go to your repository settings:

#### **General Settings**
- **Repository name**: `licensio`
- **Description**: Update with comprehensive description
- **Website**: `http://localhost:5173` (for local development)
- **Topics**: Add relevant tags like:
  - `stacks-blockchain`
  - `clarity-smart-contracts`
  - `ip-licensing`
  - `react`
  - `typescript`
  - `blockchain`
  - `nft`
  - `decentralized`

#### **Features**
- ✅ **Issues**: Enable for bug reports and feature requests
- ✅ **Discussions**: Enable for community discussions
- ✅ **Wiki**: Enable for documentation
- ✅ **Projects**: Enable for project management
- ✅ **Actions**: Enable for CI/CD (optional)

### 4. Create Repository Structure

#### **Set up GitHub Pages (Optional)**
1. Go to **Settings** → **Pages**
2. **Source**: Deploy from a branch
3. **Branch**: `gh-pages` or `main`
4. **Folder**: `/ (root)`

#### **Create Issue Templates**
Create `.github/ISSUE_TEMPLATE/` folder with templates:

**Bug Report Template:**
```markdown
---
name: Bug report
about: Create a report to help us improve
title: '[BUG] '
labels: bug
assignees: ''
---

**Describe the bug**
A clear and concise description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '....'
3. Scroll down to '....'
4. See error

**Expected behavior**
A clear and concise description of what you expected to happen.

**Screenshots**
If applicable, add screenshots to help explain your problem.

**Environment:**
 - OS: [e.g. macOS, Windows, Linux]
 - Browser: [e.g. Chrome, Safari, Firefox]
 - Node.js version: [e.g. 18.0.0]
 - Clarinet version: [e.g. 1.0.0]

**Additional context**
Add any other context about the problem here.
```

**Feature Request Template:**
```markdown
---
name: Feature request
about: Suggest an idea for this project
title: '[FEATURE] '
labels: enhancement
assignees: ''
---

**Is your feature request related to a problem? Please describe.**
A clear and concise description of what the problem is.

**Describe the solution you'd like**
A clear and concise description of what you want to happen.

**Describe alternatives you've considered**
A clear and concise description of any alternative solutions or features you've considered.

**Additional context**
Add any other context or screenshots about the feature request here.
```

### 5. Set Up Branch Protection

1. Go to **Settings** → **Branches**
2. **Add rule** for `main` branch
3. **Protect this branch**:
   - ✅ Require a pull request before merging
   - ✅ Require status checks to pass before merging
   - ✅ Require branches to be up to date before merging
   - ✅ Include administrators

### 6. Create Development Workflow

#### **Branch Naming Convention**
- `feature/feature-name` - for new features
- `bugfix/bug-description` - for bug fixes
- `hotfix/urgent-fix` - for urgent fixes
- `docs/documentation-update` - for documentation

#### **Commit Message Convention**
```
type(scope): description

Examples:
feat(marketplace): add search and filter functionality
fix(admin): resolve token count API error
docs(readme): update installation instructions
style(ui): improve button hover effects
refactor(contracts): simplify smart contract logic
test(frontend): add unit tests for search component
```

### 7. Set Up GitHub Actions (Optional)

Create `.github/workflows/ci.yml`:

```yaml
name: CI

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v3
    
    - name: Use Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: |
        cd web && npm ci
        cd ../server && npm ci
    
    - name: Run tests
      run: |
        cd web && npm test
        cd ../server && npm test
    
    - name: Build
      run: |
        cd web && npm run build
```

### 8. Create Project Documentation

#### **Update README.md**
- ✅ Already done! Your README is comprehensive

#### **Create CONTRIBUTING.md**
- Development setup instructions
- Code style guidelines
- Testing requirements
- Pull request process

#### **Create CHANGELOG.md**
- Track version changes
- Document new features
- List bug fixes

### 9. Final Steps

#### **Push All Changes**
```bash
git add .
git commit -m "📚 Add GitHub setup documentation and templates"
git push origin main
```

#### **Create First Issue**
1. Go to **Issues** tab
2. Click **New issue**
3. Choose template
4. Create a welcome/onboarding issue

#### **Set Repository Description**
Update the repository description with:
```
🎨 IP Licensing Platform built on Stacks blockchain with Clarity smart contracts. 
Features marketplace, creator studio, and admin panel with real-time filtering.
Built with React, TypeScript, and Node.js.
```

## 🎯 Next Steps After Setup

1. **Share your repository** on social media
2. **Add to GitHub topics** for discoverability
3. **Create a project board** for task management
4. **Set up automated testing** with GitHub Actions
5. **Add collaborators** if working with a team
6. **Create releases** for major milestones

## 🔗 Useful Links

- [GitHub Guides](https://guides.github.com/)
- [GitHub CLI Documentation](https://cli.github.com/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [GitHub Pages Documentation](https://docs.github.com/en/pages)

## 🎉 Congratulations!

Your Licensio project is now properly set up on GitHub with:
- ✅ Professional repository structure
- ✅ Comprehensive documentation
- ✅ Issue templates
- ✅ Branch protection
- ✅ Development workflow guidelines

**Ready to share with the world!** 🌍✨
