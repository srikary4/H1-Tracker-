# ⚡ Habit Tracker & Productivity OS

A modern habit-tracking and productivity application built to help users develop consistent routines, monitor progress, organize learning, and manage personal goals.

Built with React, TypeScript, Vite, Tailwind CSS, Express, and Google Gemini AI.

## ✨ Features

### 📊 Habit Management
- Create, edit, archive, and delete habits.
- Set daily targets, priorities, categories, and frequencies.
- Track completion history and notes.
- Monitor current and longest streaks.

### 📈 Progress & Analytics
- Daily and weekly completion percentages.
- Numerical target tracking for time-based and count-based habits.
- Visual progress bars.
- Dashboard statistics, including completion rate, highest streak, and logged hours.

### 🗂️ Multiple Workspace Views
- Table View
- Calendar View
- Matrix View
- Console View
- Analytics Dashboard

### 🎯 Productivity Planning
- Study planner for coding practice, DSA, and revision.
- Weekly fitness schedule management.
- Sprint goals with deadlines and checklists.
- Learning roadmap with topics, skills, and resources.
- Focus timer and study-session logging.

### 🔔 Reminder System
- Configure scheduled habit reminders.
- Browser notifications and in-app alerts.
- Optional reminder sound.
- Snooze reminders and quickly log habits.

### 🤖 AI Daily Insights
- Google Gemini integration for habit analysis.
- Generates insights using streak and completion statistics.
- Provides Data Analytics and Machine Learning-inspired motivation.
- Includes fallback insights when the Gemini API is unavailable.

### 💾 Data Management
- Browser Local Storage persistence.
- Export workspace data as JSON.
- Import previously exported backups.
- Reset workspace to default settings.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | User interface |
| TypeScript | Type-safe development |
| Vite | Development server and build tool |
| Tailwind CSS 4 | Styling |
| Express.js | Backend server and API |
| Google Gemini AI | AI-powered daily insights |
| Recharts | Data visualization |
| Motion | UI animations |
| Lucide React | Icons |
| Canvas Confetti | Completion celebrations |
| Bun | Package management and scripts |

## 📁 Project Structure

```text
habit-tracker/
├── src/
│   ├── components/
│   ├── data/
│   ├── utils/
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── types.ts
├── .env.example
├── .gitignore
├── package.json
├── server.ts
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js
- Bun package manager

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd habit-tracker
```

Replace `YOUR_REPOSITORY_URL` with your GitHub repository URL.

### 2. Install dependencies

```bash
bun install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
```

The Gemini API key is optional. Without it, the application uses built-in fallback insights.

Keep `.env` private. Never commit your actual API key to GitHub.

### 4. Start the development server

```bash
bun run dev
```

Open:

```text
http://localhost:3000
```

### 5. Build for production

```bash
bun run build
```

### 6. Start the production server

```bash
NODE_ENV=production bun run start
```

On Windows PowerShell:

```powershell
$env:NODE_ENV="production"
bun run start
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/gemini/daily-insight` | Generates AI-powered daily habit insights |
| GET | `/api/health` | Checks server status |

## 💾 Data Storage

The application uses browser Local Storage to save workspace information, including habits, completion history, schedules, goals, settings, and study logs.

**Important:** Data is stored locally in the browser. It does not automatically synchronize between devices. Export JSON backups to preserve your workspace data.

Scheduled reminders are checked while the application is running. They are not server-side push notifications.

## 🔐 Security

- Store API keys in environment variables.
- Keep `.env` excluded through `.gitignore`.
- Never expose private API credentials in frontend code.
- Use `.env.example` for placeholder configuration.

## 🌱 Future Improvements

- Cloud database integration.
- User authentication.
- Cross-device synchronization.
- Progressive Web App support.
- More detailed analytics.
- Additional productivity integrations.

## 👨‍💻 Author

**Srikar Y**

AI & Data Science Student

GitHub: [Your GitHub Profile]()

---
