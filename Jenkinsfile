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

        stage('Build Docker Images') {
            steps {
                echo 'Construction des images Docker backend et frontend.'
                bat '''
                    @echo off

                    docker build -t campusops/campusops-backend:v1 campusops-backend
                    if errorlevel 1 exit /b 1

                    docker build -t campusops/campusops-frontend:v1 campusops-frontend
                    if errorlevel 1 exit /b 1

                    docker image inspect campusops/campusops-backend:v1 >nul 2>&1
                    if errorlevel 1 exit /b 1

                    docker image inspect campusops/campusops-frontend:v1 >nul 2>&1
                    if errorlevel 1 exit /b 1

                    echo Les deux images Docker ont ete construites et verifiees.
                '''
            }
        }

        stage('Push Docker Hub') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-credentials',
                    usernameVariable: 'DOCKERHUB_USERNAME',
                    passwordVariable: 'DOCKERHUB_TOKEN'
                )]) {
                    bat '''
                        @echo off

                        echo Connexion a Docker Hub...
                        powershell.exe -NoLogo -NoProfile -NonInteractive -Command "$token = $env:DOCKERHUB_TOKEN; $bytes = [System.Text.Encoding]::UTF8.GetBytes($token + [Environment]::NewLine); $stdout = [Console]::OpenStandardOutput(); $stdout.Write($bytes, 0, $bytes.Length)" | docker login --username "%DOCKERHUB_USERNAME%" --password-stdin
                        if errorlevel 1 goto :push_failed

                        echo Publication de l'image backend...
                        docker push campusops/campusops-backend:v1
                        if errorlevel 1 goto :push_failed

                        echo Publication de l'image frontend...
                        docker push campusops/campusops-frontend:v1
                        if errorlevel 1 goto :push_failed

                        echo Deconnexion de Docker Hub...
                        docker logout
                        if errorlevel 1 exit /b 1
                        exit /b 0

                        :push_failed
                        docker logout >nul 2>&1
                        exit /b 1
                    '''
                }
            }
        }
    }
}