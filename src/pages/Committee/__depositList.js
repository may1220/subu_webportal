import React, { useEffect } from "react";
import { Box } from "@mui/system";
import { BasicTable, LoadingButton, StatusChip, StyledIconButton, TYDateRangePicker } from "../../components";
import { useDeposit } from "../../features";
import dayjs from "dayjs";
import CreateDepositContract from "./__createDepositContract";
import { useLocation, useNavigate } from "react-router-dom";
import { formatVal } from "../../utils/string";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";

const columns = [
      { id: 'deposit_id', label: 'Deposit ID', minWidth: 100 },
      { id: 'deposit_date', label: 'Deposit date and time', minWidth: 100 },
      { id: 'cash_amount', label: 'Cash amount', minWidth: 100 },
      { id: 'credit_point', label: 'Credit point amount', minWidth: 100 },
      { id: 'status_chip', label: 'Status', minWidth: 100 },
      { id: 'created_by', label: 'Created by', minWidth: 100 },
      { id: 'action', label: 'Action', minWidth: 100 }
];

/**
 * ### Deposit tab content
 * @param {String} committeeId 
 * @param {string} officeId
 * @returns 
 */
const DepositTabContent = (props) => {
      const navigate = useNavigate();
      const location = useLocation();
      const hash = location.hash;
      const {
            //status
            deposits,
            errorMsg,
            isLoading,
            isError,
            currentPage,
            rowsPerPage,
            totalRows,
            startDateForCommittee,
            endDateForCommittee,

            //actions
            fetchDepositListByCommitteeId,
            changeCurrentPage,
            changeRowsPerPage,
            changeStartDateForCommittee,
            changeEndDateForCommittee,
      } = useDeposit();

      const [dialogProps, setDialogProps] = React.useState({ data: {}, isOpen: false, mode: 'view' });
      const [refreshFlag, setRefreshFlag] = React.useState(false);

      function handleOnRowClick(data) {
            navigate('deposit/' + data._id, { state: { name: data.deposit_id, hash: hash } })
      }

      const editDeposit = (val) => {
            setDialogProps({
                  data: {
                        ...val,
                        committee_id: props.committeeId,
                        office_id: props.officeId
                  },
                  isOpen: true,
                  mode: 'edit'
            })
      };

      const createData = (data = []) => {
            return data.map(item => {
                  return {
                        ...item,
                        cash_amount: formatVal(item.cash_amount, 'number'),
                        credit_point: formatVal(item.credit_point, 'number'),
                        deposit_date: formatVal(item.deposit_date, 'date'),
                        status_chip: <StatusChip type={`${item.status == 'completed' ? 'success' : item.status == 'draft' ? 'inactive' : 'warning'}`} text={item.status} />,
                        action: item.status === 'draft' ? (
                              <StyledIconButton onClick={(e) => { e.stopPropagation(); editDeposit(item) }} label="Edit" actionName="editDeposit">
                                    <EditIcon sx={{ paddig: '10px' }} />
                              </StyledIconButton>
                        ) : null
                  }
            })
      }

      function handleOnChange(x) {
            // 2023-04-20 format 
            if (x) {
                  changeStartDateForCommittee(dayjs(x[0]).format('YYYY-MM-DD'))
                  changeEndDateForCommittee(dayjs(x[1]).format('YYYY-MM-DD'))
            } else {
                  changeStartDateForCommittee(null)
                  changeEndDateForCommittee(null)
            }
      }

      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }

      useEffect(() => {
            fetchDepositListByCommitteeId(props.committeeId);
      }, [props.committeeId, currentPage, rowsPerPage, totalRows, startDateForCommittee, endDateForCommittee, refreshFlag]);

      return (
            <Box sx={{ mt: 1 }}>
                  {dialogProps.isOpen && <CreateDepositContract dialogProps={dialogProps} handleClose={() => setDialogProps({ data: [], isOpen: false, mode: 'view' })} />}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center ' }}>
                        <Box sx={{ display: 'flex', gap: '10px', width: 'fit-content' }}>
                              <TYDateRangePicker editable={false} placeholder="Select Date Range" onChange={handleOnChange} style={{ margin: '12px 0px' }} />
                        </Box>
                        <LoadingButton
                              isLoading={false}
                              label="Create"
                              onClick={() => setDialogProps({
                                    data: {
                                          committee_id: props.committeeId,
                                          office_id: props.officeId
                                    },
                                    isOpen: true, mode: 'create'
                              })}
                              loadingIconSize={20}
                              action="createDepositUnderCommittee"
                              variant= 'text'
                        >
                              <AddIcon sx={{ mr: 2 }} /> Create new
                        </LoadingButton>
                  </Box>
                  <BasicTable
                        isLoading={isLoading}
                        isError={isError}
                        errorMsg={errorMsg}
                        onError={() => handleOnError()}
                        columnsConfig={columns}
                        rowData={createData(deposits)}
                        rowsPerPage={rowsPerPage}
                        page={currentPage}
                        totalRow={totalRows}
                        handleChangePage={(val) => { changeCurrentPage(val) }}
                        handleChangeRowsPerPage={(val) => { changeRowsPerPage(val) }}
                        handleOnRowClick={handleOnRowClick}
                  />
            </Box>
      )
}

export default DepositTabContent; 