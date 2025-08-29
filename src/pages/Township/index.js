import React from 'react';
import { Outlet } from 'react-router-dom';
// LOCAL
import PageLayout from '../../layouts/_page';

const TownshipPage = () => {

      return (
            <PageLayout title='Township'>
                  <Outlet />
            </PageLayout>
      )
}

export default TownshipPage;
