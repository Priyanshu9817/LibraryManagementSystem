# Library Management System (Zero-Setup Web Edition)

Converted from the original Java Swing + MySQL NetBeans desktop project into a **zero-dependency static web application** (`HTML + CSS + JavaScript`) that runs instantly in any browser and deploys in seconds with **zero `npm install`, zero build step, and zero external database**.

## Features (All Original Java Screens + Modern Upgrades)
- **Login & Roles**: Admin (`ADMIN01` / `admin123`) and Student (`STU01` / `student123`) accounts with 1-click Demo Login.
- **Books Available & Add Books**: Full CRUD, search, category filter, and automatic copy incrementing when adding an existing Book Name + Category + Author.
- **Issue & Return**: Borrow available copies with 7-day due dates and return books to automatically restock copies.
- **Staff Details & Add Staff**: Full Admin CRUD and search across `STAFF_ID`, `NAME`, `CONTACT`, and `ROLE`.
- **Quick Remove**: Delete books or staff by exact ID or Name (mirrors `Remove_Books` & `Remove_Staff`).
- **Edit Admin**: Update Admin `User_Id`, `Name`, `Contact`, and `Password`.
- **Backup & Theme**: Automatic `localStorage` persistence, JSON export/import, Demo Reset, and Light/Dark mode.

## Run Locally in VS Code (5 Seconds)
1. Unzip `LibraryManagementSystem-EasyDeploy.zip` and open the folder in VS Code.
2. Double-click `index.html` (or right-click `index.html` -> **Open with Live Server**).
3. No Node.js, Python, Java, or MySQL installation required.

## Fastest Free Deploy Options (Under 30 Seconds)
- **Netlify Drop (No GitHub needed):** Drag and drop this folder onto [app.netlify.com/drop](https://app.netlify.com/drop).
- **GitHub Pages:** Push this folder to GitHub -> **Settings** -> **Pages** -> **Deploy from branch (`main`, `/root`)**.
- **Azure Static Web Apps / Vercel:** Connect the GitHub repo and deploy with build command left blank (output directory `.`).
