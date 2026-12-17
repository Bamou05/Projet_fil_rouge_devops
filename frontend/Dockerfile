# 1. Image de base : Nginx sur Alpine (branche "stable")
FROM nginx:stable-alpine

# 2. On remplace la configuration par défaut par la nôtre
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 3. On copie uniquement les fichiers du site
COPY index.html register.html profile.html /usr/share/nginx/html/
COPY css/ /usr/share/nginx/html/css/
COPY js/ /usr/share/nginx/html/js/

# 4. Documentation du port utilisé
EXPOSE 80