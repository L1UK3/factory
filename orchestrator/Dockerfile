FROM docker:cli AS dockercli
FROM node:22-bookworm
COPY --from=dockercli /usr/local/bin/docker /usr/local/bin/docker
RUN apt-get update && apt-get install -y git curl \
 && curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg -o /usr/share/keyrings/gh.gpg \
 && echo "deb [signed-by=/usr/share/keyrings/gh.gpg] https://cli.github.com/packages stable main" > /etc/apt/sources.list.d/gh.list \
 && apt-get update && apt-get install -y gh && rm -rf /var/lib/apt/lists/*
WORKDIR /opt/factory
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY factory.mts rules.mts ./
CMD ["npx", "tsx", "factory.mts"]
