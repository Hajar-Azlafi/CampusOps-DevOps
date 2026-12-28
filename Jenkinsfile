pipeline {
    agent any

    options {
        // Checkout is performed explicitly in its own stage.
        skipDefaultCheckout(true)
    }

    tools {
        // Configure these names under Manage Jenkins > Tools.
        jdk 'Java21'
        nodejs 'NodeJS22'
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Checkout du code source depuis la revision configuree dans Jenkins.'
                checkout scm
            }
        }

        stage('Tests backend') {
            steps {
                dir('campusops-backend') {
                    echo 'Execution des tests backend avec le Maven Wrapper Windows.'
                    bat 'call mvnw.cmd -B -ntp test'
                }
            }
            post {
                always {
                    echo 'Publication des rapports de tests JUnit backend.'
                    junit 'campusops-backend/target/surefire-reports/TEST-*.xml'
                }
            }
        }
        stage('Diagnostic Node et npm') {
            steps {
                bat '''
                    echo ===== USER =====
                    whoami

                    echo ===== NODE =====
                    where.exe node
                    node --version

                    echo ===== NPM =====
                    where.exe npm
                    npm.cmd --version

                    echo ===== ENVIRONMENT =====
                    echo USERNAME=%USERNAME%
                    echo USERPROFILE=%USERPROFILE%
                    echo APPDATA=%APPDATA%

                    echo ===== NPM CACHE =====
                    npm.cmd config get cache
                '''
            }
        }

        stage('Installation frontend') {
            steps {
                dir('campusops-frontend') {
                    echo 'Installation des dependances frontend avec npm ci.'
                    bat 'npm ci'
                }
            }
        }

        stage('Lint frontend') {
            steps {
                dir('campusops-frontend') {
                    echo 'Verification ESLint du frontend.'
                    bat 'npm run lint'
                }
            }
        }

        stage('Build frontend') {
            steps {
                dir('campusops-frontend') {
                    echo 'Compilation de production du frontend.'
                    bat 'npm run build'
                }
            }
        }
    }
}