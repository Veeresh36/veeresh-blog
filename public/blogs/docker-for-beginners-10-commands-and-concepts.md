---
title: "Docker for Beginners: 10 Commands & Concepts Every Developer Needs (2026)"
slug: "docker-for-beginners-10-commands-and-concepts"
description: "Learn Docker from scratch in 10 practical steps: images vs containers, Dockerfile, volumes, port mapping, Docker Compose, and debugging commands with real terminal output."
excerpt: "Stop saying 'it works on my machine.' This beginner-friendly guide walks through the 10 Docker concepts and commands you actually use when containerizing Django, Python, Node, and React apps."
author: "Veeresh Bashetti"
date: "2026-12-11"
lastModified: "2026-12-11"
category: "tech"
tag: "docker"
emoji: "🐳"
gradient: "from-[#071A2B] to-[#0F3460]"
readingTime: "14 min read"
meta: "14 min read · 11 December 2026 · Tested on Docker 27+, sources linked"
featured: true
image: "https://www.veereshbashetti.com/images/docker-for-beginners-10-commands-and-concepts.webp"
imageAlt: "Docker for Beginners: 10 commands and concepts covering images, containers, Dockerfile, volumes, and Docker Compose"
authorUrl: "https://www.veereshbashetti.com/about"
canonicalUrl: "https://www.veereshbashetti.com/blog/docker-for-beginners-10-commands-and-concepts"

tags:
  - Docker
  - DevOps
  - Containers
  - Backend
  - Python
  - Django
  - Web Development
  - 2026

seo:
  title: "Docker for Beginners: 10 Commands & Concepts (2026 Guide)"
  description: "Practical Docker guide for web developers: images vs containers, Dockerfile, volumes, ports, Docker Compose, and essential CLI commands with examples."
  focusKeyword: "docker for beginners"
  keywords:
    - docker for beginners
    - docker commands every developer should know
    - docker image vs container
    - dockerfile python django example
    - docker compose tutorial 2026
    - docker volumes explained
    - docker port mapping -p
    - docker exec -it bash
    - it works on my machine docker
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
  canonical: "https://www.veereshbashetti.com/blog/docker-for-beginners-10-commands-and-concepts"
  locale: "en_IN"
  inLanguage: "en-IN"
  articleSection: "Technology"
  publishedTime: "2026-12-11T00:00:00+05:30"
  modifiedTime: "2026-12-11T00:00:00+05:30"
  og:
    type: "article"
    siteName: "Veeresh Bashetti"
    title: "Docker for Beginners: 10 Commands & Concepts (2026)"
    description: "Images, containers, Dockerfile, volumes, ports, and Docker Compose explained with real examples and zero fluff."
    image: "https://www.veereshbashetti.com/images/docker-for-beginners-10-commands-and-concepts.webp"
    imageAlt: "Docker for Beginners guide thumbnail with container icons and title"
    url: "https://www.veereshbashetti.com/blog/docker-for-beginners-10-commands-and-concepts"
  twitter:
    card: "summary_large_image"
    title: "Docker for Beginners: 10 Commands & Concepts (2026)"
    description: "Learn the 10 Docker concepts and commands you actually need for Python, Django, and React projects."
    image: "https://www.veereshbashetti.com/images/docker-for-beginners-10-commands-and-concepts.webp"
    imageAlt: "Docker for Beginners guide thumbnail with container icons and title"
  schema:
    types:
      - Article
      - FAQPage
      - BreadcrumbList
    articleType: "TechArticle"
    about:
      - "Docker"
      - "Containers"

takeaways:
  - "A Docker image is a read-only blueprint (like a class); a container is a running instance of that image (like an object)."
  - "Always order your Dockerfile from least-frequently changed (system packages, requirements.txt) to most-frequently changed (source code) so layer caching keeps rebuilds fast."
  - "Container filesystems are ephemeral: use named volumes (-v) for databases and uploaded media so data survives container restarts."
  - "Use .dockerignore (just like .gitignore) to keep node_modules, .venv, .git, and .env out of your build context."
  - "Use Docker Compose (docker compose up) whenever your app needs more than one service, such as Django + PostgreSQL + Redis."

faqs:
  - q: "What is the difference between a Docker image and a Docker container?"
    a: "A Docker image is a read-only template containing your app code, runtime (like Python 3.12 or Node 22), and dependencies. A container is a live, isolated running process created from that image. You can run multiple containers from the exact same image."
  - q: "Does Docker replace Python virtual environments (venv)?"
    a: "In production and team setups, yes — the container itself isolates your Python version, OS libraries, and pip packages. Locally, many developers still keep a lightweight venv for editor/IDE autocomplete while using Docker to mirror production."
  - q: "Why did my database data disappear after running docker compose down?"
    a: "If you did not mount a named Docker volume to the database's data directory (for example, /var/lib/postgresql/data), the data lived only inside the container's writable layer and was deleted when the container was removed. Always define a named volume in compose.yaml for databases."
  - q: "What does -p 8000:8000 mean in docker run?"
    a: "The -p flag maps a port on your host machine to a port inside the container in the format HOST_PORT:CONTAINER_PORT. For example, -p 3000:8000 lets you open http://localhost:3000 on your laptop to reach an app listening on port 8000 inside the container."
  - q: "Should I use docker-compose or docker compose?"
    a: "Use docker compose (with a space). The old standalone Python binary docker-compose (v1) is deprecated, while Compose V2 is built directly into the modern Docker CLI as docker compose."
---

# Docker for Beginners: 10 Commands & Concepts Every Developer Needs (2026)

**Published:** December 11, 2026 · **14 min read** · By [Veeresh Bashetti](https://www.veereshbashetti.com/about)

---

## Why "It Works on My Machine" Breaks Every Team Project

You build a Django API on Python 3.12 on Windows. Your teammate pulls the repo on macOS with Python 3.10. Your production server runs Ubuntu 24.04 with a different `libpq` version. Suddenly, migrations fail, a package refuses to compile, and everyone spends two hours debugging environment differences instead of shipping features.

**Docker** solves this by packaging your application, its exact runtime, system libraries, and dependencies into a portable unit that runs identically on your laptop, your teammate's Mac, and your cloud server.

You don't need to memorize 100 Docker flags to get productive. Here are the **10 core concepts and commands** you will actually use every week.

---

## Quick Overview: The 10 Essentials

| # | Concept / Command | What It Does | When You Use It |
|---|---|---|---|
| 1 | Image vs Container | Blueprint vs running instance | Mental model for everything in Docker |
| 2 | `docker run` | Download image & start a container | Running databases or apps quickly |
| 3 | `Dockerfile` | Recipe to build your own image | Packaging your Python/Node app |
| 4 | `.dockerignore` | Exclude `.git`, `.env`, `node_modules` | Keeping builds fast & secrets safe |
| 5 | `docker build -t` | Build and tag a custom image | Creating a deployable artifact |
| 6 | Port Mapping (`-p`) | Connect host port to container port | Accessing web apps on `localhost` |
| 7 | Volumes (`-v`) | Persist data outside the container | Keeping Postgres data & hot reload |
| 8 | `docker ps` & `docker logs` | List running containers & view output | Checking status & debugging crashes |
| 9 | `docker exec -it` | Open a shell inside a running container | Running migrations or inspecting files |
| 10 | `docker compose up` | Run multi-container stacks together | Django + Postgres + Redis in one command |

---

## 1. Image vs. Container (The Core Mental Model)

If you remember only one analogy:
- **Image** = a **Class** (read-only blueprint: OS layer + Python 3.12 + your app code).
- **Container** = an **Object** (a live, running instance of that image).

You can spin up three separate containers from a single `postgres:16` image, each isolated with its own filesystem, network, and processes.

---

## 2. `docker run` — Start Any Service in Seconds

Want a local PostgreSQL database without installing Postgres directly on your laptop?

```bash
$ docker run -d --name local-pg -e POSTGRES_PASSWORD=secret -p 5432:5432 postgres:16-alpine
```

- `-d` runs the container in the background (detached mode).
- `--name local-pg` gives it a memorable name instead of a random one like `hungry_euler`.
- `-e` sets environment variables inside the container.
- `-p 5432:5432` exposes port 5432 on your `localhost`.

---

## 3. Writing a Clean `Dockerfile`

A `Dockerfile` is a step-by-step recipe for building your app's image. Here is a clean, cache-friendly `Dockerfile` for a Python/Django project:

```dockerfile
FROM python:3.12-slim

# Prevent Python from buffering stdout/stderr
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# Copy only requirements first so Docker caches pip install
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of your source code
COPY . .

EXPOSE 8000
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000"]
```

**Why copy `requirements.txt` before `COPY . .`?** Docker caches each instruction as a layer. If you change one line in `views.py`, Docker reuses the cached `pip install` layer instead of re-downloading every package.

---

## 4. Don't Skip `.dockerignore`

Without `.dockerignore`, `COPY . .` sends your entire `.git` history, local `.venv`, `node_modules`, and `.env` secrets into the Docker build context. Create a `.dockerignore` next to your `Dockerfile`:

```text
.git
.env
.venv
__pycache__
*.pyc
node_modules
dist
```

Your builds become faster, smaller, and you never accidentally bake local `.env` secrets into an image.

---

## 5. `docker build -t` — Build Your Image

Build the image from the current directory (`.`) and tag (`-t`) it with a name and version:

```bash
$ docker build -t my-django-api:1.0 .
```

To see all images stored on your machine:

```bash
$ docker images
REPOSITORY       TAG       IMAGE ID       SIZE
my-django-api    1.0       a84f2c91b012   184MB
postgres         16-alpine 91c3e4d28a10   238MB
```

---

## 6. Port Mapping (`-p HOST:CONTAINER`)

Containers are isolated by default. Even if your server listens on port `8000` inside the container, your browser can't reach it unless you publish the port:

```bash
$ docker run -d --name api -p 8000:8000 my-django-api:1.0
```

Now `http://localhost:8000` on your host forwards traffic to port `8000` inside the container. Need to run a second copy without port conflicts? Map it to `8001:8000`.

---

## 7. Volumes (`-v`) — Save Data Across Restarts

When a container is deleted, any files written inside it vanish. Use **named volumes** for databases, and **bind mounts** for live code reloading during development:

```bash
# Named volume: Postgres data survives container removal
$ docker run -d --name db -v pgdata:/var/lib/postgresql/data postgres:16-alpine

# Bind mount: local code changes reflect immediately inside container
$ docker run -p 8000:8000 -v "$(pwd):/app" my-django-api:1.0
```

---

## 8. `docker ps` & `docker logs` — Inspect What's Happening

Check which containers are running (add `-a` to see stopped/crashed ones too):

```bash
$ docker ps -a
CONTAINER ID   IMAGE               STATUS         PORTS                    NAMES
4f1a9c2e8b10   my-django-api:1.0   Up 2 minutes   0.0.0.0:8000->8000/tcp   api
```

If a container exits immediately or throws a 500 error, read its logs:

```bash
# Stream live logs (Ctrl+C to stop watching)
$ docker logs -f --tail 50 api
```

---

## 9. `docker exec -it` — Step Inside a Running Container

Need to run `python manage.py migrate` or check an environment variable inside a running container?

```bash
$ docker exec -it api bash
root@4f1a9c2e8b10:/app# python manage.py migrate
```

(If the image is Alpine-based and doesn't have `bash`, use `sh` instead: `docker exec -it api sh`.)

---

## 10. `docker compose` — Run Your Entire Stack Together

Real apps rarely run alone. A typical backend needs a web server, PostgreSQL, and Redis. Instead of running three long `docker run` commands by hand, define them in `compose.yaml`:

```yaml
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: app_db
      POSTGRES_USER: app_user
      POSTGRES_PASSWORD: secret
    volumes:
      - pgdata:/var/lib/postgresql/data

  web:
    build: .
    ports:
      - "8000:8000"
    depends_on:
      - db
    environment:
      DATABASE_URL: postgres://app_user:secret@db:5432/app_db

volumes:
  pgdata:
```

Notice that inside Compose, the `web` container reaches Postgres using the service name `db` as the hostname — Docker handles internal DNS automatically.

Start everything with one command:

```bash
# Start in background
$ docker compose up -d --build

# Stop and remove containers (keeps pgdata volume safe!)
$ docker compose down
```

---

## Cleanup Command to Bookmark

Docker caches old images and stopped containers over time, which can eat tens of gigabytes of disk space. Reclaim unused space safely with:

```bash
$ docker system df        # Check how much space Docker is using
$ docker system prune     # Remove stopped containers, unused networks, and dangling images
```

---

## Sources & Official Docs

- [Docker Official Docs — Overview & Get Started](https://docs.docker.com/get-started/)
- [Dockerfile Best Practices](https://docs.docker.com/build/building/best-practices/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
