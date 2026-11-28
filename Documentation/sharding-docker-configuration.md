# Implementation roadmap: Playwright sharding → GitHub Actions → Docker

- Phase 1 – GitHub Actions sharding
Introduce a matrix strategy, initially with four shards. Execute each shard on an independent GitHub-hosted runner. Collect and merge reports.

- Phase 2 – Docker + sharding
Containerize the framework, install the required Playwright browsers in the image, and execute shards in separate containers. Compare this with GitHub-hosted runners.

- Phase 3 – Performance optimization
Tune shard count, worker count, browser installation, resource utilization and reporting overhead.

# Phase 1 – Implement sharding in Playwright locally :
Step 1. Understand the sharding command

Playwright provides a built-in CLI argument:
npx playwright test --shard=1/4
npx playwright test --shard=2/4
npx playwright test --shard=3/4
npx playwright test --shard=4/4

Step 2. Verify fullyParallel configuration :
fullyParallel: true,

Remember:
- Sharding provides parallelism across independent machines.
- Workers provide parallelism within each machine.

Step 3: Modify worker configuration
For the initial implementation, I recommend:
workers: Number(
    process.env.WORKERS ?? (process.env.CI ? 1 : 3)
),

![alt text](image.png)

Step 4. Update the reporter configuration
Why Blob Reporter?

Blob Reporter generates a ZIP report containing test results and attachments.

Each shard produces its own ZIP file, which can subsequently be merged into one consolidated Playwright HTML report/allure.

Step 5. Execute shards locally
Now execute the following commands individually.
npx playwright test --shard=1/4
npx playwright test --shard=2/4
npx playwright test --shard=3/4
npx playwright test --shard=4/4

For now, execute them sequentially to validate that:
- Each shard executes successfully.
- Tests are distributed across shards.
- No tests are unintentionally missing.
- Blob reports are generated.
- Allure results are generated.
After that, you can execute the commands simultaneously in separate terminals to test local parallel execution.

Step 6. Merge reports locally
Once all four shards finish, execute:
npx playwright merge-reports --reporter html ./blob-report

# Phase 2 – Implement sharding in GitHub Actions
This is where the real performance improvement comes in.

Instead of running all tests on one GitHub Actions runner, we will use a matrix strategy to create four independent jobs.

# Step 1. Understand the architecture
![alt text](image-1.png)

# Step 2. Modify your existing GitHub Actions workflow
Your existing workflow has a single test job.
We will replace that job with a matrix-based playwright-tests job and add a separate merge-reports job.
The following is the implementation I recommend for your existing workflow.

/* 
// configuration starts from here

name: Run Playwright Tests

on:
  schedule:
    - cron: "20 0 * * *"
      timezone: "Asia/Kolkata"

  workflow_dispatch:
    inputs:
      environment:
        description: "Select environment"
        required: true
        type: choice
        options:
          - QA
          - UAT
          - PROD

permissions:
  contents: read

concurrency:
  group: playwright-${{ github.workflow }}-${{ github.event_name == 'schedule' && 'prod' || inputs.environment }}
  cancel-in-progress: false

jobs:

  playwright-tests:

    name: Playwright Shard ${{ matrix.shardIndex }}

    timeout-minutes: 60

    runs-on: ubuntu-latest

    strategy:
      fail-fast: false
      matrix:
        shardIndex: [1, 2, 3, 4]
        shardTotal: [4]

    environment:
      name: ${{ github.event_name == 'schedule' && 'PROD' || inputs.environment }}

    env:
      TEST_ENV: ${{ github.event_name == 'schedule' && 'prod' || (inputs.environment == 'QA' && 'qa' || inputs.environment == 'UAT' && 'uat' || 'prod') }}

    steps:

      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version-file: package.json
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright Chromium
        run: npx playwright install --with-deps chromium

      - name: Validate environment configuration
        env:
          BASE_URL: ${{ vars.BASE_URL }}
          APP_USERNAME: ${{ secrets.APP_USERNAME }}
          APP_PASSWORD: ${{ secrets.APP_PASSWORD }}
        run: |
          test -n "$BASE_URL" || exit 1
          test -n "$APP_USERNAME" || exit 1
          test -n "$APP_PASSWORD" || exit 1
          echo "Environment configuration validated."

      - name: Run Playwright Shard
        env:
          BASE_URL: ${{ vars.BASE_URL }}
          APP_USERNAME: ${{ secrets.APP_USERNAME }}
          APP_PASSWORD: ${{ secrets.APP_PASSWORD }}
        run: |
          echo "Environment: $TEST_ENV"
          echo "Shard: ${{ matrix.shardIndex }}/${{ matrix.shardTotal }}"

          npx playwright test \
            --shard=${{ matrix.shardIndex }}/${{ matrix.shardTotal }}

      - name: Upload Blob Report
        if: always()
        uses: actions/upload-artifact@v5
        with:
          name: blob-report-${{ matrix.shardIndex }}
          path: blob-report/
          retention-days: 1
          if-no-files-found: warn

      - name: Upload Allure Results
        if: always()
        uses: actions/upload-artifact@v5
        with:
          name: allure-results-${{ matrix.shardIndex }}
          path: allure-results/
          retention-days: 1
          if-no-files-found: warn

      - name: Upload JUnit Results
        if: always()
        uses: actions/upload-artifact@v5
        with:
          name: junit-results-${{ matrix.shardIndex }}
          path: test-results/
          retention-days: 7
          if-no-files-found: warn


  merge-reports:

    name: Merge Test Reports

    if: ${{ !cancelled() }}

    needs: playwright-tests

    runs-on: ubuntu-latest

    steps:

      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version-file: package.json
          cache: npm

      - name: Install dependencies
        run: npm ci

      # Download Playwright Blob Reports

      - name: Download Blob Reports
        uses: actions/download-artifact@v5
        with:
          path: all-blob-reports
          pattern: blob-report-*
          merge-multiple: true

      # Merge Playwright reports

      - name: Merge Playwright Reports
        run: |
          npx playwright merge-reports \
            --reporter html ./all-blob-reports

      - name: Upload Consolidated Playwright Report
        if: always()
        uses: actions/upload-artifact@v5
        with:
          name: playwright-html-report
          path: playwright-report/
          retention-days: 14
          if-no-files-found: warn

      # Download Allure results

      - name: Download Allure Results
        uses: actions/download-artifact@v5
        with:
          path: allure-results
          pattern: allure-results-*
          merge-multiple: true

      # Generate consolidated Allure report

      - name: Generate Allure Report
        run: npm run allure:generate

      - name: Upload Consolidated Allure Report
        if: always()
        uses: actions/upload-artifact@v5
        with:
          name: allure-html-report
          path: allure-report/
          retention-days: 14
          if-no-files-found: warn

// configuration ends here
*/

This follows Playwright's recommended matrix-sharding and Blob Reporter merging approach.

# Step 3. Understand the important parts of the workflow
There are four important concepts here.

A. Matrix strategy
strategy:
  fail-fast: false
  matrix:
    shardIndex: [1, 2, 3, 4]
    shardTotal: [4]

GitHub Actions creates four independent jobs.

fail-fast: false ensures that if one shard fails, the remaining shards are still allowed to complete.

B. Shard execution
npx playwright test --shard=2/4


Each runner receives its own shard index.

C. Artifact upload
name: blob-report-${{ matrix.shardIndex }}


This is important because each runner has an isolated filesystem.

For example:
blob-report-1
blob-report-2
blob-report-3
blob-report-4


We upload each report separately to GitHub Actions Artifacts.

D. Report merging

The merge job has:
needs: playwright-tests

This ensures that the merge job waits for all matrix jobs to finish.

It downloads the individual reports and combines them into a single report.

Step 4. Important considerations before running the pipeline
1. Test independence

Your tests should not depend on the execution order of other tests.

For example:
- Test A creates a user.
- Test B uses the same user.
- Test C deletes that user.
These tests may behave differently when distributed across shards.

Prefer independent test data and setup.

2. Shared test accounts

If all four runners use the same application account, concurrent operations may interfere with one another.

Where possible, use separate test accounts or isolated test data.

3. Global setup

Your existing global-setup.ts runs once for each Playwright invocation, meaning it will execute four times.

I inspected the current implementation: it primarily prints runtime diagnostics, so it is safe for this initial sharding implementation. If you later introduce database seeding or application setup, make sure those operations are idempotent or appropriately isolated. 
GitHub


4. Downloads and generated files

Your repository contains a downloads directory.

If multiple tests download files using identical filenames into the same shared directory, collisions can occur.

Prefer Playwright's test-specific output paths:
const filePath = testInfo.outputPath('downloaded-file.pdf');

This gives each test an isolated location.

5. Don't increase workers blindly

Start with:
- Four shards.
- One worker per shard.
- Two retries on CI.
After a few successful executions, compare one versus two workers per runner.

# Phase 3 – Implement Docker + Playwright sharding

First, understand the difference:
----------------------------------------------------------------------------------------------------------------------------------
GitHub Actions sharding	                           |     Docker sharding
----------------------------------------------------------------------------------------------------------------------------------
Distributes tests across independent runners.	   |     Runs tests in isolated containers.
----------------------------------------------------------------------------------------------------------------------------------
Each runner has its own environment.	           |     Containers provide consistent execution environments.
----------------------------------------------------------------------------------------------------------------------------------
Requires runner setup and browser installation.	   |     Browser dependencies can be baked into an image.
----------------------------------------------------------------------------------------------------------------------------------
Scales across machines.	                           |    Can run multiple containers on one machine or across machines.
----------------------------------------------------------------------------------------------------------------------------------

# Important: Docker does not automatically make tests faster. Multiple containers on one machine share its CPU and memory. To scale execution across machines, we still need distributed runners, such as GitHub Actions matrix jobs.

Step 1. Create a Dockerfile
At your project root, create:

- We'll use Node.js 24 because your package.json specifies Node 24 compatibility.
// docker file configuration
/* 

FROM node:24-bookworm

WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install project dependencies
RUN npm ci

# Install Chromium and its system dependencies
RUN npx playwright install --with-deps chromium

# Copy framework source
COPY . .

ENV CI=true

CMD ["npx", "playwright", "test"]

*/

Why this approach?
1. We use Node 24, matching your framework's engine requirement.
2. We install dependencies during image creation.
3. We install Chromium and its dependencies during image creation.
4. We copy the framework into the image.
5. We can reuse the same image for all four shards.

The important performance advantage is that browser installation happens when the image is built, rather than every time an individual test container starts.

The browser version is installed using the Playwright version resolved by your package-lock.json, avoiding a separately hardcoded browser version.

Step 2. Create .dockerignore
At the root level, create:
.dockerignore

Add:

/*

node_modules
.git
.github
.vscode

env-files

allure-results
allure-report
html-reports
blob-report
playwright-report
test-results

downloads
artifacts

*.log

*/

Why exclude env-files?

Your environment files may contain credentials. We should never bake these into the Docker image.

I checked your env.config.ts: it already supports externally provided environment variables when the local environment file is unavailable. That makes this approach compatible with your existing configuration.

Step 3. Build the Docker image
Run this command from your project root:
docker build -t playwright-framework:local .


Docker will:
- Pull the Node 24 base image.
- Install npm dependencies.
- Install Chromium and its dependencies.
- Copy your framework.
- Create the Docker image.
Verify the image:
docker images


You should see:
playwright-framework   local

Step 4. Execute one shard inside Docker
Before launching four containers, validate one container.
docker run --rm \
  --env-file env-files/.env.qa \
  -e CI=true \
  -e TEST_ENV=qa \
  playwright-framework:local \
  npx playwright test --shard=1/4


This command:
1. Creates a container from your Docker image.
2. Injects the QA environment variables.
3. Executes the first shard.
4. Removes the container after execution.
Notice that we are not installing browsers inside the container. They are already included in the image.

Step 5. Execute all four shards using Docker
Once one shard works, we can execute four containers concurrently.

Create a file: run-shards.sh

Implementation:
/* 
// code starts from here
#!/usr/bin/env bash

set -euo pipefail

SHARD_TOTAL=4
pids=()

for shard in $(seq 1 $SHARD_TOTAL); do

    echo "Starting shard $shard/$SHARD_TOTAL"

    mkdir -p "artifacts/shard-$shard/blob-report"
    mkdir -p "artifacts/shard-$shard/allure-results"
    mkdir -p "artifacts/shard-$shard/test-results"

    docker run --rm \
      --name "pw-shard-$shard" \
      --env-file env-files/.env.qa \
      -e CI=true \
      -e TEST_ENV=qa \
      -v "$PWD/artifacts/shard-$shard/blob-report:/app/blob-report" \
      -v "$PWD/artifacts/shard-$shard/allure-results:/app/allure-results" \
      -v "$PWD/artifacts/shard-$shard/test-results:/app/test-results" \
      playwright-framework:local \
      npx playwright test --shard="$shard/$SHARD_TOTAL" &

    pids+=("$!")

done

# Wait for all containers to finish
status=0

for pid in "${pids[@]}"; do
    if ! wait "$pid"; then
        status=1
    fi
done

echo "All shards completed."

exit "$status"

// code ends here
*/

Execute:
bash run-shards.sh

Expected execution:

![alt text](image-2.png)

Step 6. Merge Docker-generated reports
Once all containers have completed:

Merge Playwright reports:
mkdir -p all-blob-reports

cp artifacts/shard-*/blob-report/*.zip all-blob-reports/

npx playwright merge-reports \
  --reporter html ./all-blob-reports


Merge Allure results:
mkdir -p merged-allure-results

cp artifacts/shard-*/allure-results/* merged-allure-results/

npx allure generate merged-allure-results -o allure-report


You now have consolidated reports from all four Docker containers.

Phase 4 – Final architecture: GitHub Actions + Docker + Sharding

![alt text](image-3.png)

The ideal CI implementation is:
1. Build the Docker image once.
2. Push it to GitHub Container Registry.
3. Start four GitHub Actions matrix jobs.
4. Each job pulls the same prebuilt image.
5. Each job executes its assigned shard.
6. Collect reports from all runners.
7. Generate consolidated reports.
This avoids installing browsers independently on every runner.

6. One important Docker optimization
I recommend adding two Docker options to the docker run commands in run-shards.sh:
docker run --rm --init --ipc=host \


- --init: Helps manage browser processes and avoid zombie processes.
- --ipc=host: Provides Chromium with sufficient shared memory and helps prevent browser crashes.
These are among Playwright's recommended Docker settings. 
Useful official references:
- Playwright – Test Sharding - https://playwright.dev/docs/test-reporters?utm_source=chatgpt.com
- Playwright – Reporters and Blob Reports - https://playwright.dev/docs/test-reporters?utm_source=chatgpt.com
- Playwright – Docker - https://playwright.dev/docs/docker?utm_source=chatgpt.com
- Playwright – Continuous Integration - https://playwright.dev/docs/ci?utm_source=chatgpt.com

# one thing is quite intriguing to me is that, how docker helps here with sharding or faster execution of test-cases, I am not able to relate it perfectly. (keep the answer short and crisp)

1. What does sharding do?
Sharding distributes your test suite across multiple independent execution environments.

For example, 1,200 tests: 1,200 test cases

Shard 1
300
Test cases

Shard 2
300
Test cases

Shard 3
300
Test cases

Shard 4
300
Test cases

Four runners execute these shards simultaneously instead of one runner executing all 1,200 tests.

2. What does Docker contribute?
Docker provides a consistent, isolated execution environment.

Imagine each runner needs:
- Node.js 24
- Playwright dependencies
- Chromium browser
- Your automation framework
- Required system libraries
Without Docker, each runner needs to set up these dependencies.

With Docker, you create an image containing everything required and run that image in multiple containers.

Prebuilt Docker image [Node.js + Playwright + Chromium + Framework]

Container 1:
Shard 1/4

Container 2:
Shard 2/4

Container 3:
Shard 3/4

Container 4:
Shard 4/4


Same environment, independent test execution.

3. How do they work together?
Technology	                Responsibility
----------------------------------------------------------------------------
Playwright Sharding	        Divides test cases into groups.
----------------------------------------------------------------------------
GitHub Actions Matrix	    Creates parallel execution jobs.
----------------------------------------------------------------------------
Docker	Provides            consistent, preconfigured environments.
----------------------------------------------------------------------------
Docker Containers	        Execute individual shards in isolation.
----------------------------------------------------------------------------








