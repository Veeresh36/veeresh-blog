---
title: "20 Linux Commands Every Developer Should Know (2026 Guide)"
slug: "20-linux-commands-every-developer-should-know"
description: "Master the 20 essential Linux terminal commands for developers in 2026: navigation, files, grep, find, permissions, processes, networking, ssh, and pipes, with real examples and common mistakes."
excerpt: "Servers, Docker containers, CI pipelines and cloud VMs all run Linux. This practical guide covers the 20 terminal commands you will actually use every week, with real examples, pipes, permissions and the mistakes that bite beginners."
author: "Veeresh Bashetti"
date: "2026-12-12"
lastModified: "2026-12-12"
category: "tech"
tag: "linux"
emoji: "🐧"
gradient: "from-[#2A0A4A] to-[#C2410C]"
readingTime: "15 min read"
meta: "15 min read · 12 December 2026 · Tested on Ubuntu 24.04, sources linked"
featured: true
image: "https://www.veereshbashetti.com/images/20-linux-commands-every-developer-should-know.webp"
imageAlt: "20 Linux commands every developer should know, thumbnail with Linux penguin and terminal windows"
authorUrl: "https://www.veereshbashetti.com/about"
canonicalUrl: "https://www.veereshbashetti.com/blog/20-linux-commands-every-developer-should-know"

tags:
  - Linux
  - Terminal
  - Bash
  - Command Line
  - DevOps
  - Ubuntu
  - Backend
  - Web Development
  - 2026

seo:
  title: "20 Linux Commands Every Developer Should Know (2026)"
  description: "Learn the 20 most useful Linux commands for developers in 2026: ls, cd, grep, find, chmod, ps, kill, curl, ssh, pipes and more, with real examples."
  focusKeyword: "linux commands for developers"
  keywords:
    - linux commands for developers
    - linux commands cheat sheet 2026
    - basic linux commands for beginners
    - grep find chmod examples
    - linux terminal tutorial
    - ubuntu commands for developers
    - linux file permissions explained
    - linux pipes and redirection
    - ssh commands linux
    - kill process linux
    - bash commands every developer should know
    - linux for web developers
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
  canonical: "https://www.veereshbashetti.com/blog/20-linux-commands-every-developer-should-know"
  locale: "en_IN"
  inLanguage: "en_IN"
  articleSection: "Technology"
  publishedTime: "2026-12-12T00:00:00+05:30"
  modifiedTime: "2026-12-12T00:00:00+05:30"
  og:
    type: "article"
    siteName: "Veeresh Bashetti"
    title: "20 Linux Commands Every Developer Should Know (2026)"
    description: "The Linux terminal commands you will use every week: files, search, permissions, processes, networking and pipes."
    image: "https://www.veereshbashetti.com/images/20-linux-commands-every-developer-should-know.webp"
    imageAlt: "Linux commands guide thumbnail with penguin icon and title"
    url: "https://www.veereshbashetti.com/blog/20-linux-commands-every-developer-should-know"
  twitter:
    card: "summary_large_image"
    title: "20 Linux Commands Every Developer Should Know (2026)"
    description: "A practical Linux terminal cheat sheet for developers with real examples."
    image: "https://www.veereshbashetti.com/images/20-linux-commands-every-developer-should-know.webp"
    imageAlt: "Linux commands guide thumbnail with penguin icon and title"
  schema:
    types:
      - Article
      - FAQPage
      - BreadcrumbList
    articleType: "TechArticle"
    about:
      - "Linux"
      - "Command Line"
      - "Bash"

takeaways:
  - "Learn navigation (pwd, ls, cd), file handling (cp, mv, rm, mkdir) and viewing (cat, less, tail) first; they cover most daily work."
  - "grep and find are the two search tools: grep searches inside files, find searches for files by name, size or time."
  - "Pipes (|) and redirection (>, >>) let you chain small commands into powerful one-liners."
  - "chmod and chown control who can read, write and execute; never fix permission errors with chmod 777."
  - "Always double-check destructive commands such as rm -rf before pressing Enter, there is no recycle bin."

faqs:
  - q: "Which Linux commands should a beginner learn first?"
    a: "Start with pwd, ls, cd, mkdir, cp, mv, rm, cat, less and grep. These ten cover navigation, file management and searching, which is 80 percent of daily terminal work."
  - q: "What is the difference between grep and find?"
    a: "grep searches for text inside files, while find searches the file system for files and directories by name, type, size or modification time. They are often combined: find . -name '*.py' | xargs grep 'TODO'."
  - q: "Why should I avoid chmod 777?"
    a: "chmod 777 gives every user on the machine read, write and execute access. It hides the real problem (wrong owner or group) and is a security risk on servers. Use chown or a minimal mode like 644 for files and 755 for directories instead."
  - q: "How do I stop a process that is stuck in Linux?"
    a: "Find its PID with ps aux | grep name or pgrep, then run kill PID. If it ignores that, use kill -9 PID as a last resort, because it does not allow the process to clean up."
  - q: "Do I need Linux if I use Windows or macOS?"
    a: "Yes, because most servers, Docker containers and CI runners use Linux. On Windows you can use WSL2, and macOS shares most commands since it is Unix-based."
---

# 20 Linux Commands Every Developer Should Know (2026 Guide)

**Published:** December 12, 2026 · **15 min read** · By [Veeresh Bashetti](https://www.veereshbashetti.com/about)

---

## Why Every Developer Needs the Linux Terminal

The first time I SSH'd into a production server, I froze. No buttons, no menus, just a blinking cursor. I typed `ls`, then `cd`, then panicked and closed the window. If that sounds familiar, this guide is for you.

Almost everything you deploy runs on Linux: cloud VMs, Docker containers, GitHub Actions runners, Kubernetes pods and even most Android phones. Whether you build React frontends or Django backends, you will meet the terminal sooner than you think. The good news is that you do not need to memorise hundreds of commands. About twenty of them cover nearly everything, and that is what this **linux commands for developers** cheat sheet gives you.

If you already work with version control, you will find the same mindset as in my guide to [15 Git commands every developer should know](/blog/15-git-commands-every-developer-should-know): small commands, combined well, beat memorising everything. And if you plan to containerise your apps, pair this with [Docker for Beginners](/blog/docker-for-beginners-10-commands-and-concepts), because every container you run is a tiny Linux machine.

Everything below was tested on Ubuntu 24.04, but it works on Debian, Fedora, macOS (mostly) and WSL2 on Windows.

---

## 1. pwd, ls and cd: Know Where You Are

Before anything else you need to know your location and what is around you.

```bash
pwd                # print working directory
ls                 # list files
ls -la             # long format, including hidden files
cd projects/blog   # move into a folder
cd ..              # go up one level
cd ~               # go home
cd -               # jump back to the previous folder
```

Useful flags for `ls`: `-l` for details, `-a` for hidden files (names starting with a dot like `.env`), `-h` for human-readable sizes and `-t` to sort by modified time. Tip: press **Tab** to autocomplete paths. It saves typos and time.

## 2. mkdir and touch: Create Folders and Files

```bash
mkdir my-app
mkdir -p my-app/src/components   # create nested folders at once
touch README.md                  # create an empty file
```

The `-p` flag is a lifesaver. It creates every missing parent folder and does not complain if the folder already exists, which makes it perfect for scripts.

## 3. cp and mv: Copy, Move and Rename

```bash
cp .env.example .env              # copy a file
cp -r src src_backup              # copy a folder recursively
mv old-name.txt new-name.txt      # rename
mv report.pdf ~/Documents/        # move
```

There is no separate rename command in Linux. `mv` does both, because renaming is just moving a file to a new name.

## 4. rm: Delete Carefully

```bash
rm notes.txt          # delete a file
rm -r old-folder      # delete a folder and its contents
rm -i *.log           # ask before each deletion
```

> [!WARNING]
> Linux has no recycle bin. `rm -rf /some/path` is permanent, and a stray space like `rm -rf / home` can wipe a system. Run `ls` with the same path first, and use `-i` when unsure.

## 5. cat, less, head and tail: Read Files

```bash
cat package.json        # print whole file
less app.log            # scroll a large file (q to quit, / to search)
head -n 20 app.log      # first 20 lines
tail -n 50 app.log      # last 50 lines
tail -f app.log         # follow new lines live
```

`tail -f` is the developer's best friend when debugging a running server. Leave it open in one terminal while you hit the API from another and watch errors appear in real time.

## 6. grep: Search Inside Files

`grep` finds lines that match a pattern. It is the single most useful search command you will learn.

```bash
grep "TODO" app.py                  # find a word in one file
grep -rn "useState" src/            # recursive, with line numbers
grep -i "error" app.log             # case-insensitive
grep -v "DEBUG" app.log             # invert: exclude matches
grep -C 3 "Traceback" app.log       # show 3 lines of context
```

Searching for every place a function is used before renaming it is a daily task. If you write SQL too, the same pattern-hunting habit applies, as you will see in [15 SQL queries every developer should know](/blog/15-sql-queries-every-developer-should-know).

## 7. find: Search for Files

While `grep` looks inside files, `find` looks for the files themselves.

```bash
find . -name "*.py"                 # all Python files
find . -type d -name node_modules   # directories only
find . -size +100M                  # files bigger than 100 MB
find . -mtime -1                    # modified in the last day
find . -name "*.log" -delete        # find and delete (be careful)
```

## 8. Pipes: Chain Commands Together

The pipe `|` sends the output of one command into the next. This is the idea that makes Linux feel like magic.

```bash
ls -la | grep ".env"
cat access.log | grep "500" | wc -l      # count 500 errors
history | grep docker | tail -n 5
ps aux | sort -nrk 3 | head -n 5         # top 5 CPU users
```

Each command does one small job, and together they solve large problems. Related: if you are decoding errors from those logs, my [HTTP status codes explained](/blog/every-http-status-code-explained-with-real-examples) post will help you interpret all those 4xx and 5xx lines.

## 9. Redirection: Save Output to Files

```bash
echo "hello" > file.txt          # overwrite
echo "world" >> file.txt         # append
npm run build > build.log 2>&1   # save stdout and errors together
command 2>/dev/null              # hide error messages
```

Remember: `>` overwrites silently. One wrong character can erase a file, so use `>>` when you want to keep existing content.

## 10. chmod: Control Permissions

Run `ls -l` and you will see something like `-rwxr-xr--`. These are permissions for the owner, the group and everyone else.

```bash
chmod +x deploy.sh        # make a script executable
chmod 644 index.html      # owner read/write, others read
chmod 755 scripts/        # owner all, others read/execute
```

Each digit is a sum: read = 4, write = 2, execute = 1. So 7 means all three, 6 means read and write, and 5 means read and execute. A very common beginner error is "Permission denied" when running a script, and the fix is usually `chmod +x`, not `chmod 777`.

## 11. chown and sudo: Ownership and Admin Rights

```bash
sudo chown -R $USER:$USER ./project   # take ownership of a folder
sudo apt update                       # run a command as administrator
```

`sudo` means "run this as the superuser." Use it only when needed. If `npm install -g` demands sudo, it is usually a sign that your Node setup should be fixed instead (use nvm).

## 12. ps, top and htop: See What Is Running

```bash
ps aux                  # all running processes
ps aux | grep node      # find a specific one
top                     # live view (q to quit)
htop                    # nicer view, install with apt
```

When your laptop fan screams, `top` shows you which process is eating CPU or memory.

## 13. kill and pkill: Stop Processes

```bash
kill 12345          # polite stop (SIGTERM)
kill -9 12345       # force stop (SIGKILL)
pkill -f "vite"     # kill by name
lsof -i :3000       # who is using port 3000?
```

The classic error "Port 3000 is already in use" is solved by `lsof -i :3000` to get the PID, then `kill PID`. Always try plain `kill` first, since `-9` does not let the program clean up.

## 14. df, du and free: Disk and Memory

```bash
df -h                  # disk space per drive
du -sh *               # size of each item here
du -sh node_modules    # how big is it, really?
free -h                # RAM usage
```

When a server suddenly stops working, a full disk is one of the top suspects. Docker images and log files are common culprits, as I noted in the [Docker beginners guide](/blog/docker-for-beginners-10-commands-and-concepts).

## 15. curl and wget: Talk to the Web

```bash
curl https://api.github.com/users/octocat
curl -I https://veereshbashetti.com            # headers only
curl -X POST -H "Content-Type: application/json" \
  -d '{"name":"Veeresh"}' http://localhost:8000/api/users/
wget https://example.com/file.zip              # download a file
```

`curl` is how you test APIs without Postman. If you want a refresher on what you are actually calling, read [types of APIs and their use cases](/blog/types-of-apis-and-their-use-cases-explained).

## 16. ssh and scp: Work on Remote Servers

```bash
ssh ubuntu@203.0.113.10                    # log in to a server
ssh -i ~/.ssh/key.pem ubuntu@203.0.113.10  # use a key file
scp build.zip ubuntu@203.0.113.10:/var/www/ # copy a file to the server
ssh-keygen -t ed25519                      # create a key pair
```

Use key-based login and disable password login on any server you own. It blocks the bulk of automated attacks.

## 17. tar and zip: Archives

```bash
tar -czf backup.tar.gz my-app/    # create compressed archive
tar -xzf backup.tar.gz            # extract
zip -r site.zip dist/             # zip a folder
unzip site.zip
```

Memory trick: **c**reate **z**ip **f**ile, and e**x**tract **z**ip **f**ile.

## 18. apt: Install Software

```bash
sudo apt update              # refresh package list
sudo apt install git nginx   # install
sudo apt remove nginx        # uninstall
apt search ripgrep           # find packages
```

On Fedora use `dnf`, on Arch `pacman`, and on macOS `brew`. The idea is identical.

## 19. export, env and which: Environment

```bash
export API_KEY="abc123"     # set for this session
echo $API_KEY               # print a variable
env | grep NODE             # list variables
which python3               # where is this command?
```

Putting variables in `~/.bashrc` makes them permanent. Never commit secrets to Git, keep them in an untracked `.env` file.

## 20. history, alias and man: Work Faster

```bash
history | tail -n 20        # recent commands
!!                          # repeat the last command
sudo !!                     # repeat it with sudo
alias gs="git status"       # shortcut (add to ~/.bashrc)
man grep                    # read the manual
tldr tar                    # short examples (npm i -g tldr)
```

Press **Ctrl+R** and type a few letters to search your history. This one habit saves hours every month.

---

## A Real Workflow: Debugging a Slow Server

Let us combine several commands in a realistic scenario. Your API suddenly responds slowly.

```bash
ssh ubuntu@203.0.113.10
df -h                                   # is the disk full?
free -h                                 # out of memory?
top                                     # which process is heavy?
tail -n 100 /var/log/nginx/error.log    # recent errors
grep -c " 500 " /var/log/nginx/access.log
```

In five commands you went from "something is wrong" to a likely cause. That is the power of knowing the basics.

## Common Mistakes Beginners Make

1. **Running `rm -rf` without checking the path.** Preview with `ls` first.
2. **Using `chmod 777` to silence errors.** Fix ownership instead.
3. **Forgetting quotes around file names with spaces.** Use `"my file.txt"`.
4. **Overwriting files with `>`.** Prefer `>>` or double-check.
5. **Using `sudo` for everything.** It can create root-owned files that break your project later.
6. **Not reading error messages.** Linux errors are short but precise, so read them.

## How to Practice Without Fear

- Install **WSL2** on Windows or use a free Ubuntu VM.
- Create a throwaway folder and practice there.
- Try a Docker container: `docker run -it ubuntu bash` gives you a disposable Linux box.
- Pick one new command a day and use it in real work. By next month you will be fast.

If you are planning your learning path, the [frontend developer roadmap for 2026](/blog/frontend-developer-roadmap-2026-learn-in-this-order) and the [best programming languages for different careers](/blog/best-programming-languages-to-learn-for-different-careers) guides show where terminal skills fit in your journey.

## Quick Cheat Sheet

| Task | Command |
| --- | --- |
| Where am I? | `pwd` |
| List files | `ls -la` |
| Search text | `grep -rn "text" .` |
| Find files | `find . -name "*.js"` |
| Make executable | `chmod +x file.sh` |
| Running processes | `ps aux` |
| Stop a process | `kill PID` |
| Disk usage | `df -h` |
| Test an API | `curl URL` |
| Remote login | `ssh user@host` |

## Final Thoughts

You do not become good at Linux by reading, you become good by typing. Open a terminal today, run five commands from this list, and break something in a safe folder. Within a few weeks the blinking cursor will stop feeling scary and start feeling like a superpower.

Which command saved you the most time? Tell me, and I may cover it in a future deep dive. Happy hacking! 🐧
