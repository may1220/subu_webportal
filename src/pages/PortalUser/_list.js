import { Box } from "@mui/system";
import React, { useEffect, useState } from "react";
import { BasicTable, LoadingButton, SearchBox, SessionBox, SessionBoxContent, SessionBoxHeader, SessionBoxTabPanel, StyledTab, StyledTabs } from "../../components";
import { usePortalUser, useUser } from "../../features";
import PortalUserCreate from './_create';
import { useNavigate } from "react-router-dom";

const columns = [
      { id: 'name', label: 'Name', minWidth: 100 },
      { id: 'username', label: 'Email address', minWidth: 100 },
      { id: 'role_name', label: 'Role name', minWidth: 100 },
      { id: 'office_name', label: 'Office', minWidth: 100 }
];

const createData = (portal_user) => {
      return {
            role_name: portal_user.role?.name ?? '-',
            office_name: portal_user.office?.mm_name ?? '-',
            ...portal_user
      }
}

const PortalUserPage = () => {
      const { hasPermission } = useUser();
      const {
            portalUsers,
            currentPage,
            rowsPerPage,
            totalRows,
            isLoading,
            searchTerm,
            isError,
            errorMessage,
            statusFilter,
            changeStatusFilter,
            fetchPortalUserList,
            changeCurrentPage,
            changeRowsPerPage,
            changeSearchTerm
      } = usePortalUser();

      const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);
      const [ refreshFlag, setRefreshFlag ] = React.useState(false);
      const navigate = useNavigate();
      const [tab, setTab] = useState(0);
      const { hash, pathname } = location;

      function handleOnError(){
            setRefreshFlag(!refreshFlag);
      }

      function handleOnRowClick(row) {
            if(!hasPermission('viewPortalUserDetail')) return;

            navigate(row._id, { state: { name: row.name, data: row, hash: hash } })
      }

      useEffect(() => {
            fetchPortalUserList();
      }, [currentPage, rowsPerPage, searchTerm, refreshFlag, statusFilter]);

      useEffect(() => {
            if (hash == '#active') {
                  setTab(0)
                  changeStatusFilter('active');
            } else if (hash == '#inactive') {
                  setTab(1)
                  changeStatusFilter('inactive');
            }else {
                  setTab(0)
                  changeStatusFilter('active');
            }
      });

      function handleOnSwitchTab(status) {
            navigate(pathname + `#${status}`)
            changeStatusFilter(status);
      }

      return (
            hasPermission('viewPortalUserList') && 
            <>
                  <PortalUserCreate
                        isOpen={isCreateDialogOpen}
                        handleClose={() => setCreateDialogOpen(false)}
                  />
                  <SessionBox>
                        <SessionBoxTabPanel>
                              <StyledTabs value={tab}>
                                    <StyledTab label='Active' id={0} onClick={() => handleOnSwitchTab('active')} />
                                    <StyledTab label='Inactive' id={1} onClick={() => handleOnSwitchTab('inactive')} />
                              </StyledTabs>
                        </SessionBoxTabPanel>
                        {/** Top bar */}
                        <SessionBoxHeader>
                              <Box sx={{ display: "flex", alignItems: 'center', gap: '20px' }}>
                                    <SearchBox
                                          placeholder='Search by name or email'
                                          changedSearchTerm={changeSearchTerm}
                                          sx={{ width: 300 }}
                                    />
                              </Box>
                              <LoadingButton
                                    isLoading={false}
                                    label="Create"
                                    onClick={() => setCreateDialogOpen(true)}
                                    loadingIconSize={20}
                                    action="createPortalUser"
                              />
                        </SessionBoxHeader>

                        <SessionBoxContent>
                              {/* Table */}
                              <BasicTable
                                    isError={isError}
                                    isLoading={isLoading}
                                    errorMsg={errorMessage}
                                    onError={() => handleOnError()}
                                    columnsConfig={columns}
                                    rowData={portalUsers.map(user => createData(user))}
                                    rowsPerPage={rowsPerPage}
                                    page={currentPage}
                                    totalRow={totalRows}
                                    handleChangePage={changeCurrentPage}
                                    handleChangeRowsPerPage={changeRowsPerPage}
                                    handleOnRowClick={handleOnRowClick} />
                        </SessionBoxContent>

                  </SessionBox>
            </>
      )
}

export default PortalUserPage;