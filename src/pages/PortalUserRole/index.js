import React from 'react';
import { Outlet } from 'react-router-dom';
// LOCAL
import PageLayout from '../../layouts/_page';


const PortalUserRolePage = () => {
      return (
            <PageLayout title='Portal User Role' isLoading={false}>
                  <Outlet />
            </PageLayout>
      )
}

export default PortalUserRolePage;