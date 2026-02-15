FROM nginx:alpine
COPY site/ /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/nginx.conf
# Railway sets PORT env var — substitute it into nginx config at runtime
CMD sh -c "sed -i 's/PORT_PLACEHOLDER/'\"$PORT\"'/' /etc/nginx/nginx.conf && nginx -g 'daemon off;'"
