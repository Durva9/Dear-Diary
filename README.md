# 🌷 Dear Diary

**A beautiful place to become who you want to be.**

Dear Diary is a personal life-planning and journaling website designed to help you organise your everyday life, build better habits, preserve memories, and work towards your future goals.

It brings personal organisation, reflection, and goal tracking together in one private space.

## ✨ Features

- **Dashboard:** A personalised home page with daily information and quick access to features.
- **Habit Tracker:** Create and track daily habits across different areas of life.
- **Daily To-Do List:** Organise tasks and review unfinished tasks at the end of the day.
- **Planner:** Plan activities, events, and important dates using a monthly calendar.
- **Journal:** Write daily reflections using guided questions and download journal entries as PDFs.
- **Memory Jar:** Save daily photos and revisit memories through monthly and yearly calendars.
- **Vision Board:** Upload and display your yearly vision board.
- **Cybersecurity Roadmap:** Follow a structured 52-week SOC Analyst and Information Security GRC learning roadmap.
- **Settings:** Manage your profile and sign out.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Full-stack web framework |
| React 19 | User interface |
| TypeScript | Type-safe development |
| Tailwind CSS 4 | Styling and responsive design |
| Supabase | Authentication, database and storage |
| Google Drive API | Photo storage and backup |
| html2canvas | Capturing calendar content |
| jsPDF | Generating PDF downloads |

## 🚀 Getting Started

Follow these instructions to run Dear Diary on your local computer.

### Prerequisites

Install the following:

- [Node.js](https://nodejs.org/) (Node.js 22 recommended)
- npm (included with Node.js)
- [Git](https://git-scm.com/)

### 1. Clone the repository

Open your terminal and run:

```bash
git clone https://github.com/Durva9/Dear-Diary.git
```

### 2. Open the project folder

```bash
cd Dear-Diary
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a file named `.env.local` in the root directory of the project.

Add the following variables with your own credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback

GOOGLE_TOKEN_ENCRYPTION_KEY=

NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

**Important:** Obtain the Supabase credentials from your Supabase project and Google credentials from Google Cloud Console.

Never upload `.env.local` or share private API keys, service-role keys, OAuth secrets, or encryption keys publicly.

### 5. Start the development server

```bash
npm run dev
```

### 6. Open the website

Visit the following address in your browser:

```text
http://localhost:3000
```

You should now see Dear Diary running locally.

## 🗄️ Backend Configuration

Dear Diary uses Supabase for authentication, database operations, and private storage.

To use all features, configure the required database tables, Row Level Security (RLS) policies, and storage buckets in your own Supabase project.

Google Drive integration also requires a configured Google Cloud OAuth application, enabled Google Drive API, and the correct OAuth redirect URI.

## 📦 Available Commands

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Start the production server |
| `npm run lint` | Run ESLint checks |

## 🎨 Design Philosophy

Dear Diary follows a soft, dreamy scrapbook aesthetic combined with elegant editorial styling.

The interface uses gentle pastel colours, warm typography, rounded elements, and a responsive layout to create a comfortable space for everyday planning and reflection.

## 🔒 Privacy

Dear Diary uses authenticated access and Supabase security policies to protect personal user data.

Private credentials are stored in environment variables and should never be committed to the repository.

---

**Made with ♡ for planning a life you love.**
