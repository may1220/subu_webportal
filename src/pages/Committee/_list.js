import { Typography } from "@mui/material";
import { Box } from "@mui/system";
import React, { useEffect, useState } from "react";
import { BasicTable, SearchBox, LocationSelector, SessionBox, SessionBoxHeader, SessionBoxContent, SessionBoxTabPanel, StyledTabs, StyledTab, ClearFilterButton, StyledIconButton, LoadingButton } from "../../components";
import { useCommittee, useMetaData, useUser } from "../../features";
import CreateCommittee from "./_create";
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { useLocation, useNavigate } from "react-router-dom";
import { formatVal } from "../../utils/string";
import HtmlTooltip from "../../components/Box/HtmlTooltip";
import FileUploader from "../../components/Inputs/FileUploader";
import EditCommitteeDialog from './_EditCommittee';
import DownloadIcon from '@mui/icons-material/Download';
import { getTotalAmountFromArray } from '../../utils/arrayFunc';
import { useConfirmDialog, useNoti } from "../../providers";

const createData = (data = []) => {

      return data.map(item => {
            return {
                  ...item,
                  mm_committee_name: item.mm_committee_name,
                  en_committee_name: item.en_committee_name,
                  credit_point: formatVal(getTotalAmountFromArray(item?.point_amount), 'number'),
                  cash_amount: formatVal(getTotalAmountFromArray(item?.cash_amount), 'number'),
            }
      })
}

const fileUploadColumns = [
      'office id',
      'village tract id',
      'village id',
      'phone no',
      'pin code',
      'myanmar committee name',
      'english committee name'
]

const CommitteeList = () => {
      const { hasPermission } = useUser();
      const {
            committees,
            currentPage,
            rowsPerPage,
            totalRows,
            isLoading,
            isError,
            errorMessage,
            searchTerm,
            statusFilter,
            regionCodeFilter,
            townshipCodeFilter,
            villageTractCodeFilter,
            villageCodeFilter,
            apiAction,

            fetchCommitteeList,
            changeCurrentPage,
            createMultipleCommittees,
            changeRowsPerPage,
            changeSearchTerm,
            changeStatusFilter,
            changeRegionCodeFilter,
            changeTownshipCodeFilter,
            changeVillageTractCodeFilter,
            changeVillageCodeFilter,
            exportCommitteeData
      } = useCommittee();
      const navigate = useNavigate();
      const location = useLocation();
      const hash = location.hash;
      const path = location.pathname;
      const { refreshMetaData } = useMetaData();
      const {ConfirmDialog, showConfirmDialog} = useConfirmDialog();

      const [tab, setTab] = useState(0);
      const [resetFlag, setResetFlag] = useState(false);
      const [refreshFlag, setRefreshFlag] = React.useState(false);

      const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);
      const [isEditDialogOpen, setEditDialogOpen] = React.useState(false);
      const [selected, setSelected] = React.useState('');

      const [uploadDialog, setUploadDialog] = useState({
            isOpen: false,
            isSuccess: false,
            isError: false,
            errorMessage: ''
      });

      const handleLocationSelected = (location) => {
            changeRegionCodeFilter(location.region?.id ?? '');
            changeTownshipCodeFilter(location.township?.id ?? '');
            changeVillageTractCodeFilter(location.villageTract?.id ?? '');
            changeVillageCodeFilter(location.village?.id ?? '');
      }

      const editCommittee = (val) => {
            if (!hasPermission('editCommittees')) return;
            setSelected(val);
            setEditDialogOpen(true);
      }

      const columns = [
            { id: 'mm_committee_name', label: 'Committee name(MM)', minWidth: 100 },
            { id: 'en_committee_name', label: 'Committee name(EN)', minWidth: 100 },
            { id: 'code', label: 'Code', minWidth: 100 },
            { id: 'username', label: 'Phone No', minWidth: 100 },
            { id: 'active_member_count', label: 'Active Members', minWidth: 100 },
            { id: 'credit_point', label: 'Point', minWidth: 100 },
            { id: 'cash_amount', label: 'Cash', minWidth: 100 },
            { id: 'lost_rate_percent', label: 'Lost rate', minWidth: 100 },
            {
                  id: 'actions', label: 'Action', minWidth: 50, align: 'right', actions: [
                        { tootlTip: 'edit', onActionClick: (val) => editCommittee(val), icon: "edit" }
                  ]
            }
      ];

      useEffect(() => {
            refreshMetaData(['office']);
      },[]);

      useEffect(() => {
            fetchCommitteeList();
      }, [currentPage, rowsPerPage, searchTerm, statusFilter, regionCodeFilter, townshipCodeFilter, villageTractCodeFilter, villageCodeFilter, refreshFlag]);

      useEffect(() => {
            if (hash == '#draft') {
                  setTab(0);
                  changeStatusFilter('draft');
            } else if (hash == '#verifying') {
                  setTab(1);
                  changeStatusFilter('verifying');
            } else if (hash == '#active') {
                  setTab(2);
                  changeStatusFilter('active')
            } else if (hash == '#inactive') {
                  setTab(3);
                  changeStatusFilter('inactive');
            } else {
                  setTab(2);
                  changeStatusFilter('active');
            }
            changeCurrentPage(0);
      }, [hash]);

      function handleOnSwitchTab(status) {
            navigate(path + `#${status}`);
            changeStatusFilter(status);
      }

      function handleOnCreateSuccess() {
            navigate(path + `#draft`);
            changeStatusFilter('draft');
      }

      function handleOnError() {
            setRefreshFlag(!refreshFlag);
      }

      function uploadCommittees(file) {
            setUploadDialog(prevState => ({ ...prevState, isSuccess: false, isError: false, errorMessage: '' }))
            createMultipleCommittees(file).then(() => {
                  setUploadDialog(prevState => ({ ...prevState, isSuccess: true }));
                  setResetFlag(!resetFlag);
            }).catch(errMsg => {
                  setUploadDialog(prevState => ({
                        ...prevState,
                        isError: true,
                        errorMessage: `<ul>${errMsg.split("\n").map(str => `<li>${str}</li>`).join('<br/>')}</ul>`
                  }));
            })
      }

      const onExport = async () => {
           try {
            if(!hasPermission('exportCSV')) return; 
            await exportCommitteeData(regionCodeFilter, townshipCodeFilter, villageCodeFilter, villageTractCodeFilter);
           } catch (err) {
            console.log(err)
           }
      }

      const onConfirmExport = () => {
            showConfirmDialog({
                  type : 'warning',
                  title: 'Export Committees Data',
                  description : 'Are you sure you want to export?',
                  handleConfirm : () => onExport()
            })
      }

      return (
            hasPermission('viewCommitteesList') &&
            <>
                  <ConfirmDialog/>
                  <CreateCommittee isOpen={isCreateDialogOpen} handleClose={() => setCreateDialogOpen(false)} onCreateSuccess={() => handleOnCreateSuccess()} />
                  <EditCommitteeDialog open={isEditDialogOpen} selected={selected} onClose={() => setEditDialogOpen(false)} />
                  <FileUploader
                        isOpen={uploadDialog.isOpen}
                        onClose={() => setUploadDialog(prevState => ({ ...prevState, isOpen: false, isError: false, isSuccess: false, errorMessage: '' }))}
                        maxFileSizeLimit={2}
                        accept={[".xlsx"]}
                        isError={uploadDialog.isError}
                        errorMessage={uploadDialog.errorMessage}
                        isSuccess={uploadDialog.isSuccess}
                        title="Upload Committees"
                        onUpload={uploadCommittees}
                        helpTooltip={<>
                              <UploadHelpTooltip />
                              <DownloadTemplateTooltip />
                        </>}
                  />
                  <SessionBox>
                        <SessionBoxTabPanel>
                              <StyledTabs value={tab}>
                                    <StyledTab
                                          label='Draft'
                                          id={0}
                                          onClick={() => handleOnSwitchTab('draft')} />
                                    <StyledTab
                                          label='Verifying'
                                          id={0}
                                          onClick={() => handleOnSwitchTab('verifying')} />
                                    <StyledTab
                                          label='Active'
                                          id={0}
                                          onClick={() => handleOnSwitchTab('active')} />
                                    <StyledTab
                                          label='Inactive'
                                          id={1}
                                          onClick={() => handleOnSwitchTab('inactive')} />

                              </StyledTabs>
                        </SessionBoxTabPanel>

                        <SessionBoxHeader>
                              {/** Top bar */}
                              <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
                                    <SearchBox
                                          placeholder='Search by name, code or phone no'
                                          changedSearchTerm={changeSearchTerm}
                                          reset={resetFlag}
                                          sx={{ width: 300 }} />
                                    <LocationSelector
                                          selectedlocation={(val) => handleLocationSelected(val)}
                                          reset={resetFlag}
                                          option={4} />
                                    <ClearFilterButton onClearFilter={() => setResetFlag(!resetFlag)} />
                              </Box>

                              <div style={{ display: "flex", gap: "10px" }}>
                                    <LoadingButton
                                          isLoading={false}
                                          label="Upload"
                                          onClick={() => setUploadDialog(prevState => ({ ...prevState, isOpen: true }))}
                                          loadingIconSize={20}
                                          action="uploadCommitteeExcel"
                                    />
                                    <LoadingButton
                                          isLoading={false}
                                          label="Create"
                                          onClick={() => setCreateDialogOpen(true)}
                                          loadingIconSize={20}
                                          action="createCommittees"
                                    />
                                    { hasPermission('exportCSV') &&
                                          <LoadingButton
                                          isLoading={apiAction.isLoading}
                                          label="Export"
                                          onClick={onConfirmExport}
                                          loadingIconSize={20}
                                          disabled={!regionCodeFilter}
                                    />
                                    }
                              </div>
                        </SessionBoxHeader>
                        <SessionBoxContent>
                              {/* Table */}
                              <BasicTable
                                    isError={isError}
                                    isLoading={isLoading}
                                    errorMsg={errorMessage}
                                    onError={() => handleOnError()}
                                    columnsConfig={columns}
                                    rowData={createData(committees)}
                                    rowsPerPage={rowsPerPage}
                                    page={currentPage}
                                    totalRow={totalRows}
                                    handleChangePage={changeCurrentPage}
                                    handleChangeRowsPerPage={changeRowsPerPage}
                                    handleOnRowClick={(row) => navigate(row._id, { state: { name: row.mm_committee_name, hash: hash } })} />
                        </SessionBoxContent>

                  </SessionBox>
            </>


      )
}

const UploadHelpTooltip = () => {
      return (
            <HtmlTooltip
                  title={
                        <>
                              <Typography color="inherit">Accept File Formats</Typography>
                              <ul>
                                    <li>xlsx</li>
                              </ul>
                              <Typography color="inherit">Required Column Names</Typography>
                              <ul>
                                    {
                                          fileUploadColumns.map(col => <li key={col}>{col}</li>)
                                    }
                              </ul>
                              <strong>** Note:</strong><i style={{ color: '#dc3545' }}> All column names are case sensitive</i>
                        </>
                  }
            >
                  <HelpOutlineIcon />
            </HtmlTooltip>
      )
}

const DownloadTemplateTooltip = () => {
      const { downloadCommitteeFileUploadTemplate } = useCommittee();
      const { showNoti } = useNoti();
      const onClick = async () => {
            try {
                  await downloadCommitteeFileUploadTemplate(fileUploadColumns);
            } catch (err) {
                  showNoti(err.message ?? "Error occurred while downloading data.", 'error');
            }
      }
     
      return (
            <StyledIconButton label="Download Excel Template" onClick={onClick}>
                  <DownloadIcon sx={{ color: '#007bff' }} />
            </StyledIconButton>
      )
}

export default CommitteeList;