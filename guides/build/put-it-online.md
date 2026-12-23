# How to put an app online

Your app runs on your computer at `localhost`. Nobody else can open that. To put it online, you run it on a computer that is always on, called a server, and give it a name people can type.

## How the parts talk

1. Someone types `my-app.com`.
2. **DNS**, the phone book of the internet, turns the name into the number of your server.
3. The browser connects to that server with **HTTPS**, so nobody on the way can read or change anything.
4. The host gives the request to your app.
5. Your app reads its **settings**, asks the **database**, and answers.

## Pick a host

| Your app | Use | Examples | Good to know |
|---|---|---|---|
| Only HTML, CSS and JavaScript | Static hosting | GitHub Pages, Cloudflare Pages | Often free. Cannot run a server or keep secrets |
| Next.js | A host made for it | Vercel | The free Hobby plan is not for making money |
| A server in any language | A platform that runs it for you | Render | Free web services sleep after 15 minutes without visitors and need about a minute to wake up |
| Several programs, or full control | Your own server (VPS) | Any VPS company | You do the updates, backups and security |
| A bot or a chat | A platform or a VPS that never sleeps | A paid plan, or a VPS | Free plans that sleep will drop your bot |

Checked December 2026: Vercel's and Render's free plans.

If you are not sure, start with a platform. Move to your own server when you know why you need it.

## What you need

- Your code on GitHub, without passwords.
- An account at a host. Some ask for a card, even for free plans.
- A domain, if you want your own name. Hosts also give you a free address, such as `my-app.onrender.com`.

## Make the app ready

A small server that is ready to go online. `src/index.js`:

```js
import express from 'express'

const app = express()
app.disable('x-powered-by')

app.get('/', (request, response) => {
  response.send('Hello from the internet')
})

app.get('/health', (request, response) => {
  response.send('ok')
})

app.use((error, request, response, next) => {
  console.error(error)
  if (response.headersSent) return next(error)
  response.status(500).send('Something went wrong')
})

const server = app.listen(process.env.PORT ?? 3000, () => {
  console.log(`Listening on port ${server.address().port}`)
})

process.on('SIGTERM', () => server.close())
```

- **`PORT` comes from the host.** Most platforms choose the port, so do not write a fixed number.
- **`/health`** lets the host check that the app is alive.
- **Errors go to the log.** The visitor sees only a short message.
- **`SIGTERM`** means "please stop". The app finishes open requests first, so an update does not cut anyone off.

Before you publish:

- `package.json` has `"type": "module"` and `"start": "node src/index.js"`.
- `package-lock.json` is in git, and `.env` is not. See [How to write a .gitignore file](../files/gitignore.md).
- The tests pass, and the app starts from a fresh copy of the project.

## Settings and secrets

On your computer, settings are in `.env`. Online, you type them into the host's page called **Environment**. Never put them in the code.

| Setting | On your computer | Online |
|---|---|---|
| `DATABASE_URL` | A test database | The real database |
| `SITE` | `http://localhost:3000` | `https://my-app.com` |
| Keys | Test keys | Live keys |

Use different passwords in the two places. Then a mistake at home cannot delete real data.

## A platform: Render

1. Push your code to GitHub.
2. In Render, make a new **Web Service** and choose your repository.
3. Build command: `npm ci`. Start command: `npm start`.
4. Set the health check path to `/health`.
5. Add your settings under **Environment**.
6. Create it. When it is ready, open the address it shows.

Each push to your main branch then puts the new version online.

Files your app saves on a free web service are gone after a restart. Keep data in a database, and uploads in file storage. Render's free PostgreSQL database stops after 30 days, has no backups, and is deleted 14 days later. Use it only for trying things. Checked December 2026.

## Your own server

A VPS is an empty computer on the internet that you rent. These steps are for Ubuntu or Debian.

1. Log in with an SSH key, not a password. Make a normal user, and stop `root` from logging in.
2. Allow only what you need. Allow SSH **before** you turn the firewall on, or you lock yourself out:

   ```sh
   sudo ufw allow OpenSSH
   sudo ufw allow 80
   sudo ufw allow 443
   sudo ufw enable
   ```

3. Install Node.js and copy your project to `/srv/my-app`. Run `npm ci --omit=dev` there.
4. Make a user for the app: `sudo useradd --system my-app`
5. Put your settings in `/etc/my-app.env`. Then only `root` may read it: `sudo chmod 600 /etc/my-app.env`
6. Tell the system to keep the app running. Save this as `/etc/systemd/system/my-app.service`:

   ```ini
   [Unit]
   Description=My app
   After=network-online.target
   Wants=network-online.target

   [Service]
   User=my-app
   WorkingDirectory=/srv/my-app
   EnvironmentFile=/etc/my-app.env
   ExecStart=/usr/bin/node src/index.js
   Restart=always
   NoNewPrivileges=true

   [Install]
   WantedBy=multi-user.target
   ```

7. Start it, now and after each restart: `sudo systemctl enable --now my-app`
8. Install Caddy. It gets the HTTPS certificate for you and renews it. Put this in `/etc/caddy/Caddyfile`:

   ```text
   my-app.com {
       reverse_proxy localhost:3000
   }
   ```

9. Load it: `sudo systemctl reload caddy`

Point your domain at the server first, and keep ports 80 and 443 open. Caddy uses them to get the certificate.

If you use Docker, see [How to use Docker](docker.md).

## Your own domain

Buy the name from a registrar. Compare the price of the **second** year, because the first is often cheaper. Turn on automatic renewal. If the name runs out, someone else can take it.

Then add DNS records at the registrar:

| Record | Points a name to | Example |
|---|---|---|
| `A` | An IPv4 address | `my-app.com` to `203.0.113.10` |
| `AAAA` | An IPv6 address | `my-app.com` to `2001:db8::10` |
| `CNAME` | Another name | `www.my-app.com` to `my-app.onrender.com` |
| `TXT` | Some text | Proof that the name is yours, and email settings |

Your host shows which records it wants. A change can take minutes, sometimes a day. Check it with:

```sh
nslookup my-app.com
```

## HTTPS

Always use it. Without it, others on the same Wi-Fi can read passwords. Platforms and Caddy set it up for free. Your links and settings must then start with `https://`.

## Logs

Write to the terminal with `console.log` and `console.error`. The host collects it.

| Where | Read it |
|---|---|
| Render and other platforms | The **Logs** page |
| Your own server | `journalctl -u my-app --follow` |
| Docker | `docker compose logs --follow app` |

Never write passwords, tokens or card details to the log. Let a free uptime service open `/health` every few minutes and email you when it fails.

## Update it

1. Test on your computer.
2. Make a backup if the database changes.
3. Push. Platforms do the rest. On your own server: get the new code, run `npm ci --omit=dev`, then `sudo systemctl restart my-app`.
4. Open the app and look at the log.
5. If it is broken, go back to the last version first. Find the reason after that.

When you change the database, add the new column first and remove the old one in a later update. The old version of the app then keeps working while the new one starts.

On your own server, also install system updates: `sudo apt update && sudo apt upgrade`

## Backups

Your code is safe in git. Your data is not.

```sh
pg_dump "$DATABASE_URL" --format=custom --file=backup.dump
```

- Do it every day, automatically.
- Keep copies in a second place, not on the same server.
- **Try to restore one**, into an empty test database: `pg_restore --dbname="$TEST_DATABASE_URL" backup.dump`. A backup you never tested may not work.
- Protect them like the database. They hold the same private data.

## What it costs

| Part | Cost |
|---|---|
| A static site | Often free |
| A server on a platform | Free with limits, or a monthly price |
| Your own server | A monthly price |
| A database | Often a second monthly price. Easy to forget |
| A domain | A yearly price |
| HTTPS certificate | Free |

Set a spending limit or an alert if the host has one. Some hosts charge for traffic, so a busy day or an attack can cost money.

## Keep it safe

- Turn on two-step login for the host, the registrar and GitHub. Whoever has these has your app.
- Do not open the database to the internet. Only the app needs it.
- Limit how often one address can log in or send forms.
- Update your packages. `npm audit` shows known problems.
- If a password was ever in git, change it. Deleting the file does not remove it from the history.

## If it does not work

| You see | Try |
|---|---|
| Works on your computer, not online | Look at the log first. Often a setting is missing |
| "No open ports detected", or the host stops the app | Use `process.env.PORT` |
| `Cannot find module` | The package is in `devDependencies`, or a file name differs in big and small letters. Linux sees `Post.js` and `post.js` as two files |
| `502 Bad Gateway` | The app is not running, or Caddy points to the wrong port |
| The domain does not open | Check the DNS record with `nslookup`, then wait |
| "Your connection is not private" | The certificate is not ready, or DNS points to the wrong place |
| Uploads disappear | The host clears the disk. Use file storage |
| The first visit is very slow | A free plan that was asleep |
