def corePath = './core'
def uiKitPath = './core/packages'
def iconPath = './icon'
def iconStylesPath = './icon/styles'
// --prefer-offline reuses the agent's npm cache, --no-audit/--no-fund cut
// pointless network round-trips on every build
def npmFlags = '--legacy-peer-deps --prefer-offline --no-audit --no-fund'

pipeline {
  agent any
  tools {
    nodejs 'NodeJS 24.14.1'
  }

  environment {
    PROJECT_NAME = 'UI Kit'
    OWNER_NAME = 'Denis Bykov'
  }
  options { timeout(time: 60, unit: 'MINUTES') }

  stages {
    stage('Install') {
      steps {
        ansiColor('xterm') {
          dir("${uiKitPath}") {
            sh "npm i ${npmFlags}"
          }
          dir("${corePath}") {
            sh "npm ci ${npmFlags}"
          }
        }
      }
    }

    stage('Unit tests') {
      steps {
        ansiColor('xterm') {
          dir("${corePath}") {
            // strict: true across the whole workspace (IMPROVEMENT_PLAN.md 4.3)
            sh 'npm run type-check'
            sh 'npm test'
          }
        }
      }
    }

    stage('Build packages') {
      // one stage instead of ~30 sequential per-component copies: build.sh
      // already builds every package in order, and the publish stage needs
      // the freshly built dist anyway
      steps {
        ansiColor('xterm') {
          dir("${corePath}") {
            sh 'npm run build-packages'
          }
          dir("${iconPath}") {
            sh "npm ci ${npmFlags}"
            sh 'npm run build'
          }
          // no install here on purpose: styles has no deps of its own
          // and builds with the icon toolchain via module resolution;
          // a local node_modules with a second rollup breaks the build
          dir("${iconStylesPath}") {
            sh 'npm run build'
          }
        }
      }
    }

    stage('E2E tests (Cypress)') {
      steps {
        ansiColor('xterm') {
          dir("${corePath}") {
            sh '''
              set -e
              npm run build-storybook
              # Each concurrent build must test its own catalog.
              STORYBOOK_PORT=$(node -e "const s=require('net').createServer().listen(0,()=>{console.log(s.address().port);s.close()})")
              STORYBOOK_URL="http://127.0.0.1:$STORYBOOK_PORT"
              STORYBOOK_LOG=$(mktemp)
              ./node_modules/.bin/vite preview --outDir "$PWD/storybook-static" --host 127.0.0.1 --port "$STORYBOOK_PORT" --strictPort > "$STORYBOOK_LOG" 2>&1 &
              STORYBOOK_PID=$!

              cleanup() {
                kill "$STORYBOOK_PID" 2>/dev/null || true
                wait "$STORYBOOK_PID" 2>/dev/null || true
                rm -f "$STORYBOOK_LOG"
              }
              trap cleanup EXIT

              i=0
              until curl -sf "$STORYBOOK_URL/index.json" >/dev/null; do
                i=$((i + 1))
                if [ "$i" -ge 60 ] || ! kill -0 "$STORYBOOK_PID" 2>/dev/null; then
                  echo "Storybook did not start on $STORYBOOK_URL"
                  cat "$STORYBOOK_LOG" || true
                  exit 1
                fi
                sleep 2
              done

              CYPRESS_BASE_URL="$STORYBOOK_URL" npm run cypress:run:storybook -- --browser chromium --headless
            '''
          }
        }
      }
    }

    stage('Publish') {
      when { not { branch 'feature/265-storybook' } }
      steps {
        ansiColor('xterm') {
          script {
            def isPublish = false
            try {
              // do not hold the executor forever waiting for a human
              timeout(time: 15, unit: 'MINUTES') {
                def answer = input(
                  message: 'Publish @dbykov-ui-kit/core and @dbykov-ui-kit/icon to npm?',
                  ok: 'Yes',
                  parameters: [
                    string(name: 'IS_PUBLISH', defaultValue: 'No', description: 'Type Yes to publish')
                  ]
                )
                isPublish = answer?.toLowerCase() == 'yes'
              }
            } catch (err) {
              echo 'Publish skipped (no confirmation within 15 minutes)'
            }
            if (isPublish) {
              withCredentials([string(credentialsId: 'NPM_TOKEN', variable: 'NPM_TOKEN')]) {
                dir("${uiKitPath}") {
                  sh 'npm -v && node -v'
                  writeFile file: '.npmrc', text: "//registry.npmjs.org/:_authToken=${NPM_TOKEN}"
                  sh 'npm whoami'
                  // idempotent: a version that is already in the registry is
                  // skipped instead of failing the stage
                  sh '''
                    VERSION=$(node -p "require('./package.json').version")
                    if npm view "@dbykov-ui-kit/core@$VERSION" version >/dev/null 2>&1; then
                      echo "core@$VERSION already published, skipping"
                    else
                      npm publish --access public
                    fi
                  '''
                  // a stale token file here later shadows the developer's
                  // own auth and breaks manual publishes with a 404
                  sh 'rm -f .npmrc'
                }
                // icon dist is already built by the Build packages stage
                dir("${iconPath}") {
                  writeFile file: '.npmrc', text: "//registry.npmjs.org/:_authToken=${NPM_TOKEN}"
                  sh '''
                    VERSION=$(node -p "require('./package.json').version")
                    if npm view "@dbykov-ui-kit/icon@$VERSION" version >/dev/null 2>&1; then
                      echo "icon@$VERSION already published, skipping"
                    else
                      npm publish --access public
                    fi
                  '''
                  sh 'rm -f .npmrc'
                }
              }
            }
          }
        }
      }
    }
  }
}
