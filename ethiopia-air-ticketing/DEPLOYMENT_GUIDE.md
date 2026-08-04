# Full Deployment Guide: Contabo Server & Cloudflare

This document outlines every single step taken to deploy this Next.js application to a Contabo VPS, secure it behind Cloudflare with SSL, and set up a fully automated GitHub CI/CD deployment pipeline.

---

## 1. Initial Server Setup
*Logged into the server using VS Code Remote-SSH.*

1. **Update system packages:**
   ```bash
   apt update && apt upgrade -y
   ```
2. **Install Node.js (v20):**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```
3. **Install PM2 (Process Manager):**
   ```bash
   sudo npm install -g pm2
   ```

---

## 2. PostgreSQL Database Setup
1. **Install PostgreSQL:**
   ```bash
   sudo apt install postgresql postgresql-contrib -y
   sudo systemctl start postgresql
   sudo systemctl enable postgresql
   ```
2. **Configure Database & User:**
   ```bash
   sudo -i -u postgres psql
   ```
   Inside the SQL prompt:
   ```sql
   CREATE DATABASE flyethiopia_db;
   CREATE USER flyuser WITH ENCRYPTED PASSWORD 'YourStrongPassword123!';
   GRANT ALL PRIVILEGES ON DATABASE flyethiopia_db TO flyuser;
   \q
   ```
3. **Fix Schema Permissions (Postgres 15+ bug):**
   ```bash
   sudo -i -u postgres psql -c "GRANT ALL ON SCHEMA public TO flyuser;" -d flyethiopia_db
   ```

---

## 3. GitHub SSH Authentication
We generated an SSH key so the server could securely clone the private repository from GitHub.

1. **Generate Key:**
   ```bash
   ssh-keygen -t ed25519 -C "server@flyethiopia" -f ~/.ssh/id_ed25519 -N ""
   ```
2. **Copy Public Key to GitHub:**
   ```bash
   cat ~/.ssh/id_ed25519.pub
   ```
   *Pasted this key into GitHub -> Settings -> SSH and GPG Keys.*

---

## 4. Codebase Setup
1. **Clone the repository:**
   ```bash
   git clone git@github.com:yoniwelly-blip/air.git flyethiopia
   cd flyethiopia/ethiopia-air-ticketing
   ```
2. **Create the Environment File (`.env`):**
   ```env
   DATABASE_URL="postgresql://flyuser:YourStrongPassword123!@localhost:5432/flyethiopia_db"
   POSTGRES_PRISMA_URL="postgresql://flyuser:YourStrongPassword123!@localhost:5432/flyethiopia_db"
   POSTGRES_URL_NON_POOLING="postgresql://flyuser:YourStrongPassword123!@localhost:5432/flyethiopia_db"
   JWT_SECRET="<secure_random_string>"
   ```

---

## 5. Build and Run the Application
1. **Install Dependencies & Push Database Schema:**
   ```bash
   npm install
   npx prisma db push
   ```
2. **Build the Next.js Production App:**
   ```bash
   npm run build
   ```
3. **Start the App with PM2:**
   ```bash
   pm2 start npm --name "flyethiopia" -- start
   pm2 save
   pm2 startup
   ```

---

## 6. Nginx & Cloudflare Setup
1. **Install Nginx & Certbot:**
   ```bash
   sudo apt install nginx certbot python3-certbot-nginx -y
   ```
2. **Configure Nginx as a Reverse Proxy:**
   ```bash
   cat << 'EOF' > /etc/nginx/sites-available/default
   server {
       listen 80;
       server_name asktravelplc.com www.asktravelplc.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   EOF
   ```
3. **Restart Nginx:**
   ```bash
   nginx -t
   systemctl restart nginx
   ```
4. **Cloudflare DNS Configuration:**
   - Created two `A` records (`@` and `www`) pointing to the server IP (`169.58.121.194`).
   - Temporarily set Proxy status to **Grey Cloud (DNS Only)** to allow Certbot to verify the domain.
5. **Generate SSL Certificate:**
   ```bash
   certbot --nginx
   ```
6. **Finalize Cloudflare:**
   - Turned Cloudflare Proxy status back to **Orange Cloud (Proxied)**.
   - Set SSL/TLS Encryption Mode to **Flexible** (or Full, depending on configuration).

---

## 7. Automated GitHub Deployments (CI/CD)
Configured GitHub Actions so the server updates automatically whenever code is pushed to the `main` branch.

1. **Authorize Server SSH Key for Itself:**
   ```bash
   cat ~/.ssh/id_ed25519.pub >> ~/.ssh/authorized_keys
   ```
2. **Create Deployment Script (`deploy.sh`):**
   ```bash
   cat << 'EOF' > deploy.sh
   #!/bin/bash
   git pull origin main
   npm install
   npx prisma db push
   npm run build
   pm2 restart flyethiopia
   EOF
   chmod +x deploy.sh
   ```
3. **Add GitHub Repository Secrets:**
   Added the server's private key (`cat ~/.ssh/id_ed25519`), IP, and User as GitHub Secrets (`SERVER_SSH_KEY`, `SERVER_HOST`, `SERVER_USER`).
4. **Create GitHub Actions Workflow (`.github/workflows/deploy.yml`):**
   *Added to codebase locally and pushed to GitHub:*
   ```yaml
   name: Deploy to Contabo
   on:
     push:
       branches: [ main ]
   jobs:
     deploy:
       runs-on: ubuntu-latest
       steps:
         - name: Deploy to Server
           uses: appleboy/ssh-action@v1.0.3
           with:
             host: ${{ secrets.SERVER_HOST }}
             username: ${{ secrets.SERVER_USER }}
             key: ${{ secrets.SERVER_SSH_KEY }}
             script: |
               cd /root/flyethiopia/ethiopia-air-ticketing
               chmod +x deploy.sh
               ./deploy.sh
   ```

---

## 8. Troubleshooting Notes
- **Port 3000 Ghost Process (`EADDRINUSE`):**
  If PM2 crash-loops because port 3000 is occupied, kill it using:
  ```bash
  sudo fuser -k 3000/tcp
  pm2 restart flyethiopia
  ```
- **Prisma Existing Data Error:**
  If Prisma refuses to push changes because of existing rows, force reset the local database:
  ```bash
  npx prisma db push --force-reset
  ```
