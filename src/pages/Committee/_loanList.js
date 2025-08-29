import React, { useEffect } from "react";
import AddIcon from '@mui/icons-material/Add';
import { Box } from "@mui/material";
import { useLoan } from "../../features";
import { BasicTable, Dropdown, LoadingButton, StatusChip } from "../../components";
import CreateLoanContractDialog from "./__createLoanContract";
import { useLocation, useNavigate } from "react-router-dom";
import { formatVal } from "../../utils/string";
import useAlert from "../../providers/_alertDialog";

const columns = [
      { id: 'created_at', label: 'Contract Created Date', minWidth: 100 },
      { id: 'lent_credit_point', label: 'Landed Amount', minWidth: 100 },
      { id: 'total_members', label: 'Member Counts', minWidth: 100 },
      { id: 'lost_rate_percent', label: 'Lost Rate', minWidth: 100 },
      { id: 'status', label: 'Status', minWidth: 100 },
      { id: 'cash_collection_date', label: 'Loan Collection Date', minWidth: 100 },
];

const createData = (data = []) => {
      return data.map(item => {
            return {
                  ...item,
                  lent_credit_point: formatVal(item.lent_credit_point, 'number'),
                  created_at: formatVal(item.created_at, 'date'),
                  cash_collection_date: formatVal(item.cash_collection_date, 'date'),
                  total_members: item.total_members ? formatVal(item.total_members, 'number') : '0',
                  lost_rate_percent: item.lost_rate_percent ? formatVal(item.lost_rate_percent, 'number') : '0',
                  status: <StatusChip type={`${item.status == 'paid' ? 'success' : item.status == 'draft' ? 'inactive' : 'warning'}`} text={item.status} />
            }
      })
}

/**
 * ### Member tab content
 * @param {String} committeeId  
 * @returns 
 */
const LoanTabContent = (props) => {
      const [openCreateDialog, setOpenCreateDialog] = React.useState(false);
      const [dataForLoanCreation, setLoanCreateData] = React.useState({});
      const [refreshFlag, setRefreshFlag] = React.useState(false);
      const {
            loans,
            currentPage,
            totalRows,
            rowsPerPage,
            isError,
            isLoading,
            errorMessage,
            statusFilter,

            changeCurrentPage,
            changeRowsPerPage,
            changeStatusFilter,
            fetchLoanListByCommitteeId,
            fetchDataForLoanCreate
      } = useLoan();

      const { showAlert, AlertDialog } = useAlert();

      const createNewLoanContract = () => {
            fetchDataForLoanCreate(props.committeeId).then(data => {
                  if (data.status === 'fail') {
                        showAlert({
                              type: 'error',
                              title: 'Alert!',
                              description: data.message,
                        });
                  } else {
                        setLoanCreateData(data);
                        setOpenCreateDialog(true);
                  }
            }).catch(errMsg => {
                  console.log("error", errMsg)

            });
      };
      const navigate = useNavigate();
      const location = useLocation();
      const hash = location.hash;

      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }

      useEffect(() => {
            fetchLoanListByCommitteeId(props.committeeId);
      }, [props.committeeId, currentPage, rowsPerPage, totalRows, statusFilter, refreshFlag]);

      return (
            <Box sx={{ mt: 1 }}>
                  <AlertDialog />
                  {
                        dataForLoanCreation &&
                        <CreateLoanContractDialog
                              isOpen={openCreateDialog}
                              handleClose={() => setOpenCreateDialog(false)}
                              newloanData={dataForLoanCreation}
                              committee_id={props.committeeId}
                        />
                  }
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center ' }}>
                        <Box sx={{ display: 'flex', gap: '10px', width: 'fit-content' }}>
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
                        <LoadingButton
                              isLoading={false}
                              label="Create"
                              onClick={createNewLoanContract}
                              loadingIconSize={20}
                              action="createLoanUnderCommittee"
                              variant= 'text'
                        >
                              <AddIcon sx={{ mr: 2 }} /> Create new
                        </LoadingButton>
                  </Box>
                  <BasicTable
                        isLoading={isLoading}
                        isError={isError}
                        errorMsg={errorMessage}
                        onError={() => handleOnError()}
                        columnsConfig={columns}
                        rowData={createData(loans)}
                        rowsPerPage={rowsPerPage}
                        page={currentPage}
                        totalRow={totalRows}
                        handleChangePage={(val) => { changeCurrentPage(val); }}
                        handleChangeRowsPerPage={(val) => { changeRowsPerPage(val); }}
                        handleOnRowClick={(row) => navigate('loan/' + row._id, { state: { name: row.ref_id, hash: hash } })} />
            </Box>
      )
}

export default LoanTabContent;