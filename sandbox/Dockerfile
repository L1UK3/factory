FROM node:22-bookworm
RUN apt-get update && apt-get install -y git curl jq openssh-server python3 python3-venv python3-pip \
 && curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg -o /usr/share/keyrings/gh.gpg \
 && echo "deb [signed-by=/usr/share/keyrings/gh.gpg] https://cli.github.com/packages stable main" > /etc/apt/sources.list.d/gh.list \
 && apt-get update && apt-get install -y gh && rm -rf /var/lib/apt/lists/*
RUN npx --yes playwright@1.65.1 install-deps chromium

ARG AGENT_UID=1000
ARG AGENT_GID=1000
ARG GIT_NAME=dev
ARG GIT_EMAIL=dev@localhost
RUN groupmod -o -g $AGENT_GID node \
 && usermod -o -u $AGENT_UID -g $AGENT_GID -d /home/agent -m -l agent -s /bin/bash node \
 && usermod -p '*' agent
COPY --chmod=755 sshd-stdio /usr/local/bin/sshd-stdio
COPY --chmod=644 authorized_keys /etc/ssh/factory_authorized_keys
COPY --chmod=755 commit-msg /etc/git-hooks/commit-msg
# Commit rules and no Claude attribution, for every agent (managed config survives the control volume)
COPY --chmod=644 claude/CLAUDE.md claude/managed-settings.json /etc/claude-code/
# COPY --chmod also applies to the folder it creates; give it the execute bit so agents can read it
RUN chmod 755 /etc/claude-code
USER ${AGENT_UID}:${AGENT_GID}
RUN mkdir -p /home/agent/.ssh-server /home/agent/.claude /home/agent/workspace \
 && ssh-keygen -q -t ed25519 -N '' -f /home/agent/.ssh-server/host_key \
 && git config --global user.name "$GIT_NAME" && git config --global user.email "$GIT_EMAIL" \
 && git config --global core.hooksPath /etc/git-hooks \
 && git config --global credential.https://github.com.helper '!gh auth git-credential'
RUN curl -fsSL https://claude.ai/install.sh | bash -s 2.1.332
RUN npx --yes playwright@1.65.1 install chromium
ENV CLAUDE_CONFIG_DIR=/home/agent/.claude
ENV PATH="/home/agent/.local/bin:$PATH"
WORKDIR /home/agent
ENTRYPOINT ["sleep", "infinity"]
