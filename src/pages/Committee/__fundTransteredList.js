import React, { useEffect } from "react";
import { Box } from "@mui/system";
import { BasicTable, LoadingButton, StyledIconButton, TYDateRangePicker } from "../../components";
import { useFundingHandover, useUser } from "../../features";
import dayjs from "dayjs";

import FundHandoverActionDialog from '../FundHandingOver/_actionDialog';
import { useLocation, useNavigate } from "react-router-dom";
import { formatVal } from "../../utils/string";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";

const columns = [
      { id: 'donor_name', label: 'Donor Name', minWidth: 100 },
      { id: 'handover_date', label: 'Transfer Date', minWidth: 100 },
      { id: 'total_handover_amount', label: 'Amount', minWidth: 100 },
      { id: 'member_count', label: 'No Of Members', minWidth: 100 },
      { id: 'status', label: 'Status', minWidth: 100 },
      { id: 'transfered_by', label: 'Transfered By', minWidth: 100 },
];

const fundHandoverStatus = Object.freeze({
      DRAFT: 'draft',
      SUBMITTED: 'submitted',
      APPROVED: 'approved',
      REJECTED: 'rejected',
      TRANSFERED: 'transfered'
});

/**
 * ### Deposit tab content
 * @param {String} committeeId 
 * @param {string} officeId
 * @returns 
 */
const FundTransferedList = (props) => {
      const { isHeadOfficeUser, hasPermission } = useUser();
      const navigate = useNavigate();
      const location = useLocation();
      const hash = location.hash;
      const {
            fundingHandover,
            currentPage,
            totalRows,
            rowsPerPage,
            isLoading,
            isError,
            errorMessage,
            startDateForCommittee,
            endDateForCommittee,


            fetchFundTransferedByCommitteeId,
            changeCurrentPage,
            changeRowsPerPage,
            changeStartDateForCommittee,
            changeEndDateForCommittee,
      } = useFundingHandover();

      const [dialogProps, setDialogProps] = React.useState({ data: {}, isOpen: false, mode: 'view' });
      const [refreshFlag, setRefreshFlag] = React.useState(false);

      function handleOnRowClick(data) {
            navigate('fund-transfers/' + data._id, { state: { name: data.ref_id, hash: hash } })
      }

      const handleOnEdit = (val) => {
            setDialogProps({
                  data: {
                        ...val,
                        committee_id: props.committee._id,
                        office_id: props.officeId
                  },
                  isOpen: true,
                  mode: 'edit'
            })
      };

      const createData = (data = []) => {
            return data.map(item => {
                  const tmp = {
                        ...item,
                        committee_name: item?.committee?.mm_committee_name ?? '-',
                        total_handover_amount: formatVal(item.handover_amount, 'number')
                  }
                  
                  const isEditable = (!isHeadOfficeUser() && [fundHandoverStatus.DRAFT, fundHandoverStatus.REJECTED].includes(item.status) && hasPermission('editFundTransfer'));
                  if (isEditable) {
                        tmp.action = <StyledIconButton onClick={(e) => { e.stopPropagation(); handleOnEdit(tmp) }} label="Edit">
                              <EditIcon />
                        </StyledIconButton>
                  }

                  return tmp;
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
            fetchFundTransferedByCommitteeId(props.committee._id, props.officeId);
      }, [props.committee, currentPage, rowsPerPage, totalRows, startDateForCommittee, endDateForCommittee, refreshFlag]);

      return (
            <Box sx={{ mt: 1 }}>
                  {dialogProps.isOpen && 
                        <FundHandoverActionDialog 
                              isOpen={dialogProps.isOpen}
                              handleClose={() => setDialogProps(prevState => ({ ...prevState, isOpen: false }))}
                              mode={dialogProps.mode}
                              fundHandover={null}
                              onCreateSuccess={() => {}}
                              committee = {props.committee ? 
                                                { 
                                                      _id: props.committee._id, 
                                                      mm_committee_name: props.committee.mm_committee_name 
                                                } : null
                                          }
                        />
                  }
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center ' }}>
                        <Box sx={{ display: 'flex', gap: '10px', width: 'fit-content' }}>
                              <TYDateRangePicker editable={false} placeholder="Select Date Range" onChange={handleOnChange} style={{ margin: '12px 0px' }} />
                        </Box>
                        <LoadingButton
                              isLoading={false}
                              label="Create"
                              onClick={() => setDialogProps({
                                    data: {
                                          committee_id: props.committee._id,
                                          office_id: props.officeId
                                    },
                                    isOpen: true, mode: 'create'
                              })}
                              loadingIconSize={20}
                              action="createFundTransferUnderCommittee"
                              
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
                        rowData={createData(fundingHandover)}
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

export default FundTransferedList; 