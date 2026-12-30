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

        stage('Validate Docker Compose') {
            steps {
                echo 'Validation silencieuse de compose.yaml.'
                withCredentials([file(credentialsId: 'campusops-env-file', variable: 'ENV_FILE')]) {
                    bat 'docker compose --env-file "%ENV_FILE%" config -q'
                }
            }
        }

        stage('Diagnostic Docker') {
            steps {
                bat '''
                    @echo off

                    echo ===== UTILISATEUR JENKINS =====
                    whoami

                    echo ===== DOCKER PATH =====
                    where.exe docker

                    echo ===== DOCKER VERSION =====
                    docker version

                    echo ===== DOCKER COMPOSE =====
                    docker compose version

                    echo ===== DOCKER ENGINE =====
                    docker info

                    echo ===== FIN DIAGNOSTIC =====
                '''
            }
        }
    }
}