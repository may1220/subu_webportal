import React from "react";
import { Outlet } from "react-router-dom";
import PageLayout from "../../layouts/_page";

const StaticPage = () => {
      return(
            <PageLayout 
                  title="Static Page"
            >
                  <Outlet />
            </PageLayout>
      )          
}

export default StaticPage;