<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:atom="http://www.w3.org/2005/Atom">
<xsl:output method="html" encoding="UTF-8" indent="yes"/>
<xsl:template match="/">
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title><xsl:value-of select="/rss/channel/title"/> · RSS Feed</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#FAF8F4;color:#1A1612}
header{background:linear-gradient(135deg,#2A0A4A,#C2410C);color:#fff;padding:56px 24px;text-align:center}
header h1{margin:0 0 10px;font-size:clamp(1.6rem,4vw,2.4rem)}
header p{margin:0 auto;max-width:640px;opacity:.85;line-height:1.6}
.box{max-width:720px;margin:28px auto 0;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);border-radius:14px;padding:16px 18px;text-align:left;font-size:.9rem}
.box code{display:block;margin-top:6px;word-break:break-all;background:rgba(0,0,0,.25);padding:8px 10px;border-radius:8px}
.btns{margin-top:18px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.btns a{background:#fff;color:#1A1612;text-decoration:none;font-weight:600;padding:10px 20px;border-radius:999px;font-size:.9rem}
.btns a.o{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.5)}
main{max-width:720px;margin:0 auto;padding:32px 20px 64px}
article{background:#fff;border:1px solid #E8E0D5;border-radius:16px;padding:20px 22px;margin-bottom:16px;transition:transform .2s,box-shadow .2s}
article:hover{transform:translateY(-3px);box-shadow:0 12px 32px rgba(26,22,18,.1)}
article a{color:#1A1612;text-decoration:none;font-weight:700;font-size:1.1rem;line-height:1.4}
article a:hover{color:#E60023}
time{display:block;margin:6px 0;font-size:.75rem;color:#8C7E74;text-transform:uppercase;letter-spacing:.08em}
article p{margin:6px 0 0;color:#5D534E;line-height:1.65;font-size:.93rem}
</style>
</head>
<body>
<header>
<h1><xsl:value-of select="/rss/channel/title"/></h1>
<p><xsl:value-of select="/rss/channel/description"/></p>
<div class="box">This is an RSS feed. Copy the URL below into your feed reader (Feedly, Inoreader, NetNewsWire...) to get every new guide automatically.
<code>https://www.veereshbashetti.com/rss.xml</code></div>
<div class="btns">
<a href="https://feedly.com/i/subscription/feed%2Fhttps%3A%2F%2Fwww.veereshbashetti.com%2Frss.xml">Follow on Feedly</a>
<a class="o" href="https://www.veereshbashetti.com/blog">Browse the blog</a>
</div>
</header>
<main>
<xsl:for-each select="/rss/channel/item">
<article>
<a href="{link}"><xsl:value-of select="title"/></a>
<time><xsl:value-of select="substring(pubDate,1,16)"/></time>
<p><xsl:value-of select="description"/></p>
</article>
</xsl:for-each>
</main>
</body>
</html>
</xsl:template>
</xsl:stylesheet>
