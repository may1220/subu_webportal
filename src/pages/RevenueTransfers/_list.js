import { Box } from "@mui/system";
import React, { useEffect, useState } from "react";
import { BasicTable, Dropdown, LoadingButton, SessionBox, SessionBoxContent, SessionBoxHeader, SessionBoxTabPanel, StyledTab, StyledTabs, TYDateRangePicker } from "../../components";
import { useMetaData, useRevenueTransfers, useUser } from "../../features";
import { useNavigate } from "react-router-dom";
import CreateRevenueTransfersDialog from "./_createRevenueTransfers";
import dayjs from "dayjs";

const columns = [
      { id: 'transfer_id', label: 'Transfer ID', minWidth: 100 },
      { id: 'created_at', label: 'Created Date & Time', minWidth: 100 },
      { id: 'total_amount', label: 'Amount', minWidth: 100 },
      { id: 'office_en_name', label: 'Connected Office', minWidth: 100 },
      { id: 'created_by', label: 'Created By', minWidth: 100 }
];

const RevenueTransfersPage = () => {
      const { hasPermission } = useUser();
      const {
            start_date,
            end_date,
            currentPage,
            rowsPerPage,
            totalRows,
            isLoading,
            officeFilter,
            // searchTerm,
            isError,
            errorMessage,
            revenueTransfers,
            getRevenueTransfersList,
            statusFilter,
            changeStatusFilter,
            changeCurrentPage,
            changeRowsPerPage,
            // changeSearchTerm,
            changeStartDate,
            changeEndDate,
            changeOfficeFilter
      } = useRevenueTransfers();


      const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);
      const [refreshFlag, setRefreshFlag] = React.useState(false);
      const navigate = useNavigate();
      const [tab, setTab] = useState(0);
      const { hash, pathname } = location;

      const { officeMeta } = useMetaData();

      function handleOnChange(x) {
            // 2023-04-20 format 
            if (x) {
                  changeStartDate(dayjs(x[0]).format('YYYY-MM-DD'))
                  changeEndDate(dayjs(x[1]).format('YYYY-MM-DD'))
            } else {
                  changeStartDate(null)
                  changeEndDate(null)
            }
      }

      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }


      function handleOnRowClick(row) {
            if (!hasPermission('viewRevenueTransferDetail')) return;
            navigate(row._id, { state: { name: row.transfer_id, data: row, hash: hash } });
      }

      useEffect(() => {
            if (hash == '#pending') {
                  setTab(0)
                  changeStatusFilter('pending');
            } else if (hash == '#transferred') {
                  setTab(1)
                  changeStatusFilter('transferred');
            } else {
                  setTab(0)
                  changeStatusFilter('pending');
            }
      });

      function handleOnSwitchTab(status) {
            navigate(pathname + `#${status}`)
            changeStatusFilter(status);
      }

      const handleOfficeSelected = (office_name) => {
            const office = officeMeta.filter(val => val.label == office_name)[0] ?? null;
            changeOfficeFilter(office ? office?.id : '');
      }

      useEffect(() => {
            getRevenueTransfersList();
      }, [currentPage, rowsPerPage, statusFilter, refreshFlag, start_date, end_date, officeFilter]);

      return (
            hasPermission('viewRevenueTransferList') &&
            <>
                  <CreateRevenueTransfersDialog
                        isOpen={isCreateDialogOpen}
                        handleClose={() => setCreateDialogOpen(false)}
                  />
                  <SessionBox>
                        <SessionBoxTabPanel>
                              <StyledTabs value={tab}>
                                    <StyledTab label='Pending' id={0} onClick={() => handleOnSwitchTab('pending')} />
                                    <StyledTab label='Transferred' id={1} onClick={() => handleOnSwitchTab('transferred')} />
                              </StyledTabs>
                        </SessionBoxTabPanel>
                        {/** Top bar */}
                        <SessionBoxHeader>
                              <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                                    <TYDateRangePicker
                                          editable={false}
                                          placeholder="Select Date Range"
                                          onChange={handleOnChange}
                                          style={{ margin: '12px 0px' }}
                                    />
                                    <Dropdown
                                          dataSource={officeMeta.map(office => office.label)}
                                          placeholder="Filter By Connected Office"
                                          selectedOption={handleOfficeSelected}
                                          sx={{ minWidth: '250px' }}
                                    />
                              </Box>
                              <LoadingButton
                                    isLoading={false}
                                    label="Create"
                                    onClick={() => setCreateDialogOpen(true)}
                                    loadingIconSize={20}
                                    action="createRevenueTransfer"
                              />
                        </SessionBoxHeader>

                        <SessionBoxContent>
                              <BasicTable
                                    isError={isError}
                                    isLoading={isLoading}
                                    errorMsg={errorMessage}
                                    onError={() => handleOnError()}
                                    columnsConfig={columns}
                                    rowData={revenueTransfers}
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

export default RevenueTransfersPage;