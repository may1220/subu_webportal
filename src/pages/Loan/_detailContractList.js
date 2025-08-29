import { Box } from "@mui/system";
import React from "react";
import { useNavigate } from "react-router-dom";
import { BasicTable, SearchBox, StyledTab, StyledTabs } from "../../components";
import LoanStatusChip from "../../components/Chips/LoanStatusChip";
import { useLoanDetail } from "../../features";
import { formatVal } from "../../utils/string";

const columns = [
      { id: 'member_name', label: 'Member Name', minWidth: 100 },
      { id: 'phone_no', label: 'Phone No', minWidth: 100 },
      { id: 'lent_amount', label: 'Lent Amount', minWidth: 100 },
      { id: 'status', label: 'Status', minWidth: 100 }
];

const loanStatus = [
      ['All', ''],
      ['To Transfer', 'to transfer'],
      ['To Collect', 'to collect'],
      ['Paid', 'paid'],
      ['Lost', 'lost']
];

const createData = (detail_list = []) => {
      return detail_list.map(contract_detail => ({
            member_name: contract_detail.member.mm_name,
            phone_no: contract_detail.member.phone_no,
            lent_amount: formatVal(contract_detail.borrowed_credit_point, 'number'),
            status: <LoanStatusChip status={contract_detail.status} />
      }));
}

const DetailContractList = (props) => {
      const {
            loan_details,
            fetchLoanContractDetailList,
            isError,
            isLoading,
            errorMessage,
            rowsPerPage,
            currentPage,
            totalRows,
            searchTerm,
            statusFilter,
            changeCurrentPage,
            changeStatusFilter,
            changeRowsPerPage,
            changeSearchTerm
      } = useLoanDetail();
      const [refreshFlag, setRefreshFlag] = React.useState(false);

      const [tab, setTab] = React.useState(loanStatus.reduce((tabNo, item, index) => {
            item[1] == statusFilter && (tabNo = index);
            return tabNo;
      }, 0));
      const navigate = useNavigate();

      function handleOnError(){
            setRefreshFlag(!refreshFlag);
      }

      React.useEffect(() => {
            fetchLoanContractDetailList(props.mainContractId);
      }, [props.mainContractId, searchTerm, rowsPerPage, currentPage, statusFilter, refreshFlag]);

      return (
            <>
                  <Box sx={{ width: '100%', margin: "20px 0 20px 0", }}>
                        <StyledTabs value={tab}>
                              {/* <StyledTab label='All' id={0} onClick={() => { setTab(0); changeStatusFilter('') }} />
                              <StyledTab label='To Transfer' id={1} onClick={() => { setTab(1); changeStatusFilter('to transfer') }} />
                              <StyledTab label='To Collect' id={2} onClick={() => { setTab(2); changeStatusFilter('to collect') }} />
                              <StyledTab label='Paid' id={3} onClick={() => { setTab(3); changeStatusFilter('paid') }} />
                              <StyledTab label='Lost' id={4} onClick={() => { setTab(4); changeStatusFilter('lost') }} /> */}
                              {
                                    loanStatus.map((item, index) => {
                                          return <StyledTab key={index} label={item[0]} id={index} onClick={() => { setTab(index); changeStatusFilter(item[1]) }} />
                                    })
                              }
                        </StyledTabs>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                        <SearchBox
                              placeholder='Search by village name, phone no'
                              changedSearchTerm={changeSearchTerm}
                              sx={{ width: 300 }}
                        />
                  </Box>
                  {/* Table */}
                  <Box sx={{ margin: "20px 0 20px 0" }}>
                        <BasicTable
                              isError={isError}
                              isLoading={isLoading}
                              errorMsg={errorMessage}
                              onError={() => handleOnError()}
                              columnsConfig={columns}
                              rowData={createData(loan_details)}
                              rowsPerPage={rowsPerPage}
                              page={currentPage}
                              totalRow={totalRows}
                              handleChangePage={changeCurrentPage}
                              handleChangeRowsPerPage={changeRowsPerPage}
                              handleOnRowClick={(row) => navigate(row._id, { state: { name: row._id } })}
                        />
                  </Box>
            </>
      )
}

export default DetailContractList;