import React, { useState } from 'react';
import { Box } from '@mui/system';
// LOCAL
import { BasicTable, Dropdown, LoadingButton, SearchBox, SessionBox, SessionBoxContent, SessionBoxHeader, SessionBoxTabPanel, StyledIconButton, StyledTab, StyledTabs, TYDateRangePicker, } from '../../components';
import { useFundingHandover, useMetaData, useUser } from '../../features';

import FundHandoverActionDialog from './_actionDialog';
import { useLocation, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { formatVal } from '../../utils/string';
import EditIcon from '@mui/icons-material/Edit';
import { useConfirmDialog } from '../../providers';

const fundHandoverStatus = Object.freeze({
      DRAFT: 'draft',
      SUBMITTED: 'submitted',
      APPROVED: 'approved',
      REJECTED: 'rejected',
      TRANSFERED: 'transfered'
});

let related_status = {
      'pending': {
            'ho': [fundHandoverStatus.SUBMITTED],
            'bo': [fundHandoverStatus.SUBMITTED, fundHandoverStatus.REJECTED],
      },
      'to_transfer': {
            'bo': [fundHandoverStatus.APPROVED],
      },
      'transfered': {
            'bo': [fundHandoverStatus.TRANSFERED]
      },
      'completed': {
            'ho': [
                  fundHandoverStatus.APPROVED,
                  fundHandoverStatus.REJECTED,
                  fundHandoverStatus.TRANSFERED
            ]
      }
};

const FundHandOverListView = () => {
      const { hasPermission } = useUser();
      const { officeMeta } = useMetaData();
      const { userData, userRole, isHeadOfficeUser } = useUser();
      const {
            //data
            fundingHandover,
            start_date,
            end_date,
            statusFilter,
            officeFilter,
            searchTerm,
            errorMsg,
            isLoading,
            isError,
            currentPage,
            rowsPerPage,
            totalRows,
            apiAction,

            // action
            changeCurrentPage,
            changeRowsPerPage,
            changeSearchTerm,
            changeStartDate,
            changeEndDate,
            changeStatusFilter,
            changeOfficeFilter,
            fetchFundingHandoverList,
            exportFundHandingOverData
      } = useFundingHandover();
      
      const {ConfirmDialog, showConfirmDialog} = useConfirmDialog();

      const [actionDialog, setActionDialog] = useState({ isOpen: false, fundHandover: null, mode: 'create' });
      const [tab, setTab] = useState(0);
      const location = useLocation();
      const hash = location.hash;
      const path = location.pathname;
      const [refreshFlag, setRefreshFlag] = React.useState(false);
      const navigate = useNavigate();

      function handleOnRowClick(data) {
            if (!hasPermission('viewFundTransferDetail')) return;

            navigate(data._id, { state: { name: data.ref_id, hash: hash } })
      }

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

      const columns = [
            { id: 'committee_name', label: 'Committee Name', minWidth: 100 },
            { id: 'member_count', label: 'No Of Members', minWidth: 100 },
            { id: 'donor_name', label: 'Donor Name', minWidth: 100 },
            { id: 'total_handover_amount', label: 'Funding Transfer Amount', minWidth: 100 },
            { id: 'handover_date', label: 'Funding Transfer Date', minWidth: 100 },
            { id: 'transfered_by', label: 'Transfered By', minWidth: 100 },
      ];
      if (!isHeadOfficeUser() && [fundHandoverStatus.DRAFT, fundHandoverStatus.REJECTED].includes(statusFilter)) {
            columns.push({ id: 'action', label: 'Action', minWidth: 100 });
      }

      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }

      function handleChangeTab(tab) {
            navigate(`${path}#${tab}`);
            handleStatusChange(tab);
      }

      function handleStatusChange(tab) {
            let status = [];
            if (userRole === 'Finance(Head Office)' || userRole === 'Admin') {
                  status = related_status[`${tab}`].ho;
            } else if (userRole === 'Finance(Branch)') {
                  status = related_status[`${tab}`].bo;
            }
            changeStatusFilter(status);
      }

      function handleOnEdit(fundHandover) {
            setActionDialog(prevState => ({ ...prevState, fundHandover, isOpen: true, mode: 'edit' }));
      }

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

      const handleOfficeSelected = (office_name) => {
            const office = officeMeta.filter(val => val.label == office_name)[0] ?? null;
            changeOfficeFilter(office ? office?.id : '');
      }

      React.useEffect(() => {
            fetchFundingHandoverList();
      },[currentPage, rowsPerPage, searchTerm, start_date, end_date, officeFilter, refreshFlag, statusFilter]);

      React.useEffect(() => {
            if (hash == `#pending`) {
                  setTab(0);
                  handleStatusChange('pending');
            } else if (hash == '#to_transfer') {
                  setTab(1);
                  handleStatusChange('to_transfer');
            } else if (hash == '#transfered') {
                  setTab(2);
                  handleStatusChange('transfered');
            } else if (hash == '#completed') {
                  setTab(1);
                  handleStatusChange('completed');
            } else {
                  setTab(0);
                  handleStatusChange('pending');
            }

            changeCurrentPage(0);
      }, [hash]);

      const onExport = async () => {
            try {
                  if(!hasPermission('exportCSV')) return;
                  await exportFundHandingOverData(officeFilter, start_date, end_date);
            } catch (err) {
                  console.error(err)
            }
      }

      const onConfirmExport = () => {
            showConfirmDialog({
                  type : 'warning',
                  title : 'Export Funding Transfer Data',
                  description : 'Are you sure you want to export the Funding Transfer Data?',
                  handleConfirm : () =>  onExport(),
            })
      }

      return (
            hasPermission('viewFundTransferList') &&
            <>
                  <ConfirmDialog/>
                  <SessionBox>
                        <SessionBoxTabPanel>
                              <StyledTabs value={tab}>
                                    <StyledTab
                                          id={0}
                                          label="Pending"
                                          onClick={() => handleChangeTab('pending')}
                                    />
                                    {
                                          (userRole === 'Finance(Branch)') && (
                                                <StyledTab
                                                      id={1}
                                                      label="To Transfer"
                                                      onClick={() => handleChangeTab('to_transfer')}
                                                />

                                          )
                                    }
                                    {
                                          (userRole === 'Finance(Branch)') && (
                                                <StyledTab
                                                      id={2}
                                                      label="Transfered"
                                                      onClick={() => handleChangeTab('transfered')}
                                                />

                                          )
                                    }
                                    {
                                          (userRole === 'Finance(Head Office)' || userRole === 'Admin') && (
                                                <StyledTab
                                                      id={1}
                                                      label="Completed"
                                                      onClick={() => handleChangeTab('completed')}
                                                />
                                          )
                                    }
                              </StyledTabs>
                        </SessionBoxTabPanel>

                        <FundHandoverActionDialog
                              isOpen={actionDialog.isOpen}
                              handleClose={() => setActionDialog(prevState => ({ ...prevState, isOpen: false }))}
                              mode={actionDialog.mode}
                              fundHandover={actionDialog.fundHandover}
                        />

                        <SessionBoxHeader>
                              <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                                    <SearchBox
                                          placeholder='Search by Committee name'
                                          changedSearchTerm={changeSearchTerm}
                                          sx={{ width: 300 }} />
                                    {
                                          userData?.is_head_office_user &&
                                          <Dropdown
                                                dataSource={officeMeta.map(office => office.label)}
                                                placeholder="Filter By Connected Office"
                                                selectedOption={handleOfficeSelected}
                                                sx={{ minWidth: '250px' }}
                                          />
                                    }
                                    <TYDateRangePicker editable={false} placeholder="Select Date Range" onChange={handleOnChange} style={{ margin: '10px 0px' }} />
                              </Box>
                              {
                                          hasPermission('exportCSV') &&
                                          <LoadingButton
                                                isLoading={apiAction.isLoading}
                                                label="Export"
                                                onClick={onConfirmExport}
                                                loadingIconSize={20}
                                                disabled={!officeFilter && !start_date && !end_date}
                                          />
                                    }
                        </SessionBoxHeader>

                        <SessionBoxContent>
                              {/* TABLE */}
                              <BasicTable
                                    isError={isError}
                                    isLoading={isLoading}
                                    errorMsg={errorMsg}
                                    onError={() => handleOnError()}
                                    columnsConfig={columns}
                                    rowData={createData(fundingHandover)}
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

export default FundHandOverListView;
