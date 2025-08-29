#!/bin/bash

read -p "Enter your version name to deploy: " version
echo Version defined as ${version}! 
echo __
echo Please select enviroment:
select env in local development staging production cancel
do
    case $env in
        "local")
            REACT_APP_ENV=local react-scripts build
           echo "deployed @ $env"
           break;;
        "development")
            REACT_APP_VERSION=${version} REACT_APP_ENV=development react-scripts build && scp -r build ubuntu@web4dev.tunyat.com:/var/www/vshop-web-static
           echo "deployed @ $env"
           break;;
        "staging")
            REACT_APP_VERSION=${version} REACT_APP_ENV=staging react-scripts build && scp -r build ubuntu@web4test.tunyat.com:/var/www/vshop-web-static
           echo "deployed @ $env"
           break;;
        "production")
            REACT_APP_VERSION=${version} REACT_APP_ENV=production react-scripts build && scp -r build ubuntu@web.tunyat.com:/var/www/vshop-web-static
           echo "deployed @ $env"
           break;;
        "cancel")
           echo "Operation cancelled!"
           break;;
        *)
           echo "Please type the number show in the list!";;
    esac
done

 
  