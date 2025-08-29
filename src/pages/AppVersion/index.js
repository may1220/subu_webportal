import React, { } from "react";
import { Outlet } from "react-router-dom";
import { useAppVersion } from "../../features";
import PageLayout from "../../layouts/_page";

const AppVersion = () => {
      const { apiAction } = useAppVersion();
      return(
            <PageLayout 
                  title="App Version" 
                  isLoading={apiAction.isLoading} 
                  isError={apiAction.isError} 
                  errorMsg={apiAction.errorMessage}
            >
                  <Outlet />
            </PageLayout>
      )          
}

export default AppVersion;