#!/usr/bin/env ruby
# encoding: UTF-8
# Builds the static pages from _build/pages/*.html into the site root.
#
# Each page file starts with a header comment:
#   <!-- title: Page title | desc: Meta description | nav: about -->
# Placeholders inside the page body:
#   {{icon:NAME}}  inline SVG icon from icons.rb
#   {{U}}          base URL for images hosted on pimacbd.com
#   {{include:X}}  contents of _build/partials/X.html (e.g. the shared product grid)
#
# Run from the site folder:  ruby _build/build.rb

Encoding.default_external = Encoding::UTF_8
Encoding.default_internal = Encoding::UTF_8

HERE = File.expand_path(__dir__)
ROOT = File.expand_path("..", HERE)
U = "https://pimacbd.com/wp-content/uploads"
PREVIEW = true # true = tell search engines not to index (for the GitHub preview). Set to false for the live site.
VER = Time.now.strftime("%Y%m%d%H%M") # cache-busting version for css/js

def svg(inner, fill = false)
  if fill
    %(<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">#{inner}</svg>)
  else
    %(<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">#{inner}</svg>)
  end
end

require File.join(HERE, "icons.rb")

NAV = [
  ["index", "Home", "index.html"],
  ["about", "About Us", "about.html"],
  ["solutions", "Solutions", "solutions.html"],
  ["machinery", "Machinery", "machinery.html"],
  ["raw-materials", "Raw Materials", "raw-materials.html"],
  ["partners", "Partners", "partners.html"],
]

SOCIAL = [
  ["linkedin", "LinkedIn", "https://www.linkedin.com/company/pimacbd"],
  ["facebook", "Facebook", "https://www.facebook.com/pimacbd"],
  ["youtube", "YouTube", "https://www.youtube.com/@Pimacbd"],
  ["x", "X (Twitter)", "https://twitter.com/pimacbd"],
]

def socials
  SOCIAL.map { |k, label, url| %(<a href="#{url}" target="_blank" rel="noopener" aria-label="#{label}">#{ICONS[k]}</a>) }.join
end

def header(active)
  links = NAV.map do |key, label, href|
    cur = key == active ? ' aria-current="page"' : ""
    %(<a href="#{href}"#{cur}>#{label}</a>)
  end.join("\n      ")
  <<~HTML
    <a class="skip" href="#main">Skip to content</a>
    <div class="topbar">
      <div class="container">
        <div class="topbar-contact">
          <a href="tel:+8801719848483">#{ICONS['phone']} +880 1719 848483</a>
          <a href="mailto:liakot@pimacbd.com">#{ICONS['mail']} liakot@pimacbd.com</a>
          <span class="hide-sm">#{ICONS['pin']} Mirpur DOHS, Dhaka</span>
        </div>
        <div class="socials">#{socials}</div>
      </div>
    </div>
    <header class="site-header">
      <div class="container">
        <a class="brand" href="index.html" aria-label="Pi MAC Associates — home">
          <img src="#{U}/2024/10/logo-3.png" alt="Pi MAC Associates" width="160" height="48">
        </a>
        <button class="nav-toggle" aria-controls="site-nav" aria-expanded="false" aria-label="Open menu">#{ICONS['menu']}</button>
        <nav class="nav" id="site-nav" aria-label="Main">
          #{links}
          <a class="btn btn-primary" href="contact.html#quote"#{active == "contact" ? ' aria-current="page"' : ""}>Get a Quote</a>
        </nav>
      </div>
    </header>
  HTML
end

def footer
  <<~HTML
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <a class="footer-logo" href="index.html"><img src="#{U}/2024/10/logo-3.png" alt="Pi MAC Associates" width="133" height="40"></a>
            <p>Indenting partner for industrial machinery and raw materials in Bangladesh — sourcing, engineering, installation and after-sales support under one roof.</p>
            <div class="socials">#{socials}</div>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><a href="about.html">About Us</a></li>
              <li><a href="about.html#organogram">Our Team</a></li>
              <li><a href="partners.html">Partners</a></li>
              <li><a href="contact.html">Contact</a></li>
            </ul>
          </div>
          <div>
            <h4>What We Supply</h4>
            <ul>
              <li><a href="machinery.html#process">Process Machinery</a></li>
              <li><a href="machinery.html#packaging">Packaging Machinery</a></li>
              <li><a href="raw-materials.html">Raw Materials</a></li>
              <li><a href="solutions.html">Solutions &amp; Support</a></li>
            </ul>
          </div>
          <div>
            <h4>Get in Touch</h4>
            <ul>
              <li>House 286 &amp; 288, Level 02, Road 04, Avenue 03, Mirpur DOHS, Dhaka-1216, Bangladesh</li>
              <li><a href="tel:+8801719848483">+880 1719 848483</a></li>
              <li><a href="tel:+8801324441345">+880 1324 441345</a></li>
              <li><a href="mailto:liakot@pimacbd.com">liakot@pimacbd.com</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© <span id="year">2026</span> Pi MAC Associates. All rights reserved.</span>
          <span>Commitment is our main capital. Quality is our main motto.</span>
        </div>
      </div>
    </footer>
  HTML
end

def page(title:, desc:, nav:, body:)
  <<~HTML
    <!DOCTYPE html>
    <html lang="en">
    <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>#{title}</title>
    <meta name="description" content="#{desc}">#{PREVIEW ? %(\n    <meta name="robots" content="noindex, nofollow">) : ""}
    <meta property="og:title" content="#{title}">
    <meta property="og:description" content="#{desc}">
    <meta property="og:image" content="#{U}/2024/10/logo-3.png">
    <link rel="icon" href="#{U}/2024/10/logo-3.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="css/style.css?v=#{VER}">
    <script>document.documentElement.classList.add("js")</script>
    </head>
    <body>
    #{header(nav)}
    <main id="main">
    #{body}
    </main>
    #{footer}
    <script src="js/main.js?v=#{VER}"></script>
    </body>
    </html>
  HTML
end

Dir[File.join(HERE, "pages", "*.html")].sort.each do |src|
  text = File.read(src)
  m = text.match(/\A<!--\s*(.*?)\s*-->\s*/m) or abort("missing header comment in #{src}")
  meta = m[1].split("|").map { |p| p.split(":", 2).map(&:strip) }.to_h
  body = text[m.end(0)..-1].strip
  body = body.gsub(/\{\{include:([\w-]+)\}\}/) { File.read(File.join(HERE, "partials", "#{$1}.html")).rstrip }
  body = body.gsub(/\{\{icon:([\w-]+)\}\}/) { ICONS.fetch($1) }.gsub("{{U}}", U)
  name = File.basename(src)
  html = page(title: meta["title"], desc: meta["desc"], nav: meta["nav"] || File.basename(src, ".html"), body: body)
  File.write(File.join(ROOT, name), html)
  puts "wrote #{name}"
end
