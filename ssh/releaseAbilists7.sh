#!/bin/sh
# This is the shell script to release for something.
APP_NAME=tomcat
TOMCAT_PATH="/etc/init.d/"
APP_PATH="/usr/local/tomcat/webapps/"
APP_PATH_ROOT="${APP_PATH}ROOT"

APP_PATH_TO_WAR="${APP_PATH}ROOT.war"
APP_PATH_FROM_WAR="/home/njoonk/git/abilists_client/build/libs/ROOT.war"

USER_ID=njoonk

M_VERSION="2.0.0.1"

build_fuc () { 
    set -e
    case "$1" in
    develop|staging|product) ;;
    *)
        echo "Usage: $0 {all|build|start|stop} {develop|staging|product}"
        exit 1
    ;;
    esac
    # Client packages every jar in libs. Remove old copies before the new buildJar files are copied.
    rm -f ~/git/abilists_client/libs/base_bean-*.jar
    rm -f ~/git/abilists_client/libs/base_core-*.jar
    rm -f ~/git/abilists_client/libs/abilists_bean-*.jar
    rm -f ~/git/abilists_client/libs/abilists_core-*.jar
    rm -f ~/git/abilists_client/libs/abilists_plugins-*.jar
    rm -f ~/git/abilists_client/libs/abilists_apps-*.jar
    printf "Starting base_bean."
    cd ~/git/base_bean
    gradle clean build -x test publishToMavenLocal
    gradle buildJar
    
    printf "Starting base_core."
    cd ~/git/base_core
    gradle clean build -x test publishToMavenLocal
    gradle buildJar
    
    printf "Starting abilists_bean."
    cd ~/git/abilists_bean
    gradle clean build -x test publishToMavenLocal
    gradle -Pmversion=${M_VERSION} buildJar

    printf "Starting abilists_core."
    cd ~/git/abilists_core
    gradle clean build -x test publishToMavenLocal
    gradle -Pmversion=${M_VERSION} buildJar

    printf "Starting abilists_plugins."
    cd ~/git/abilists_plugins
    gradle -b ./build.gradle clean build -x test publishToMavenLocal
    gradle -b ./build.gradle buildJar
#    gradle -b ./probuild.gradle clean build -x test publishToMavenLocal
#    gradle -b ./probuild.gradle buildJar

    printf "Starting abilists_apps."
    cd ~/git/abilists_apps
    gradle -b ./probuild.gradle -Pmversion=${M_VERSION} clean build -x test
    gradle -b ./probuild.gradle -Pmversion=${M_VERSION} buildJar

    printf "Starting abilists_client. parameter count : $#, all parameter=$@, option=$1\n"
    cd ~/git/abilists_client
    gradle -Pprofile="$1" -Pmversion="${M_VERSION}" clean build -x test
    gradle -Pprofile="$1" -Pmversion="${M_VERSION}" deployWar
#    gradle -b ./probuild.gradle -Pprofile="$1" -Pmversion="${M_VERSION}" deployWar
}

start_fuc () { 
    case "$1" in
    develop|staging|product) ;;
    *)
        echo "Usage: $0 {all|build|start|stop} {develop|staging|product}"
        exit 1
    ;;
    esac
	# Check the process count
	APP_CNT=`/bin/ps -ef | /bin/grep "tomcat" | /bin/grep -v "grep\|init.d" -c`
	if [ ${APP_CNT} -gt 0 ]; then
        echo "Tomcat is already runing..."
        echo "Tomcat is stopping forcely"
		${TOMCAT_PATH}${APP_NAME} stop
		echo "Tomcat stopped"
        exit 1
	fi

	# Build with gradle
	cd ~/git/abilists_client
	gradle -Pprofile="$1" deployWar
	echo "Finished the builds."
  
	if [ -d "${APP_PATH_ROOT}" ]; then
		echo "Delete the root directory. ${APP_PATH_ROOT}"
		echo "Delete ROOT.war file. ${APP_PATH_TO_WAR}"
		
		/bin/rm -rf ${APP_PATH_ROOT}
		/bin/rm ${APP_PATH_TO_WAR}
	fi
	echo "Moved a war file"
	/bin/mv ${APP_PATH_FROM_WAR} ${APP_PATH}

	printf "%-50s" "Starting $NAME..."
	${TOMCAT_PATH}${APP_NAME} start
	RETVAL=$?
	if [ $RETVAL -eq 0 ]; then
		echo "successful start"
	else
		echo "failure starting"
		exit 1
	fi
}

case "$1" in
build)
    if [ -z "$2" ]; then
        echo "Usage: $0 {all|build|start|stop} {develop|staging|product}"
        exit 1
    fi
    build_fuc $2
;;

start)
    if [ -z "$2" ]; then
        echo "Usage: $0 {all|build|start|stop} {develop|staging|product}"
        exit 1
    fi
	start_fuc $2
;;

stop)

    printf "%-50s" "Starting $NAME..."

    ${TOMCAT_PATH}${APP_NAME} stop
    RETVAL=$?
    if [ $RETVAL -eq 0 ]; then
            echo "successful stop"
    else
            echo "failure stopping"
    fi
;;

all)
    if [ -z "$2" ]; then
        echo "Usage: $0 {all|build|start|stop} {develop|staging|product}"
        exit 1
    fi
	build_fuc $2
	start_fuc $2
;;

*)
	echo "Usage: $0 {all|build|start|stop} {develop|staging|product}"
	exit 1
esac