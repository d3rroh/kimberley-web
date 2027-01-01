# Floating "stable" tag so rebuilds pick up nginx/Alpine security patches
FROM nginx:stable-alpine-slim

COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf

# Copy only the public site files; configs, backups and .git stay out of the image
WORKDIR /usr/share/nginx/html
RUN rm -rf ./*
COPY index.html styles.css script.js robots.txt sitemap.xml manifest.webmanifest cv.pdf \
     favicon.svg favicon-16.png favicon-32.png favicon-64.png og-image.png og-banner.svg ./
COPY assets ./assets
# Version the CSS and JS links by content, so the CDN and browsers never pair a
# new page with an old cached stylesheet or script
RUN v=$(cat styles.css script.js | md5sum | cut -c1-8) \
    && sed -i "s/\(href\|src\)=\"\(styles\.css\|script\.js\)\"/\1=\"\2?v=$v\"/g" index.html \
    && grep -q "styles.css?v=$v" index.html && grep -q "script.js?v=$v" index.html

EXPOSE 80
