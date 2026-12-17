
pipeline {
    agent any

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

        stage('2 - Verification de la structure') {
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

        stage('3 - Installation Backend') {
            steps {
                dir('backend') {
                    bat '''
                        if not exist package.json (
                            echo ERREUR : package.json absent du backend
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

        stage('4 - Tests Backend') {
            steps {
                dir('backend') {
                    bat '''
                        node -e "const p=require('./package.json'); process.exit(p.scripts && p.scripts.test ? 0 : 1)"

                        if errorlevel 1 (
                            echo Aucun script de test defini. Etape ignoree.
                        ) else (
                            call npm test
                            if errorlevel 1 exit /b 1
                        )
                    '''
                }
            }
        }

        stage('5 - Build Backend') {
            steps {
                dir('backend') {
                    bat '''
                        node -e "const p=require('./package.json'); process.exit(p.scripts && p.scripts.build ? 0 : 1)"

                        if errorlevel 1 (
                            echo Aucun script build defini. Etape ignoree.
                        ) else (
                            call npm run build
                            if errorlevel 1 exit /b 1
                        )
                    '''
                }
            }
        }

        stage('6 - Verification Frontend') {
            steps {
                bat '''
                    if not exist frontend\\index.html (
                        echo ERREUR : frontend\\index.html absent
                        exit /b 1
                    )

                    echo Fichier principal du frontend present.
                '''
            }
        }

        stage('7 - Verification Base de donnees') {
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
    }

    post {
        success {
            echo 'PIPELINE REUSSI : verification du projet terminee.'
        }

        failure {
            echo 'PIPELINE ECHOUE : consulter les logs pour identifier le probleme.'
        }

        always {
            echo 'Execution du pipeline terminee.'
        }
    }
}
