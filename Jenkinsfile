
pipeline {
    agent any

    environment {
        COMPOSE_ENV_FILES = credentials('fil-rouge-env')
        DOCKERHUB_USER = 'adama432'
        IMAGE_TAG = "${env.BUILD_NUMBER}"
    }

    options {
        timestamps()
    }

    stages {

        stage('1 - Recuperation du code') {
            steps {
                checkout scm
                echo 'Code source recupere depuis Git.'
            }
        }

        stage('2 - Preparation de la configuration') {
            steps {
                bat 'docker --version'
                bat 'docker compose version'
                bat 'docker compose config --quiet'
                echo 'Configuration Compose valide.'
            }
        }
        stage('3 - Verification de la structure') {
            steps {
                bat '''
                    if not exist backend (
                        echo ERREUR : dossier backend absent
                        exit /b 1
                    )
                    if not exist frontend (
                        echo ERREUR : dossier frontend absent
                        exit /b 1
                    )
                    if not exist database (
                        echo ERREUR : dossier database absent
                        exit /b 1
                    )
                    if not exist docs (
                        echo ERREUR : dossier docs absent
                        exit /b 1
                    )
                    echo Structure du projet valide.
                '''
            }
        }

        stage('4 - Installation Backend') {
            steps {
                dir('backend') {
                    bat '''
                        if not exist package.json (
                            echo ERREUR : package.json absent
                            exit /b 1
                        )
                        if exist package-lock.json (
                            call npm ci
                        ) else (
                            call npm install
                        )
                        if errorlevel 1 exit /b 1
                    '''
                }
            }
        }

        stage('5 - Tests Backend') {
            steps {
                dir('backend') {
                    bat 'npm run test --if-present'
                }
            }
        }

        stage('6 - Build Backend') {
            steps {
                dir('backend') {
                    bat 'npm run build --if-present'
                }
            }
        }

        stage('7 - Verification Frontend') {
            steps {
                bat '''
                    if not exist frontend\\index.html (
                        echo ERREUR : frontend\\index.html absent
                        exit /b 1
                    )
                    echo Frontend present.
                '''
            }
        }

        stage('8 - Verification Base de donnees') {
            steps {
                bat '''
                    if not exist database\\schema.sql (
                        echo ERREUR : schema.sql absent
                        exit /b 1
                    )
                    echo Schema SQL present.
                '''
            }
        }


        stage('9 - Construction des images Docker') {
            steps {
                bat 'docker compose build backend frontend'
                bat 'docker images'
            }
        }

        stage('10 - Deploy') {
            steps {
                bat 'docker compose up -d --wait --wait-timeout 120'
                bat 'docker compose ps'
            }
        }
        stage('11 - Smoke test') {
            steps {
                bat 'curl --fail --silent --show-error --retry 10 --retry-delay 3 --retry-all-errors http://localhost:8080/'
                bat 'curl --fail --silent --show-error --retry 10 --retry-delay 3 --retry-all-errors http://localhost:8080/api/health'
            }
        }
        stage(' 12 - Push Docker Hub') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-creds',
                        usernameVariable: 'DH_USER',
                        passwordVariable: 'DH_TOKEN')]) {
                    bat '@echo %DH_TOKEN%| docker login -u "%DH_USER%" --password-stdin'
                    bat 'docker compose push backend frontend'
                }
            }
        }
    }

    post {
        success {
            echo 'PIPELINE REUSSI : projet et conteneurs verifies.'
        }

        failure {
            echo 'PIPELINE ECHOUE : consulter les logs.'
        }

        always {
            echo 'Execution du pipeline terminee.'
        }
    }
}
