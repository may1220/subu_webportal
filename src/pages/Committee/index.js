import React from "react";
import { Outlet } from "react-router-dom";
import PageLayout from "../../layouts/_page";

const CommitteePage = () => {
      return (
            <PageLayout title="Committees">
                  <Outlet />
            </PageLayout>
      )
}

export default CommitteePage;