import { Box } from "@mui/system";
import dayjs from "dayjs";
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
      BasicTable, Dropdown, SearchBox,
      SessionBox, SessionBoxContent,
      SessionBoxHeader, TYDateRangePicker, SessionBoxTabPanel,
      StyledTabs, StyledTab

} from "../../components";
import LoanStatusChip from "../../components/Chips/LoanStatusChip";
import { useLoan, useUser } from "../../features";
import { formatVal } from "../../utils/string";

const columns = [
      { id: 'village_name', label: 'Village name', minWidth: 100 },
      { id: 'phone_no', label: 'Phone No', minWidth: 100 },
      { id: 'office_name', label: 'Office', minWidth: 100 },
      { id: 'lent_credit_point', label: 'Landed Amount', minWidth: 100 },
      { id: 'no_of_members', label: 'No Of Members', minWidth: 100 },
      { id: 'lost_rate_percent', label: 'Lost Rate', minWidth: 100 },
      { id: 'status', label: 'Status', minWidth: 100 },
      { id: 'loan_date', label: 'Loan Date', minWidth: 100 },
      { id: 'cash_collection_date', label: 'Cash Collection Date', minWidth: 100 },
];

const createData = (loans = []) => {
      return loans.map(loan => ({
            ...loan,
            lent_credit_point: formatVal(loan.lent_credit_point, 'number'),
            village_name: loan.committee?.mm_committee_name,
            phone_no: loan.committee?.username,
            office_name: loan.office?.mm_name,
            no_of_members: loan.contract_detail?.length,
            status: <LoanStatusChip status={loan.status} />,
            loan_date: formatVal(loan.created_at, 'date'),
            cash_collection_date: formatVal(loan.cash_collection_date, 'date'),
      }))
}

const LoanPage = () => {
      const {
            loans,
            currentPage,
            totalRows,
            rowsPerPage,
            isError,
            isLoading,
            errorMessage,
            searchTerm,
            statusFilter,
            startDateFilter,
            endDateFilter,
            dueDateFilter,

            fetchLoanList,
            changeCurrentPage,
            changeRowsPerPage,
            changeSearchTerm,
            changeStatusFilter,
            changeStartDateFilter,
            changeEndDateFilter,
            changeDueDateFilter
      } = useLoan();

      const navigate = useNavigate();
      const { hasPermission } = useUser();
      const [refreshFlag, setRefreshFlag] = React.useState(false);
      const [tab, setTab] = React.useState(0);

      const hash = location.hash;
      const path = location.pathname;

      function handleOnChange(x) {
            // 2023-04-20 format 
            if (x) {
                  changeStartDateFilter(dayjs(x[0]).format('YYYY-MM-DD'))
                  changeEndDateFilter(dayjs(x[1]).format('YYYY-MM-DD'))
            } else {
                  changeStartDateFilter(null)
                  changeEndDateFilter(null)
            }
      }

      function handleOnSwitchTab(status) {
            navigate(path + `#${status}`);
            changeDueDateFilter(status);
      }

      function handleOnRowClick(row) {
            if (!hasPermission('viewLoanDetail')) return;

            navigate(row._id, { state: { name: row.ref_id } });
      }

      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }

      useEffect(() => {
            fetchLoanList();
      }, [currentPage, totalRows, rowsPerPage, searchTerm, statusFilter, startDateFilter, endDateFilter, refreshFlag, dueDateFilter]);

      useEffect(() => {
            changeCurrentPage(0);
      }, []);

      useEffect(() => {
            if (hash == '#all') {
                  setTab(0);
                  changeDueDateFilter('all');
            } else if (hash == '#upcoming') {
                  setTab(1);
                  changeDueDateFilter('upcoming');
            } else if (hash == '#overdue') {
                  setTab(2);
                  changeDueDateFilter('overdue')
            } else {
                  setTab(0);
                  changeDueDateFilter('active');
            }
            changeCurrentPage(0);
      }, [hash]);

      return (
            hasPermission('viewLoanList') &&
            <SessionBox>
                  <SessionBoxTabPanel>
                        <StyledTabs value={tab}>
                              <StyledTab
                                    label='All'
                                    id={0}
                                    onClick={() => handleOnSwitchTab('all')} />
                              <StyledTab
                                    label='Upcoming'
                                    id={1}
                                    onClick={() => handleOnSwitchTab('upcoming')} />
                              <StyledTab
                                    label='Overdue'
                                    id={2}
                                    onClick={() => handleOnSwitchTab('overdue')} />
                        </StyledTabs>
                  </SessionBoxTabPanel>
                  <SessionBoxHeader>
                        <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                              <SearchBox
                                    placeholder='Search by village name, phone no'
                                    changedSearchTerm={changeSearchTerm}
                                    sx={{ width: 300 }}
                              />
                              <TYDateRangePicker editable={false} placeholder="Select Date Range" onChange={handleOnChange} style={{ margin: '12px 0px' }} />
                              <Dropdown
                                    sx={{ minWidth: '200px' }}
                                    placeholder="Filter by status"
                                    dataSource={[
                                          { label: 'To Transfer', status: 'to transfer' },
                                          { label: 'To Collect', status: 'to collect' },
                                          { label: 'Collecting', status: 'collecting' },
                                          { label: 'Paid', status: 'paid' },
                                          { label: 'Partial Paid', status: 'partial paid' }
                                    ]}
                                    selectedOption={(option) => changeStatusFilter(option?.status ?? '')}
                              />
                        </Box>
                  </SessionBoxHeader>
                  <SessionBoxContent>
                        {/* Table */}
                        <BasicTable
                              isError={isError}
                              isLoading={isLoading}
                              errorMsg={errorMessage}
                              onError={() => handleOnError()}
                              columnsConfig={columns}
                              rowData={createData(loans)}
                              rowsPerPage={rowsPerPage}
                              page={currentPage}
                              totalRow={totalRows}
                              handleChangePage={changeCurrentPage}
                              handleChangeRowsPerPage={changeRowsPerPage}
                              handleOnRowClick={handleOnRowClick} />
                  </SessionBoxContent>
            </SessionBox>
      )
}

export default LoanPage;