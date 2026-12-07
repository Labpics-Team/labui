FROM caddy:2.11.9-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0

ARG SOURCE_REVISION
LABEL org.opencontainers.image.source="https://github.com/Labpics-Team/labui" \
      org.opencontainers.image.title="Lab UI component catalog" \
      org.opencontainers.image.revision="$SOURCE_REVISION"

COPY Caddyfile /etc/caddy/Caddyfile
COPY dist/ /srv/
RUN printf '%s' "$SOURCE_REVISION" | grep -Eq '^[0-9a-f]{40}$' \
    && test -s /srv/components.html \
    && printf '{"revision":"%s"}\n' "$SOURCE_REVISION" > /srv/version.json

USER 65532:65532
EXPOSE 8080
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
